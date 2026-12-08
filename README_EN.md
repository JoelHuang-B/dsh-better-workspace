# dsh-better-workspace-custom

A standalone fork of the [DeepSeek Harness](https://www.npmjs.com/package/@deepseek-ai/dsh) sidebar workspace tree, based on [dsh-better-workspace](https://github.com/KannaKuron/dsh-better-workspace) 0.44.1. Installed from a local tarball, so it never collides with the upstream npm package.

[简体中文](README.md) | English

<table>
<tr>
<td width="36%" valign="top"><img src="docs/screenshots/1-workspace-tree.png" alt="Sidebar tree" width="100%"/></td>
<td width="64%" valign="top"><img src="docs/screenshots/3-appearance-dialog.png" alt="Appearance dialog" width="100%"/></td>
</tr>
</table>

## What it does

Two grouping layers: disk directories nest automatically, and a `/` in a workspace name adds a second layer; the two combine freely.

Groups take a background hue, lightness, saturation, opacity and radius. A group's folder icon follows its background hue, brighter and more saturated.

Workspaces and sessions keep their own colour, weight and icon. A single global "selected depth" slider drives every selected state, and 0% means no highlight at all.

Session rails, hover feedback, context menus, drag-and-drop ordering and grouping, batch moves, and the new-session workspace picker all follow the upstream implementation.

## Install

```bash
pnpm pack
dsh plugin --profile desktop add "$PWD"/dsh-better-workspace-custom-*.tgz
```

The tarball is a profile dependency, so keep it. To upgrade, remove the old version first, install the new one, then reload the page.

Once installed, disable the upstream `dsh-better-workspace` in the plugin list. Both use the same row id and must not be enabled together.

## Differences from upstream

Own package name and version line (`0.44.1-custom.*`), installed from a local tarball.

The row id stays `better-workspace`, and appearance is persisted per row, so switching from upstream needs no migration.

The colour model is hue-based: backgrounds and icons are described by hue plus lightness/saturation instead of exact hex values. Legacy hex values are still read.

## Development

```bash
node --check src/*.js
node --test tests/*.mjs
python tools/preflight.py --pristine ../pristine-0.44.1/package
```

Patch and rebuild workflow: [MAINTENANCE.md](MAINTENANCE.md).

## License

MIT. Original copyright belongs to the upstream author; see [LICENSE](LICENSE).
