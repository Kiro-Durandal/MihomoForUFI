// Optional real-browser DOM regression using an isolated blank page and the
// inspected UFI helper file. No real device, personal profile or network.
// Set MI_TEST_PLAYWRIGHT_MODULE, MI_TEST_BROWSER_PATH and MI_TEST_UFI_UTILS.
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.MI_TEST_PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const plugin = fs.readFileSync(path.join(root, 'dist/MiCatty.js'), 'utf8');
const ufi = fs.readFileSync(process.env.MI_TEST_UFI_UTILS, 'utf8');
const section = (start, end) => {
  const a = ufi.indexOf(start), b = ufi.indexOf(end, a);
  assert.ok(a >= 0 && b > a, 'unsupported UFI helper layout'); return ufi.slice(a, b);
};
const helpers = section('let modalTimer = null', 'const debounce =')
  + '\n' + section('const createModal =', '// 安全DOM');

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.MI_TEST_BROWSER_PATH || undefined });
  try {
    for (const viewport of [{ width: 1100, height: 820 }, { width: 390, height: 780 }]) {
      const page = await browser.newPage({ viewport });
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.route('**/*', (route) => route.abort());
      await page.exposeFunction('__hashText', (text) => crypto.createHash('sha256').update(text).digest('hex'));
      await page.setContent(`<!doctype html><html><head><style>
        html {font-size:24px} body {background:#172936;color:#eee;font:16px sans-serif}
        .modal {position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);box-sizing:border-box;padding:16px;background:#213746;border-radius:10px;overflow:auto;max-height:90vh}
        .title {font-size:18px;margin:0 0 8px} button {padding:8px 10px;background:#0a4660;color:#fff;border:0;border-radius:6px;cursor:pointer;font-size:15px}
        textarea,input {box-sizing:border-box;background:#122430;color:#eee;border:1px solid #456;padding:6px;font-size:14px}
      </style></head><body><div id="BG_OVERLAY"><div class="container"><div class="functions-container"><div class="actions-buttons"></div></div></div></div></body></html>`);
      await page.addScriptTag({ content: `
        const t = key => key, isPromise = fn => fn?.constructor?.name === 'AsyncFunction';
        window.UFI_DATA = {lan_ipaddr:'192.0.2.1'};
        window.__calls = []; window.__uploaded = ''; window.__toasts = [];
        window.__config = "external-controller: '0.0.0.0:9099'\\nsecret: '123456'\\ndns:\\n  ipv6: true\\nproxy-providers:\\n  main:\\n    url: 'https://example.invalid/old'\\n" + '# harmless editor test line\\n'.repeat(1500);
        const createToast = (...args) => window.__toasts.push(args);
        const checkAdvancedFunc = async () => true;
        const common_headers = {}, KANO_baseURL = '/mock';
        window.confirm = () => true;
        window.fetch = async (url, options) => {
          if (url !== '/mock/upload_img') throw new Error('unexpected network call');
          const file = options.body.get('file'); window.__uploaded = await file.text();
          return {ok:true,status:200,json:async()=>({url:'uploads/'+file.name})};
        };
        const runShellWithRoot = async command => {
          window.__calls.push(command);
          if (window.__installState !== undefined) {
            if (command.includes(' status 2>/dev/null')) return {success:true,content:window.__installState};
            if (command.startsWith('mktemp ')) return {success:true,content:'/data/local/tmp/mi-mihomo-rc27-package.fixture'};
            if (command.includes('--output ')) {
              const id = command.match(/__MI_FETCH_\\d+_\\d+__/)[0];
              return {success:true,content:id+'=0:200'};
            }
            if (command.includes('STAGE=')) return {success:true,content:'__MI_RC2_INSTALL_EXIT__=1'};
          }
          const marker = command.match(/__MI_BACKEND_EXIT_\\d+_\\d+__/);
          let output = 'installed=1\\nconfigured=1\\nbackend=2.6-rc2.7\\ntproxy_listen=0.0.0.0\\ncontroller_port=9099\\ncontroller_address=0.0.0.0:9099\\nrunning=1\\n';
          if (command.includes("'config-read'")) {
            const sha = await window.__hashText(window.__config);
            return {success:true,content:marker[0]+'BEGIN'+window.__config.replaceAll('%','%25').replaceAll('\\r','%0D')+marker[0]+'=0:'+sha};
          }
          else if (command.includes("'config-apply'")) {
            if (!command.includes("'" + await window.__hashText(window.__config) + "'")) throw new Error('stale digest');
            window.__config = window.__uploaded;
            const stage = command.includes("'STAGE_TWO'") ? 'STAGE_TWO' : command.includes("'STAGE_CLEAR'") ? 'STAGE_CLEAR' : '';
            if (stage) {
              window.__config = window.__uploaded.replace('# MiCatty:stage2 group fixture\\n', '');
              if (stage === 'STAGE_TWO') window.__config += '# MiCatty:stage2 group fixture\\n';
              output += 'subscription_mode=' + stage + '\\nrelay_count=2\\nrelay_attempt=2\\nrule_count=2\\nhealth_confirmed=1\\nupload_sha256=' + await window.__hashText(window.__uploaded) + '\\n';
            }
            if (!stage && command.includes("'REFRESH_MAIN'") && window.__uploaded.includes('port: 7892')) {
              window.__config = window.__uploaded.replace('port: 7892','port: 17890');
              output += 'ports_verified=1\\nports_changed=1\\nhealth_confirmed=1\\nmixed_port=17890\\ntproxy_port=7894\\ndns_port=1053\\nupload_sha256=' + await window.__hashText(window.__uploaded) + '\\n';
            }
            output += 'effective_nodes=1\\nconfig_sha256=' + await window.__hashText(window.__config) + '\\napply_mode=reload\\n';
          } else if (command.includes("'provider-status'")) output = '{"proxies":[{"name":"public-test-node"}]}';
          return {success:true,content:output+(marker ? '\\n'+marker[0]+'=0\\n' : '')};
        };
        ${helpers}
      ` });
      await page.evaluate((code) => eval(code), plugin);
      await page.evaluate(()=>{window.__installState='';});
      await page.locator('#mi_mihomo_manager_btn_v26').click();
      await page.waitForFunction(()=>window.__toasts.some(t=>t[0].includes('状态读取失败')));
      assert.equal(await page.locator('.mi-install-github').count(),0);
      await page.evaluate(()=>{delete window.__installState;});
      await page.locator('#mi_mihomo_manager_btn_v26').click();
      await page.locator('#mi_status_card').filter({hasText:'沿用 TProxy 监听地址 0.0.0.0'}).waitFor({timeout:5000});
      await page.locator('#mi_config_edit').click();
      const editor = page.locator('#mi_config_editor');
      await editor.waitFor({ state: 'visible' });
      assert.equal(await page.locator('#mi_mihomo_manager_v26').isVisible(), false, 'parent manager must not expose its Close button behind the editor');
      assert.equal(await editor.locator('button').count(), 2, 'only Cancel/Save, no duplicate Close');
      assert.equal(await editor.locator('.content button').count(), 0, 'actions must be outside the scrolling content');
      assert.equal(await editor.locator('.title .mi-editor-actions button').count(), 2);
      assert.deepEqual(await editor.locator('button').allTextContents(), ['取消', '保存并应用']);
      const save = editor.locator('.mi-editor-save'), cancel = editor.locator('.mi-editor-cancel');
      const saveRect = await save.boundingBox(), areaRect = await editor.locator('textarea').boundingBox();
      assert.ok(saveRect.y >= 0 && saveRect.y + saveRect.height <= areaRect.y, 'toolbar must remain above the editor');
      assert.ok(saveRect.x >= 0 && saveRect.x + saveRect.width <= viewport.width, 'toolbar must fit mobile viewport');
      await editor.locator('textarea').evaluate((area) => { area.scrollTop = area.scrollHeight; });
      assert.deepEqual(await save.boundingBox(), saveRect, 'scrolling YAML must not move actions');
      if (process.env.MI_TEST_SCREENSHOT_DIR) {
        await page.screenshot({path:path.join(process.env.MI_TEST_SCREENSHOT_DIR, `editor-${viewport.width}.png`)});
      }
      const beforeCancel = await page.evaluate(() => window.__config);
      await editor.locator('textarea').fill('# cancelled'); await cancel.click();
      await editor.waitFor({state:'detached'});
      assert.equal(await page.locator('#mi_mihomo_manager_v26').isVisible(), true, 'Cancel restores the manager');
      assert.equal(await page.evaluate(() => window.__config), beforeCancel, 'Cancel does not modify config');
      await page.locator('#mi_config_edit').click();
      await page.locator('#mi_config_editor .mi-editor-text').fill(beforeCancel + '# saved\n');
      await page.locator('#mi_config_editor .mi-editor-save').click();
      await page.locator('#mi_config_editor').waitFor({state:'detached'});
      assert.equal(await page.locator('#mi_mihomo_manager_v26').isVisible(), true, 'Save restores the manager');
      assert.equal(await page.evaluate(() => window.__config), beforeCancel + '# saved\n');
      for (const [entry, dialog, cancelSelector] of [
        ['mi_controller_settings','mi_controller_settings_dialog','.mi-controller-cancel'],
        ['mi_subscription','mi_subscription_dialog','.mi-subscription-cancel'],
      ]) {
        for (let attempt=0; attempt<2; attempt++) {
          await page.locator('#'+entry).click();
          await page.locator('#'+dialog).waitFor({state:'visible'});
          assert.equal(await page.locator('#'+entry).count(), 1, 'opening a dialog must not remove its entry');
          assert.equal(await page.locator('#'+dialog).count(), 1, 'no duplicate dialog IDs');
          await page.locator('#'+dialog+' '+(attempt ? '#'+dialog+'_close' : cancelSelector)).click();
          await page.locator('#'+dialog).waitFor({state:'detached'});
          assert.equal(await page.locator('#'+entry).count(), 1);
        }
      }
      await page.locator('#mi_versions').click();
      const versions=page.locator('#mi_mihomo_installer_v26_rc27');
      await versions.waitFor({state:'visible',timeout:4500});
      assert.ok(await versions.locator('.mi-install-ui').isVisible());
      await versions.locator('button[id$="_close"]').click();
      await versions.waitFor({state:'hidden'});
      await page.locator('#mi_subscription').waitFor({state:'visible',timeout:5000});
      await page.evaluate(config=>{window.__config=config;},fs.readFileSync(path.join(root,'config/config.template.yaml'),'utf8').replace(/\r?\n/g,'\r\n'));
      let firstSub=true;
      for (const mode of ['REFRESH_MAIN','STAGE_TWO', 'STAGE_CLEAR', 'REFRESH_MAIN']) {
        await page.locator('#mi_subscription').click();
        const dialog = page.locator('#mi_subscription_dialog');
        const box = dialog.locator('.mi-stage-two');
        await box.waitFor({ state: 'visible' });
        assert.equal(await box.isChecked(), mode === 'STAGE_CLEAR');
        await box.setChecked(mode === 'STAGE_TWO');
        await dialog.locator('.mi-subscription-control').fill('9191');
        const field=dialog.locator('.mi-subscription-input');
        assert.equal(await field.inputValue(),firstSub?'':'https://sub.example.invalid/new');
        assert.equal(await field.getAttribute('type'),'url');
        await field.focus();await field.blur();
        assert.equal(await field.getAttribute('type'),'password');
        await field.focus();assert.equal(await field.getAttribute('type'),'url');
        if(firstSub) await field.fill('https://sub.example.invalid/new');
        firstSub=false;
        await dialog.locator('.mi-subscription-apply').click();
        await dialog.locator('.mi-subscription-result').filter({hasText:'已加载 1 个有效节点'}).waitFor({timeout:5000});
        const last = await page.evaluate(() => window.__calls.filter(s => s.includes("'config-apply'")).at(-1));
        assert.ok((await page.evaluate(()=>window.__uploaded)).includes('0.0.0.0:9191'));
        assert.ok((await page.evaluate(()=>window.__config)).includes('port: 17890'));
        assert.ok(last.includes("'" + mode + "'"));
        assert.ok(!last.includes('sub.example.invalid'));
        await dialog.locator('.mi-subscription-cancel').click();
        await dialog.waitFor({state:'detached'});
      }
      await page.evaluate(() => {
        document.querySelector('#mi_mihomo_manager_v26')?.remove();
        window.confirm = () => { throw new Error('unexpected second confirmation'); };
      });
      const manifest = JSON.parse(fs.readFileSync(path.join(root,'release-manifest.json'),'utf8'));
      for (const [version, expectedCore] of [['',false],['v1.19.31',true],['v1.19.34',false]]) {
        await page.evaluate(v => {
          window.__calls = [];
          window.__installState = v ? 'installed=1\nbackend=2.6-rc2.5\nrunning=1\nmixed_port=17890\nports_verified=1\nversion=Mihomo Meta '+v+' android arm64\n' : 'installed=0\n';
        }, version);
        await page.locator('#mi_mihomo_manager_btn_v26').click();
        const popup = page.locator('#mi_mihomo_installer_v26_rc27');
        await popup.waitFor({state:'visible',timeout:4000});
        const choice = popup.locator('.mi-install-update-core');
        if (version) {
          assert.equal(await choice.isChecked(),expectedCore);
          await choice.setChecked(!expectedCore);
          assert.ok((await popup.locator('.mi-install-filename').textContent()).includes(expectedCore?'upgrade.tar':'arm64.tar'));
          await choice.setChecked(expectedCore);
        } else assert.equal(await choice.count(),0);
        const wanted = !version || expectedCore ? manifest.package : manifest.upgrade_package;
        assert.ok((await popup.locator('.mi-install-filename').textContent()).includes(wanted.name));
        assert.equal(await popup.locator('input[type=file]').getAttribute('multiple'),null);
        assert.ok(await popup.evaluate(el=>el.scrollWidth <= el.clientWidth+1));
        if (version === 'v1.19.34') {
          await popup.locator('input[type=file]').setInputFiles(path.join(root,'dist',wanted.name));
        } else {
          await popup.locator('.mi-install-github').click();
        }
        await popup.locator('.mi-install-output').filter({hasText:'退出码 1'}).waitFor({timeout:5000});
        const commands = await page.evaluate(()=>window.__calls);
        assert.equal(commands.filter(c=>c.includes('STAGE=')).length,1);
        assert.equal(commands.find(c=>c.includes('STAGE=')).includes('--update-core'),expectedCore);
        const network = commands.filter(c=>c.includes('--output '));
        if (version === 'v1.19.34') assert.equal(network.length,0);
        else {
          assert.equal(network.length,1);
          assert.ok(network[0].includes(wanted.url));
          assert.equal(network[0].includes('--proxy '),Boolean(version));
        }
        await popup.locator('button[id$="_close"]').click();
        await popup.waitFor({state:'hidden'});
      }
      assert.deepEqual(errors, []);
      await page.close();
    }
    console.log('PASS real UFI modal DOM: desktop/mobile outer toolbar, Cancel/Save, repeated controller/subscription entries');
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
