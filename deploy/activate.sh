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
# Resolve the base once (trailing slash, symlinks, relative path): every later
# comparison and every path built from it then uses the same spelling.
base="$(cd "$base" 2>/dev/null && pwd -P)" || { echo "cannot resolve PAWLINK_BASE" >&2; exit 1; }
rel="$base/releases/$sha"
# Waits in seconds; tests shorten them.
wait_spare="${PAWLINK_WAIT_SPARE:-60}"
wait_health="${PAWLINK_WAIT_HEALTH:-90}"
wait_back="${PAWLINK_WAIT_ROLLBACK:-60}"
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
# One deploy at a time, and never rebuild a directory that is in use: a rerun of
# the active or the previous sha would delete the known-good release before the
# install could fail.
exec 9>"$base/.deploy.lock"
flock -n 9 || { echo "another deploy is running" >&2; exit 1; }
for keep in current previous; do
  # Compare the directories themselves (-ef follows links, relative ones included),
  # never the text of a link. A link that exists but leads nowhere cannot be compared:
  # stop before deleting anything.
  if [ -L "$base/$keep" ] && [ ! -e "$base/$keep" ]; then
    echo "$keep points nowhere; cannot tell which release it keeps. Nothing was deleted" >&2
    exit 1
  fi
  if [ -e "$base/$keep" ] && [ "$base/$keep" -ef "$rel" ]; then
    echo "$sha is the $keep release; refusing to unpack over it" >&2
    exit 1
  fi
done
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
shopt -s nullglob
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
shopt -u nullglob

log "migrate (additive only)"
(cd "$rel/apps/web" && node --env-file=../../.env scripts/db.mjs migrate)

log "smoke test on port $spare before any switch"
(cd "$rel/apps/web" && exec node --env-file=../../.env node_modules/next/dist/bin/next start --port "$spare") >"$rel/spare.log" 2>&1 &
spare_pid=$!
trap 'kill "$spare_pid" 2>/dev/null || true' EXIT
if ! wait_for "$spare" "$sha" "$wait_spare"; then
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
# Absolute path of the release in use: a relative `current` link would otherwise be
# resolved against whatever directory the rollback runs from.
if [ -L "$base/current" ]; then
  prev="$(readlink -e -- "$base/current")" || { echo "current points nowhere; nothing was switched" >&2; exit 1; }
fi
log "switch current -> $rel (was: ${prev:-legacy checkout})"
ln -sfn "$rel" "$base/current.new"
mv -T "$base/current.new" "$base/current"

# Start or restart the pm2 process. When it has to be started again (it is gone, or
# its working directory is not `current`), the config of the release it must serve
# is used, and it is syntax-checked BEFORE the running process is deleted.
restart() { # <release dir>
  local cfg="$1/deploy/ecosystem.config.cjs" want_cwd="$base/current/apps/web" have_cwd
  have_cwd="$(pm2 jlist 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{const p=JSON.parse(s).find(x=>x.name==="pawlink");console.log(p?p.pm2_env.pm_cwd:"")}catch{console.log("")}})')" || return 1
  if [ "$have_cwd" = "$want_cwd" ]; then
    pm2 restart pawlink --update-env >/dev/null || return 1
  else
    node --check "$cfg" || { echo "pm2 config $cfg is not valid; the running process was left alone" >&2; return 1; }
    pm2 delete pawlink >/dev/null 2>&1 || true
    PAWLINK_BASE="$base" pm2 start "$cfg" >/dev/null || return 1
  fi
}

home_ok() { [ "$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "http://127.0.0.1:$port/" || true)" = "200" ]; }

# Success means the sha AND an HTTP 200 on the home page, on the main port.
serving_ok() { # <sha> <seconds>
  local i
  for ((i = 0; i < $2; i++)); do
    [ "$(served "$port")" = "$1" ] && home_ok && return 0
    sleep 1
  done
  return 1
}

# Save the pm2 process list only once the running state has been verified, so the
# saved list is the one that serves.
persist() {
  pm2 save >/dev/null 2>&1 || { echo "pm2 save FAILED: the running process is not what a reboot would restore; run 'pm2 save' by hand" >&2; return 1; }
}

rollback() { # <reason>
  echo "ROLLBACK ($1): $sha is not being served correctly on port $port" >&2
  local ok=0 i want
  if [ -n "$prev" ]; then
    ln -sfn "$prev" "$base/current.new"
    mv -T "$base/current.new" "$base/current"
    want="$(basename "$prev")"
    if restart "$prev" && serving_ok "$want" "$wait_back"; then ok=1; fi
    if [ "$ok" = 1 ]; then
      echo "rolled back; serving $want with HTTP 200" >&2
      persist || true
    else
      echo "ROLLBACK FAILED: not serving $want. Restore by hand: ln -sfn $prev $base/current; pm2 restart pawlink" >&2
    fi
  else
    rm -f "$base/current"
    if node --check "$base/ecosystem.config.cjs"; then
      pm2 delete pawlink >/dev/null 2>&1 || true
      if (cd "$base" && pm2 start ecosystem.config.cjs --only pawlink >/dev/null); then
        # The legacy checkout has no release.txt: HTTP 200 on the home page is the check.
        for ((i = 0; i < wait_back; i++)); do home_ok && ok=1 && break; sleep 1; done
      fi
    fi
    if [ "$ok" = 1 ]; then
      echo "restored the legacy checkout; home page answers 200" >&2
      persist || true
    else
      echo "ROLLBACK FAILED: legacy checkout not answering. Start it by hand: cd $base && pm2 start ecosystem.config.cjs --only pawlink" >&2
    fi
  fi
  exit 1
}

# Failures after the switch, one rollback: pm2 refusing the command, and pm2
# accepting it while the new build does not serve this sha with a 200 home page.
if ! restart "$rel"; then rollback "pm2 command failed"; fi
if ! serving_ok "$sha" "$wait_health"; then rollback "health check failed"; fi
log "serving $sha on port $port with HTTP 200"
# `previous` moves only now: a failed attempt must not overwrite the last known-good link.
if [ -n "$prev" ]; then ln -sfn "$prev" "$base/previous"; fi
persist || exit 1

# Keep the active release, the previous one and the two before it. Same rule as above:
# compare directories, and delete nothing when current or previous cannot be resolved.
prune() {
  [ -d "$base/current" ] || { echo "current does not resolve; nothing pruned" >&2; return 0; }
  if [ -L "$base/previous" ] && [ ! -d "$base/previous" ]; then
    echo "previous does not resolve; nothing pruned" >&2
    return 0
  fi
  local old dir
  for old in $(cd "$base/releases" && ls -1t | tail -n +5); do
    dir="$base/releases/$old"
    [ "$dir" -ef "$base/current" ] && continue
    [ -e "$base/previous" ] && [ "$dir" -ef "$base/previous" ] && continue
    rm -rf "$dir"
  done
}
prune
log "done"
