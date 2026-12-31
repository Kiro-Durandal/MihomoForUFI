## RC2.7 签名与维护

设备端脚本与发布清单使用不同的签名上下文。固定入口是信任起点，应从可信渠道获取。Web 管理页仍拥有 Root 能力，请仅在可信设备和网络中使用。页面上的其他插件可能读取订阅输入框和密钥，遮挡仅防止旁观。

本地构建使用当前 Windows 用户的 DPAPI 加密保存 Ed25519 私钥，位于源码目录外的 `../.micatty-tools/micatty-ed25519.dpapi`。保留原密钥和 `frontend/public.hex`，禁止将私钥提交到仓库或分发。签名只在本机完成。发布工作流使用 .github/release-signatures.json 和已提交的公钥核对前端和发布清单，再比对 .github/assets-rc2.7.sha256 中的全部附件。更换密钥后旧入口无法验证新版。仅发布前端补丁时应同步递增 `frontend/revision.txt`，并以新发布标签和对应签名清单分发。升级包内前后端均取自同次构建。

# Security

## Sensitive data

This project must not receive or publish personal Mihomo configurations,
subscription URLs, proxy credentials, UUIDs, passwords, private keys, provider
caches, logs, cache databases or unreviewed diagnostic reports.

The public template intentionally contains the requested first-install
controller secret `123456`. This is not a private release credential, but it is
not suitable for continued use: the controller listens on all interfaces, so
users should replace it with a long random value after installation.

The manager's uninstall action is intentionally destructive. After one explicit
confirmation it permanently removes the backend configuration, provider cache,
logs and backups. It validates the exact backend path, refuses symlink targets
and aborts if the Mihomo process or owned firewall chains remain active.

The diagnostic export feature was removed. Review and redact logs/configs
manually before sharing; ordinary Mihomo and boot logs are not redacted.
Canceling the local config editor does not upload or save the config.

## Installation trust boundary

- The UFI-Tools script runs Root commands on compatible Android devices.
- The loader checks signed metadata against its embedded verification key and supported schema.
- Release packages are checked for exact byte size and SHA-256 before extraction.
- The entry embeds initial package digests. Update discovery verifies the detached signature before using the signed version and GitHub Release asset URLs.
- TLS verification and checksum verification must never be disabled as a fix.
- A compromised GitHub repository or imported JS remains inside the Root trust
  boundary; users should obtain releases from the expected repository owner.

## Reporting

Use the repository's private security-advisory form:

https://github.com/Kiro-Durandal/MihomoForUFI/security/advisories/new

Ordinary bugs may be reported in public issues, but do not disclose live
subscription tokens, node credentials, controller secrets or unredacted logs.
