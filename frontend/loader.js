//<script>
// MiCatty • UFI-Tools. Import this file once. No writes to custom_head.
(async () => {
  'use strict';
  const module = {exports:{}};
  /*NACL*/
  const publicKey = /*PUBLIC*/, pin = /*PIN*/;
  const builtin =
/*BUILTIN*/
  ;
  const bytes = s => Uint8Array.from(s.match(/../g), h => parseInt(h,16));
  const verify = (kind,raw,sig) => {
    if (!/^[0-9a-f]{128}$/.test(sig) || !module.exports.sign.detached.verify(
      new TextEncoder().encode('MiCatty/'+kind+'/1\n'+raw),bytes(sig),bytes(publicKey)
    )) throw Error('MiCatty 签名校验未通过');
  };
  const checkUI = text => {
    const raw = text.replace(/\r\n/g,'\n').trim();
    const m = /^\/\/ MiCatty-UI (([a-zA-Z0-9.-]+) ([a-z0-9.-]+) ([1-9]\d{0,8})) ([a-f0-9]{128})\n/.exec(raw);
    if (!m) throw Error('前端格式不完整');
    const src = raw.slice(m[0].length);
    verify('frontend',m[1]+'\n'+src,m[5]);
    return {src,version:m[2],backend:m[3],revision:Number(m[4])};
  };
  const checkManifest = (text,signature) => {
    const raw=text.replace(/\r\n/g,'\n').trim();
    verify('manifest',raw,signature.trim());
    const m=JSON.parse(raw);
    if (m.loader !== 1) throw Error('新版需要重新导入 MiCatty.js');
    return m;
  };
  const buttonId='mi_mihomo_manager_btn_v26';
  const detach=()=>[buttonId,'mi_mihomo_xd_dock_v26','mi_mihomo_manager_v26'].forEach(id=>document.getElementById(id)?.remove());
  let loading=false;
  const host = {pin,release:pin,checkManifest,checkUI,active:pin.backend,revision:pin.frontend.revision,
    async useLocal(state){
      if (!state.ui_revision || loading || state.installed!=='1') return false;
      loading=true;
      let replaced=false;
      try {
        const reply=await runShellWithRoot('cat /data/f50-mihomo/scripts/frontend.js',15000);
        if(!reply?.success) throw Error('设备读取失败');
        const ui=checkUI(String(reply.content||''));
        if(ui.backend!==state.backend || String(ui.revision)!==state.ui_revision) throw Error('前后端版本不匹配');
        if(ui.backend===host.active && ui.revision===host.revision) return false;
        if(ui.backend===pin.backend && ui.revision<pin.frontend.revision) throw Error('设备前端版本过低');
        const factory=new Function('return (\n'+ui.src+'\n)')();
        if(typeof factory!=='function') throw Error('无法加载设备前端');
        detach();
        replaced=true;
        host.active=ui.backend;
        host.revision=ui.revision;
        await factory(host);
        await document.getElementById(buttonId).onclick();
        return true;
      } catch(err) {
        createToast('设备前端不可用，已使用内置界面。'+err.message,'orange',6000);
        if(replaced || host.active!==pin.backend || host.revision!==pin.frontend.revision){
          detach();
          host.active=pin.backend;
          host.revision=pin.frontend.revision;
          await builtin(host);
          await document.getElementById(buttonId).onclick();
          return true;
        }
        return false;
      } finally { loading=false; }
    }
  };
  await builtin(host);
})();
//</script>
