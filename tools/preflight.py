#!/usr/bin/env python3
"""Validate the rebuilt dsh-better-workspace-custom source tree.

Usage:
  python tools/preflight.py
  python tools/preflight.py --pristine <unpacked-0.44.1-package> --installed <installed-custom-package>
"""
from __future__ import annotations

import argparse
import glob
import hashlib
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FILES = [
    "src/index.js",
    "src/client.js",
    "src/client.styles.js",
    "src/client.locales.js",
    "src/title-source.js",
]


def run(cmd: list[str], cwd: Path = ROOT) -> subprocess.CompletedProcess[str]:
    return subprocess.run(cmd, cwd=cwd, text=True, capture_output=True)


def check(name: str, ok: bool, detail: str = "") -> bool:
    print(("PASS " if ok else "FAIL ") + name + ((" — " + detail) if detail and not ok else ""))
    return ok


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--pristine", type=Path, help="unpacked pristine 0.44.1 package directory")
    parser.add_argument("--installed", type=Path, help="installed plugin directory")
    args = parser.parse_args()

    node = shutil.which("node")
    patch = shutil.which("patch")
    if not node:
        print("FAIL node not found")
        return 1

    sources = {f: (ROOT / f).read_text(encoding="utf-8") for f in FILES}
    results: list[bool] = []

    for f in FILES:
        r = run([node, "--check", f])
        results.append(check("syntax " + f, r.returncode == 0, (r.stderr or r.stdout).strip()))

    tests = sorted(glob.glob(str(ROOT / "tests" / "*.mjs")))
    r = run([node, "--test", *tests])
    results.append(check("node --test tests/*.mjs", r.returncode == 0, (r.stdout + r.stderr).strip()[-1200:]))

    js, css, locales = sources["src/client.js"], sources["src/client.styles.js"], sources["src/client.locales.js"]
    results.append(check("icon/rail colouring is permanent (no switch)", "custom.colorIconRailOnly" not in js and "onColorIconRailOnlyChange" not in js and "style['--bw-rail-color'] = color" in js))
    results.append(check("icon/rail variable wiring", "--bw-icon-color" in js and "--bw-rail-color" in js and ".bw-session-body::before" in css))
    results.append(check("glow/stroke removed", not any(t in js for t in ("STROKE_MAX", "STROKE_PRESETS", "GLOW_MAX", "strokeStyleOf", "previewStroke")) and "bw-glow-row" not in css))
    results.append(check("21 locale icon colour keys", locales.count("'custom.color':") == 21 and "custom.color" in js))

    pkg = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
    results.append(check(
        "package identity",
        pkg["name"] == "dsh-better-workspace-custom" and bool(re.match(r"0\.44\.(1-custom\.\d+|\d+)$", pkg["version"])),
        pkg["name"] + "@" + pkg["version"],
    ))
    stale = re.compile(r"dsh-better-workspace(?!-custom)")
    leftovers = {f: len(stale.findall(text)) for f, text in sources.items()}
    results.append(check("no stale package identity", not any(leftovers.values()), str(leftovers)))
    custom_id = "id: 'dsh-better-workspace-custom'"
    results.append(check(
        "three client module ids use the custom package",
        js.count(custom_id) == 1 and css.count(custom_id) == 1 and locales.count(custom_id) == 1,
    ))
    results.append(check(
        "bundle settings key uses the custom package",
        js.count("key: 'dsh-better-workspace-custom'") == 1 and js.count("name: 'dsh-better-workspace-custom'") == 1,
    ))

    patch_path = ROOT / "patches/0001-better-workspace-0.44.1-custom.patch"
    patch_text = patch_path.read_text(encoding="utf-8") if patch_path.exists() else ""
    results.append(check("replay patch exists", patch_text.count("\n--- a/") + patch_text.startswith("--- a/") == 5))

    if args.pristine:
        if not patch:
            results.append(check("patch command available", False, "patch not found in PATH"))
        elif not (args.pristine / "package.json").exists():
            results.append(check("pristine package", False, str(args.pristine)))
        else:
            with tempfile.TemporaryDirectory(prefix="bw-replay-") as td:
                verify = Path(td) / "package"
                shutil.copytree(args.pristine, verify)
                r = subprocess.run([patch, "-p1", "--dry-run"], cwd=verify, input=patch_text, text=True, capture_output=True)
                results.append(check("patch --dry-run on pristine 0.44.1", r.returncode == 0, (r.stdout + r.stderr).strip()[-800:]))

    if args.installed:
        ok = all((args.installed / f).exists() and sha256(args.installed / f) == sha256(ROOT / f) for f in FILES)
        results.append(check("installed sources match the fork", ok))

    print("\n" + ("ALL PASS" if all(results) else "FAILED") + f" ({sum(results)}/{len(results)})")
    return 0 if all(results) else 1


if __name__ == "__main__":
    sys.exit(main())
