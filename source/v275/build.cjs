const {fs,h,b,base,assets,hash}=require('./base.cjs'),assert=require('node:assert/strict'),prettier=require('prettier');
const edits=new Map(),original=v=>b.subarray(base+Number(v.offset),base+Number(v.offset)+v.size);
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'').replaceAll('\r',''),get=p=>read('v275/'+p+'.txt');
const pretty=s=>prettier.format(s,{parser:'babel'});
async function prepare(){
for(const prefix of ['out/main.cjs','renderer/index.html','LyricsPanel-']){
 const name=prefix.includes('/')?prefix:Object.keys(assets).find(k=>k.startsWith(prefix));
 const v=name.includes('/')?name.split('/').reduce((o,k)=>o.files[k],h):assets[name];
 let s=original(v).toString();
 function one(a,z){assert.equal(s.split(a).length,2,name+' missing '+a);s=s.replace(a,()=>z)}
 function sub(a,b,z){const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,name+' missing '+a+' to '+b);s=s.slice(0,i)+z+'\n'+s.slice(j)}
if(name.includes('/'))one("BitChord v2.7.4","BitChord v2.7.5");
else{
sub(':host([data-bc-alt]) .lyrics-container { --lyplus-text-secondary:',':host([data-bc-alt]) .lyrics-line.active .lyrics-translation-container','');
one('.lyrics-translation-container {animation:bcAppear', '.lyrics-line:not(.far-line) .lyrics-translation-container {animation:bcAppear');
one('text-wrap:pretty; padding-top:.22em;', 'text-wrap:wrap; padding-top:.22em;');
one('set currentTime(t) {','set currentTime(t) {if(this.bcTranslations?.size&&!this.noBlur){const now=performance.now(),dt=now-(this.bcLastFrame||0);this.bcLastFrame=now;if(dt>0&&dt<160){this.bcSlow=Math.max(0,Math.min(24,(this.bcSlow||0)+(dt>28?4:-1)));if(this.bcSlow>=20&&!this.hasAttribute("data-bc-light")){this.setAttribute("data-bc-light","");this.bcStable=0}if(this.hasAttribute("data-bc-light")){this.bcStable=dt<24?this.bcStable+1:0;if(this.bcStable>=240)this.removeAttribute("data-bc-light")}}}');
one('.bc-back {display:block;',':host([data-bc-light][data-bc-alt]) .lyrics-container.blur-inactive-enabled:not(.user-scrolling) .lyrics-line:not(.active):not(.pre-active):not(.lyrics-gap):not(.far-line):not(:hover):not(.played){filter:blur(1px)!important} :host([data-bc-light][data-bc-alt]) .lyrics-line{transition-property:opacity,transform!important} :host([data-bc-alt]) .lyrics-line.far-line .lyrics-line-container{transition:none!important;transform:none!important} .bc-back {display:block;');
}
 if(name.endsWith('.js'))s=await pretty(s);
 fs.writeFileSync('v275/'+name.split('/').pop(),s);edits.set(v,Buffer.from(s));
}
}
eval(get('tail'));
