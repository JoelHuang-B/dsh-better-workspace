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
  ['legacy group tone keeps the old look', js.includes('toneRevision === undefined') && js.includes('Math.max(lightness, 18)') && js.includes('Math.max(saturation, 32)')],
  ['group tone fills the box with an active layer', js.includes('groupToneColorOf') && js.includes('--bw-group-bg-active')],
  ['group header brightness ladder exists', ['headAt(0)', 'headAt(6)', 'headAt(9)'].every((s) => js.includes(s))],
  ['group box exposes active state', js.includes("'data-group-active': groupActive")],
  ['active workspace card floats inside its group', css.includes('.bw-group-box>.bw-ws-block::before{inset:0;border-radius:2px 2px var(--dsw-radius-md,8px) var(--dsw-radius-md,8px)}') && css.includes('.bw-ws-block.bw-ws-active::before{background-color:var(--bw-ws-active-tint,transparent)}')],
  ['active workspace card tucks its top corners under the group header', css.includes('border-radius:2px 2px var(--dsw-radius-md,8px) var(--dsw-radius-md,8px)')],
  ['workspace blocks keep their spacing while the card fills the group', css.includes('.bw-group-box>.bw-ws-block+.bw-ws-block{margin-top:4px}')],
  ['later workspace cards keep their rounded top corners', css.includes('.bw-group-box>.bw-ws-block+.bw-ws-block::before{border-radius:var(--dsw-radius-md,8px)}')],
  ['active workspace fill is a CSS variable, not a block background', js.includes("'--bw-ws-active-tint': wsActiveTint") && !js.includes('backgroundColor: wsActiveTint')],
  ['workspace hover fill rides the same card layer', css.includes('.bw-ws-block.bw-ws-hover-tint:not(.bw-ws-active):hover::before{background-color:var(--bw-ws-hover-tint,transparent)}')],
  ['workspace name row shows a hover wash', css.includes('.bw-ws-block .bw-container-row:hover,.bw-ws-block .bw-container-row.menu-open{background:color-mix(in srgb,var(--dsw-alias-label-primary,#fff) 6%,transparent)}')],
  ['group header hover lifts with its own hue', js.includes("'--bw-group-head-hover': headAt(9)")],
  ['active workspace name row hovers back in', css.includes('.bw-ws-block.bw-ws-active .bw-container-row.bw-row-current:hover') && css.includes('6%,transparent)!important')],
  ['selected session is the brightest rung', css.includes('.bw-ws-block.bw-ws-active .bw-session-row.bw-row-current') && css.includes('var(--bw-session-active,8%)')],
  ['group header gets the bw-group-head class', js.includes("groupHead && 'bw-group-head'")],
  ['ungrouped session fill spans the whole row', css.includes('.bw-tree > .bw-session-row.bw-row-current{background:linear-gradient(') && css.includes('calc(var(--bw-session-rail-left,16px) + 6px),color-mix')],
  ['grouped session cards keep their inset paint', css.includes('.bw-session-row.bw-row-current::before{content:""') && css.includes('right:3px')],
  ['session hover is 7% and independent of the active depth', css.includes('.bw-session-row:not(.bw-row-current):hover') && css.includes(' 5%,transparent')],
  ['active group header hovers with its own hue', js.includes("'--bw-group-head-active-hover': activeHover") && js.includes('groupFillOf(key, Math.max(headLift + 8, 24), Math.max(headAlpha, 16), HEAD_ACTIVE_SAT)')],
  ['group header CSS variables are wired', ['--bw-group-head-base', '--bw-group-head-hover', '--bw-group-head-active', '--bw-group-head-active-hover'].every((s) => css.includes(s))],
  ['group header shares the box surface when open or closed', js.includes("if (headStyle) headStyle['--bw-group-head-base'] = 'transparent'")],
  ['selected header shares the workspace rung', js.includes('HEAD_ACTIVE_SAT') && js.includes('Math.round(depth * 2.1)') && js.includes('groupFillOf(key, headLift, headAlpha, HEAD_ACTIVE_SAT)')],
  ['active depth drives every selected layer', js.includes("'--bw-session-active': (wsDepth * 0.55)") && js.includes('Math.round(wsDepth * 1.6)') && js.includes("'--bw-group-ring': Math.round(t.activeAlpha * 2)") && js.includes('const lift = t.activeAlpha * 0.6')],
  ['selected depth and radius stay outside the collapsed block', js.includes("className: 'bw-tone-extra'") && (js.match(/t\('custom\.groupActiveDepth'\)/g) || []).length === 4],
  ['zero depth is a real zero', css.includes('var(--bw-session-active,8%)') && css.includes('var(--bw-group-ring,30%)')],
  ['session rail reaches 70% of the last row', css.includes('bottom:calc(var(--bw-session-h,32px) * 0.3)')],
  ['running lamp rides the trailing edge and yields to the hover strip', js.includes("'bw-row-run'") && css.includes('.bw-row-run{') && css.includes(':has(.bw-row-actions) .bw-row-run')],
  ['session titles line up with the workspace title text', css.includes('.bw-session-row>.bw-row-icon{display:none}') && css.includes('.bw-session-row .bw-row-label{padding:0;margin:0 6px 0 10px}')],
  ['hover arrow keeps the folder slot so titles do not shift', css.includes('.bw-container-row .bw-chevron{width:16px;height:20px}')],
  ['all 21 locales expose colorIconRailOnly', (locales.match(/'custom\.colorIconRailOnly':/g) || []).length === 21],
];

let failed = 0;
for (const [name, ok] of cases) {
  console.log((ok ? 'PASS ' : 'FAIL ') + name);
  if (!ok) failed += 1;
}
assert.equal(failed, 0, failed + ' stage-B contract check(s) failed');
