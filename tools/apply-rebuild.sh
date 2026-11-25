#!/usr/bin/env bash
# Rebase src/ from a pristine dsh-better-workspace@0.44.1 package.
#
#   bash tools/apply-rebuild.sh <pristine-package-dir>
#
# Applies patches/0001-better-workspace-0.44.1-custom.patch to a scratch copy,
# restores the custom package identity, copies the five sources into this repo's
# src/, and runs the syntax checks. It never writes into a DSH profile:
# deployment is tools/pack.sh plus installing the produced tgz.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PATCH="$ROOT/patches/0001-better-workspace-0.44.1-custom.patch"
SRC="${1:?usage: apply-rebuild.sh <pristine-0.44.1-package-dir>}"

[ -f "$PATCH" ] || { echo "missing patch: $PATCH" >&2; exit 1; }
[ -f "$SRC/package.json" ] || { echo "not a package dir: $SRC" >&2; exit 1; }
SRC="$(cd "$SRC" && pwd)"

node -e '
const fs = require("node:fs");
const p = JSON.parse(fs.readFileSync(process.argv[1] + "/package.json", "utf8"));
if (p.name !== "dsh-better-workspace" || p.version !== "0.44.1") {
  console.error("expected pristine dsh-better-workspace 0.44.1, got " + p.name + "@" + p.version);
  process.exit(1);
}' "$SRC"

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
cp -R "$SRC"/. "$WORK"/

patch -d "$WORK" -p1 --dry-run < "$PATCH"
patch -d "$WORK" -p1 < "$PATCH"
node "$ROOT/tools/rename-identity.mjs" "$WORK"

for f in client.js client.styles.js client.locales.js index.js title-source.js; do
  cp "$WORK/src/$f" "$ROOT/src/$f"
  node --check "$ROOT/src/$f"
done

echo
echo "rebased; review with: git -C \"$ROOT\" diff --stat"
