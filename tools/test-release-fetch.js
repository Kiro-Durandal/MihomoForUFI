// Offline contract for the release JS. Network and device are replaced by UFI receipts.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const source = read('frontend/manager.js');
const manifest = JSON.parse(read('release-manifest.json'));
const {spawnSync} = require('node:child_process');
const crypto = require('node:crypto');
const os = require('node:os');
const bundle=read('dist/MiCatty.js');
const embedded=JSON.parse(bundle.match(/, pin = (\{.*\});/)[1]);
assert.equal(embedded.version, manifest.version);
assert.equal(embedded.core, manifest.third_party_source.version);
for (const k of ['package', 'upgrade_package']) assert.deepEqual(embedded[k], manifest[k]);
// Both packages now carry the same signed frontend. Check the actual core savings.
assert.ok(embedded.package.bytes - embedded.upgrade_package.bytes > 20*1024*1024);
assert.ok(embedded.upgrade_package.bytes < 3*1024*1024);
assert.ok(bundle.includes(source.trim()));
assert.ok(read('dist/frontend.js').includes(source.trim()));
for (const pkg of [embedded.package,embedded.upgrade_package]) {
  const data = fs.readFileSync(path.join(root,'dist',pkg.name));
  assert.equal(data.length,pkg.bytes);
  assert.equal(crypto.createHash('sha256').update(data).digest('hex'),pkg.sha256);
}

// Execute the generated curl receipt/size/hash logic with only a local file as transport.
function receiptTest(script, pkg) {
  const sh = process.env.F50_TEST_SH || (process.platform !== 'win32' && '/bin/sh');
  if (!sh) return;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'micatty-transfer-'));
  const mock = script.replace('/data/data/com.minikano.f50_sms/files/curl','./curl')
    .replace('/data/local/tmp/mi-mihomo-rc27-package.Xyz123','./output');
  assert.ok(mock.includes('P=\'./output\'') && !mock.includes('/data/'));
  const write = (name,data) => fs.writeFileSync(path.join(dir,name),data,{mode:0o700});
  try {
    write('curl','#!/bin/sh\ncat input > output || exit 23\nprintf 200\n');
    if (process.platform === 'win32') write('sha256sum', '#!/bin/sh\nexec "' + process.execPath.replaceAll('\\','/') +
      '" -e \'process.stdout.write(require("crypto").createHash("sha256").update(require("fs").readFileSync(0)).digest("hex")+"  -")\'\n');
    const run = (data,code) => {
      write('input',data);
      const child = spawnSync(sh,['-c','PATH=.:/usr/bin:/bin; export PATH; '+mock],{cwd:dir,encoding:'utf8',windowsHide:true});
      assert.equal(child.status,0,child.stderr);
      assert.ok(child.stdout.trim().endsWith('='+code+':200'),child.stdout+child.stderr);
    };
    const bytes = fs.readFileSync(path.join(root,'dist',pkg.name));
    run(bytes,0); bytes[0]^=1; run(bytes,102); run(bytes.subarray(1),101);
    console.log('PASS shell receipts with real, corrupted and truncated package bytes');
  } finally {
    for (const name of ['curl','sha256sum','input','output']) fs.rmSync(path.join(dir,name),{force:true});
    fs.rmdirSync(dir);
  }
}
assert.doesNotMatch(source, /raw\.githubusercontent\.com|fetchReleaseManifest|readManifestFile/);
assert.match(source,/HOST\.checkManifest\(raw,sig\)/);
const part = (start, end) => {
  const a = source.indexOf(start), b = source.indexOf(end, a);
  assert.ok(a >= 0 && b > a, start);
  return source.slice(a, b);
};
let commands, responses, uploads, progress, timers, installOK, slow;
const reset = (...codes) => {
  commands = []; responses = codes; uploads = []; progress = []; timers = new Set();
  installOK = true; slow = false;
};
const downloads = () => commands.filter(c => c.includes('--output '));
const shell = async (script, timeout) => {
  assert.ok(script.length <= 2048 && timeout <= 300000);
  commands.push(script);
  if (script.startsWith('mktemp ')) return {success:true, content:'/data/local/tmp/mi-mihomo-rc27-package.Xyz123\n'};
  if (script.startsWith('stat -c')) return {success:true, content:String(Math.floor(manifest.package.bytes / 2))};
  if (script.includes('--output ')) {
    if (slow) await new Promise(r => setTimeout(r, 15));
    const status = responses.shift();
    const marker = script.match(/__MI_FETCH_\d+_\d+__/)[0];
    return {success:true, content:status === 'lost' ? '' : marker + '=' + status + '\n'};
  }
  if (script.includes('STAGE=')) return {success:true,content:'__MI_RC2_INSTALL_EXIT__=' + (installOK ? 0 : 1) + '\n'};
  if (script.startsWith('rm -f ')) return {success:true, content:''};
  throw new Error('unexpected shell operation');
};
const helpers = new Function('runShellWithRoot','uploadFileToUfi','setTimeout','clearTimeout',
  'const HOST={};'+part('  const PLUGIN_VERSION =', '  const MODAL_NAME =') +
  part('  const shellQuote =','  const downloadText =') +
  'let backendCallSequence=0;' +
  part('  const validateReleaseManifest =','  const ACTIONS =') +
  'return {validateReleaseManifest,selectInstallPackage,runReleaseInstaller,recommendCore};'
)(shell, async f => {uploads.push(f);return '/mock/uploads/input.tar';},
  (fn,ms) => {const timer = setTimeout(() => {timers.delete(timer);fn();},ms === 1000 ? 0 : 5);timers.add(timer);return timer;},
  id => {timers.delete(id);clearTimeout(id);});
const {validateReleaseManifest,selectInstallPackage,runReleaseInstaller,recommendCore} = helpers;
const full = validateReleaseManifest(embedded), light = selectInstallPackage(full,true);
assert.equal(light.package.name, manifest.upgrade_package.name);
assert.equal(selectInstallPackage(full,false).package.name,manifest.package.name);
for (const [current,expected] of [['Mihomo Meta v1.19.34 android arm64',false],['v1.9.99',true],['v1.19.33',true],['v1.19.100',false],['v2.0.0',false],['unknown',false]]) {
  assert.equal(recommendCore(current,embedded.core),expected,current);
}
for (const url of ['https://mirror.invalid/package.tar',embedded.package.url.replace('v2.6-rc2.7','main'),embedded.package.url+'?id=1',embedded.package.url.replace('github.com','github.com:1234')]) {
  assert.throws(()=>validateReleaseManifest({...embedded,package:{...embedded.package,url}}));
}
const run = (pkg=full, proxy=false, file=null, replace=false) => runReleaseInstaller(pkg,file,(m,p)=>progress.push(p),replace,proxy);
(async () => {
  reset('0:200'); slow=true;
  await run();
  assert.equal(downloads().length,1);
  assert.match(downloads()[0],/--noproxy '\*'/);
  assert.ok(downloads()[0].includes(full.package.url));
  assert.ok(progress.includes(50) && progress.includes(100));
  assert.equal(timers.size,0);
  assert.ok(commands.find(c=>c.includes('STAGE=')).includes(full.package.sha256));
  reset('102:200','0:200');
  await run(light,17890);
  assert.match(downloads()[0],/--proxy 'http:\/\/127.0.0.1:17890'/);
  assert.match(downloads()[1],/--noproxy '\*'/);
  assert.ok(downloads().every(c=>c.includes(light.package.url) && c.includes(light.package.sha256)));
  assert.equal(commands.filter(c=>c.includes('STAGE=')).length,1);
  receiptTest(downloads()[1],light.package);
  assert.doesNotMatch(commands.find(c=>c.includes('STAGE=')),/--update-core/);
  reset('28:000','0:200');await run(full,false,null,true);
  assert.ok(downloads().every(c=>!c.includes("--proxy ")), "never use an unverified port");
  assert.match(commands.find(c=>c.includes('STAGE=')),/--update-core/);
  reset('28:000','102:200');
  await assert.rejects(run(),/SHA-256 不一致/);
  assert.equal(downloads().length,2);
  assert.ok(!commands.some(c=>c.includes('STAGE=')));
  assert.ok(commands.at(-1).startsWith('rm -f '));
  reset('22:404','22:404');await assert.rejects(run(),/是否已发布/);
  assert.equal(downloads().length,2);
  reset('28:000','0:200');
  await assert.rejects(runReleaseInstaller(full,null,()=>{},false,0,()=>commands.some(s=>s.includes('--output '))),/取消/);
  assert.equal(downloads().length,1);
  assert.ok(!commands.some(s=>s.includes('STAGE=')));
  reset('lost');await assert.rejects(run(),/回执/);
  reset('0:200');installOK=false;await assert.rejects(run(),/安装未完成/);
  assert.equal(downloads().length,1,'never retry a failed installation');
  reset();
  await assert.rejects(run(light,false,{name:'other.tar',size:1}),/文件名/);
  await assert.rejects(run(light,false,{name:light.package.name,size:1}),/大小/);
  assert.equal(uploads.length,0);
  await run(light,false,{name:light.package.name,size:light.package.bytes});
  assert.equal(downloads().length,0);assert.equal(uploads.length,1);
  assert.ok(commands[0].includes(light.package.sha256));
  console.log('PASS embedded pins, numeric version choice, download progress, GitHub-only failover, single TAR and fail-closed receipts');
})().catch(e=>{console.error(e);process.exitCode=1;});
