#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PATCH="$ROOT/patches/0001-better-workspace-0.44.1-custom.patch"
TARGET="${1:-$HOME/.dsh/profiles/desktop/node_modules/dsh-better-workspace}"

if [ ! -f "$PATCH" ]; then
  echo "missing patch: $PATCH" >&2
  exit 1
fi
if [ ! -f "$TARGET/package.json" ]; then
  echo "target is not a dsh-better-workspace package: $TARGET" >&2
  exit 1
fi

node -e '
const p = require(process.argv[1] + "/package.json");
if (p.name !== "dsh-better-workspace" || p.version !== "0.44.1") {
  console.error("expected dsh-better-workspace 0.44.1, got " + p.name + "@" + p.version);
  process.exit(1);
}
' "$TARGET"

cd "$TARGET"
echo "checking patch against $TARGET"
patch -p1 --dry-run < "$PATCH"

BACKUP="$TARGET.installed-backup-$(date +%Y%m%d-%H%M%S)"
cp -a "$TARGET" "$BACKUP"
echo "backup: $BACKUP"

patch -p1 < "$PATCH"
node --check src/client.js
node --check src/client.styles.js
node --check src/client.locales.js

echo "installed. Fully quit every DSH NEXT process (including tray/background), then start DSH again."
echo "rollback: rm -rf \"$TARGET\" && mv \"$BACKUP\" \"$TARGET\""
