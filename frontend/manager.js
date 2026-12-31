// Mihomo UFI-Tools Device Manager Beta 2.6-RC2.7
// Official-style manager button + persistent collapsible MetaCubeXD dock.
// No shell calls on page load. The dock releases MetaCubeXD when folded.
// All write operations are delegated to a fixed-action backend with a global lock.
(async (HOST) => {
  'use strict';

  const PLUGIN_VERSION = '2.6-RC2.7';
  const BACKEND_VERSION = '2.6-rc2.7';
  const RELEASE_TAG = 'v2.6-rc2.7';
  const BACKEND = '/data/f50-mihomo/scripts/ufi-backend.sh';
  // Generated after the two TARs are finalized.
  const EMBEDDED_RELEASE = HOST.release;
  const MAX_RELEASE_BYTES = 128 * 1024 * 1024;
  const MODAL_NAME = 'mi_mihomo_manager_v26';
  const BUTTON_ID = 'mi_mihomo_manager_btn_v26';
  const BUTTON_LABEL = 'MiCatty';
  const UPLOAD_ROOT = '/data/data/com.minikano.f50_sms/files/';
  const XD_DOCK_ID = 'mi_mihomo_xd_dock_v26';

  const existingButton = document.getElementById(BUTTON_ID);
  if (existingButton) {
    existingButton.textContent = BUTTON_LABEL;
    return;
  }

  const findActionsContainer = () => {
    const existing = document.querySelector('.actions-buttons');
    if (existing) return existing;
    return new Promise((resolve) => {
      const observer = new MutationObserver(() => {
        const container = document.querySelector('.actions-buttons');
        if (container) finish(container);
      });
      const finish = (container) => {
        clearTimeout(timer);
        observer.disconnect();
        resolve(container);
      };
      const timer = setTimeout(() => finish(null), 20000);
      observer.observe(document, { childList: true, subtree: true });
    });
  };

  const escapeHtml = (value = '') =>
    String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');

  const shellQuote = (value = '') =>
    "'" + String(value).replace(/'/g, "'\"'\"'") + "'";

  const redactInstallOutput = (value, subscriptionUrl = '') => {
    let output = String(value || '');
    if (subscriptionUrl) output = output.replaceAll(subscriptionUrl, '[订阅链接已隐藏]');
    return output.replace(/https?:\/\/[^\s"'<>]+/gi, '[URL 已隐藏]');
  };

  const parseKeyValue = (text) => {
    const output = {};
    for (const line of String(text || '').split(/\r?\n/)) {
      const index = line.indexOf('=');
      if (index <= 0) continue;
      output[line.slice(0, index)] = line.slice(index + 1);
    }
    return output;
  };

  const formatBytes = (value) => {
    const bytes = Number(value);
    if (!Number.isFinite(bytes) || bytes < 0) return '未知';
    if (bytes < 1024) return `${bytes} B`;
    const units = ['KB', 'MB', 'GB'];
    let size = bytes;
    let unit = -1;
    do { size /= 1024; unit++; } while (size >= 1024 && unit < units.length - 1);
    return `${size.toFixed(size >= 100 ? 0 : size >= 10 ? 1 : 2)} ${units[unit]}`;
  };

  const downloadText = (filename, text, mime = 'text/plain;charset=utf-8') => {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const configFilename = (date = new Date()) => {
    const pad = (value) => String(value).padStart(2, '0');
    return `MiConfig-${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}${pad(date.getHours())}${pad(date.getMinutes())}.yaml`;
  };

  let lastBackendState = null;

  const rootEnabled = async () => {
    try {
      if (typeof checkAdvancedFunc === 'function') {
        return Boolean(await checkAdvancedFunc());
      }
      const res = await runShellWithRoot('whoami', 15000);
      return Boolean(res?.content?.includes('root'));
    } catch (_) {
      return false;
    }
  };

  const ensureBackend = async () => {
    const res = await runShellWithRoot(
      `if [ -f ${shellQuote(BACKEND)} ]; then sh ${shellQuote(BACKEND)} status 2>/dev/null || echo status_error=1; elif [ -d /data/f50-mihomo ]; then echo installed=damaged; else echo installed=0; fi`,
      25000,
    );
    const output = String(res?.content || '');
    updateControllerPortFromStatus(output);
    const state = parseKeyValue(output);
    if (!res?.success || state.status_error || !['0','1','damaged'].includes(state.installed) ||
        (state.installed==='1' && !state.backend)) throw Error('设备状态读取失败，请检查连接和后端后重试。已暂停安装。');
    if (state.installed==='0' && state.backend) state.installed='damaged';
    lastBackendState = state;
    return {
      ready: state.backend === BACKEND_VERSION && state.installed === '1',
      output,
      state,
    };
  };

  const hasCompleteInstall = async () => {
    const state = lastBackendState || (await ensureBackend()).state;
    return state.installed === '1';
  };

  const validateReleaseManifest = (input) => {
    const manifest = input && typeof input === 'object' ? input : {};
    const RELEASE_TAG = 'v'+String(manifest.version).toLowerCase();
    if (manifest.schema !== 1 || !/^\d+\.\d+(?:\.\d+)?(?:-rc\d+(?:\.\d+)*)?$/.test(RELEASE_TAG.slice(1)) ||
        !/^\d+\.\d+(?:\.\d+)?(?:-rc\d+(?:\.\d+)*)?$/.test(manifest.backend) || !/^v\d+\.\d+\.\d+$/.test(manifest.core) ||
        manifest.loader!==1 || !['beta','stable'].includes(manifest.channel) ||
        !/^[a-f0-9]{64}$/.test(manifest.frontend?.sha256) || manifest.frontend.name!=='frontend.js' ||
        !Number.isSafeInteger(manifest.frontend.bytes) || manifest.frontend.bytes<1 || manifest.frontend.bytes>1048576 ||
        !Number.isSafeInteger(manifest.frontend.revision) || manifest.frontend.revision<1) {
      throw new Error(`发布清单与插件版本不匹配（需要 ${PLUGIN_VERSION}）`);
    }

    const pkg = manifest.package || {};
    let packageUrl;
    try { packageUrl = new URL(String(pkg.url || '')); }
    catch (_) { throw new Error('发布包 URL 无效'); }
    if (packageUrl.protocol !== 'https:' || packageUrl.host !== 'github.com') {
      throw new Error('发布包必须使用 GitHub HTTPS Release URL');
    }
    if (!packageUrl.pathname.includes(`/releases/download/${RELEASE_TAG}/`)) {
      throw new Error(`发布包必须固定到不可变标签 ${RELEASE_TAG}`);
    }
    if (!/^[a-f0-9]{64}$/.test(String(pkg.sha256 || ''))) throw new Error('发布包 SHA-256 无效');
    if (!/^[A-Za-z0-9._-]+\.tar$/.test(String(pkg.name || ''))) throw new Error('发布包文件名无效');
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(String(pkg.root_dir || ''))) throw new Error('发布包根目录无效');
    const expectedPath = `/Kiro-Durandal/MihomoForUFI/releases/download/${RELEASE_TAG}/${pkg.name}`;
    if (packageUrl.pathname !== expectedPath || packageUrl.username || packageUrl.password || packageUrl.search || packageUrl.hash) {
      throw new Error('发布包 URL 与固定仓库、标签或文件名不一致');
    }
    const bytes = Number(pkg.bytes);
    if (!Number.isSafeInteger(bytes) || bytes <= 0 || bytes > MAX_RELEASE_BYTES) {
      throw new Error('发布包大小字段无效或超过 128 MB');
    }
    return {
      schema: 1,
      version: manifest.version, backend: manifest.backend, frontend:manifest.frontend, channel:manifest.channel,
      core: manifest.core,
      ...(manifest.upgrade_package ? { upgrade_package: validateReleaseManifest({ ...manifest, package: manifest.upgrade_package, upgrade_package: undefined }).package } : {}),
      package: {
        url: String(pkg.url),
        sha256: String(pkg.sha256),
        name: String(pkg.name),
        root_dir: String(pkg.root_dir),
        bytes,
      },
    };
  };

  const selectInstallPackage = (manifest, upgrading) =>
    upgrading && manifest.upgrade_package ? { ...manifest, package: manifest.upgrade_package } : manifest;

  const coreVersion = (line) => String(line || '').match(/\bv?(\d+\.\d+\.\d+)\b/i)?.[1] || '';
  const recommendCore = (current, target) => {
    const before = coreVersion(current), after = coreVersion(target);
    if (!before || !after) return false;
    const parts = before.split('.').map(Number);
    for (const [i, version] of after.split('.').map(Number).entries()) {
      if (parts[i] !== version) return parts[i] < version;
    }
    return false;
  };

  // A progress read may finish after curl. Discard it on completion or retry.
  const upgradeProxyPort = async () => {
    const { state } = await ensureBackend();
    if (state.running !== '1') return 0;
    if (state.ports_verified === '1') return Number(state.mixed_port);
    // Older managers did not report their listener PID. Only use their
    // default endpoint if ss explicitly attributes it to the same process.
    if (state.ports_verified !== undefined || !/^[1-9]\d*$/.test(state.pid || '')) return 0;
    const result = await runShellWithRoot("ss -lntp 2>/dev/null", 8000);
    if (!result?.success) return 0;
    const rows = String(result.content || '').split(/\r?\n/).filter(row =>
      /^(?:tcp\s+)?LISTEN\s+\d+\s+\d+\s+127\.0\.0\.1:7892\s+/.test(row.trim()));
    return rows.length === 1 && new RegExp(`\\bpid=${state.pid}(?:,|\\))`).test(rows[0]) ? 7892 : 0;
  };

  const downloadRelease = async (pkg, path, proxyPort, onProgress, cancelled = () => false) => {
    const curl = '/data/data/com.minikano.f50_sms/files/curl';
    const verified = Number.isInteger(proxyPort) && proxyPort >= 1 && proxyPort <= 65535;
    const routes = verified ? [true, false, false] : [false, false];
    const failures = [];
    for (const [index, viaProxy] of routes.entries()) {
      if (cancelled()) throw Error('下载已取消');
      const route = viaProxy ? `--proxy ${shellQuote('http://127.0.0.1:' + proxyPort)} --noproxy ''` : "--noproxy '*'";
      const label = viaProxy ? `本机代理 ${proxyPort}` : '直连';
      const title = `GitHub · ${label}（${index + 1}/${routes.length}）`;
      const marker = `__MI_FETCH_${Date.now()}_${++backendCallSequence}__`;
      const command = String.raw`
exec 2>&1
P=${shellQuote(path)}
: > "$P" || exit 1
code=$(${shellQuote(curl)} -q --fail --silent --location --proto '=https' --proto-redir '=https' --tlsv1.2 ${route} --connect-timeout 10 --max-time 65 --speed-limit 1024 --speed-time 25 --max-filesize ${pkg.bytes} --output "$P" -w '%{http_code}' ${shellQuote(pkg.url)})
rc=$?
if [ "$rc" -eq 0 ]; then
  bytes=$(stat -c %s "$P" 2>/dev/null || wc -c < "$P")
  if [ "$bytes" != ${pkg.bytes} ]; then rc=101
  else
    if command -v sha256sum >/dev/null 2>&1; then hash=$(sha256sum < "$P")
    else hash=$(toybox sha256sum < "$P"); fi
    [ "$(printf '%s' "$hash" | awk '{print $1}')" = '${pkg.sha256}' ] || rc=102
  fi
fi
printf '\n${marker}=%s:%s\n' "$rc" "$code"
`;
      let done = false, timer;
      const progress = async () => {
        try {
          const status = await runShellWithRoot(`stat -c %s ${shellQuote(path)} 2>/dev/null`, 4500);
          const bytes = Number(String(status?.content || '').trim());
          if (!done && status?.success && Number.isSafeInteger(bytes) && bytes > 0 && bytes <= pkg.bytes) {
            const percent = Math.min(99, Math.floor(bytes * 100 / pkg.bytes));
            onProgress(`${title} · ${percent}%\n${formatBytes(bytes)} / ${formatBytes(pkg.bytes)}`, percent);
          }
        } catch (_) { /* progress is optional, curl exit and hash are mandatory */ }
        if (!done) timer = setTimeout(progress, 1500);
      };
      onProgress(`${title} · 正在下载 ${formatBytes(pkg.bytes)}……`, 0);
      timer = setTimeout(progress, 1200);
      let response;
      try { response = await runShellWithRoot(command, 85000); }
      finally { done = true; clearTimeout(timer); }
      const receipt = String(response?.content || '').match(new RegExp(`${marker}=(\\d+):(\\d*)\\s*$`));
      if (!response?.success || !receipt) throw new Error('未收到设备下载回执，已停止安装。请检查设备连接和 UFI curl。');
      if (cancelled()) throw Error('下载已取消，未执行安装');
      const [, rc, http] = receipt;
      if (rc === '0') {
        onProgress(`${title} · 已完成下载并核对 SHA-256`, 100);
        return;
      }
      const reason = rc === '101' ? '大小不一致' : rc === '102' ? 'SHA-256 不一致'
        : rc === '22' ? `HTTP ${http}` : `curl ${rc}`;
      failures.push(`${label}：${reason}`);
      if (http === '404' && index >= 1) break;
      if (index >= 1 && index + 1 < routes.length) await new Promise(resolve => setTimeout(resolve, 1000));
    }
    const hint = failures.some(x => x.includes('404')) ? '请检查该版本是否已发布。' : '';
    throw new Error(`未获取到通过校验的 GitHub 安装包。${hint}可改选本地 ${pkg.name}。\n${failures.join('\n')}`);
  };

  const runReleaseInstaller = async (manifest, packageFile = null, onProgress = () => {}, updateCore = false, proxyPort = 0, cancelled = () => false, randomSecret=false) => {
    if (packageFile) {
      if (packageFile.name !== manifest.package.name) throw new Error('发布包文件名与清单不一致');
      if (packageFile.size !== manifest.package.bytes) throw new Error('发布包大小与清单不一致');
    }

    let packagePath = '';
    const transferStarted = Date.now();
    try {
      if (packageFile) {
        onProgress('正在上传本地安装包……');
        packagePath = await uploadFileToUfi(packageFile);
      } else {
        const allocated = await runShellWithRoot(
          'mktemp /data/local/tmp/mi-mihomo-rc27-package.XXXXXX', 15000,
        );
        const pathMatch = String(allocated?.content || '').match(/(?:^|\n)(\/data\/local\/tmp\/mi-mihomo-rc27-package\.[A-Za-z0-9._-]+)(?:\r?\n|$)/);
        if (!allocated?.success || !pathMatch) {
          throw new Error(`设备无法创建临时下载文件：${redactInstallOutput(allocated?.content || '无输出')}`);
        }
        packagePath = pathMatch[1];
        await downloadRelease(manifest.package, packagePath, proxyPort, onProgress, cancelled);
        if (cancelled()) throw Error("下载已取消");
      }
      const transferSeconds = ((Date.now() - transferStarted) / 1000).toFixed(1);
      onProgress(`发布包已取得（传输 ${transferSeconds} 秒）；正在校验大小与 SHA-256 并安装……`);
      const installStarted = Date.now();
      const command = String.raw`
exec 2>&1
PACKAGE=${shellQuote(packagePath)}
STAGE=/data/local/tmp/mi-mihomo-rc27-install-$$
cleanup() { rm -rf "$STAGE"; }
trap cleanup EXIT
trap 'exit 129' HUP
trap 'exit 130' INT
trap 'exit 143' TERM
EXPECTED=${shellQuote(manifest.package.sha256)}
EXPECTED_BYTES=${manifest.package.bytes}
ROOT_DIR=${shellQuote(manifest.package.root_dir)}
B=$(stat -c %s "$PACKAGE" 2>/dev/null || wc -c < "$PACKAGE")
[ "$B" = "$EXPECTED_BYTES" ] || { echo 'ERROR: 发布包字节数与清单不一致'; exit 1; }
mkdir "$STAGE" || exit 1
if command -v sha256sum >/dev/null 2>&1; then
  ACTUAL=$(sha256sum "$PACKAGE" | awk '{print $1}')
elif toybox sha256sum /dev/null >/dev/null 2>&1; then
  ACTUAL=$(toybox sha256sum "$PACKAGE" | awk '{print $1}')
else
  echo 'ERROR: 设备缺少 SHA-256 校验工具' >&2
  exit 1
fi
[ "$ACTUAL" = "$EXPECTED" ] || { echo 'ERROR: 发布包 SHA-256 不匹配' >&2; exit 1; }
archive() {
  if command -v tar >/dev/null 2>&1; then tar "$@"; else toybox tar "$@"; fi
}
CONTENTS=$(archive -tf "$PACKAGE") || exit 1
DETAILS=$(archive -tvf "$PACKAGE") || exit 1
printf '%s\n' "$CONTENTS" | awk -v root="$ROOT_DIR" '
  {
    path=$0
    sub(/^\.\//, "", path)
    if (path ~ /^\// || path ~ /(^|\/)\.\.(\/|$)/ || (path != root && index(path, root "/") != 1)) bad=1
  }
  END { exit bad ? 1 : 0 }
' || { echo 'ERROR: 发布包含越界路径' >&2; exit 1; }
printf '%s\n' "$DETAILS" | awk '$1 ~ /^[lh]/ { bad=1 } END { exit bad ? 1 : 0 }' || {
  echo 'ERROR: 发布包不允许包含符号链接或硬链接' >&2
  exit 1
}
archive -xf "$PACKAGE" -C "$STAGE" || exit 1
[ -z "$(find "$STAGE" -type l -print -quit 2>/dev/null)" ] || { echo 'ERROR: 解包结果包含符号链接' >&2; exit 1; }
[ -f "$STAGE/$ROOT_DIR/install.sh" ] || { echo 'ERROR: 发布包缺少 install.sh' >&2; exit 1; }
printf '${manifest.version} 发布包已校验并解包；开始执行 install.sh\n'
sh "$STAGE/$ROOT_DIR/install.sh" ${updateCore ? '--update-core' : randomSecret ? '--random-secret' : ''}
INSTALL_EXIT=$?
printf '\n__MI_RC2_INSTALL_EXIT__=%s\n' "$INSTALL_EXIT"
exit "$INSTALL_EXIT"
`;
      const result = await runShellWithRoot(command, 300000);
      const rawOutput = String(result?.content || '');
      const exitMatch = rawOutput.match(/(?:^|\n)__MI_RC2_INSTALL_EXIT__=(\d+)(?:\r?\n|$)/);
      const installOutput = rawOutput.replace(/(?:^|\n)__MI_RC2_INSTALL_EXIT__=\d+(?:\r?\n|$)/, '\n').trim();
      if (!result?.success || !exitMatch || exitMatch[1] !== '0') {
        const exitDetail = exitMatch ? `退出码 ${exitMatch[1]}` : '未到达安装完成标记';
        throw new Error(`${manifest.version} 安装未完成（${exitDetail}）。\n${installOutput || '设备未返回安装输出'}`);
      }
      const installSeconds = ((Date.now() - installStarted) / 1000).toFixed(1);
      return `${installOutput}\n耗时：发布包传输 ${transferSeconds} 秒；校验与安装 ${installSeconds} 秒。`;
    } finally {
      if (packagePath) {
        const cleanupCommand = `rm -f ${shellQuote(packagePath)}`;
        try { await runShellWithRoot(cleanupCommand, 15000); } catch (_) { /* best effort */ }
      }
    }
  };

  const ACTIONS = new Set([
    'status', 'health', 'controller-info', 'stop', 'restart',
    'boot-enable', 'boot-disable',
    'config-read', 'config-apply',
    'boot-log', 'mihomo-log',
    'provider-status', 'uninstall', 'frontend-apply', 'rollback', 'hotspot-set',
  ]);

  let backendCallSequence = 0;
  //: A text shell bridge can silently turn CRLF into LF. Escape CR and
  // '%' on the device, with both ends framed so whitespace survives trim().
  // Append the receipt BEFORE awk to preserve even a missing final newline.
  const readConfigExact = async (marker, timeout) => {
    const command = [
      `printf '%s' '${marker}BEGIN';`,
      `{ sh ${shellQuote(BACKEND)} 'config-read' 2>/dev/null; mi_rc=$?; mi_sha=;`,
      `if [ "$mi_rc" = 0 ]; then`,
      `if command -v sha256sum >/dev/null 2>&1; then mi_sum=sha256sum; else mi_sum='toybox sha256sum'; fi;`,
      `mi_sha=$($mi_sum < /data/f50-mihomo/config/config.yaml 2>/dev/null) || mi_sha=; fi;`,
      `printf '${marker}=%s:%s\\n' "$mi_rc" "\${mi_sha%% *}";`,
      `} | LC_ALL=C awk -v BINMODE=3 '{gsub(/%/,"%25"); gsub(/\\r/,"%0D"); print}'`,
    ].join(' ');
    const response = await runShellWithRoot(command, timeout);
    if (!response?.success) throw new Error('配置读取失败，请检查设备连接。');
    const framed = String(response.content || '').replace(/\r\n/g, '\n').trim();
    const prefix = marker + 'BEGIN';
    const receipt = framed.match(new RegExp(`${marker}=(\\d+):([0-9a-f]{64})?$`));
    if (!framed.startsWith(prefix) || !receipt) throw new Error('配置读取回执不完整，请重新打开窗口。');
    if (receipt[1] !== '0') throw new Error('读取配置失败，请检查配置是否存在且不超过 3 MB。');
    if (!receipt[2]) throw new Error('设备未能计算配置 SHA-256，已停止操作。');
    const text = framed.slice(prefix.length, receipt.index).replace(/%0D/g, '\r').replace(/%25/g, '%');
    if (await configFileSha256(new Blob([text])) !== receipt[2]) {
      throw new Error('配置读取校验不一致，文件可能已变化或传输不完整。请重新打开窗口。');
    }
    return text;
  };

  const runBackend = async (action, args = [], timeout = 120000) => {
    if (!ACTIONS.has(action)) throw new Error('前端请求了不受支持的后端动作');
    const safeArgs = args.map((item) => shellQuote(String(item))).join(' ');
    // UFI success only means that /root_shell returned a result, not exit 0.
    // A unique final receipt also detects missing/truncated or stale responses.
    const marker = `__MI_BACKEND_EXIT_${Date.now()}_${++backendCallSequence}__`;
    if (action === 'config-read') return readConfigExact(marker, timeout);
    const command = `sh ${shellQuote(BACKEND)} ${shellQuote(action)}${safeArgs ? ` ${safeArgs}` : ''} 2>&1; mi_backend_rc=$?; printf '\\n${marker}=%s\\n' "$mi_backend_rc"`;
    const res = await runShellWithRoot(command, timeout);
    if (!res?.success) {
      throw new Error(String(res?.content || '后端命令执行失败').trim());
    }
    const raw = String(res.content || '');
    const receipt = raw.match(new RegExp(`(?:\\r?\\n)?${marker}=(\\d+)\\s*$`));
    if (!receipt) throw new Error('未收到后端完成回执，无法确认操作结果；请刷新状态，勿将此提示视为成功');
    const output = raw.slice(0, receipt.index);
    if (Number(receipt[1]) !== 0) {
      throw new Error(output.trim() || `后端操作失败（退出码 ${receipt[1]}）`);
    }
    return output;
  };

  const getLanIp = () =>
    (window.UFI_DATA && window.UFI_DATA.lan_ipaddr) || '192.168.0.1';

  let controllerPort = null;
  let controllerAddress = '';
  let xdDock = null;
  const updateControllerPortFromStatus = (status, updateFrame = true) => {
    const data = typeof status === 'string' ? parseKeyValue(status) : (status || {});
    const port = Number(data.controller_port);
    if (!Number.isInteger(port) || port < 1 || port > 65535) return false;
    const changed = controllerPort !== port || Boolean(data.controller_address && controllerAddress !== data.controller_address);
    controllerPort = port;
    if (data.controller_address) controllerAddress = String(data.controller_address);
    if (changed && updateFrame && xdDock?.open) {
      xdDock.frame.src = getXdUrl(true);
    }
    return true;
  };

  const refreshControllerPort = async () => {
    let output;
    try { output = await runBackend('controller-info', [], 15000); }
    catch (error) {
      // Older backends can still serve the dock during migration.
      if (!String(error.message).includes('不支持的动作')) throw error;
      output = await runBackend('status', [], 25000);
    }
    if (!updateControllerPortFromStatus(output, false)) {
      throw new Error('无法从现有 config.yaml 读取 external-controller TCP 端口');
    }
    return output;
  };

  const formatUrlHost = (host) => {
    const value = String(host || '').trim().replace(/^\[|\]$/g, '');
    return value.includes(':') ? `[${value}]` : value;
  };

  const getXdUrl = (cacheBust = false) =>
    `http://${formatUrlHost(controllerAddress && !/^(0\.0\.0\.0|\[::\]):/.test(controllerAddress) ? controllerAddress.slice(0, controllerAddress.lastIndexOf(':')) : getLanIp())}:${controllerPort || 9099}/ui/${cacheBust ? `?t=${Date.now()}` : ''}`;

  const uploadFileToUfi = async (file, uploadName = file.name) => {
    const formData = new FormData();
    formData.append('file', file, uploadName);
    const response = await fetch(`${KANO_baseURL}/upload_img`, {
      method: 'POST',
      headers: common_headers,
      body: formData,
    });
    let result;
    try { result = await response.json(); }
    catch (_) { throw new Error(`上传接口返回了非 JSON 响应（HTTP ${response.status}）`); }
    if (!response.ok) throw new Error(result?.error || `上传失败（HTTP ${response.status}）`);
    if (!result?.url) throw new Error(result?.error || '上传失败');

    const relativePath = String(result.url).replace(/^\/+/, '');
    if (!/^uploads\/[A-Za-z0-9._-]+$/.test(relativePath)) {
      throw new Error('UFI-Tools 返回了异常上传路径');
    }
    return `${UPLOAD_ROOT}${relativePath}`;
  };

  // Hash the actual file bytes, not decoded YAML (preserves BOM/CRLF/UTF-8).
  // HTTP UFI pages may lack Web Crypto, so retain a dependency-free fallback.
  const sha256Bytes = (bytes) => {
    const constants = new Uint32Array([
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
    ]);
    const state = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
    const fullLength = bytes.length - bytes.length % 64;
    const input = new DataView(bytes.buffer, bytes.byteOffset, fullLength);
    const remaining = bytes.length - fullLength;
    // Padding needs at most two blocks. Read the other blocks in place.
    const tail = new Uint8Array(remaining < 56 ? 64 : 128);
    tail.set(bytes.subarray(fullLength));
    tail[remaining] = 0x80;
    const padding = new DataView(tail.buffer);
    padding.setUint32(tail.length - 8, Math.floor(bytes.length / 0x20000000));
    padding.setUint32(tail.length - 4, (bytes.length * 8) >>> 0);
    const words = new Uint32Array(64);
    const rotate = (value, count) => (value >>> count) | (value << (32 - count));
    for (let offset = 0; offset < fullLength + tail.length; offset += 64) {
      const view = offset < fullLength ? input : padding;
      const blockOffset = offset < fullLength ? offset : offset - fullLength;
      for (let i = 0; i < 16; i++) words[i] = view.getUint32(blockOffset + i * 4);
      for (let i = 16; i < 64; i++) {
        const x = words[i - 15], y = words[i - 2];
        words[i] = words[i - 16] + (rotate(x, 7) ^ rotate(x, 18) ^ (x >>> 3))
          + words[i - 7] + (rotate(y, 17) ^ rotate(y, 19) ^ (y >>> 10));
      }
      let a = state[0], b = state[1], c = state[2], d = state[3];
      let e = state[4], f = state[5], g = state[6], h = state[7];
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (rotate(e, 6) ^ rotate(e, 11) ^ rotate(e, 25))
          + ((e & f) ^ (~e & g)) + constants[i] + words[i]) >>> 0;
        const t2 = ((rotate(a, 2) ^ rotate(a, 13) ^ rotate(a, 22))
          + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      state[0] += a; state[1] += b; state[2] += c; state[3] += d;
      state[4] += e; state[5] += f; state[6] += g; state[7] += h;
    }
    return Array.from(state, (value) => value.toString(16).padStart(8, '0')).join('');
  };

  const configFileSha256 = async (file) => {
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (globalThis.crypto?.subtle) {
      try {
        const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
        return Array.from(new Uint8Array(digest), (value) => value.toString(16).padStart(2, '0')).join('');
      } catch (_) { /* unavailable Web Crypto: use exact-byte fallback */ }
    }
    return sha256Bytes(bytes);
  };

  const showTextModal = (title, text, filename) => {
    const name = `mi_text_${Date.now()}`;
    document.getElementById(name)?.remove();
    const created = createModal({
      name,
      title,
      maxWidth: '900px',
      showConfirm: false,
      onClose: () => true,
      content: `
        <pre class="mi-text-output" style="box-sizing:border-box;white-space:pre-wrap;
          word-break:break-word;max-height:62vh;overflow:auto;margin:0;padding:12px;
          border-radius:8px;background:#000c;color:#8cff8c;font-size:.66rem;
          line-height:1.5"></pre>
        <div style="display:flex;justify-content:flex-end;margin-top:10px">
          <button class="mi-text-download">下载文本</button>
        </div>`,
    });
    if (!created) throw new Error('无法创建文本窗口');
    created.el.querySelector('.mi-text-output').textContent = text || '（无内容）';
    created.el.querySelector('.mi-text-download').onclick = () =>
      downloadText(filename, text || '');
    showModal(created.id);
  };

  const countIndent = (line) => (/^ */.exec(line)?.[0].length || 0);

  const splitYamlValueAndComment = (raw) => {
    let single = false;
    let double = false;
    for (let i = 0; i < raw.length; i++) {
      const char = raw[i];
      if (single) {
        if (char === "'") {
          if (raw[i + 1] === "'") i++;
          else single = false;
        }
        continue;
      }
      if (double) {
        if (char === '\\') { i++; continue; }
        if (char === '"') double = false;
        continue;
      }
      if (char === "'") { single = true; continue; }
      if (char === '"') { double = true; continue; }
      if (char === '#' && (i === 0 || /\s/.test(raw[i - 1]))) {
        return { value: raw.slice(0, i).trimEnd(), comment: raw.slice(i) };
      }
    }
    return { value: raw.trimEnd(), comment: '' };
  };

  const parseYamlScalar = (raw) => {
    const value = splitYamlValueAndComment(String(raw || '')).value.trim();
    if (!value) return '';
    if (value.startsWith("'") && value.endsWith("'")) {
      return value.slice(1, -1).replace(/''/g, "'");
    }
    if (value.startsWith('"') && value.endsWith('"')) {
      try { return JSON.parse(value); } catch (_) { return value.slice(1, -1); }
    }
    return value;
  };

  const findMainProviderUrl = (configText) => {
    const lines = String(configText || '').split(/\r?\n/);
    let providersIndex = -1;
    let providersIndent = -1;
    let mainIndex = -1;
    let mainIndent = -1;
    const mainBlockLines = [];

    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes('\t')) throw new Error('配置含 Tab 缩进，无法安全修改');
      if (/^\s*proxy-providers:\s*(?:#.*)?$/.test(lines[i])) {
        providersIndex = i;
        providersIndent = countIndent(lines[i]);
        break;
      }
    }
    if (providersIndex < 0) throw new Error('未找到 proxy-providers');

    for (let i = providersIndex + 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim() || /^\s*#/.test(line)) continue;
      const indent = countIndent(line);
      if (indent <= providersIndent) break;
      if (/^\s*main:\s*(?:#.*)?$/.test(line)) {
        mainIndex = i;
        mainIndent = indent;
        break;
      }
    }
    if (mainIndex < 0) throw new Error('未找到 proxy-providers.main');

    for (let i = mainIndex + 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim() || /^\s*#/.test(line)) continue;
      const indent = countIndent(line);
      if (indent <= mainIndent) break;
      mainBlockLines.push({ index: i, line, indent });
    }
    if (!mainBlockLines.length) throw new Error('proxy-providers.main 内容为空');

    const directChildIndent = Math.min(...mainBlockLines.map((item) => item.indent));
    const matches = [];
    for (const item of mainBlockLines) {
      if (item.indent !== directChildIndent) continue;
      const match = /^(\s*)url:\s*(.*)$/.exec(item.line);
      if (match) matches.push({ index: item.index, indent: match[1], raw: match[2] });
    }
    if (matches.length !== 1) {
      throw new Error(matches.length ? 'main 同级存在多个 url' : '未找到 main.url');
    }
    return {
      lines,
      index: matches[0].index,
      indent: matches[0].indent,
      currentUrl: parseYamlScalar(matches[0].raw),
      comment: splitYamlValueAndComment(matches[0].raw).comment,
      trailingNewline: /\r?\n$/.test(String(configText || '')),
    };
  };

  const validateSubscriptionUrl = (input) => {
    const value = String(input || '').trim();
    if (!value) throw new Error('请输入订阅链接');
    if (value.length > 4096) throw new Error('订阅链接过长');
    if (/[\u0000-\u001f\u007f\s]/.test(value)) throw new Error('链接不能含空格或控制字符');
    let parsed;
    try { parsed = new URL(value); } catch (_) { throw new Error('订阅链接格式无效'); }
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      throw new Error('只允许 HTTP 或 HTTPS 订阅链接');
    }
    if (!parsed.hostname) throw new Error('订阅链接缺少主机名');
    return value;
  };

  const replaceMainProviderUrl = (configText, newUrl) => {
    const location = findMainProviderUrl(configText);
    const quoted = `'${String(newUrl).replace(/'/g, "''")}'`;
    const suffix = location.comment ? ` ${location.comment}` : '';
    location.lines[location.index] = `${location.indent}url: ${quoted}${suffix}`;
    if (location.trailingNewline && location.lines.at(-1) === '') location.lines.pop();
    const output = location.lines.join('\n');
    return location.trailingNewline ? `${output}\n` : output;
  };

  const normalizeControllerIP = (input) => {
    const value = String(input || '').trim().replace(/^\[|\]$/g, '');
    if (/^(\d{1,3}\.){3}\d{1,3}$/.test(value)) {
      const parts = value.split('.').map(Number);
      if (parts.every((part) => part <= 255)) return parts.join('.');
    }
    if (value.includes(':') && /^[0-9a-f:]+$/i.test(value)) {
      try { return new URL(`http://[${value}]/`).hostname.replace(/^\[|\]$/g, ''); } catch (_) {}
    }
    throw new Error('请输入有效的 IPv4 或 IPv6 地址，不要包含协议或端口');
  };

  const readControllerSetting = (text) => {
    const lines = String(text).split(/\r?\n/);
    const matches = lines.map((line, index) => ({ index, match: /^\ufeff?external-controller:\s*(.*)$/.exec(line) })).filter((item) => item.match);
    if (matches.length !== 1) throw new Error('配置须有且仅有一个 external-controller 字段');
    const item = matches[0];
    const address = parseYamlScalar(item.match[1]);
    const pos = address.lastIndexOf(':');
    if (pos < 0) throw new Error('现有控制器地址格式无效');
    return { lines, index: item.index, raw: item.match[1], ip: address.slice(0, pos).replace(/^\[|\]$/g, ''), port: address.slice(pos + 1) };
  };

  const replaceControllerSetting = (text, inputIP, inputPort) => {
    const ip = normalizeControllerIP(inputIP);
    const portText = String(inputPort).trim();
    if (!/^\d+$/.test(portText) || Number(portText) < 1 || Number(portText) > 65535) throw new Error('端口应为 1–65535 的整数');
    const setting = readControllerSetting(text);
    const suffix = splitYamlValueAndComment(setting.raw).comment;
    const bom = setting.lines[setting.index].startsWith('\ufeff') ? '\ufeff' : '';
    const address = `${ip.includes(':') ? `[${ip}]` : ip}:${Number(portText)}`;
    setting.lines[setting.index] = `${bom}external-controller: '${address}'${suffix ? ` ${suffix}` : ''}`;
    return setting.lines.join(/\r\n/.test(text) ? '\r\n' : '\n');
  };

  const readProviderSummary = async () => {
    const raw = await runBackend('provider-status', [], 30000);
    let provider;
    try { provider = JSON.parse(raw); }
    catch (_) { throw new Error('控制器返回的订阅状态不是有效 JSON'); }
    if (!Array.isArray(provider?.proxies)) throw new Error('控制器未返回 main 节点列表');
    let count = 0;
    for (const proxy of provider.proxies) {
      if (typeof proxy?.name === 'string' && proxy.name !== 'COMPATIBLE') count++;
    }
    return { count };
  };

  const setXdDockOpen = (open, reload = false) => {
    if (!xdDock) return;
    xdDock.open = Boolean(open);
    xdDock.body.style.display = xdDock.open ? 'block' : 'none';
    xdDock.toggleButton.textContent = xdDock.open ? '收起' : '展开';
    xdDock.toggleButton.setAttribute('aria-expanded', xdDock.open ? 'true' : 'false');
    xdDock.frame.src = xdDock.open ? getXdUrl(reload) : 'about:blank';
  };

  const mountXdDock = () => {
    // A previous failed initialization may have left a panel without handlers.
    // Rebuild it when the main entry has not yet been mounted.
    document.getElementById(XD_DOCK_ID)?.remove();
    const anchor = document.querySelector('.functions-container') ||
      document.querySelector('.actions-buttons')?.parentElement;
    if (!anchor) return;

    const root = document.createElement('div');
    root.id = XD_DOCK_ID;
    root.style.cssText = 'width:100%;margin-top:10px';
    root.innerHTML = `
      <div class="title" style="display:flex;align-items:center;gap:10px;margin:6px 0">
        <strong>MetaCubeXD</strong>
        <button class="btn mi-xd-dock-toggle" type="button" aria-expanded="false">展开</button>
      </div>
      <div class="mi-xd-dock-body" style="display:none;padding:0 8px 8px">
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 2px 8px">
          <button class="btn mi-xd-dock-refresh" type="button">刷新网页</button>
        </div>
        <div class="mi-xd-dock-frame-wrap" style="position:relative;width:100%;height:72vh;min-height:460px;max-height:88vh;resize:vertical;overflow:hidden;border-radius:8px;background:#111">
          <iframe class="mi-xd-dock-frame" title="MetaCubeXD" src="about:blank" loading="lazy"
            referrerpolicy="no-referrer" allow="clipboard-read; clipboard-write" allowfullscreen
            style="display:block;width:100%;height:100%;border:0;background:#111"></iframe>
        </div>
      </div>`;

    anchor.insertAdjacentElement('afterend', root);
    xdDock = {
      root,
      body: root.querySelector('.mi-xd-dock-body'),
      frame: root.querySelector('.mi-xd-dock-frame'),
      toggleButton: root.querySelector('.mi-xd-dock-toggle'),
      open: false,
    };

    const refreshButton = root.querySelector('.mi-xd-dock-refresh');
    const openDock = async (reload) => {
      const dock = xdDock;
      if (!dock || dock.toggleButton.disabled) return;
      dock.toggleButton.disabled = refreshButton.disabled = true;
      try {
        await refreshControllerPort();
        if (xdDock === dock) setXdDockOpen(true, reload);
      } catch (error) {
        createToast(error.message || String(error), 'red', 6000);
      } finally {
        dock.toggleButton.disabled = refreshButton.disabled = false;
      }
    };
    xdDock.toggleButton.onclick = () => xdDock?.open ? setXdDockOpen(false) : openDock(false);
    refreshButton.onclick = () => openDock(true);
  };

  let globalBusy = false;
  let currentState = {};
  let modalElement = null;

  const setBusy = (busy, label = '') => {
    globalBusy = busy;
    if (!modalElement) return;
    modalElement.querySelectorAll('[data-mi-action]').forEach((button) => {
      button.disabled = busy;
    });
    const tip = modalElement.querySelector('#mi_busy_tip');
    if (tip) {
      tip.style.display = busy ? 'block' : 'none';
      tip.textContent = busy ? (label || '正在执行操作，请稍候……') : '';
    }
  };

  const withBusy = async (label, fn) => {
    if (globalBusy) return;
    setBusy(true, label);
    try {
      return await fn();
    } finally {
      setBusy(false);
    }
  };

  const refreshStatus = async (toast = false, knownOutput = null) => {
    const output = knownOutput ?? await runBackend('status', [], 25000);
    currentState = typeof output === 'string' ? parseKeyValue(output) : { ...output };
    lastBackendState = currentState;
    updateControllerPortFromStatus(currentState);
    const el = modalElement?.querySelector('#mi_status_card');
    if (!el) return;

    const running = currentState.running === '1';
    const installed = currentState.installed === '1';
    const configured = currentState.configured !== '0';
    const boot = currentState.boot === '1';
    const ui = currentState.ui === '1';
    const ipv4 = currentState.ipv4 === '1';
    const ipv6 = currentState.ipv6 === '1';
    el.innerHTML = `
      <div><b>安装：</b>${installed ? '已安装' : '未检测到'}</div>
      <div><b>首次配置：</b>${configured ? '已完成' : '等待填写订阅链接'}</div>
      <div><b>内核：</b>${running ? `🟢 运行中（PID ${escapeHtml(currentState.pid || '?')}）` : '🔴 已停止'}</div>
      <div><b>IPv4 代理：</b>${ipv4 ? '🟢 规则完整' : '🔴 未就绪'}</div>
      <div><b>IPv6 代理：</b>${ipv6 ? currentState.ipv6_listener==='1'?'🟢 规则与监听已确认':'🟠 规则完整，监听待核实' : '🔴 未就绪'}</div>
      <div><b>热点：</b>${escapeHtml(currentState.lan_interface||'未识别')} ${escapeHtml(currentState.lan_network||'')}</div>
      ${currentState.recovery_pending==='1'?'<div>上次配置中断，请先重启服务以恢复旧配置。</div>':''}
      <div><b>版本：</b>${escapeHtml(currentState.version || '未知')}</div>
      <div><b>后端：</b>${escapeHtml(currentState.backend || '未知')}</div>
      <div><b>端口归属：</b>${running ? currentState.ports_verified === '1' ? '🟢 已确认由当前内核监听' : '🔴 未确认，请查看健康检查' : '待启动后验证'}</div>
      <div><b>本机 Mixed：</b>127.0.0.1:${escapeHtml(currentState.mixed_port || '—')}</div>
      <div><b>TProxy：</b>${escapeHtml(currentState.tproxy_port || '—')}　<b>DNS：</b>${escapeHtml(currentState.dns_port || '—')}</div>
      ${currentState.tproxy_listen === '0.0.0.0' ? '<div style="color:#f1b860">沿用 TProxy 监听地址 0.0.0.0。IPv6 转发效果需实测，双栈建议使用 ::。</div>' : ''}
      <div><b>控制器：</b>${escapeHtml(currentState.controller_address || currentState.controller_port || '未知')}</div>
      <div><b>配置：</b>${escapeHtml(currentState.config_name || '未知')}</div>
      <div><b>开机自启：</b>${boot ? '已开启' : '未开启'}</div>
      <div><b>MetaCubeXD：</b>${ui ? '已安装' : '未检测到'}</div>
      <div><b>日志占用：</b>Mihomo ${formatBytes(currentState.log_bytes)}；开机 ${formatBytes(currentState.boot_log_bytes)}</div>`;

    const bootBtn = modalElement.querySelector('#mi_boot_toggle');
    if (bootBtn) {
      bootBtn.textContent = boot ? '关闭开机自启' : '开启开机自启';
      bootBtn.style.background = boot ? 'var(--dark-btn-color-active)' : '';
    }
    if (toast) createToast('状态已刷新', 'green');
  };

  const applyConfigFile = async (file, onProgress = () => {}, refreshCard = true, refreshMain = false, expectedOldHash = '', subscriptionMode = '') => {
    if (!file) return;
    if (file.size <= 0) throw new Error('配置文件为空');
    if (file.size > 3 * 1024 * 1024) throw new Error('配置文件不能超过 3 MB');
    const uploadStarted = Date.now();
    onProgress('正在上传配置……');
    const expectedHash = await configFileSha256(file);
    const uploadName = configFilename().replace('.yaml', `-${++backendCallSequence}.yaml`);
    const uploadedPath = await uploadFileToUfi(file, uploadName);
    const uploadSeconds = ((Date.now() - uploadStarted) / 1000).toFixed(1);
    onProgress(`上传完成（${uploadSeconds} 秒）；正在校验配置、启动 Mihomo、必要时刷新 main 并检查双栈……`);
    const applyStarted = Date.now();
    if (subscriptionMode === 'STAGE_TWO') onProgress('正在直连获取引导节点，随后逐个尝试中转、校验真实节点并应用配置，可能需要几分钟……');
    const option = subscriptionMode || (refreshMain ? 'REFRESH_MAIN' : 'AUTO_REFRESH_MAIN');
    const output = await runBackend('config-apply', [uploadedPath, option, expectedHash, expectedOldHash], subscriptionMode ? 300000 : 240000).catch(async (error) => {
      try { await runShellWithRoot(`rm -f ${shellQuote(uploadedPath)}`, 15000); } catch (_) {}
      throw error;
    });
    const receipt = parseKeyValue(output);
    const reassigned = receipt.ports_changed === '1';
    if (reassigned && receipt.ports_verified !== '1') throw new Error('新端口归属未确认，请查看健康检查。');
    if (subscriptionMode || reassigned) {
      if (receipt.upload_sha256 !== expectedHash || (receipt.subscription_mode || '') !== subscriptionMode ||
          !/^[a-f0-9]{64}$/.test(receipt.config_sha256 || '') || receipt.health_confirmed !== '1') {
        throw new Error('未收到配套后端的订阅校验回执，请刷新确认。');
      }
      const saved = await runBackend('config-read', [], 30000);
      if (await configFileSha256(new File([saved], configFilename())) !== receipt.config_sha256) {
        throw new Error('正式配置与订阅回执不一致，请刷新确认。');
      }
    } else if (receipt.config_sha256 !== expectedHash) {
      throw new Error('后端未确认正式配置与上传文件一致；请确认已配套升级 RC2.7 前后端，勿将此提示视为成功');
    }
    if (reassigned) createToast(`已避开占用端口，Mixed ${Number(receipt.mixed_port)}，TProxy ${Number(receipt.tproxy_port)}，DNS ${Number(receipt.dns_port)}`, 'green', 8000);
    const applySeconds = ((Date.now() - applyStarted) / 1000).toFixed(1);
    if (refreshCard) await refreshStatus(false, { ...currentState, ...receipt });
    else updateControllerPortFromStatus(receipt);
    return { receipt, uploadSeconds, applySeconds };
  };

  const applyEditedConfig = async (original, edited, progress) => {
    const oldHash = await configFileSha256(new File([original], configFilename()));
    return applyConfigFile(new File([edited], configFilename(), { type: 'text/yaml' }), progress, true, false, oldHash);
  };

  const showManagerDialog = (dialog, display = '') => {
    const parent = modalElement;
    const restoreParent = parent && parent.style.display !== 'none';
    if (restoreParent) parent.style.display = 'none';
    showModal(dialog.id);
    // UFI showModal clears inline display; set layout only after it runs.
    if (display) dialog.el.style.display = display;
    return () => closeModal(dialog.id, 300, () => {
      dialog.el.remove();
      if (restoreParent && parent.isConnected) showModal(`#${parent.id}`);
    });
  };

  const openConfigEditor = async () => {
    const original = await runBackend('config-read', [], 30000);
    document.getElementById('mi_config_editor')?.remove();
    let saving = false;
    const dialog = createModal({
      name: 'mi_config_editor', title: '编辑 Mihomo 配置', maxWidth: '1050px', showConfirm: true,
      confirmBtnText: '保存并应用', closeBtnText: '取消',
      onClose: () => { if (!saving) closeEditor(); return false; },
      contentStyle: 'min-height:0;overflow:auto;flex:1',
      content: `<div style="font-size:.66rem;margin-bottom:8px">保存后校验并应用；取消不修改。配置含订阅与密钥，请勿公开分享。</div>
        <textarea class="mi-editor-text" spellcheck="false" autocomplete="off" style="box-sizing:border-box;width:100%;height:55vh;min-height:220px;padding:10px;font-family:monospace;white-space:pre;tab-size:2"></textarea>
        <div class="mi-editor-result" role="status" style="white-space:pre-wrap;font-size:.66rem;margin:8px 0"></div>` });
    if (!dialog) throw new Error('无法创建配置编辑窗口');
    const area = dialog.el.querySelector('.mi-editor-text');
    const save = dialog.el.querySelector('#mi_config_editor_confirm');
    const cancel = dialog.el.querySelector('#mi_config_editor_close');
    const result = dialog.el.querySelector('.mi-editor-result');
    // Reuse the UFI window's buttons, but move their bar into the outer
    // header. Only the content scrolls; there is no duplicate Close footer.
    const header = dialog.el.querySelector('.title');
    const toolbar = cancel.parentElement;
    save.classList.add('mi-editor-save'); cancel.classList.add('mi-editor-cancel');
    toolbar.classList.add('mi-editor-actions');
    toolbar.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin:0;flex-shrink:0';
    toolbar.insertBefore(cancel, save);
    header.style.cssText = 'width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;flex-shrink:0';
    header.appendChild(toolbar);
    dialog.el.style.flexDirection = 'column';
    dialog.el.style.maxHeight = '88vh';
    dialog.el.style.overflow = 'hidden';
    area.value = original;
    const initial = area.value;
    const closeEditor = showManagerDialog(dialog, 'flex');
    cancel.onclick = () => { if (!saving) closeEditor(); };
    save.onclick = async () => {
      if (saving || globalBusy) return;
      if (area.value === initial) { closeEditor(); return; }
      saving = true; save.disabled = cancel.disabled = true; area.readOnly = true; setBusy(true, '正在应用编辑后的配置……');
      try {
        await applyEditedConfig(original, area.value, (message) => { result.textContent = message; });
        closeEditor(); createToast('配置已保存并应用', 'green');
      } catch (error) { result.textContent = error.message || String(error); }
      finally { saving = false; save.disabled = cancel.disabled = false; area.readOnly = false; setBusy(false); }
    };
  };

  const openControllerSettings = async () => {
    const original = await runBackend('config-read', [], 30000);
    const setting = readControllerSetting(original);
    document.getElementById('mi_controller_settings_dialog')?.remove();
    let saving = false;
    const dialog = createModal({
      name: 'mi_controller_settings_dialog', title: '设置控制器 IP 与端口', maxWidth: '620px', showConfirm: false,
      onClose: () => { if (!saving) closeSettings(); return false; },
      content: `<div style="font-size:.66rem;line-height:1.7;margin-bottom:10px">只修改 external-controller，不修改密钥。保存会重启 Mihomo。0.0.0.0 / :: 监听所有地址；127.0.0.1 / ::1 仅限设备本地，远程 MetaCubeXD 将不能直连。</div>
        <label>IP <input class="mi-controller-ip" type="text" autocomplete="off" spellcheck="false" style="width:65%"></label>
        <label>端口 <input class="mi-controller-port" type="number" min="1" max="65535" style="width:100px"></label>
        <label style="display:block;margin:8px 0">现有密钥 <input class="mi-controller-secret" readonly type="password" autocomplete="off" placeholder="请在配置中查看" style="width:65%"></label>
        <div style="font-size:.66rem">点入密钥框可查看和复制，离开后隐藏。</div>
        <div class="mi-controller-result" role="status" style="white-space:pre-wrap;font-size:.66rem;margin:10px 0"></div>
        <div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn mi-controller-cancel">取消</button><button class="btn mi-controller-save">保存并应用</button></div>` });
    if (!dialog) throw new Error('无法创建控制器设置窗口');
    const ip = dialog.el.querySelector('.mi-controller-ip');
    const port = dialog.el.querySelector('.mi-controller-port');
    const save = dialog.el.querySelector('.mi-controller-save');
    const cancel = dialog.el.querySelector('.mi-controller-cancel');
    const result = dialog.el.querySelector('.mi-controller-result');
    ip.value = setting.ip; port.value = setting.port;
    const secret=dialog.el.querySelector('.mi-controller-secret');
    if(secret) {
      secret.value=original.match(/^secret:\s*['"]?([A-Za-z0-9_.-]+)['"]?[ \t]*(?:#.*)?\r?$/m)?.[1]||'';
      secret.onfocus=()=>{secret.type='text';secret.select();};
      secret.onblur=()=>{secret.type='password';};
    }
    const closeSettings = showManagerDialog(dialog);
    cancel.onclick = () => { if (!saving) closeSettings(); };
    save.onclick = async () => {
      if (saving || globalBusy) return;
      try {
        const edited = replaceControllerSetting(original, ip.value, port.value);
        let previousIP = setting.ip;
        try { previousIP = normalizeControllerIP(setting.ip); } catch (_) {}
        if (normalizeControllerIP(ip.value) === previousIP && Number(port.value) === Number(setting.port)) { closeSettings(); return; }
        saving = true; save.disabled = cancel.disabled = true; setBusy(true, '正在修改控制器设置……');
        await applyEditedConfig(original, edited, (message) => { result.textContent = message; });
        closeSettings(); createToast('控制器 IP 与端口已更新', 'green');
      } catch (error) { result.textContent = error.message || String(error); }
      finally { saving = false; save.disabled = cancel.disabled = false; setBusy(false); }
    };
  };

  const openSubscriptionManager = async () => {
    let initial = await runBackend('config-read', [], 30000);
    const location = findMainProviderUrl(initial);
    let pending = location.currentUrl === '__SUBSCRIPTION_URL__';
    const controller = readControllerSetting(initial);
    let managed = /^# MiCatty:stage2 group /m.test(initial);
    document.getElementById('mi_subscription_dialog')?.remove();
    let saving = false;
    const dialog = createModal({
      name: 'mi_subscription_dialog', title: pending ? '首次配置：填写订阅链接' : '更换订阅链接', maxWidth: '720px', showConfirm: false,
      onClose: () => { if (!saving) closeSubscription(); return false; },
      content: `<div style="font-size:.66rem;margin-bottom:8px">填写 HTTPS 订阅链接。已填写的链接可以直接保存并重新拉取，离开输入框后隐藏。</div>
        <input class="mi-subscription-input" type="url" autocomplete="off" spellcheck="false" placeholder="https://…" style="box-sizing:border-box;width:100%;padding:8px">
        <div style="font-size:.68rem;margin-top:8px">Mixed、TProxy 和 DNS 端口被占用时会自动调整。控制器端口需手动指定。</div>
        <label style="display:block;font-size:.68rem;margin-top:6px">控制器端口 <input class="mi-subscription-control" type="number" min="1" max="65535" step="1" style="width:100px"></label>
        <label style="display:flex;align-items:center;gap:6px;margin:12px 0 4px"><input type="checkbox" class="mi-stage-two">启用二阶段订阅</label>
        <div style="font-size:.68rem;line-height:1.6">仅用于可信机场。先直连获取引导节点，再经节点拉取真实订阅。会添加可见的“订阅更新”组及全局订阅域名和单 IP 规则。取消勾选并保存可移除自动生成的内容。</div>
        <div class="mi-subscription-result" role="status" style="white-space:pre-wrap;font-size:.66rem;margin:10px 0"></div>
        <div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn mi-subscription-cancel">取消</button><button class="btn mi-subscription-apply">保存并应用</button></div>` });
    if (!dialog) throw new Error('无法创建订阅窗口');
    const input = dialog.el.querySelector('.mi-subscription-input');
    input.value = pending ? '' : location.currentUrl;
    input.type = 'url';
    input.onfocus = () => { input.type = 'url'; };
    input.onblur = () => { input.type = 'password'; };
    const control = dialog.el.querySelector('.mi-subscription-control');
    control.value = controller.port;
    const two = dialog.el.querySelector('.mi-stage-two');
    two.checked = managed;
    const apply = dialog.el.querySelector('.mi-subscription-apply');
    const cancel = dialog.el.querySelector('.mi-subscription-cancel');
    const result = dialog.el.querySelector('.mi-subscription-result');
    const closeSubscription = showManagerDialog(dialog);
    cancel.onclick = () => { if (!saving) closeSubscription(); };
    apply.onclick = async () => {
      if (saving || globalBusy) return;
      let url = '';
      try {
        url = validateSubscriptionUrl(input.value);
        if (pending && new URL(url).protocol !== 'https:') throw new Error('首次配置只接受 HTTPS 订阅链接');
        if (two.checked && new URL(url).protocol !== 'https:') throw new Error('二阶段订阅只接受 HTTPS 链接');
        const mode = two.checked ? 'STAGE_TWO' : managed ? 'STAGE_CLEAR' : '';
        saving = true; control.disabled = two.disabled = input.disabled = apply.disabled = cancel.disabled = true; setBusy(true, '正在应用订阅……');
        const current = await runBackend('config-read', [], 30000);
        const oldHash = await configFileSha256(new File([current], configFilename()));
        if (current !== initial) throw new Error('配置已变化，请重新打开订阅窗口。');
        let edited = replaceMainProviderUrl(current, url);
        const existing = readControllerSetting(current);
        if (control.value.trim() !== existing.port) {
          edited = replaceControllerSetting(edited, existing.ip || '0.0.0.0', control.value);
        }
        const applied = await applyConfigFile(new File([edited], configFilename(), { type: 'text/yaml' }),
          (message) => { result.textContent = message; }, true, true, oldHash, mode);
        initial = await runBackend('config-read', [], 30000);
        pending = false;
        managed = two.checked;
        const provider = { count: Number(applied.receipt.effective_nodes) || 0 };
        const summary = two.checked ? `二阶段成功，识别 ${applied.receipt.relay_count} 个引导节点、${applied.receipt.rule_count} 条规则，第 ${applied.receipt.relay_attempt} 次中转成功。` : '订阅已更新。';
        result.textContent = summary + `${provider.count ? "main 已加载 "+provider.count+" 个有效节点。" : ""}上传 ${applied.uploadSeconds} 秒，应用 ${applied.applySeconds} 秒。`;
        createToast('订阅已更新，节点已加载', 'green');
      } catch (error) { result.textContent = redactInstallOutput(error.message || String(error), url); }
      finally { saving = false; control.disabled = two.disabled = input.disabled = apply.disabled = cancel.disabled = false; setBusy(false); }
    };
  };

  const bindAction = (selector, label, handler) => {
    const button = modalElement.querySelector(selector);
    if (!button) return;
    button.onclick = () => withBusy(label, async () => {
      try {
        await handler(button);
      } catch (error) {
        console.error(error);
        createToast(error.message || String(error), 'red', 6000);
      }
    });
  };

  const releaseOrder = (a,b) => {
    const numbers = v => {
      const [base,rc] = String(v).toLowerCase().replace(/^v/,'').split('-rc');
      const [major,minor,patch=0] = base.split('.').map(Number);
      return [major,minor,patch,rc===undefined?1:0,...(rc||'').split('.').map(Number)];
    };
    const x=numbers(a), y=numbers(b);
    for(let i=0;i<Math.max(x.length,y.length);i++){
      const diff=(x[i]||0)-(y[i]||0);
      if(diff) return diff;
    }
    return 0;
  };
  const checkUpdates = async (channel,state) => {
    const port = await upgradeProxyPort();
    const fetchText = async (url,limit) => {
      for(const proxy of (Number.isInteger(port) && port>0 && port<=65535 ? [port,0] : [0])){
        const route=proxy ? "--proxy http://127.0.0.1:"+proxy+" --noproxy ''" : "--noproxy '*'";
        const cmd=`'${UPLOAD_ROOT}curl' -q -fsSL --proto '=https' --proto-redir '=https' --max-time 18 --connect-timeout 7 --max-filesize ${limit} ${route} ${shellQuote(url)} && printf '\\n__MI_META_OK__'`;
        const r=await runShellWithRoot(cmd,24000);
        const raw=String(r?.content||'').trim();
        if(r?.success && raw.endsWith('__MI_META_OK__')) return raw.slice(0,-'__MI_META_OK__'.length).trim();
      }
      throw Error('GitHub 未返回完整的发布信息。可重试或选择本地 TAR。');
    };
    const repo='Kiro-Durandal/MihomoForUFI';
    const data=JSON.parse(await fetchText('https://api.github.com/repos/'+repo+'/releases?per_page=12',1048576));
    const candidate=data.filter(r=>!r.draft && (channel==='beta' ? r.prerelease : !r.prerelease) &&
      /^v\d+\.\d+(?:\.\d+)?(?:-rc\d+(?:\.\d+)*)?$/.test(r.tag_name) &&
      ['release-manifest.json','release-manifest.sig'].every(n=>r.assets?.some(a=>a.name===n)))
      .sort((a,b)=>releaseOrder(b.tag_name,a.tag_name))[0];
    if(!candidate) throw Error('该通道最近没有可验证的签名版本。');
    const url='https://github.com/'+repo+'/releases/download/'+candidate.tag_name+'/release-manifest.';
    const raw=await fetchText(url+'json',65536), sig=await fetchText(url+'sig',512);
    const release=HOST.checkManifest(raw,sig);
    if('v'+String(release.version).toLowerCase()!==candidate.tag_name || release.channel!==channel) throw Error('标签与签名清单不一致');
    if (releaseOrder(release.version,PLUGIN_VERSION)<0 || (state.backend && releaseOrder(release.backend,state.backend)<0)) throw Error('此通道版本更早，已阻止降级。');
    validateReleaseManifest(release);
    HOST.release=release;
    return release;
  };
  const refreshFrontend = async (release) => {
    const pkg={...release.frontend,url:new URL('frontend.js',release.package.url).href};
    const path=String((await runShellWithRoot('mktemp /data/local/tmp/micatty-ui.XXXXXX',10000))?.content||'').trim();
    if(!/^\/data\/local\/tmp\/micatty-ui\.[a-zA-Z0-9]+$/.test(path)) throw Error('创建前端临时文件失败');
    try{
      await downloadRelease(pkg,path,await upgradeProxyPort(),()=>{});
      const file=await runShellWithRoot('cat '+shellQuote(path),15000);
      if(!file?.success) throw Error('无法读取新前端');
      const ui=HOST.checkUI(String(file.content||''));
      if(ui.backend!==release.backend || ui.version!==release.version || ui.revision!==pkg.revision) throw Error('前端版本不匹配');
      await runBackend('frontend-apply',[path,pkg.sha256],20000);
    } finally { await runShellWithRoot('rm -f '+shellQuote(path),10000).catch(()=>{}); }
  };
  const openInstaller = async (target=HOST.release, notice='') => {
    const upgrading = await hasCompleteInstall();
    const state = lastBackendState || {};
    const release = validateReleaseManifest(target);
    const same = upgrading && state.backend===release.backend;
    const older = upgrading && (releaseOrder(release.backend,state.backend)<0 ||
      (same && release.frontend.revision<Number(state.ui_revision || 0)));
    const damaged = state.installed==='damaged';
    const current = coreVersion(state.version);
    const name = 'mi_mihomo_installer_v26_rc27';
    const action = same || damaged ? '修复' : upgrading ? '升级' : '安装';
    const recommended = upgrading && recommendCore(state.version, release.core);
    document.getElementById(name)?.remove();
    let installing = false, cancelled=false;
    const parent=document.getElementById(MODAL_NAME);
    const restoreParent=parent && parent.style.display!=='none';
    const created = createModal({
      name, title: `MiCatty · ${upgrading || damaged ? '版本管理' : '首次安装'}`, maxWidth: '560px',
      showConfirm: false, onClose: () => {
        if(installing) return false;
        if(restoreParent && parent.isConnected) showModal('#'+MODAL_NAME);
        return true;
      },
      content: `
        <div style="font-size:.74rem;line-height:1.7">
          <div>管理器　${upgrading ? escapeHtml(state.backend || '旧版本') + ' → ' : ''}${release.version} · 前端 r${release.frontend.revision}</div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0">
            <select class="mi-install-channel" aria-label="发布通道"><option value="beta">Beta</option><option value="stable">稳定版</option></select>
            <button type="button" class="mi-install-check">检查更新</button>
            ${same ? '<button type="button" class="mi-install-ui">单独更新前端</button>' : ''}
            ${state.rollback==='1' && state.backend===BACKEND_VERSION ? '<button type="button" class="mi-install-back">回退上一版本</button>' : ''}
            ${upgrading ? '<button type="button" class="mi-install-backup">下载配置备份</button>' : ''}
          </div>
          ${!upgrading && !damaged ? '<label><input class="mi-install-random" type="checkbox" checked>生成随机控制器密钥，可在控制器设置中查看</label>' : ''}
          ${upgrading && state.backend===BACKEND_VERSION ? `<details style="margin:6px 0"><summary>热点接口　${escapeHtml(state.lan_interface||'未识别')} ${escapeHtml(state.lan_network||'')} · ${state.lan_manual==='1'?'手动':'自动'}</summary>
            <input class="mi-install-iface" placeholder="接口，如 br0" style="width:28%">
            <input class="mi-install-network" placeholder="网段，如 192.168.0.0/24" style="width:52%">
            <button class="mi-install-lan" type="button">保存热点设置</button>
            <div>两项留空恢复自动识别，重启服务后生效。</div></details>` : ''}
          <div class="mi-install-core"></div>
          <div class="mi-install-size" style="font-weight:600"></div>
          ${upgrading ? `<label style="display:flex;align-items:center;gap:6px;margin-top:8px">
            <input class="mi-install-update-core" type="checkbox" ${recommended ? 'checked' : ''}>
            同时安装 Mihomo ${release.core}${recommended ? '（推荐）' : ''}</label>` : ''}
          <div style="font-size:.66rem;opacity:.8;margin:8px 0">
            ${upgrading ? '保留现有配置，升级期间网络可能短暂中断。' : '安装后填写订阅，成功应用后启动代理并开启自启。'}
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px">
          <button class="mi-install-github" type="button">一键${action} · GitHub</button>
          <button class="mi-install-local" type="button">选择本地 TAR</button>
          <button class="mi-install-cancel" type="button" hidden>取消下载</button>
          <input class="mi-install-files" type="file" accept=".tar,application/x-tar,application/octet-stream" style="display:none">
        </div>
        <div class="mi-install-filename" style="font-size:.62rem;opacity:.78;overflow-wrap:anywhere;margin-top:8px"></div>
        <progress hidden class="mi-install-progress" aria-label="安装包下载进度" max="100" style="width:100%;margin-top:10px"></progress>
        <pre class="mi-install-output" role="status" style="display:none;box-sizing:border-box;white-space:pre-wrap;overflow-wrap:anywhere;max-height:220px;overflow:auto;margin-top:10px;padding:10px;border-radius:8px;background:#111;color:#ddd;font-size:.64rem"></pre>`,
    });
    if (!created) throw new Error('无法创建安装窗口');
    const find = (key) => created.el.querySelector('.mi-install-' + key);
    const githubButton = find('github'), localButton = find('local'), filesInput = find('files');
    const updateCoreBox = find('update-core'), output = find('output'), bar = find('progress');
    const selection = () => selectInstallPackage(release, upgrading && !updateCoreBox?.checked);
    const renderPlan = () => {
      const pkg = selection().package;
      const old = current ? 'v' + current : '版本未知';
      const replace = Boolean(updateCoreBox?.checked);
      find('core').textContent = '内核　' + (!upgrading ? release.core : replace ? old + ' → ' + release.core : old + '（保留）');
      find('size').textContent = (upgrading && !replace ? '轻量升级包' : '完整安装包') + ' · ' + formatBytes(pkg.bytes);
      find('filename').textContent = '离线只需选择 ' + pkg.name;
      output.style.display = 'none';
    };
    if (updateCoreBox) updateCoreBox.onchange = renderPlan;
    renderPlan();
    const setInstalling = (value, message = '') => {
      installing = value;
      githubButton.disabled = localButton.disabled = filesInput.disabled = value || older || damaged;
      for(const id of ['check','channel','ui','back','backup','lan','iface','network','random']) if(find(id)) find(id).disabled=value;
      if (find('ui') && release.frontend.revision<Number(state.ui_revision)) find('ui').disabled=true;
      if(!value) find('cancel').hidden=true;
      if (updateCoreBox) updateCoreBox.disabled = value;
      bar.hidden = true;
      if (message) {
        output.style.display = 'block';
        output.textContent = message;
      }
    };
    find('channel').value=release.channel;
    setInstalling(false,damaged ? '检测到残留目录，后端文件缺失。请先检查现有安装目录，已阻止覆盖。' :
      older ? '入口内置包较旧，请先检查更新。' : notice);
    find('check').onclick=async()=>{
      if(installing) return;
      setInstalling(true,'正在从 GitHub 检查签名版本……');
      try{
        const next=await checkUpdates(find('channel').value,state);
        setInstalling(false);
        created.el.remove();
        if(restoreParent) parent.style.display='';
        await openInstaller(next,'发布清单签名已验证。'+(next.backend===state.backend?'管理器已是此版本，可修复或更新前端。':'请核对目标版本后安装。'));
      }catch(e){setInstalling(false,e.message);}
    };
    if(find('lan')){
      if(state.lan_manual==='1'){
        find('iface').value=state.lan_interface||'';
        find('network').value=state.lan_network||'';
      }
      find('lan').onclick=async()=>{
        const iface=find('iface').value.trim(), net=find('network').value.trim();
        if(installing) return;
        setInstalling(true,'正在确认设备地址……');
        try{
          const args=!iface&&!net ? ['auto'] : [iface,net];
          if(args.length===2 && (!/^[a-zA-Z0-9_.:-]{1,15}$/.test(iface) || !/^[0-9.]+\/[0-9]{1,2}$/.test(net))) throw Error('请同时填写接口名和网段');
          setInstalling(false,await runBackend('hotspot-set',args,15000));
        }catch(e){setInstalling(false,e.message);}
      };
    }
    if(find('backup')) find('backup').onclick=async()=>{
      if(installing || !confirm('配置可能含有订阅链接和密钥，确定下载吗？')) return;
      setInstalling(true,'正在读取配置……');
      try{ downloadText(configFilename(),await runBackend('config-read',[],30000),'text/yaml;charset=utf-8'); setInstalling(false,'已下载配置备份。'); }
      catch(e){setInstalling(false,e.message);}
    };
    for (const op of ['back','ui']) if(find(op)) find(op).onclick=async()=>{
      if(installing || (op==='back' && !confirm('回退到上次升级前的程序并保留当前配置，服务可能中断。确定继续吗？'))) return;
      setInstalling(true,'正在应用更改……');
      try{
        if(op==='ui') await refreshFrontend(release);
        else await runBackend('rollback',[],180000);
        setInstalling(false,'操作完成，请刷新页面。');
        window.location.reload();
      }catch(e){setInstalling(false,redactInstallOutput(e.message));}
    };
    find('cancel').onclick=()=>{cancelled=true;find('cancel').hidden=true;output.textContent='正在取消，当前传输结束后清理临时文件。';};
    const install = async (packageFile) => {
      if (installing) return;
      if(older || damaged) return;
      cancelled=false;
      const updateCore = Boolean(updateCoreBox?.checked);
      let manifest = selection();
      if (packageFile && upgrading && !updateCore && packageFile.name === release.package.name) manifest = release;
      if (packageFile && packageFile.name !== manifest.package.name) {
        setInstalling(false, `请选择 ${manifest.package.name}。${updateCore ? '仅升级管理组件时可取消换核。' : ''}`);
        return;
      }
      setInstalling(true, '正在获取、校验并执行安装包，请勿关闭 UFI-Tools……');
      const started = Date.now();
      try {
        const text = await runReleaseInstaller(manifest, packageFile, (message, percent) => {
          if(cancelled) return;
          find('cancel').hidden=!!packageFile || !Number.isFinite(percent) || percent>=100;
          bar.hidden = !Number.isFinite(percent);
          if (!bar.hidden) bar.value = percent;
          output.textContent = `${message}\n请勿关闭窗口。`;
        }, updateCore, upgrading && !packageFile ? await upgradeProxyPort() : 0, () => cancelled, !!find("random")?.checked);
        const safeText = redactInstallOutput(text);
        output.textContent = `${safeText || '安装命令已完成。'}\n总耗时 ${((Date.now() - started) / 1000).toFixed(1)} 秒。`;
        const installed = await ensureBackend();
        if (installed.state.installed!=='1' || installed.state.backend!==release.backend) {
          throw new Error(`安装脚本返回成功，但未检测到 ${release.backend} 后端。\n\n安装输出：\n${safeText || '设备未返回安装输出'}`);
        }
        const waitingForSubscription = installed.state.configured === '0';
        createToast(waitingForSubscription ? '后端已就绪，请填写订阅链接'
          : `MiCatty ${release.version} 安装完成`, 'green', 7000);
        setInstalling(false);
        closeModal(created.id);
        if (!installed.ready || HOST.revision!==release.frontend.revision) {
          if(await HOST.useLocal(installed.state)) return;
          if(!installed.ready) throw Error('设备前端未加载，请刷新后打开版本管理。');
        }
        await openManager(installed.output);
        if (waitingForSubscription) await openSubscriptionManager();
      } catch (error) {
        const message = String(error.message || error);
        const safeMessage = redactInstallOutput(message);
        console.error(safeMessage);
        output.textContent = `${safeMessage}\n已耗时 ${((Date.now() - started) / 1000).toFixed(1)} 秒。`;
        createToast(safeMessage.split('\n')[0], 'red', 8000);
      } finally {
        setInstalling(false);
      }
    };

    githubButton.onclick = () => install(null);
    localButton.onclick = () => { if (!installing) filesInput.click(); };
    filesInput.onchange = () => {
      const file = filesInput.files?.[0];
      filesInput.value = '';
      if (file && !installing) return install(file);
    };
    if(restoreParent) parent.style.display='none';
    showModal(created.id);
  };

  const openManager = async (knownStatus = null) => {
    document.getElementById(MODAL_NAME)?.remove();
    const created = createModal({
      name: MODAL_NAME,
      title: `Mihomo 设备管理 ${PLUGIN_VERSION}`,
      maxWidth: '980px',
      showConfirm: false,
      onClose: () => true,
      contentStyle: 'max-height:76vh;overflow:auto',
      content: `
        <div id="mi_busy_tip" style="display:none;padding:8px;margin-bottom:8px;border-radius:8px;background:rgba(255,180,0,.15);font-size:.68rem"></div>
        <div id="mi_status_card" style="padding:10px;border-radius:9px;background:rgba(127,127,127,.12);font-size:.7rem;line-height:1.75">读取状态中……</div>
        <div style="font-size:.63rem;opacity:.72;margin:8px 0 12px">无自动轮询；仅在点击按钮时执行 Root 命令。写操作由后端全局锁串行处理。</div>

        <div class="title" style="font-size:.78rem;margin:8px 0">服务与状态</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button id="mi_refresh" data-mi-action>刷新状态</button>
          <button id="mi_health" data-mi-action>健康检查</button>
          <button id="mi_stop" data-mi-action>停止</button>
          <button id="mi_restart" data-mi-action>重启</button>
          <button id="mi_boot_toggle" data-mi-action>开机自启</button>
        </div>

        <div class="title" style="font-size:.78rem;margin:14px 0 8px">配置管理</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button id="mi_versions" data-mi-action>版本管理</button>
          <button id="mi_config_download" data-mi-action>下载配置备份</button>
          <button id="mi_config_upload" data-mi-action>上传并应用配置</button>
          <button id="mi_config_edit" data-mi-action>编辑配置</button>
          <button id="mi_subscription" data-mi-action>更换订阅链接</button>
          <input id="mi_config_input" type="file" accept=".yaml,.yml,text/yaml,text/plain" style="display:none">
        </div>
        <div id="mi_config_timing" role="status" style="font-size:.62rem;opacity:.75;line-height:1.6;margin-top:6px"></div>

        <div class="title" style="font-size:.78rem;margin:14px 0 8px">日志</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button id="mi_boot_log" data-mi-action>开机日志</button>
          <button id="mi_mihomo_log" data-mi-action>Mihomo 日志</button>
        </div>
        <div style="font-size:.6rem;opacity:.72;margin-top:7px">Mihomo 日志是原始日志，可能包含节点名称或地址；请勿公开分享原始日志。</div>

        <div class="title" style="font-size:.78rem;margin:14px 0 8px">MetaCubeXD</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button id="mi_controller_settings" data-mi-action>设置控制器 IP 与端口</button>
        </div>
        <div style="font-size:.6rem;opacity:.66;margin-top:7px">常驻面板位于 UFI-Tools 主页面，和 TTYD 一样可随时展开，无需重复打开设备管理窗口。</div>
        <div class="title" style="font-size:.78rem;margin:14px 0 8px;color:#ff6b6b">危险操作</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button id="mi_uninstall" data-mi-action style="background:#a52a2a;color:#fff">彻底卸载后端</button>
        </div>
        <div style="font-size:.6rem;opacity:.72;margin-top:7px">永久删除后端、配置、节点缓存、日志与备份；UFI-Tools 中的前端 JS 需手动删除。</div>`,
    });
    if (!created) throw new Error('无法创建设备管理窗口');
    modalElement = created.el;

    bindAction('#mi_refresh', '正在刷新状态……', async () => refreshStatus(true));
    bindAction('#mi_health', '正在执行健康检查……', async () => {
      const text = await runBackend('health', [], 45000);
      showTextModal('Mihomo 健康检查', text, `mi-health-${Date.now()}.txt`);
    });
    bindAction('#mi_stop', '正在停止 Mihomo……', async () => {
      if (!confirm('确定停止 Mihomo 并移除 IPv4/IPv6 TProxy 规则吗？')) return;
      const text = await runBackend('stop', [], 150000);
      await refreshStatus();
      createToast(text.trim() || 'Mihomo 已停止', 'green');
    });
    bindAction('#mi_restart', '正在重启 Mihomo……', async () => {
      if (!confirm('确定重启 Mihomo 吗？网络会短暂中断。')) return;
      const text = await runBackend('restart', [], 210000);
      await refreshStatus();
      createToast(text.trim() || 'Mihomo 已重启', 'green', 5000);
    });
    bindAction('#mi_boot_toggle', '正在修改开机自启……', async () => {
      const enabled = currentState.boot === '1';
      const text = await runBackend(enabled ? 'boot-disable' : 'boot-enable', [], 45000);
      await refreshStatus();
      createToast(text.trim(), 'green');
    });
    bindAction('#mi_versions', '正在核对版本……', async () => {
      await ensureBackend();
      await openInstaller();
    });
    bindAction('#mi_config_download', '正在读取配置……', async () => {
      if (!confirm('完整配置可能包含订阅地址、节点信息和控制器密钥。确定下载到当前设备吗？')) return;
      const text = await runBackend('config-read', [], 30000);
      downloadText(configFilename(), text, 'text/yaml;charset=utf-8');
      createToast('配置已下载', 'green');
    });
    bindAction('#mi_subscription', '正在读取订阅配置……', openSubscriptionManager);
    bindAction('#mi_config_edit', '正在读取配置……', openConfigEditor);
    bindAction('#mi_controller_settings', '正在读取控制器设置……', openControllerSettings);
    bindAction('#mi_boot_log', '正在读取开机日志……', async () => {
      const text = await runBackend('boot-log', [], 30000);
      showTextModal('Mihomo 开机日志', text, `mi-boot-${Date.now()}.txt`);
    });
    bindAction('#mi_mihomo_log', '正在读取 Mihomo 日志……', async () => {
      const text = await runBackend('mihomo-log', [], 30000);
      showTextModal('Mihomo 日志', text, `mi-mihomo-log-${Date.now()}.txt`);
    });
    bindAction('#mi_uninstall', '正在彻底卸载 Mihomo……', async () => {
      if (!confirm('确定彻底卸载吗？\n\n这会立即停止 Mihomo，清除 IPv4/IPv6 TProxy 与开机自启，并永久删除所有后端配置、节点缓存、日志和备份。\n\n此操作不可恢复。')) return;
      const text = await runBackend('uninstall', ['PURGE'], 180000);
      xdDock?.root?.remove();
      xdDock = null;
      closeModal(created.id);
      document.getElementById(BUTTON_ID)?.remove();
      createToast(text.trim() || 'Mihomo 后端已彻底卸载；请再手动删除 UFI-Tools 中的前端 JS。', 'green', 9000);
    });

    const configInput = modalElement.querySelector('#mi_config_input');
    modalElement.querySelector('#mi_config_upload').onclick = () => {
      if (!globalBusy) configInput.click();
    };
    configInput.onchange = async () => {
      const file = configInput.files?.[0];
      const timingLine = modalElement.querySelector('#mi_config_timing');
      configInput.value = '';
      if (!file) return;
      if (!confirm(`确定校验并应用“${file.name}”吗？网络会短暂中断。`)) return;
      if (timingLine) timingLine.textContent = '正在应用配置……';
      await withBusy('正在上传、校验并应用配置……', async () => {
        try {
          const applied = await applyConfigFile(file);
          const mainSynced = applied.receipt.main_refreshed === '1';
          if (timingLine) timingLine.textContent = `配置已应用（${applied.receipt.apply_mode === 'reload' ? '热加载' : '重启'}）；上传 ${applied.uploadSeconds} 秒，应用 ${applied.applySeconds} 秒。`;
          createToast(`配置已应用${mainSynced ? '，main 已同步' : ''}（上传 ${applied.uploadSeconds} 秒，应用 ${applied.applySeconds} 秒）`, 'green', 6000);
        } catch (error) {
          const message = error.message || String(error);
          const reason = message.split(/\r?\n/).reverse().find((line) => line.startsWith('ERROR:')) || message;
          if (timingLine) timingLine.textContent = `本次应用未成功确认：${reason.slice(0, 800)}`;
          createToast(error.message || String(error), 'red', 7000);
        }
      });
    };

    showModal(created.id);
    await refreshStatus(false, knownStatus);
  };

  const actionsContainer = await findActionsContainer();
  if (!actionsContainer) {
    createToast('未找到 UFI-Tools 操作按钮区，插件未加载。', 'red');
    return;
  }

  // Recheck after the DOM wait, so concurrent script injections do not add
  // duplicate buttons. Mount the essential entry before the optional panel.
  const mountedButton = document.getElementById(BUTTON_ID);
  if (mountedButton) {
    mountedButton.textContent = BUTTON_LABEL;
    return;
  }

  const mainButton = document.createElement('button');
  mainButton.id = BUTTON_ID;
  mainButton.type = 'button';
  mainButton.classList.add('btn');
  mainButton.textContent = BUTTON_LABEL;
  mainButton.onclick = async () => {
    if(mainButton.disabled) return;
    mainButton.disabled=true;
    try {
      if (!(await rootEnabled())) {
        createToast('请先在 UFI-Tools 中启用高级功能', 'red', 5000);
        return;
      }
      const installed = await ensureBackend();
      if (await HOST.useLocal?.(installed.state)) return;
      if (!installed.ready) {
        await openInstaller();
        return;
      }
      await openManager(installed.output);
    } catch (error) {
      console.error(error);
      createToast(error.message || String(error), 'red', 7000);
    } finally { mainButton.disabled=false; }
  };
  actionsContainer.appendChild(mainButton);
  try {
    mountXdDock();
  } catch (error) {
    document.getElementById(XD_DOCK_ID)?.remove();
    xdDock = null;
    console.error('MiCatty: MetaCubeXD 面板初始化失败', error);
    createToast('MetaCubeXD 面板未加载；MiCatty 管理入口仍可使用。', 'red', 6000);
  }
})
