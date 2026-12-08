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
const dialogStart = js.indexOf('function CustomizeDialog');
const dialogBody = js.indexOf("E('div', { className: 'bw-modal-body' }", dialogStart);
const previewAt = js.indexOf('bw-field-preview', dialogStart);

const cases = [
  ['icon/rail colouring is permanent (no switch in the dialog)', !js.includes("t('custom.colorIconRailOnly')") && !js.includes('onColorIconRailOnlyChange') && js.includes("style['--bw-rail-color'] = color")],
  ['row styles publish icon and rail variables', js.includes('--bw-icon-color') && js.includes('--bw-rail-color')],
  ['session rail CSS is present', css.includes('.bw-session-body::before') && css.includes('--bw-session-rail-left')],
  ['glow/stroke implementation is gone', !/(STROKE_MAX|STROKE_PRESETS|GLOW_MAX|strokeStyleOf|previewStroke|bw-glow-row|bw-glow-value|bw-swatch-wide)/.test(js) && !/(bw-glow-row|bw-glow-value|bw-swatch-wide)/.test(css)],
  ['21 locales carry the text colour field', (locales.match(/'custom\.textColor':/g) || []).length === 21 && js.includes("t('custom.textColor')")],
  ['both READMEs document the permanent icon colouring and text colour', readme.includes('文字颜色') && readmeEn.includes('text color')],
  ['folder dialog edits the group background', js.includes('readGroupTone') && js.includes('custom.groupBg') && js.includes('custom.groupHue') && js.includes('groupToneColorOf')],
  ['group background exposes a hue strip', css.includes('.bw-hue-slider') && js.includes('bw-hue-slider')],
  ['all 21 locales label the group background', locales.split("'custom.groupBg':").length - 1 === 21 && locales.split("'custom.groupHue':").length - 1 === 21],
  ['text colour rides the hue tone model', js.includes('textColorOf') && js.includes('textHue') && js.includes('textLightness') && js.includes('textSaturation')],
  ['text tone sliders collapse behind a toggle', js.includes('bw-more-toggle') && js.includes('setTextOpen') && js.includes("t('custom.more')")],
  ['group tone sliders collapse behind a toggle', js.includes('setToneOpen') && js.includes("t('custom.less')")],
  ['21 locales carry the text tone and disclosure labels', (locales.match(/'custom\.textHue':/g) || []).length === 21 && (locales.match(/'custom\.more':/g) || []).length === 21 && (locales.match(/'custom\.less':/g) || []).length === 21],
  ['the live preview leads the dialog body', previewAt > dialogBody && previewAt - dialogBody < 500],
  ['the preview shows the session rail', js.includes('bw-preview-rail') && css.includes('.bw-preview-rail') && js.includes('--bw-preview-rail-color')],
  ['the font shadow option is gone', !js.includes("t('custom.shadow')") && !js.includes('shadow: src.shadow')],
  ['every appearance field sits in its own card', css.includes('.bw-field-card{') && (js.match(/bw-field bw-field-card/g) || []).length >= 4 && js.includes('bw-group-tone bw-field-card')],
  ['the quick-swatch palette is gone', !js.includes('SWATCHES.map') && !css.includes('.bw-swatch')],
  ['the emoji picker is gone', !js.includes("t('custom.icon.emoji')") && !js.includes('bw-emoji-panel')],
  ['the follow-global toggle lives inside the disclosure', js.indexOf("bw-tone-more") < js.indexOf("custom.groupFollow") && !js.includes("custom.groupFollow.hint")],
  ['both hue rows label the value with degrees', (js.match(/t\('custom\.groupHue'\) \+ ' ' \+ hueShown/g) || []).length === 1 && js.includes("t('custom.groupHue') + ' ' + (textHue === null ? 0 : textHue) + '°'") && css.includes('.bw-hue-value{width:64px;min-width:64px;text-align:left}')],
  ['font weight falls back per kind', js.includes("kind === 'folder' ? 700 : kind === 'workspace' ? 600") && js.includes('dsh.betterWorkspace.fontDefaults.v1')],
  ['a session preview shows the title only', js.includes('isSessionPreview') && js.includes("isSessionPreview ? null : E('span', { className: 'bw-preview-icon'")],
  ['replay patch covers the five shipped files', (patch.match(/^--- a\//gm) || []).length === 5],
];

let failed = 0;
for (const [name, ok] of cases) {
  console.log((ok ? 'PASS ' : 'FAIL ') + name);
  if (!ok) failed += 1;
}
assert.equal(failed, 0, failed + ' customization contract check(s) failed');
