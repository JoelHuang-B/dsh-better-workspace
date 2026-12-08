# 本地维护说明

本目录是 `dsh-better-workspace@0.44.1` 的自定义 fork，自成一个包：**`dsh-better-workspace-custom`**（版本 `0.44.1-custom.N`）。它按本地 tarball 装进 profile，与上游 npm 包互不覆盖；上游包只停用、不参与运行。

两条流程要分清：

- **部署**：改源码 → 升 `version` → `bash tools/pack.sh` → 安装 tgz。
- **重建**：上游发新版时，用 pristine 重放补丁，再套身份改名，最后人工合并差异。

## 组成

- `src/index.js`：Host 半侧（行入口 + Config + title-source 注册）
- `src/client.js` / `client.styles.js` / `client.locales.js`：浏览器半侧；三处 `__ModuleLoader__.load({ id })` 必须等于包名 `dsh-better-workspace-custom`
- `cordis.patch.yml`：bundle patch，行 id 固定 `better-workspace`
- `patches/0001-better-workspace-0.44.1-custom.patch`：相对 pristine 0.44.1 的可重放补丁（5 个文件）
- `tests/`：源码契约测试
- `tools/preflight.py`：语法、测试、身份与补丁检查
- `tools/pack.sh`：跑检查、打包、打印内容与 sha256
- `tools/rename-identity.mjs`：把补丁重放出来的上游源码改成自定义包身份
- `tools/apply-rebuild.sh`：从 pristine 重放到 `src/`，只写本仓库

## 行 id 与配置

`cordis.patch.yml` 的行 id 固定为 `better-workspace`，不要改。

profile 的 `cordis.patch.yml` 以**行 id** 为键持久化整段 `styling` / `appearance` 配置，设置卡也按这个 id 取 `forms.get('better-workspace')`。改成新包名会让已有外观全部失配。包名只影响：`package.json`、`dsh.plugin.json`、`cordis.patch.yml` 的行 `name`、`src/index.js` 导出名、三个 client module id、设置卡注册的 `key`。

## 日常验证

```bash
npm test
python tools/preflight.py
```

对 pristine 和当前安装包做完整检查：

```bash
python tools/preflight.py \
  --pristine <解包后的 0.44.1 包目录> \
  --installed "$HOME/.dsh/profiles/desktop/node_modules/dsh-better-workspace-custom"
```

## 部署 / 升级

```bash
bash tools/pack.sh
```

在 Plugins 页（或 `plugin_manager`）里：

1. `remove_bundle` 旧的 `dsh-better-workspace-custom`（HMR 下同一路径/版本会被 `already-installed` 拒绝，升级必须先移除）
2. `install_bundle` 指向 `dist/dsh-better-workspace-custom-<version>.tgz`
3. 刷新页面；侧栏没变化就**完全退出所有 DSH NEXT 进程**（含托盘/后台）再启动

tgz 是 profile 的依赖，**不能删**。

## 回滚

装新版本前先备份（本仓库 `.backups/<时间戳>/` 已含迁移前的一份）：profile 的 `package.json`、`cordis.patch.yml`、`pnpm-lock.yaml`，以及整个安装包目录。回滚就是覆盖回去：

```bash
cp .backups/<ts>/package.json .backups/<ts>/cordis.patch.yml .backups/<ts>/pnpm-lock.yaml "$HOME/.dsh/profiles/desktop/"
rm -rf "$HOME/.dsh/profiles/desktop/node_modules/dsh-better-workspace-custom"
cp -r .backups/<ts>/installed-package "$HOME/.dsh/profiles/desktop/node_modules/dsh-better-workspace-custom"
```

更快的退路：在 Plugins 页重新启用上游 `dsh-better-workspace`、停用本包（行 name 会被上游 patch 改回上游包名，自定义外观仍按 `better-workspace` 生效）。

## 补丁基线

补丁按 npm `dsh-better-workspace@0.44.1` 生成，重放后必须再跑 `tools/rename-identity.mjs`，否则 module id 会指回上游包名、client 半侧加载不到。

**生成补丁必须用 `git diff`，不要用本机的 WinuxCmd `diff`**：后者会写出与实际 hunk 不符的行号（实测同一补丁 `git apply` 直接报 corrupt patch），且 `patch` 会先放过再在中段失败。做法：在 `.backups/patchgen/` 建临时 git 仓库，先提交 pristine，再用仓库里的 5 个文件覆盖，`git diff --cached --src-prefix=a/ --dst-prefix=b/ > patches/0001-better-workspace-0.44.1-custom.patch`，最后在 pristine 副本上重放、逐文件比对。上游升级不要硬套补丁：先解包新版本、重新生成补丁、重跑契约测试，再人工合并。pristine 0.44.1 的三个源文件哈希：

```
c9563199b6e4ac4591c7ed9170176759c69b8040e58b6d9f1165eede0d8540ef  src/client.js
ac1023906510d63f34bec0e93300238d76d25398ede449ae0b99a73516c28132  src/client.styles.js
e782641fb596500c99420ee8a92295447c36dc2c1de8d51b2c5b97ad2d85ead0  src/client.locales.js
```
