const {fs,h,b,base,hash}=require('./base.cjs'),vm=require('node:vm'),assert=require('node:assert/strict');
const buf=fs.readFileSync('v275/updated.asar');
const data=JSON.parse(buf.subarray(16,16+buf.readUInt32LE(12))),start=8+buf.readUInt32LE(4),modified=[];
let count=0;
const bytes=v=>buf.subarray(start+Number(v.offset),start+Number(v.offset)+v.size);
function verify(a,orig,p=''){
 assert.deepEqual(Object.keys(a.files).filter(k=>k!=="no-added-files.js"),Object.keys(orig.files));
 for(const [k,v] of Object.entries(a.files)){
   const ov=orig.files[k];if(v.files){verify(v,ov,p+k+'/');continue}
   const raw=bytes(v);count++;
   if(v.integrity){
     assert.equal(hash(raw),v.integrity.hash,k);
     const blocks=[];
     for(let i=0;i<raw.length;i+=v.integrity.blockSize)blocks.push(hash(raw.subarray(i,i+v.integrity.blockSize)));
     assert.deepEqual(blocks,v.integrity.blocks,k);
   }
   if(k==="no-added-files.js"){assert(!ov);modified.push(k);continue}if(k.endsWith(".cjs"))new vm.Script(raw.toString());if(!raw.equals(b.subarray(base+Number(ov.offset),base+Number(ov.offset)+ov.size))){
     assert(raw.equals(fs.readFileSync('v275/'+k)));modified.push(k);
   }
 }
}
verify(data,h);
assert.equal(modified.length,3);console.log(count,'files verified, changed:',modified);
const modules=new Map(),assets=data.files.renderer.files.assets.files;
function load(id) {
 id=id.replace(/^\.\//,'');
 if(!modules.has(id)) {
   assert(assets[id],id);
   modules.set(id,new vm.SourceTextModule(bytes(assets[id]).toString('utf8'),{identifier:id}));
 }
 return modules.get(id);
}
(async()=>{for(let k of modified.filter(k=>k.endsWith(".js"))){let mod=load(k);if(mod.status==='unlinked')await mod.link(load);assert.equal(mod.status,'linked')};console.log('ESM dependencies linked:',modules.size)})().catch(e=>{console.error(e);process.exitCode=1})


