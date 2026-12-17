#!/usr/bin/env bash
# Usage: package-release.sh <sha> <output-dir>   (run from the repository root after `pnpm build`)
# Builds one tarball with what the host needs to run this commit: the built app,
# its sources the config reads, the migrations, and the manifests to install
# production dependencies. The commit is written to apps/web/public/release.txt
# so the running site can say which commit it serves.
set -euo pipefail
sha="${1:?commit sha}"
out="${2:?output dir}"
[ -d apps/web/.next ] || { echo "no build found: run pnpm build first" >&2; exit 1; }
mkdir -p "$out"
printf '%s\n' "$sha" > apps/web/public/release.txt
name="pawlink-$sha.tar.gz"
tar -czf "$out/$name" \
  --exclude='packages/*/node_modules' --exclude='apps/web/.next/cache' --exclude='apps/web/.next/dev' \
  package.json pnpm-lock.yaml pnpm-workspace.yaml \
  packages \
  apps/web/package.json apps/web/next.config.js \
  apps/web/.next apps/web/public apps/web/src apps/web/db apps/web/scripts \
  deploy/ecosystem.config.cjs
(cd "$out" && sha256sum "$name" > "$name.sha256")
ls -l "$out"
