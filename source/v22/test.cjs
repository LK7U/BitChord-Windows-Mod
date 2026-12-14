const fs=require('fs'),assert=require('assert/strict');
const src=fs.readFileSync('v22/LyricsPanel-IY26-nUW.js','utf8');
const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert(i>0&&j>i);return src.slice(i,j)};
function load(fetch){
 return Function('fetch',cut('const bcPtMemo','var Z = e(t(), 1)')+';return class Stub extends EventTarget{'+cut('bcSetNotice(state)','finishLineRewind() {')+';isConnected=true;activeLineIndices=[];requestUpdate(){};}')(fetch)
}
const line=text=>({text:[{text}],translation:'An older translation'});
const stub=(fetch,lines)=>{const el=new (load(fetch))();el.lyrics=lines.map(line);return el};
const ok=values=>({ok:true,json:async()=>[values.map((x,i)=>[x+(i===values.length-1?'':'\n')]),null,'en']});
(async()=>{
 let calls=0;
 const el=stub(async url=>{calls++;assert.equal(url.searchParams.get('tl'),'pt-BR');return ok(['Casa azul'])},['Blue house','Blue house','']);
 await el.toggleTranslation();assert.equal(el.bcTranslations.get('Blue house'),'Casa azul');assert.equal(el.bcPtState,'done');assert.equal(calls,1);
 await el.toggleTranslation();assert(!el.showTranslation); await el.toggleTranslation();assert.equal(calls,1);
 const native=stub(()=>assert.fail('must not use network'),['House']);native.lyrics[0].bcPtNative='Casa';await native.toggleTranslation();assert.equal(native.bcTranslations.get('House'),'Casa');
 const split=stub(async url=>ok([url.searchParams.get('q')==='First'?'Primeiro':'Segundo']),['First','Second']);
 await split.toggleTranslation();assert.deepEqual([...split.bcTranslations.values()],['Primeiro','Segundo']);
 let finish;
 const race=stub(()=>new Promise(r=>finish=r),['Old']);const promise=race.toggleTranslation();race.bcResetAlternates();race.lyrics=[line('New')];finish(ok(['Antigo']));await promise;assert.equal(race.bcTranslations.size,0);assert.equal(race.bcPtState,'off');
 let limited=true;
 const retry=stub(async()=>limited?{ok:false,status:429}:ok(['Luz']),['Light']);await retry.toggleTranslation();assert.equal(retry.bcPtState,'limited');limited=false;await retry.applyTranslation();assert.equal(retry.bcPtState,'done');
 const cancel=stub((url,options)=>new Promise((_,r)=>options.signal.addEventListener('abort',()=>r(Error('aborted')))),['Cancel']);const first=cancel.toggleTranslation();await cancel.toggleTranslation();await first;assert.equal(cancel.bcPtState,'off');
 const pe=stub(async()=>ok(['A casa']),['The house']);await pe.toggleTranslation();assert.equal(pe.bcTranslations.get('The house'),'A casa');
 console.log('PASS native PT-BR, previous English ignored, duplicates, invalid line count, late response, retry, cache and cancel');
})().catch(e=>{console.error(e);process.exitCode=1});
