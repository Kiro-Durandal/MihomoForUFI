## RC2.4.1

- 完整包更新到 Mihomo v1.19.34。全新安装模板使用 MetaCubeXD v1.278.1。
- 精简内核状态读取和配置应用中的重复操作。折叠主页面板时释放 MetaCubeXD 页面。
- 优先批量安装 IPv4/IPv6 防火墙规则，保留旧固件的逐条安装路径。已核实的游戏 UDP 端点可按需交给 Android 原生转发。

在 UFI-Tools 停用旧 JS，导入本页的 RC2.4.1 JS 后打开 MiCatty，即可使用 GitHub 在线安装。离线安装请同时选择本页的 `release-manifest.json` 和对应包。

全新安装或同时换核使用 `*-arm64.tar`。仅升级管理脚本使用 `*-upgrade.tar`，并取消“同时升级 Mihomo 内核”。升级沿用设备现有配置。
