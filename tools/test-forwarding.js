// Isolated shell tests. Every networking command resolves to a fixture.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const gitExec = process.platform === 'win32'
  ? spawnSync('git', ['--exec-path'], { encoding: 'utf8', windowsHide: true }).stdout.trim()
  : '';
const shell = process.env.F50_TEST_SH || (gitExec
  ? path.resolve(gitExec, '../../..', 'usr/bin/sh.exe')
  : '/bin/sh');
const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'micatty-forwarding-'));
const source = (file) => fs.readFileSync(path.join(root, file), 'utf8').replaceAll('\r\n', '\n');
const put = (file, body) => {
  const target = path.join(fixture, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, body, { mode: 0o700 });
};
const stub = (file, body) => put(file, '#!/bin/sh\n' + body + '\n');
const read = (file) => fs.readFileSync(path.join(fixture, file), 'utf8');
const remove = (file) => fs.rmSync(path.join(fixture, file), { force: true });
const exists = (file) => fs.existsSync(path.join(fixture, file));
const run = (command) => {
  const result = spawnSync(shell, ['-c', 'PATH=./mock:/usr/bin:/bin; export PATH; ' + command], {
    cwd: fixture, encoding: 'utf8', windowsHide: true, timeout: 20000,
  });
  if (result.error) throw result.error;
  return result;
};
const ok = (command) => {
  const result = run(command);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  return result;
};

try {
  const config = 'dns:\n  fake-ip-range: "198.18.0.1/16" # IPv4\n  fake-ip-range6: fdfe:dcba:9876::1/64\n';
  put('device/config/config.yaml', config);
  put('ipv6-targets', 'TPROXY\n');
  put('device/scripts/env.sh', source('scripts/env.sh').replace(/^BASE=.*$/m, 'BASE=./device'));
  put('device/scripts/env.sh', read('device/scripts/env.sh') + '\nis_mihomo_pid(){ [ "$1" = 42 ]; }\n');
  put('device/run/mihomo.pid','42\n');
  stub('device/scripts/stage2', 'case "$2" in show) echo 17890 17891 17892 9099 4 ;; verify) [ "$4" = 42 ] && [ ! -e foreign ]; esac');
  put('device/scripts/firewall-start.sh', source('scripts/firewall-start.sh')
    .replace('/proc/net/ip6_tables_targets', './ipv6-targets'));
  stub('device/scripts/firewall-stop.sh', 'printf "cleanup\\n" >> cleanup.log');
  stub('mock/ip', 'case "$*" in\n  "-o -4 addr show") printf "3: br0    inet 192.168.0.1/24 brd 192.168.0.255\\n" ;;\n  "-6 route show dev br0 scope link") printf "2001:db8:1::/64 dev br0\\n" ;;\nesac');
  const tables = String.raw`case "$*" in
  "-w 15 -t mangle -S") exit 0 ;;
  "-t "*"-S") cat "./$0.$2.rules"; exit $? ;;
  "-t mangle -L "*) cat "./$0.counters"; exit $? ;;
esac
if [ -f fail-individual ]; then exit 1; fi
[ "$1" = -w ] && [ "$3" = -t ] || exit 2
table=$4; shift 4
printf '%s\n' "$*" >> "$0.$table.individual"
`;
  const restore = String.raw`[ "$*" = "-w 15 --noflush" ] || exit 2
if [ -f reject-restore ]; then exit 1; fi
IFS= read -r table || exit 1
name=${"$"}{table#?}
printf '%s\n' "$table" > "$0.$name.batch"
cat >> "$0.$name.batch"
`;
  for (const command of ['iptables', 'ip6tables']) {
    stub('mock/' + command, tables);
    stub('mock/' + command + '-restore', restore);
  }

  const lanCmd = ". ./device/scripts/env.sh; echo $LAN_IF $LAN_NET4";
  assert.equal(ok(lanCmd).stdout.trim(),'br0 192.168.0.0/24');
  const mockIp = read('mock/ip');
  stub('mock/ip','echo "3: ap0 inet 172.21.43.1/23 scope global ap0"');
  assert.equal(ok(lanCmd).stdout.trim(),'ap0 172.21.42.0/23');
  put('device/config/hotspot.conf','br0 192.168.0.0/24\n');
  assert.equal(ok(lanCmd).stdout.trim(),'');
  remove('device/config/hotspot.conf');put('mock/ip',mockIp);
  const start = 'sh ./device/scripts/firewall-start.sh';
  put('foreign','1');
  assert.equal(run(start).status,1,'do not install rules for an unverified listener');
  remove('foreign');
  ok(start);
  const tableNames = [['iptables', 'nat'], ['iptables', 'mangle'], ['ip6tables', 'mangle']];
  const batch = tableNames.map(([exe, table]) => read('mock/' + exe + '-restore.' + table + '.batch'));
  for (const [index, [, table]] of tableNames.entries()) {
    assert.ok(batch[index].startsWith('*' + table + '\n'));
    assert.ok(batch[index].endsWith('COMMIT\n'));
    assert.doesNotMatch(batch[index], /-F |:PREROUTING|FLOWOFFLOAD/);
  }
  assert.ok(batch[0].includes('--to-ports 17892'));
  assert.ok(batch[1].includes('--on-port 17891') && batch[2].includes('--on-port 17891'));
  assert.match(batch[0], /-p tcp --dport 53 -j F50_MIHOMO_DNS/);
  assert.match(batch[0], /-p udp --dport 53 -j F50_MIHOMO_DNS/);
  assert.ok(batch[2].indexOf('fdfe:dcba:9876::1/64 -p udp -j TPROXY') < batch[2].indexOf('fc00::/7 -j RETURN'));
  assert.match(batch[2], /2001:db8:1::\/64 -j RETURN/);
  assert.doesNotMatch(batch[1], /8\.8\.4\.4\/32/);

  put('reject-restore', '');
  assert.match(ok(start).stderr, /batch install failed/);
  for (const [index, [exe, table]] of tableNames.entries()) {
    assert.equal(read('mock/' + exe + '.' + table + '.individual'), batch[index].split('\n').slice(1, -2).join('\n') + '\n');
  }
  put('fail-individual', '');
  const cleanups = read('cleanup.log').trim().split('\n').length;
  assert.equal(run(start).status, 1);
  assert.equal(read('cleanup.log').trim().split('\n').length, cleanups + 2, 'fallback failure must run cleanup');
  remove('fail-individual'); remove('reject-restore');

  put('device/config/direct-ipv4.txt', '# a test IPv4 address, never contacted\r\n 8.8.4.4\r\n8.8.4.4 # duplicate\n');
  assert.match(ok(start).stdout, /IPv4 UDP direct destinations: 1/);
  const bypass = read('mock/iptables-restore.mangle.batch');
  assert.equal(bypass.match(/8\.8\.4\.4\/32 -p udp -j RETURN/g).length, 1);
  assert.ok(bypass.indexOf('53 -j RETURN') < bypass.indexOf('8.8.4.4/32'));
  assert.ok(bypass.indexOf('8.8.4.4/32') < bypass.indexOf('-p udp -j TPROXY'));
  assert.equal(read('mock/ip6tables-restore.mangle.batch'), batch[2], 'IPv6 is unaffected');
  for (const invalid of ['198.18.1.1', '127.0.0.1', '100.64.0.1', '8.8.4.0/24', '256.8.4.4', '010.2.3.4']) {
    put('device/config/direct-ipv4.txt', '8.8.4.4\n' + invalid + '\n');
    assert.match(ok(start).stderr, /已忽略 direct-ipv4\.txt/);
    assert.equal(read('mock/iptables-restore.mangle.batch'), batch[1], 'invalid list must apply no bypass');
  }
  put('device/config/direct-ipv4.txt', '8.8.4.4\n');
  put('device/config/config.yaml', config.replace('198.18.0.1/16', '8.8.0.1/16'));
  assert.match(ok(start).stderr, /已忽略 direct-ipv4\.txt/);
  assert.equal(read('mock/iptables-restore.mangle.batch'), batch[1]);
  put('device/config/config.yaml', config);

  const backend = source('ufi-backend.sh');
  const startFn = backend.indexOf('firewall_table_ready()');
  const endFn = backend.indexOf('rules4_ready()', startFn);
  assert.ok(startFn >= 0 && endFn > startFn);
  put('health-fixture.sh', '. ./device/scripts/env.sh\n' + backend.slice(startFn, endFn) + 'firewall_table_ready "$@"\n');
  const chain4 = '-A F50_MIHOMO -p tcp -j TPROXY --on-port 7894 --on-ip 0.0.0.0 --tproxy-mark 0x40000000/0x40000000\n'
    + '-A F50_MIHOMO -p udp -j TPROXY --on-port 7894 --on-ip 0.0.0.0 --tproxy-mark 0x40000000/0x40000000\n';
  const hook4 = '-A PREROUTING -s 192.168.0.0/24 -i br0 -j F50_MIHOMO\n';
  const check4 = 'sh health-fixture.sh iptables mangle F50_MIHOMO 192.168.0.0/24 TPROXY --on-port 7894';
  put('mock/iptables.mangle.rules', hook4 + chain4); ok(check4);
  put('mock/iptables.mangle.rules', chain4); assert.equal(run(check4).status, 1);
  put('mock/iptables.mangle.rules', hook4.replace('br0', 'wlan0') + chain4); assert.equal(run(check4).status, 1);
  put('mock/iptables.mangle.rules', hook4 + chain4.replaceAll('7894', '9999')); assert.equal(run(check4).status, 1);
  const dnsHook = (transport) => '-A PREROUTING -s 192.168.0.0/24 -i br0 -p ' + transport + ' --dport 53 -j F50_MIHOMO_DNS\n';
  const dnsChain = ['tcp', 'udp'].map((transport) => '-A F50_MIHOMO_DNS -p ' + transport + ' -j REDIRECT --to-ports 1053\n').join('');
  const checkDns = 'sh health-fixture.sh iptables nat F50_MIHOMO_DNS 192.168.0.0/24 REDIRECT --to-ports 1053';
  put('mock/iptables.nat.rules', dnsHook('udp') + dnsHook('tcp') + dnsChain); ok(checkDns);
  put('mock/iptables.nat.rules', dnsHook('udp') + dnsChain); assert.equal(run(checkDns).status, 1);
  const chain6 = chain4.replaceAll('F50_MIHOMO', 'F50_MIHOMO6').replaceAll('0.0.0.0', '::');
  const check6 = "sh health-fixture.sh ip6tables mangle F50_MIHOMO6 '' TPROXY --on-port 7894";
  put('mock/ip6tables.mangle.rules', '-A PREROUTING -i br0 -j F50_MIHOMO6\n' + chain6); ok(check6);
  put('mock/ip6tables.mangle.rules', chain6); assert.equal(run(check6).status, 1);

  const listeners = '. ./device/scripts/env.sh && listeners_ready';
  ok(listeners);
  put('device/run/mihomo.pid','43\n');
  assert.equal(run(listeners).status,1,'wrong process rejected before firewall');
  put('device/run/mihomo.pid','42\n');

  stub('mock/dumpsys', 'cat dump.txt');
  stub('mock/settings', '[ "$*" = "get global tether_offload_disabled" ] || exit 1\nprintf "0\\n"');
  put('dump.txt', 'Hardware offload:\n Offload HALs started\nBPF offload:\n mIsBpfEnabled: true\n Client 192.0.2.99\nLog:\n Offload disabled\n');
  put('mock/iptables.counters', '1 100 RETURN udp -- * * 0.0.0.0/0 0.0.0.0/0 udp dpt:53\n6 400 RETURN udp -- * * 0.0.0.0/0 8.8.4.4\n10 800 TPROXY udp -- * * 0.0.0.0/0 0.0.0.0/0\n');
  put('mock/ip6tables.counters', '4 120 TPROXY udp -- * * ::/0 fdfe:dcba:9876::/64\n8 240 TPROXY udp -- * * ::/0 ::/0\n');
  put('check-forwarding.sh', source('tools/check-forwarding.sh'));
  const report = ok('sh check-forwarding.sh').stdout;
  assert.match(report, /^hardware_offload=hal_started$/m);
  assert.match(report, /^hardware_offload_setting=allowed$/m);
  assert.match(report, /^bpf_offload_config=enabled$/m);
  assert.match(report, /^ipv4_direct_udp_packets=6$/m);
  assert.match(report, /^ipv6_tproxy_udp_packets=12$/m);
  assert.doesNotMatch(report, /192\.0\.2|8\.8\.4\.4|fdfe/);

  stub('mock/id', 'printf "0\\n"');
  put('install.sh', source('install.sh').replace(/^BASE=.*$/m, 'BASE=./device')
    .replace(/^INSTALL_LOCK=.*$/m, 'INSTALL_LOCK=./install.lock'));
  stub('device/bin/mihomo', 'exit 0');
  stub('install-upgrade.sh', 'exit 37');
  stub('device/scripts/ufi-backend.sh', 'printf "unexpected\\n" > boot-called');
  for (const flag of ['', ' --no-start']) {
    assert.equal(run('sh ./install.sh --upgrade' + flag).status, 37);
    assert.equal(exists('boot-called'), false);
  }
  assert.equal(run('sh ./install.sh --upgrade --update-core').status, 37);

  stub('mock/stat', 'printf "test-inode\\n"');
  stub('device/bin/mihomo', 'printf "called\\n" >> version.calls; printf "test version\\n"');
  const version = '. ./device/scripts/env.sh; kernel_version';
  assert.equal(ok(version).stdout, 'test version\n');
  assert.equal(ok(version).stdout, 'test version\n');
  assert.equal(read('version.calls'), 'called\n', 'routine status only starts the core once for the same file');
  stub('mock/stat', 'printf "new-inode\\n"');
  assert.equal(ok(version).stdout, 'test version\n');
  assert.equal(read('version.calls'), 'called\ncalled\n', 'a replacement invalidates the cache');

  // Run the real upgrader with temporary paths and a byte-for-byte fixture
  // for its existing core, replacement, active config and old scripts.
  const payload = 'payload/';
  put(payload + 'install-upgrade.sh', source('install-upgrade.sh')
    .replace('/proc/net/ip6_tables_targets', './ipv6-targets'));
  put(payload + 'scripts/env.sh', source('scripts/env.sh').replace(/^BASE=.*$/m, 'BASE=./device'));
  for (const file of ['firewall-start', 'firewall-stop', 'start', 'stop', 'status', 'boot-start', 'uninstall']) {
    stub(payload + 'scripts/' + file + '.sh', 'exit 0');
  }
  stub('mock/gzip', '[ "$1" = -dc ] || exit 2; cat "$2"');
  if (process.platform === 'win32') {
    // This fixture uses Windows executable permissions and tests the copy fallback.
    stub('mock/ln', 'exit 1');
    stub('mock/chmod', 'exit 0');
  }
  const oldCore = '#!/bin/sh\nprintf "old core\\n"\n';
  const newCore = '#!/bin/sh\nif [ "$1" = -t ] && [ -f bad-config ]; then exit 42; fi\nprintf "new core\\n"\n';
  put(payload + 'runtime/mihomo.gz', newCore);
  put(payload+'frontend.js', '// MiCatty-UI test 2.6-rc2.7 1 mock');
  stub(payload + 'stage2.gz', 'case "$1" in version) echo stage2-v2 ;; ports) [ "$2" = plan ] ;; esac');
  stub(payload + 'ufi-backend.sh', 'if [ -f bad-start ]; then exit 23; fi; printf "%s\\n" "$*" > restart.args');
  const upgradeConfig = 'ipv6: true\ndns:\n  ipv6: true\n  fake-ip-range6: fdfe:dcba:9876::1/64\n'
    + 'proxy-providers:\n  main:\n    url: __SUBSCRIPTION_URL__\n';
  put('device/config/config.yaml', upgradeConfig);
  const resetCore = () => {
    put('device/bin/mihomo', oldCore);
    stub('device/scripts/ufi-backend.sh', 'exit 0');
    stub('device/scripts/start.sh', 'printf "restored\\n" > restore.called');
    stub('device/scripts/stop.sh', 'printf "stopped\\n" >> stop.calls');
    for (const flag of ['bad-start', 'bad-config', 'restart.args', 'restore.called', 'stop.calls', 'device/run/setup-pending']) remove(flag);
  };

  resetCore();
  put('device/run/ufi-backend.lock/pid', '');
  const busy = run('sh payload/install-upgrade.sh --update-core');
  assert.equal(busy.status, 1);
  assert.match(busy.stderr, /另一个后端操作正在运行/);
  assert.equal(exists('stop.calls'), false);
  remove('device/run/ufi-backend.lock/pid');
  fs.rmdirSync(path.join(fixture, 'device/run/ufi-backend.lock'));

  resetCore();
  put('bad-config', '');
  const invalidCore = run('sh payload/install-upgrade.sh --update-core');
  assert.equal(invalidCore.status, 1, invalidCore.stdout + invalidCore.stderr);
  assert.match(invalidCore.stderr, /内核未通过现有配置校验/);
  assert.equal(read('device/bin/mihomo'), oldCore);
  assert.equal(exists('stop.calls'), false, 'preflight failure leaves the running installation alone');

  resetCore();
  put('bad-start', '');
  const failedStart = run('sh payload/install-upgrade.sh --update-core');
  assert.equal(failedStart.status, 1, failedStart.stdout + failedStart.stderr);
  assert.match(failedStart.stderr, /双栈启动失败/, failedStart.stdout + failedStart.stderr);
  assert.equal(read('device/bin/mihomo'), oldCore);
  assert.equal(read('restore.called'), 'restored\n');
  assert.equal(read('device/config/config.yaml'), upgradeConfig);

  resetCore();
  ok('sh payload/install-upgrade.sh --update-core');
  assert.equal(read('device/bin/mihomo'), newCore);
  assert.equal(read('device/scripts/stage2'), read('payload/stage2.gz'));
  assert.match(read('restart.args'), /^restart --upgrade [0-9]+\n$/);
  assert.equal(exists('device/run/ufi-backend.lock'), false);
  assert.equal(read('device/config/config.yaml'), upgradeConfig);

  resetCore();
  ok('sh payload/install-upgrade.sh');
  assert.equal(read('device/bin/mihomo'), oldCore);
  resetCore();
  put('device/run/setup-pending', '');
  ok('sh payload/install-upgrade.sh --pending --update-core');
  assert.equal(read('device/bin/mihomo'), newCore);
  assert.equal(exists('stop.calls'), false);
  assert.equal(exists('restart.args'), false);
  assert.equal(read('device/config/config.yaml'), upgradeConfig);
  console.log('PASS forwarding, listener and version checks, and core upgrade preflight, commit and rollback');
} finally {
  assert.equal(path.dirname(fixture), os.tmpdir());
  assert.ok(path.basename(fixture).startsWith('micatty-forwarding-'));
  fs.rmSync(fixture, { recursive: true, force: true });
}
