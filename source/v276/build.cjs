const {fs,h,b,base,assets,hash}=require('./base.cjs'),assert=require('node:assert/strict'),prettier=require('prettier');
const edits=new Map(),original=v=>b.subarray(base+Number(v.offset),base+Number(v.offset)+v.size);
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'').replaceAll('\r',''),get=p=>read('v276/'+p+'.txt');
const pretty=s=>prettier.format(s,{parser:'babel'});
async function prepare(){
for(const prefix of ['out/main.cjs','renderer/index.html','LyricsPanel-']){
 const name=prefix.includes('/')?prefix:Object.keys(assets).find(k=>k.startsWith(prefix));
 const v=name.includes('/')?name.split('/').reduce((o,k)=>o.files[k],h):assets[name];
 let s=original(v).toString();
 function one(a,z){assert.equal(s.split(a).length,2,name+' missing '+a);s=s.replace(a,()=>z)}
 function sub(a,b,z){const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,name+' missing '+a+' to '+b);s=s.slice(0,i)+z+'\n'+s.slice(j)}
if(name.includes('/'))one("BitChord v2.7.5","BitChord v2.7.6");
else{
const original=read('v274/'+name);
const begin=':host([data-bc-alt]) .lyrics-container { --lyplus-text-secondary:',end=':host([data-bc-alt]) .lyrics-line.active .lyrics-translation-container';
const colors=original.slice(original.indexOf(begin),original.indexOf(end)).replace('filter:none!important;','');
one(end,colors+end);
sub('@media (prefers-reduced-motion:no-preference){.lyrics-line:not(.far-line) .lyrics-translation-container',':host([data-bc-alt]) .lyrics-line:not(.lyrics-gap):hover',':host([data-bc-alt]) .lyrics-container .lyrics-line.active:not(.lyrics-gap){filter:none!important;opacity:1!important;transition-property:transform!important} :host([data-bc-alt]) .lyrics-line.active .lyrics-translation-container[lang]{animation:none!important;transition:none!important;color:var(--lyplus-text-primary);opacity:1}');
one(':host([data-bc-light][data-bc-alt]) .lyrics-line{transition-property',':host([data-bc-light][data-bc-alt]) .lyrics-line:not(.active){transition-property');
}

 if(name.endsWith('.js'))s=await pretty(s);
 fs.writeFileSync('v276/'+name.split('/').pop(),s);edits.set(v,Buffer.from(s));
}
}
eval(get('tail'));
