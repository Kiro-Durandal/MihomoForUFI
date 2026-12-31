// Sign build artifacts on the maintainer machine. Keys never enter dist or a TAR.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const root = path.resolve(__dirname,'..');
const read = name => fs.readFileSync(path.join(root,name),'utf8').replace(/\r\n/g,'\n');
const put = (name,txt) => fs.writeFileSync(path.join(root,name),txt);
const verifyOnly=process.env.MICATTY_VERIFY_SIGNATURES==='1';
const key=verifyOnly?null:crypto.createPrivateKey({key:Buffer.from(process.env.MICATTY_SIGNING_DER_HEX,'hex'),format:'der',type:'pkcs8'});
const pub=read('frontend/public.hex').trim();
const verifier=crypto.createPublicKey({key:{kty:'OKP',crv:'Ed25519',x:Buffer.from(pub,'hex').toString('base64url')},format:'jwk'});
const sign=(kind,data)=>{
  const bytes=Buffer.from('MiCatty/'+kind+'/1\n'+data);
  const sig=verifyOnly ? Buffer.from(JSON.parse(read('.github/release-signatures.json'))[kind],'hex') : crypto.sign(null,bytes,key);
  if(!crypto.verify(null,bytes,verifier,sig)) throw Error('Release mismatch: '+kind+'. Verify artifact hashes before signing.');
  return sig.toString('hex');
};
const src = read('frontend/manager.js').trim();
const version = src.match(/const PLUGIN_VERSION = '([^']+)'/)[1];
const backend = src.match(/const BACKEND_VERSION = '([^']+)'/)[1];
const revision = Number(read('frontend/revision.txt').trim());
if (!Number.isSafeInteger(revision) || revision<1) throw Error('Invalid revision');
const header = [version,backend,revision].join(' ');
const signed = '// MiCatty-UI '+header+' '+sign('frontend',header+'\n'+src)+'\n'+src+'\n';
if(process.argv[2]==='prepare'){
  put('dist/frontend.js',signed);
  put('.release-work/frontend.js',signed);
} else {
  const raw=read('dist/release-manifest.json').trim();
  const manifest=JSON.parse(raw);
  if(manifest.version!==version||manifest.channel!=='beta') throw Error('Version mismatch');
  put('dist/release-manifest.sig',sign('manifest',raw)+'\n');
  const lib=read('frontend/vendor/nacl-fast.min.js').trim();
  const bundle=read('frontend/loader.js')
    .replace('/*NACL*/',()=>lib)
    .replace('/*PUBLIC*/',()=>JSON.stringify(pub))
    .replace('/*PIN*/',()=>JSON.stringify(manifest))
    .replace('/*BUILTIN*/',()=>src);
  if(bundle.toLowerCase().indexOf('</script>')!==bundle.toLowerCase().lastIndexOf('</script>')) throw Error('Unexpected script boundary');
  put('dist/MiCatty.js',bundle);
}
