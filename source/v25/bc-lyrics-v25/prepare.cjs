const fs=require('fs'),path=require('path'),crypto=require('crypto');
const read=f=>fs.readFileSync('package/worker/'+f,'utf8');
const raw=read('translator-worker.js');
const runtime=read('bergamot-translator-worker.js');
let engine=raw.slice(raw.indexOf('class YAML'),raw.indexOf('function cloneError'))
 .replace("const response = await self.fetch(new URL('./bergamot-translator-worker.wasm', self.location));","const response = require('node:fs').readFileSync(require('node:path').join(__dirname,'bergamot-translator-worker.wasm'));")
 .replace('WebAssembly.instantiateStreaming(response','WebAssembly.instantiate(response')
 .replace("self.Module = Module;",'')
 .replace("self.importScripts('bergamot-translator-worker.js');",'initializeRuntime();');
if(engine.includes('self.'))throw Error('worker conversion');
fs.writeFileSync('runtime.cjs','// Derived from @browsermt/bergamot-translator 0.4.9 worker. MPL 2.0. Local Node loader.\nvar Module={};\nfunction initializeRuntime(){\n'+runtime.replace('var Module = typeof Module != "undefined" ? Module : {};','')+'\n}\n'+engine+'\nmodule.exports=BergamotTranslatorWorker;');
fs.copyFileSync('package/worker/bergamot-translator-worker.wasm','bergamot-translator-worker.wasm');
const reg=require('./registry.json');
for (const model of ['enpt','fren','esen'])for(const [key,entry] of Object.entries(reg[model])){
 const hash=crypto.createHash('sha256').update(fs.readFileSync('models/'+model+'/'+key+'.bin')).digest('hex');
 if(hash!==entry.expectedSha256Hash)throw Error(model+' '+key);
}
console.log('Model checksums OK');
