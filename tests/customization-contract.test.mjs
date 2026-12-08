import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const js = read('src/client.js');
const css = read('src/client.styles.js');
const locales = read('src/client.locales.js');
const readme = read('README.md');
const readmeEn = read('README_EN.md');
const patch = read('patches/0001-better-workspace-0.44.1-custom.patch');

const cases = [
  ['global colorIconRailOnly pref exists', js.includes('colorIconRailOnly: false')],
  ['customize dialog exposes the global switch', js.includes('custom.colorIconRailOnly') && js.includes('onColorIconRailOnlyChange')],
  ['row styles publish icon and rail variables', js.includes('--bw-icon-color') && js.includes('--bw-rail-color')],
  ['session rail CSS is present', css.includes('.bw-session-body::before') && css.includes('--bw-session-rail-left')],
  ['glow/stroke implementation is gone', !/(STROKE_MAX|STROKE_PRESETS|GLOW_MAX|strokeStyleOf|previewStroke|bw-glow-row|bw-glow-value|bw-swatch-wide)/.test(js) && !/(bw-glow-row|bw-glow-value|bw-swatch-wide)/.test(css)],
  ['21 locales carry the switch and hint', (locales.match(/'custom\.colorIconRailOnly':/g) || []).length === 21 && (locales.match(/'custom\.colorIconRailOnly\.hint':/g) || []).length === 21],
  ['both READMEs document the switch', readme.includes('颜色只作用于图标和包含线') && readmeEn.includes('Color icons and rails only')],
  ['folder dialog edits the group background', js.includes('readGroupTone') && js.includes('custom.groupBg') && js.includes('custom.groupHue') && js.includes('groupToneColorOf')],
  ['group background exposes a hue strip', css.includes('.bw-hue-slider') && js.includes('bw-hue-slider')],
  ['all 21 locales label the group background', locales.split("'custom.groupBg':").length - 1 === 21 && locales.split("'custom.groupHue':").length - 1 === 21],
  ['the live preview leads the dialog body', js.includes('bw-field-preview') && js.indexOf('bw-field-preview') < js.indexOf("t('custom.colorIconRailOnly')")],
  ['the font shadow option is gone', !js.includes("t('custom.shadow')") && !js.includes('shadow: src.shadow')],
  ['the emoji picker is gone', !js.includes("t('custom.icon.emoji')") && !js.includes('bw-emoji-panel')],
  ['replay patch covers the five shipped files', (patch.match(/^--- a\//gm) || []).length === 5],
];

let failed = 0;
for (const [name, ok] of cases) {
  console.log((ok ? 'PASS ' : 'FAIL ') + name);
  if (!ok) failed += 1;
}
assert.equal(failed, 0, failed + ' customization contract check(s) failed');
