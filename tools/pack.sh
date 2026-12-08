#!/usr/bin/env bash
# Run the checks, pack the plugin tarball, and verify what landed inside it.
#
#   bash tools/pack.sh
#
# The tarball is what the DSH profile depends on — keep dist/ on disk after
# installing. Upgrade = bump `version` in package.json, re-run this script, then
# remove the old bundle and install the new tgz.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

python tools/preflight.py
echo

mkdir -p dist
pnpm pack --pack-destination dist

# Derive the exact filename from the manifest: `ls -t` proved unreliable on
# this host (it listed an older tarball as newest), and a wrong pick silently
# reports the previous build's hash and contents.
VERSION="$(node -p "require('./package.json').version")"
TGZ="dist/dsh-better-workspace-custom-${VERSION}.tgz"
echo
echo "tarball: $TGZ"
sha256sum "$TGZ"
echo
tar -tzf "$TGZ" | sort | sed 's/^/  /'

node -e '
const { execFileSync } = require("node:child_process");
const pkg = JSON.parse(execFileSync("tar", ["-xzOf", process.argv[1], "package/package.json"]).toString());
if (pkg.name !== "dsh-better-workspace-custom") {
  console.error("unexpected package name inside the tarball: " + pkg.name);
  process.exit(1);
}
console.log("\npacked: " + pkg.name + "@" + pkg.version);
' "$TGZ"
