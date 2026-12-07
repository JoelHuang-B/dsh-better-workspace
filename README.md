# dsh-better-workspace-custom

[DeepSeek Harness](https://www.npmjs.com/package/@deepseek-ai/dsh) 侧边栏工作区树的独立 fork，基于 [dsh-better-workspace](https://github.com/KannaKuron/dsh-better-workspace) 0.44.1 修改，按本地 tarball 安装，与上游 npm 包互不覆盖。

简体中文 | [English](README_EN.md)

<table>
<tr>
<td width="36%" valign="top"><img src="docs/screenshots/1-workspace-tree.png" alt="侧边栏层级树" width="100%"/></td>
<td width="64%" valign="top"><img src="docs/screenshots/3-appearance-dialog.png" alt="自定义外观弹窗" width="100%"/></td>
</tr>
</table>

## 功能

两层分组：磁盘目录自动嵌套，工作区名称里的 `/` 再分一层，两者正交组合。

分组可设背景色相、明度、纯度、透明度、圆角；分组图标自动跟随背景色相，更亮更纯。

工作区与会话的颜色、字重、图标可单独设置；「背景选中行深浅（全局）」一个滑杆控制所有选中态，0% 即完全不发亮。

会话竖线、悬停反馈、右键菜单、拖拽排序与分组、批量移动会话、新会话页的工作区选择器，均沿用上游实现。

## 安装

```bash
pnpm pack
dsh plugin --profile desktop add "$PWD"/dsh-better-workspace-custom-*.tgz
```

tgz 是 profile 的依赖，装完不能删。升级先移除旧版再装新版，然后刷新页面。

装好后在插件列表停用上游 `dsh-better-workspace`，两者行 id 相同，不要同时启用。

## 与上游的差异

包名与版本独立（`0.44.1-custom.*`），安装方式改为本地 tarball。

行 id 仍是 `better-workspace`，外观配置以行为键持久化，从上游切换过来无需迁移。

外观模型改为色相体系：背景与图标按色相 + 明度/纯度调色，不再存精确色值；旧 hex 值仍可读取。

## 开发

```bash
node --check src/*.js
node --test tests/*.mjs
python tools/preflight.py --pristine ../pristine-0.44.1/package
```

补丁与重建流程见 [MAINTENANCE.md](MAINTENANCE.md)。

## 许可

MIT。原始版权归 upstream 作者所有，见 [LICENSE](LICENSE)。
