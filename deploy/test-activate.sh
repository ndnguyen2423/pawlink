#!/usr/bin/env bash
# Exercises deploy/activate.sh on Linux with stubbed pm2, pnpm and curl, in a
# throwaway directory (nothing on the real host is touched). Run: bash deploy/test-activate.sh
# It covers: normal first deploy, pm2 refusing the command, pm2 accepting it while the
# new build never serves, rerunning the active or the previous sha, and a failed
# first deploy (legacy restore). Each case checks the served sha and HTTP status.
set -uo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
export PAWLINK_BASE="$T/base" PAWLINK_WAIT_SPARE=5 PAWLINK_WAIT_HEALTH=3 PAWLINK_WAIT_ROLLBACK=3
S="$T/state"; B="$T/bin"; mkdir -p "$S" "$B" "$PAWLINK_BASE"/{shared,incoming,releases}
echo "X=1" > "$PAWLINK_BASE/shared/pawlink.env"
export STATE="$S" BASE="$PAWLINK_BASE"

cat > "$B/pnpm" <<'X'
#!/usr/bin/env bash
exit 0
X
cat > "$B/pm2" <<'X'
#!/usr/bin/env bash
case "$1" in
  jlist) if [ -L "$BASE/current" ]; then printf '[{"name":"pawlink","pm2_env":{"pm_cwd":"%s/current/apps/web"}}]' "$BASE"; else echo '[]'; fi ;;
  describe|delete|save) exit 0 ;;
  start|restart)
    if [ -f "$STATE/mode_once" ]; then m="$(cat "$STATE/mode_once")"; rm -f "$STATE/mode_once"; else m=ok; fi
    [ "$m" = cmdfail ] && exit 42
    [ "$m" = nohealth ] && exit 0
    if [ -L "$BASE/current" ]; then basename "$(readlink "$BASE/current")" > "$STATE/served_3000"; else echo legacy > "$STATE/served_3000"; fi ;;
esac
X
cat > "$B/curl" <<'X'
#!/usr/bin/env bash
args="$*"; port="$(printf '%s' "$args" | sed -E 's#.*127\.0\.0\.1:([0-9]+)/.*#\1#')"
f="$STATE/served_$port"
if [[ "$args" == *"-w"* ]]; then [ -f "$f" ] && printf 200 || printf 000; exit 0; fi
[ -f "$f" ] || exit 22
cat "$f"
X
chmod +x "$B"/*; export PATH="$B:$PATH"

make_release() { # <sha>
  local d="$T/pkg-$1"; rm -rf "$d"; mkdir -p "$d/apps/web/scripts" "$d/apps/web/node_modules/next/dist/bin" "$d/apps/web/.next/node_modules" "$d/deploy"
  echo 'console.log("migrated")' > "$d/apps/web/scripts/db.mjs"
  echo 'setInterval(()=>{},1000)' > "$d/apps/web/node_modules/next/dist/bin/next"
  : > "$d/deploy/ecosystem.config.cjs"; echo "{}" > "$d/package.json"
  tar -czf "$PAWLINK_BASE/incoming/pawlink-$1.tar.gz" -C "$d" .
  (cd "$PAWLINK_BASE/incoming" && sha256sum "pawlink-$1.tar.gz" > "pawlink-$1.tar.gz.sha256")
}
run() { # <sha> [mode_once]
  make_release "$1"; rm -f "$S/mode_once"; [ -n "${2:-}" ] && echo "$2" > "$S/mode_once"
  echo "$1" > "$S/served_3001"        # the spare port serves the new sha
  bash "$here/activate.sh" "$1" >"$T/out.log" 2>&1; echo $?
}
fail=0
check() { # <name> <expected> <actual>
  if [ "$2" = "$3" ]; then echo "PASS $1"; else echo "FAIL $1: expected '$2' got '$3'"; sed 's/^/    /' "$T/out.log" | tail -8; fail=1; fi
}
cur() { [ -L "$PAWLINK_BASE/current" ] && basename "$(readlink "$PAWLINK_BASE/current")" || echo none; }
srv() { cat "$S/served_3000" 2>/dev/null || echo none; }
code() { [ -f "$S/served_3000" ] && echo 200 || echo 000; }

# 6 first, on the legacy host: a failed first deploy restores the legacy process.
echo legacy > "$S/served_3000"
check "first deploy, health fails: exit"   1      "$(run AAA nohealth)"
check "first deploy, health fails: served" legacy "$(srv)"
check "first deploy, health fails: http"   200    "$(code)"
check "first deploy, health fails: no current link" none "$(cur)"

check "first deploy ok: exit"   0   "$(run AAA)"
check "first deploy ok: served" AAA "$(srv)"
check "second deploy: exit"     0   "$(run BBB)"
check "second deploy: current"  BBB "$(cur)"
check "previous is AAA" AAA "$(basename "$(readlink "$PAWLINK_BASE/previous")")"

check "pm2 accepts, never serves: exit"   1   "$(run CCC nohealth)"
check "pm2 accepts, never serves: current back" BBB "$(cur)"
check "pm2 accepts, never serves: served" BBB "$(srv)"
check "pm2 accepts, never serves: http"   200 "$(code)"

check "pm2 command fails: exit"    1   "$(run DDD cmdfail)"
check "pm2 command fails: current back" BBB "$(cur)"
check "pm2 command fails: served"  BBB "$(srv)"
check "pm2 command fails: http"    200 "$(code)"

echo marker > "$PAWLINK_BASE/releases/BBB/marker"; echo marker > "$PAWLINK_BASE/releases/AAA/marker"
check "rerun active sha: refused"   1 "$(run BBB)"
check "rerun previous sha: refused" 1 "$(run AAA)"
check "both known-good releases intact" "marker marker" "$(cat "$PAWLINK_BASE/releases/BBB/marker" "$PAWLINK_BASE/releases/AAA/marker" | tr '\n' ' ' | sed 's/ $//')"
check "still served after refusals" BBB "$(srv)"
exit $fail
