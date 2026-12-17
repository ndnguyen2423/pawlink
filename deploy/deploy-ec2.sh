#!/usr/bin/env bash
# Run on a laptop that has `gh` logged in and `ssh aws` working (AWS SSM profile).
# Usage: deploy/deploy-ec2.sh [sha]   (default: the tip of origin/deploy)
# Takes the artifact the CD workflow built for exactly this commit to the host,
# then runs activate.sh there. Nothing is built on the host.
set -euo pipefail
cd "$(dirname "$0")/.."
git fetch -q origin deploy
sha="${1:-$(git rev-parse origin/deploy)}"
base="${PAWLINK_BASE:-/srv/host/pawlink}"

run_id=$(gh run list --workflow cd.yml --commit "$sha" --status success --limit 1 --json databaseId -q '.[0].databaseId')
[ -n "$run_id" ] || { echo "no successful CD build for $sha" >&2; exit 1; }
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
gh run download "$run_id" --name "release-$sha" --dir "$work"
ls -l "$work"

ssh aws "mkdir -p '$base/incoming' '$base/releases'"
scp -q "$work/pawlink-$sha.tar.gz" "$work/pawlink-$sha.tar.gz.sha256" "aws:$base/incoming/"
# The script is read from this checkout and sent over stdin: nothing to install first.
ssh aws "PAWLINK_BASE='$base' bash -s -- '$sha'" < deploy/activate.sh
echo "served by the host:"
ssh aws "curl -fsS http://127.0.0.1:3000/release.txt"
