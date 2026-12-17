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
: > "$PAWLINK_BASE/ecosystem.config.cjs"   # the legacy checkout's pm2 config
export STATE="$S" BASE="$PAWLINK_BASE"

cat > "$B/pnpm" <<'X'
#!/usr/bin/env bash
[ -f "$STATE/pnpmfail" ] && exit 34
exit 0
X
cat > "$B/pm2" <<'X'
#!/usr/bin/env bash
# Stub of pm2 that follows the config it is given, like the real one: a start serves the
# release whose config was used, a restart serves whatever `current` points to.
mode() { if [ -f "$STATE/mode_once" ]; then cat "$STATE/mode_once"; rm -f "$STATE/mode_once"; else echo ok; fi; }
case "$1" in
  jlist)
    if [ ! -f "$STATE/noproc" ] && [ -L "$BASE/current" ]; then printf '[{"name":"pawlink","pm2_env":{"pm_cwd":"%s/current/apps/web"}}]' "$BASE"; else echo '[]'; fi ;;
  describe) exit 0 ;;
  delete) touch "$STATE/noproc"; rm -f "$STATE/served_3000"; exit 0 ;;
  save) [ -f "$STATE/savefail" ] && exit 1; cp "$STATE/served_3000" "$STATE/saved" 2>/dev/null || echo none > "$STATE/saved"; exit 0 ;;
  start|restart)
    m="$(mode)"
    if [ "$1" = start ]; then
      node --check "$2" || exit 1       # pm2 refuses a config that does not parse
      case "$2" in */deploy/ecosystem.config.cjs) who="$(basename "$(dirname "$(dirname "$2")")")" ;; *) who=legacy ;; esac
    else
      who="$(basename "$(readlink "$BASE/current")")"
    fi
    [ "$m" = cmdfail ] && exit 42
    rm -f "$STATE/noproc"
    if [ "$m" = nohealth ]; then echo stale > "$STATE/served_3000"; exit 0; fi
    echo "$who" > "$STATE/served_3000" ;;
esac
X
cat > "$B/curl" <<'X'
#!/usr/bin/env bash
args="$*"; port="$(printf '%s' "$args" | sed -E 's#.*127\.0\.0\.1:([0-9]+)/.*#\1#')"
f="$STATE/served_$port"
if [[ "$args" == *"-w"* ]]; then
  [ -f "$f" ] || { printf 000; exit 0; }
  if [ "$port" = 3000 ] && [ -f "$STATE/home500_for" ] && [ "$(cat "$f")" = "$(cat "$STATE/home500_for")" ]; then printf 500; else printf 200; fi
  exit 0
fi
[ -f "$f" ] || exit 22
cat "$f"
X
chmod +x "$B"/*; export PATH="$B:$PATH"

make_release() { # <sha> [bad]
  local d="$T/pkg-$1"; rm -rf "$d"; mkdir -p "$d/apps/web/scripts" "$d/apps/web/node_modules/next/dist/bin" "$d/apps/web/.next/node_modules" "$d/deploy"
  echo 'console.log("migrated")' > "$d/apps/web/scripts/db.mjs"
  echo 'setInterval(()=>{},1000)' > "$d/apps/web/node_modules/next/dist/bin/next"
  if [ "${2:-}" = bad ]; then echo 'this is not javascript (' > "$d/deploy/ecosystem.config.cjs"; else : > "$d/deploy/ecosystem.config.cjs"; fi
  echo "{}" > "$d/package.json"
  tar -czf "$PAWLINK_BASE/incoming/pawlink-$1.tar.gz" -C "$d" .
  (cd "$PAWLINK_BASE/incoming" && sha256sum "pawlink-$1.tar.gz" > "pawlink-$1.tar.gz.sha256")
}
run() { # <sha> [mode_once] [bad]
  make_release "$1" "${3:-}"; rm -f "$S/mode_once"; [ -n "${2:-}" ] && echo "$2" > "$S/mode_once"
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
saved() { cat "$S/saved" 2>/dev/null || echo none; }

# 6 first, on the legacy host: a failed first deploy restores the legacy process.
echo legacy > "$S/served_3000"
check "first deploy, health fails: exit"   1      "$(run AAA nohealth)"
check "first deploy, health fails: served" legacy "$(srv)"
check "first deploy, health fails: http"   200    "$(code)"
check "first deploy, health fails: no current link" none "$(cur)"
check "first deploy, health fails: saved list is legacy" legacy "$(saved)"

check "first deploy ok: exit"   0   "$(run AAA)"
check "first deploy ok: served" AAA "$(srv)"
check "first deploy ok: saved == running" AAA "$(saved)"
check "second deploy: exit"     0   "$(run BBB)"
check "second deploy: current"  BBB "$(cur)"
check "previous is AAA" AAA "$(basename "$(readlink "$PAWLINK_BASE/previous")")"

# Review of #64, fourth round: a relative `current` link must still be restored by the rollback
# when pm2 has to start the process again (run from outside the base directory).
ln -sfn releases/BBB "$PAWLINK_BASE/current"
touch "$S/noproc"
check "relative current, start failed: exit" 1 "$(run CCC cmdfail)"
check "relative current restored" BBB "$(srv)"
check "relative current: restored process saved" BBB "$(saved)"
check "relative current: link is absolute again" "$PAWLINK_BASE/releases/BBB" "$(readlink "$PAWLINK_BASE/current")"

check "pm2 accepts, never serves: exit"   1   "$(run CCC nohealth)"
check "pm2 accepts, never serves: current back" BBB "$(cur)"
check "pm2 accepts, never serves: served" BBB "$(srv)"
check "pm2 accepts, never serves: http"   200 "$(code)"
check "pm2 accepts, never serves: saved == running" BBB "$(saved)"

check "pm2 command fails: exit"    1   "$(run DDD cmdfail)"
check "pm2 command fails: current back" BBB "$(cur)"
check "pm2 command fails: served"  BBB "$(srv)"
check "pm2 command fails: http"    200 "$(code)"
check "pm2 command fails: saved == running" BBB "$(saved)"

# Review of #64 (3 points): rollback uses the restored release's config, a 500 home page is
# not a success, and the saved pm2 list follows the verified state.
touch "$S/noproc"
check "new config broken and no process: exit"   1   "$(run CCC "" bad)"
check "new config broken: old process restarted from its own config" BBB "$(srv)"
check "new config broken: current back" BBB "$(cur)"
check "new config broken: http" 200 "$(code)"
check "new config broken: saved == running" BBB "$(saved)"
rm -f "$S/noproc"

echo CCC > "$S/home500_for"
check "right sha but home page 500: exit"   1   "$(run CCC)"
rm -f "$S/home500_for"
check "home page 500: rolled back"          BBB "$(srv)"
check "home page 500: current back"         BBB "$(cur)"
check "home page 500: previous unchanged"   AAA "$(basename "$(readlink "$PAWLINK_BASE/previous")")"
check "home page 500: http"                 200 "$(code)"
check "home page 500: saved == running"     BBB "$(saved)"

echo marker > "$PAWLINK_BASE/releases/BBB/marker"; echo marker > "$PAWLINK_BASE/releases/AAA/marker"
check "rerun active sha: refused"   1 "$(run BBB)"
check "rerun previous sha: refused" 1 "$(run AAA)"
check "both known-good releases intact" "marker marker" "$(cat "$PAWLINK_BASE/releases/BBB/marker" "$PAWLINK_BASE/releases/AAA/marker" | tr '\n' ' ' | sed 's/ $//')"
check "still served after refusals" BBB "$(srv)"

# Review of #64, third round: the protection must not depend on how the base path is spelled.
with_slash() { PAWLINK_BASE="$PAWLINK_BASE/" run "$@"; }
check "base with trailing slash, rerun active: refused"   1 "$(with_slash BBB)"
check "base with trailing slash, rerun previous: refused" 1 "$(with_slash AAA)"
check "trailing slash: both markers intact" "marker marker" "$(cat "$PAWLINK_BASE/releases/BBB/marker" "$PAWLINK_BASE/releases/AAA/marker" | tr '\n' ' ' | sed 's/ $//')"
ln -sfn releases/AAA "$PAWLINK_BASE/previous"   # a relative link
check "relative previous link, rerun previous: refused" 1 "$(run AAA)"
check "relative previous link: marker intact" marker "$(cat "$PAWLINK_BASE/releases/AAA/marker")"
ln -sfn "$PAWLINK_BASE/releases/AAA" "$PAWLINK_BASE/previous"
check "unresolvable previous: refused, nothing deleted" 1 "$( (ln -sfn "$PAWLINK_BASE/releases/GONE" "$PAWLINK_BASE/previous"; run ZZZ) )"
ln -sfn "$PAWLINK_BASE/releases/AAA" "$PAWLINK_BASE/previous"
check "unresolvable previous: other releases intact" "marker marker" "$(cat "$PAWLINK_BASE/releases/BBB/marker" "$PAWLINK_BASE/releases/AAA/marker" | tr '\n' ' ' | sed 's/ $//')"

# Several failed installs, then a good deploy with a slash on the base: the previous release
# must survive the cleanup even when it is no longer among the four newest directories.
touch "$S/pnpmfail"
for f in F1 F2 F3; do check "failed install $f: exit" 34 "$(with_slash $f)"; done
rm -f "$S/pnpmfail"
check "deploy after failed installs: exit" 0 "$(with_slash CC2)"
check "deploy after failed installs: previous is BBB" BBB "$(basename "$(readlink "$PAWLINK_BASE/previous")")"
check "cleanup kept the previous release" marker "$(cat "$PAWLINK_BASE/releases/BBB/marker" 2>/dev/null || echo gone)"
check "cleanup kept the current release"  CC2    "$(cur)"

# pm2 save failing after a verified deploy is reported (non-zero), and the release still serves.
touch "$S/savefail"
check "pm2 save fails: reported" 1   "$(run EEE)"
rm -f "$S/savefail"
check "pm2 save fails: release serves" EEE "$(srv)"
exit $fail
