#!/usr/bin/env bash
# Runs ON the EC2 host (sent over ssh by deploy-ec2.sh). Usage: activate.sh <sha>
#
# Layout under $PAWLINK_BASE (default /srv/host/pawlink):
#   incoming/            tarball + checksum copied by deploy-ec2.sh
#   releases/<sha>/      one directory per release, never edited after install
#   current, previous    symlinks to the active and the last known-good release
#   shared/pawlink.env   private settings (database, seed, model); linked as .env
#
# Order: verify -> unpack -> install production dependencies -> migrate ->
# start the new build on a spare port and check it serves this sha ->
# switch `current` -> restart -> check the served sha again. Any failure after
# the switch puts `previous` back and checks the served sha once more.
# Migrations must stay additive (old and new code both run on them) because the
# rollback does not undo them.
set -euo pipefail

sha="${1:?commit sha}"
base="${PAWLINK_BASE:-/srv/host/pawlink}"
port="${PAWLINK_PORT:-3000}"
spare="${PAWLINK_SPARE_PORT:-3001}"
rel="$base/releases/$sha"
log() { printf '[deploy %s] %s\n' "$(date -u +%H:%M:%S)" "$*"; }

export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
# shellcheck disable=SC1091
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh" >/dev/null

served() { curl -fsS --max-time 5 "http://127.0.0.1:$1/release.txt" 2>/dev/null | tr -d '[:space:]' || true; }
wait_for() { # <port> <sha> <seconds>
  local i
  for ((i = 0; i < $3; i++)); do
    [ "$(served "$1")" = "$2" ] && return 0
    sleep 1
  done
  return 1
}

[ -f "$base/shared/pawlink.env" ] || { echo "missing $base/shared/pawlink.env" >&2; exit 1; }

log "verify and unpack $sha"
(cd "$base/incoming" && sha256sum -c "pawlink-$sha.tar.gz.sha256")
rm -rf "$rel"
mkdir -p "$rel"
tar -xzf "$base/incoming/pawlink-$sha.tar.gz" -C "$rel"
ln -sfn "$base/shared/pawlink.env" "$rel/.env"

log "install production dependencies"
(cd "$rel" && pnpm install --prod --frozen-lockfile --ignore-scripts --reporter=silent)

# Turbopack refers to server-only packages through hashed links in .next/node_modules
# that point into the build machine's pnpm store. A production-only install can name
# a store directory differently (the peer suffix of sharp, for one), so any link that
# no longer resolves is pointed at the package in apps/web/node_modules instead.
for link in "$rel"/apps/web/.next/node_modules/*; do
  [ -L "$link" ] || continue
  [ -e "$link" ] && continue
  pkg="$(basename "$link")"
  pkg="${pkg%-*}"
  ln -sfn "../../node_modules/$pkg" "$link"
  log "relinked $(basename "$link") -> apps/web/node_modules/$pkg"
done
for link in "$rel"/apps/web/.next/node_modules/*; do
  [ -e "$link" ] || { echo "unresolved server package link: $link" >&2; exit 1; }
done

log "migrate (additive only)"
(cd "$rel/apps/web" && node --env-file=../../.env scripts/db.mjs migrate)

log "smoke test on port $spare before any switch"
(cd "$rel/apps/web" && exec node --env-file=../../.env node_modules/next/dist/bin/next start --port "$spare") >"$rel/spare.log" 2>&1 &
spare_pid=$!
trap 'kill "$spare_pid" 2>/dev/null || true' EXIT
if ! wait_for "$spare" "$sha" 60; then
  echo "new build did not serve $sha on port $spare; nothing was switched" >&2
  tail -n 20 "$rel/spare.log" >&2 || true
  exit 1
fi
code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "http://127.0.0.1:$spare/" || true)
[ "$code" = "200" ] || { echo "home page answered $code on the spare port; nothing was switched" >&2; exit 1; }
kill "$spare_pid" 2>/dev/null || true
wait "$spare_pid" 2>/dev/null || true
trap - EXIT

prev=""
[ -L "$base/current" ] && prev="$(readlink "$base/current")"
log "switch current -> $rel (was: ${prev:-legacy checkout})"
ln -sfn "$rel" "$base/current.new"
mv -T "$base/current.new" "$base/current"
[ -n "$prev" ] && ln -sfn "$prev" "$base/previous"

restart() {
  local want_cwd="$base/current/apps/web"
  if pm2 describe pawlink >/dev/null 2>&1 &&
    [ "$(pm2 jlist | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const p=JSON.parse(s).find(x=>x.name==="pawlink");console.log(p?p.pm2_env.pm_cwd:"")})')" = "$want_cwd" ]; then
    pm2 restart pawlink --update-env >/dev/null
  else
    pm2 delete pawlink >/dev/null 2>&1 || true
    PAWLINK_BASE="$base" pm2 start "$rel/deploy/ecosystem.config.cjs" >/dev/null
  fi
  pm2 save >/dev/null 2>&1 || true
}

rollback() {
  echo "ROLLBACK: $sha did not serve on port $port" >&2
  if [ -n "$prev" ]; then
    ln -sfn "$prev" "$base/current.new"
    mv -T "$base/current.new" "$base/current"
    restart
    want="$(basename "$prev")"
    wait_for "$port" "$want" 60 && echo "rolled back; serving $want" >&2 || echo "ROLLBACK FAILED: not serving $want" >&2
  else
    rm -f "$base/current"
    pm2 delete pawlink >/dev/null 2>&1 || true
    (cd "$base" && pm2 start ecosystem.config.cjs --only pawlink >/dev/null) &&
      echo "restored the legacy checkout process" >&2
  fi
  exit 1
}

restart
if ! wait_for "$port" "$sha" 90; then rollback; fi
log "serving $sha on port $port"

# Keep the active release, the previous one and the two before it.
(cd "$base/releases" && ls -1t | tail -n +5 | while read -r old; do
  [ "$base/releases/$old" = "$(readlink "$base/current")" ] || [ "$base/releases/$old" = "$(readlink "$base/previous" 2>/dev/null)" ] || rm -rf "$old"
done)
log "done"
