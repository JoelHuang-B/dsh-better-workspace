import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const js = fs.readFileSync(path.join(root, 'src/client.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'src/client.styles.js'), 'utf8');
const locales = fs.readFileSync(path.join(root, 'src/client.locales.js'), 'utf8');

const cases = [
  ['workspace hover tint uses 8%', js.includes("wsColor + ' 8%, transparent)'")],
  ['group saturation is floored at 32', js.includes('GROUP_BOX_MIN_SATURATION = 32') && (js.match(/groupToneSaturation\(tone\)/g) || []).length >= 2],
  ['group box lightness floors at 18', js.includes('GROUP_BOX_MIN_LIGHTNESS = 18') && js.includes('Math.max((Number.isFinite(lit) ? lit : 15) - 2, GROUP_BOX_MIN_LIGHTNESS)')],
  ['group header brightness ladder exists', ['headOpacity + 4', 'headOpacity + 6', 'headOpacity + 10'].every((s) => js.includes(s))],
  ['group box exposes active state', js.includes("'data-group-active': groupActive")],
  ['group header gets the bw-group-head class', js.includes("groupHead && 'bw-group-head'")],
  ['session hover is 3%', css.includes('.bw-session-row:not(.bw-row-current):hover') && css.includes(' 3%,transparent')],
  ['selected session inside active block adds 2%', css.includes('.bw-ws-block.bw-ws-active .bw-session-row.bw-row-current') && css.includes(' 2%,transparent')],
  ['group header CSS variables are wired', ['--bw-group-head-base', '--bw-group-head-hover', '--bw-group-head-active', '--bw-group-head-active-hover'].every((s) => css.includes(s))],
  ['all 21 locales expose colorIconRailOnly', (locales.match(/'custom\.colorIconRailOnly':/g) || []).length === 21],
];

let failed = 0;
for (const [name, ok] of cases) {
  console.log((ok ? 'PASS ' : 'FAIL ') + name);
  if (!ok) failed += 1;
}
assert.equal(failed, 0, failed + ' stage-B contract check(s) failed');
