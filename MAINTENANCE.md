# 本地维护说明

这是 `dsh-better-workspace` 0.44.1 的重建 fork。插件更新会覆盖 `node_modules` 里的安装包，因此所有改动都以**相对 pristine 0.44.1 的补丁**保存。

## 组成

- `src/client.js`、`src/client.styles.js`、`src/client.locales.js`：运行时代码
- `patches/0001-better-workspace-0.44.1-custom.patch`：对 pristine 0.44.1 的可重放补丁（5 个文件）
- `tests/`：源码契约测试
- `tools/preflight.py`：语法、测试、功能与补丁检查
- `tools/apply-rebuild.sh`：备份并安装到 DSH 的脚本

## 日常验证

```bash
npm test
python tools/preflight.py
```

对 pristine 包和当前安装包做完整检查：

```bash
python tools/preflight.py \
  --pristine <解包后的 0.44.1 包目录> \
  --installed "$HOME/.dsh/profiles/desktop/node_modules/dsh-better-workspace"
```

## 重新安装

```bash
bash tools/apply-rebuild.sh
# 或指定目标
bash tools/apply-rebuild.sh /path/to/dsh-better-workspace
```

脚本会：

1. 校验目标是 `dsh-better-workspace@0.44.1`
2. 先 `patch --dry-run`
3. 整包备份为 `<target>.installed-backup-<timestamp>`
4. 应用补丁并跑三个 `node --check`

安装后必须**完全退出所有 DSH NEXT 进程**（包括托盘/后台）再启动；刷新页面不会重建插件 bundle。

## 回滚

```bash
rm -rf "<target>"
mv "<target>.installed-backup-<timestamp>" "<target>"
```

## 补丁基线

补丁按 npm `dsh-better-workspace@0.44.1` 生成。升级插件版本后不要硬套；先解包新版本，重新基于它生成补丁并重跑契约测试。pristine 0.44.1 的三个源文件哈希：

```
c9563199b6e4ac4591c7ed9170176759c69b8040e58b6d9f1165eede0d8540ef  src/client.js
ac1023906510d63f34bec0e93300238d76d25398ede449ae0b99a73516c28132  src/client.styles.js
e782641fb596500c99420ee8a92295447c36dc2c1de8d51b2c5b97ad2d85ead0  src/client.locales.js
```
