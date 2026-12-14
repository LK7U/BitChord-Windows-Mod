const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const source='v22/bc-pt-v22',dest='v25/bc-lyrics-v25';
const specs=JSON.parse(fs.readFileSync(source+'/registry.json','utf8'));
function digest(file){return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')}
fs.mkdirSync(dest,{recursive:true});
for(const [name,model] of Object.entries(specs)){
 if(!['fren','esen','enpt'].includes(name))continue;
 fs.mkdirSync(dest+'/models/'+name,{recursive:true});
 for(const [type,meta] of Object.entries(model)){
  const path='/models/'+name+'/'+type+'.bin';
  assert.equal(digest(source+path),meta.expectedSha256Hash);
  fs.copyFileSync(source+path,dest+path);
 }
}
for(let f of ['runtime.cjs','registry.json','prepare.cjs','bergamot-translator-worker.wasm','browsermt-bergamot-translator-0.4.9.tgz','NOTICE.txt'])fs.copyFileSync(source+'/'+f,dest+'/'+f);
let js=fs.readFileSync(source+'/engine.cjs','utf8')
 .replace('function translate(lang,texts)','function translate(lang,texts,target)')
 .replace("const models=[{from:'en',to:'pt'}];","const models=target==='pt'?[{from:'en',to:'pt'}]:[];")
 .replace('({id,lang,texts})','({id,lang,texts,target})').replace('lines:translate(lang,texts)','lines:translate(lang,texts,target)');
assert(js.includes('texts,target)')&&js.includes('models=target'));
fs.writeFileSync(dest+'/engine.cjs',js);
console.log('Verified offline model checksums',fs.readdirSync(dest+"/models"));
