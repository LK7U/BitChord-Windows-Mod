const {fs,h,b,base,assets,hash}=require('./base.cjs'),assert=require('node:assert/strict'),prettier=require('prettier');
const edits=new Map(),original=v=>b.subarray(base+Number(v.offset),base+Number(v.offset)+v.size);
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'').replaceAll('\r',''),get=p=>read('v273/'+p+'.txt');
const pretty=s=>prettier.format(s,{parser:'babel'});
async function prepare(){
for(const prefix of ['out/main.cjs','renderer/index.html','LyricsPanel-']){
 const name=prefix.includes('/')?prefix:Object.keys(assets).find(k=>k.startsWith(prefix));
 const v=name.includes('/')?name.split('/').reduce((o,k)=>o.files[k],h):assets[name];
 let s=original(v).toString();
 function one(a,z){assert.equal(s.split(a).length,2,name+' missing '+a);s=s.replace(a,()=>z)}
 function sub(a,b,z){const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,name+' missing '+a+' to '+b);s=s.slice(0,i)+z+'\n'+s.slice(j)}
if(name.includes('/')){
one('BitChord v2.7.2','BitChord v2.7.3');
if(name==='out/main.cjs')one('if(process.platform==="win32")import_electron5.app.commandLine.appendSwitch("disable-direct-composition");','import_electron5.app.commandLine.appendSwitch("disable-renderer-backgrounding");');
}else{
one('$.jsx(BcTools, { element: p }, r)','$.jsx(BcTools, { element: p }, "tools:"+r)');
one('                  onElement: m,\n                },\n                r,','                  onElement: m,\n                },\n                "lyrics:"+r,');
}

 if(name.endsWith('.js'))s=await pretty(s);
 fs.writeFileSync('v273/'+name.split('/').pop(),s);edits.set(v,Buffer.from(s));
}
}
eval(get('tail'));
