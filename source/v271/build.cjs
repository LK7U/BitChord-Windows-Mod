const {fs,h,b,base,assets,hash}=require('./base.cjs'),assert=require('node:assert/strict'),prettier=require('prettier');
const edits=new Map(),original=v=>b.subarray(base+Number(v.offset),base+Number(v.offset)+v.size);
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'').replaceAll('\r',''),get=p=>read('v271/'+p+'.txt');
const pretty=s=>prettier.format(s,{parser:'babel'});
async function prepare(){
for(const prefix of ['out/main.cjs','renderer/index.html','bc25.js','LyricsPanel-']){
 const name=prefix.includes('/')?prefix:Object.keys(assets).find(k=>k.startsWith(prefix));
 const v=name.includes('/')?name.split('/').reduce((o,k)=>o.files[k],h):assets[name];
 let s=original(v).toString();
 function one(a,z){assert.equal(s.split(a).length,2,name+' missing '+a);s=s.replace(a,()=>z)}
 function sub(a,b,z){const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,name+' missing '+a+' to '+b);s=s.slice(0,i)+z+'\n'+s.slice(j)}
if(name.includes('/'))one("BitChord v2.7","BitChord v2.7.1");
else if(name==='bc25.js'){
one("async function transform({ track",get("timeout")+"\nasync function translateAll({ progress,track");
one("await restore(id, slots)","await Promise.race([restore(id,slots).catch(()=>null),new Promise(r=>setTimeout(()=>r(null),400))])");
one("size + row.text.length + 6 > 3500","(block.length>=10 || size + row.text.length + 6 > 3500)");
one("timeoutMs: 14500","timeoutMs: 4500");
one('if (block.length > 1 && depth < 3) {','if (block.length > 1 && depth < 1 && attempts < 4 && !unreachable && !blocked) {');
one('await run(packs[next++]);','await run(packs[next++]);stopped(signal);progress(toMap(slots,rows));');
one('await persist(id, rows, generation);','await Promise.race([persist(id,rows,generation).catch(()=>{}),new Promise(r=>setTimeout(r,300))]);');
}else{
one('signal: job.signal,\n          bridge: s(),','signal:job.signal,progress:map=>{if(valid())this.bcReplaceTranslations(map)},bridge:s(),');
sub('    set currentTime(t) {','    get currentTime()',get('tick'));
sub('    willUpdate(e) {\n      (e.has(`lyrics`)','      t.has(`duration`) && this.duration === -1',get('update'));
one('_handleActiveLineScroll(e = !1) {','_handleActiveLineScroll(e=false){this.bcTick(true)} _legacyScroll(e=false){');
sub('    handleLineClick(t) {','      let r = new CustomEvent(`line-click`','handleLineClick(t){if(this.cachedIsUnsynced)return;clearTimeout(this.userScrollTimeoutId);this.setUserScrolling(false);');
sub('            u = [],\n            d = t.backgroundText','            T = t.text',get('vocals'));
one('((X.styles = ve`','((X.styles = ve`'+get("style"));
one('(e.key === `Enter` || e.key === ` `) && this.handleLineClick(t);','if(!n&&(e.key==="Enter"||e.key===" ")){e.preventDefault();this.handleLineClick(t)}');
}
if(prefix==="LyricsPanel-"){
sub('    handleUserScroll() {','    clearPastLineHighlights() {','handleUserScroll(){this.setUserScrolling(true);clearTimeout(this.userScrollTimeoutId);this.userScrollTimeoutId=setTimeout(()=>{this.setUserScrolling(false);this.bcTick(true)},Ct)}');
one('this.bcJob?.abort();','clearTimeout(this.bcPendingTimer);this.bcJob?.abort();');
one('this.bcSetNotice(this.isLoading ? "loading" : "error");','this.bcSetNotice(this.isLoading?"loading":"error");if(this.isLoading)this.bcPendingTimer=setTimeout(()=>{if(this.bcState==="loading"&&!this.bcJob)this.bcSetNotice("error")},24000);');
sub('          if (O) {\n            let e = (O.gapEnd','          return L` ${D}', 'if(O)D=L`<div id="gap-${i}" class="lyrics-line lyrics-gap" aria-hidden="true" data-start-time="${O.gapStart}" data-end-time="${O.gapEnd}"><span>•••</span></div>`;');
}
if(prefix==="bc25.js"){
one("let next = 0,","progress(toMap(slots,rows));let next = 0,");
}

 if(name.endsWith('.js'))s=await pretty(s);
 fs.writeFileSync('v271/'+name.split('/').pop(),s);edits.set(v,Buffer.from(s));
}
}
eval(get('tail'));
