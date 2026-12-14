const {fs,h,b,base,assets,hash}=require('./base.cjs'),assert=require('node:assert/strict'),prettier=require('prettier');
const edits=new Map(),original=v=>b.subarray(base+Number(v.offset),base+Number(v.offset)+v.size);
const get=f=>fs.readFileSync('v24/'+f,'utf8').trim(),read=f=>get(f+'.txt');
const names=['out/main.cjs','renderer/index.html','player-BphAfne2.js','likedSync-X9zK-eG0.js','engine-Cauuy9xw.js','SettingsPage-iyYw7PSB.js','FullScreenPlayer-dsYGLR8J.js','SearchPage-D2G5jRPM.js','index-D4KmC3wO.js','settings-CWY0EJsu.js','LyricsPanel-IY26-nUW.js','motionArt-CK7VWkGp.js'];
const pretty=s=>prettier.format(s,{parser:'babel'});
async function prepare(){
const aux=assets['bc24.js']={offset:String(b.length),size:0,integrity:{algorithm:'SHA256',blockSize:4194304}};
edits.set(aux,Buffer.from(await pretty(get('bc24.js'))));
for(const [j,name] of names.entries()){
 const v=name.includes('/')?name.split('/').reduce((o,k)=>o.files[k],h):assets[name];
 let src=original(v).toString();
 if(j>=2)src=await pretty(src);
 function one(x,y){assert.equal(src.split(x).length,2,name+' missing/ambiguous '+x);src=src.replace(x,()=>y)}
 function sub(x,y,z){let a=src.indexOf(x),b=src.indexOf(y,a+1);assert(a>0&&b>a,name+' bad '+x);src=src.slice(0,a)+z+'\n'+src.slice(b)}
 if(j===0){
  src=src.replaceAll("BitChord v2.3","BitChord v2.4");
  one('let hidden = false;\n  const away', 'let hidden=false, trimTimer=null,lastTrim=0;\n  const away');
  one('    trimWorkingSets();','    if(Date.now()-lastTrim>180000)trimTimer=setTimeout(()=>{if(hidden&&!window2.isDestroyed()){lastTrim=Date.now();trimWorkingSets()}},45000);');
  one('const back = () => {\n    hidden = false;', 'const back=()=>{clearTimeout(trimTimer);hidden=false;');
  one('window2.on("minimize", away);','window2.once("closed",()=>clearTimeout(trimTimer));window2.on("minimize", away);');
 }else if(j===1){one("BitChord v2.3","BitChord v2.4")}
 else if(j===2){
  one('let o = ++P,\n    s = A,','if(!n)bcFailures.clear();let o=++P,s=A,');
  one('var L = 0;', 'const bcFailures=new Set();var L=0;');
  sub('function smartRank(list, station) {','function smartDistinct(list, excluded) {','');
  one('error: `YouTube playback needs the BitChord extension.`,','loadingStartSec:t,error: `YouTube playback needs the BitChord extension.`,');
  one('R(a, { startSec: e?.currentTime ?? L })','R(a,{startSec:r==="error"?(t().loadingStartSec??0):(e?.currentTime??L)})');
  one('I.setState({ status: `error`, error: t }));','I.setState({status:"error",error:t,loadingStartSec:Number.isFinite(a.audio.currentTime)?a.audio.currentTime:0}));');
  one('let t = e instanceof Error ? e.message : String(e);\n      (I.setState({ status: `error`, error: t }),',`
      let t=e instanceof Error?e.message:String(e);
      bcFailures.add(a.entryId);
      bc24.note("Track load failed");
      const next=z(true);
      const stop=!next||next.kind!=="index"||bcFailures.has(next.queue[next.index]?.entryId)||bcFailures.size>=Math.min(30,I.getState().queue.length);
      if(n&&stop&&I.getState().repeat==="all"){bc24.note("Repeat stopped after unavailable tracks");t="No playable track found. "+t}
      (I.setState({status:"error",error:t}),`);
  one('n &&\n          c() &&\n          z(!0) &&','n && c()&&!stop&&');
  one('c() && B(!0);','if(c()&&I.getState().status==="error"){const next=z(true);if(next?.kind==="index"&&!bcFailures.has(next.queue[next.index]?.entryId))B(true)}');
  one('next() {\n      B(!1).then(D);','next(){const s=t();if(!E?.inParty()&&s.status==="playing")bc24.finish(s.queue[s.index],true);B(!1).then(D);');
  one('function Y(e, t) {\n  let n = {','function Y(e,t){bcFailures.clear();const state=I.getState(),entry=state.queue[state.index];if(entry&&entry.track.videoId===e.videoId)bc24.begin(entry.track,entry.entryId);let n={');
  one('r() && (qe(), Ge(), j.forEach((e) => e()));','if(r()){const st=I.getState();if(!E?.inParty()&&st.status==="playing")bc24.tick(n,st.queue[st.index]);qe();Ge();j.forEach(e=>e())}');
  one('if (!r() || S) return;\n      let e = k;','if(!r()||S)return;const st=I.getState();if(!E?.inParty())bc24.finish(st.queue[st.index],false);let e=k;');
  one('recycle ? filtered : smartRank(filtered, station)','recycle?filtered:bc24.rank(filtered,station,a)');
  one('let r = await n.engine.load(a.track.videoId, {','if(bc24.get().eq||bc24.get().normalize)await bcSoundReady();if(o!==P)return;let r=await n.engine.load(a.track.videoId,{');
  one('return ((b = r), y(), r);','b=r;bc24.analysis(n);try{bc24.attach(b.ctx,b.master,b.decks)}catch{bc24.note("Sound processing unavailable")}y();return r;');
  one('function De(e) {',`async function bcSoundReady(){
     if(!g)return;
     try{const graph=await Ee();if(graph?.ctx.state==="suspended")await graph.ctx.resume()}
     catch{Te=null;bc24.note("Could not start the audio processor")}
  }
  bc24.watch(()=>{if((bc24.get().eq||bc24.get().normalize)&&!b)void bcSoundReady()});
  function De(e) {`);
  sub('  try {\n    localStorage.setItem(\n      ve,','\n}\nvar g = null,','  bc24.save(ve,{shuffle:t,repeat:n,autoplay:r,volume:i,muted:a,crossfadeSec:o,automix:s,automixBars:c,showNerdStats:l,showQueueHistory:u});');
  one('n.addEventListener(`waiting`, () => i(`buffering`)),','n.addEventListener("waiting",()=>{if(r()&&!n.paused&&I.getState().status==="playing"&&n.currentTime>1){bc24.note("Playback needed more buffer");e.engine.bcMoreBuffer?.()}i("buffering")}),');
 }else if(j===3){
  sub('function y(e = !1) {','async function b(e) {',read('sync'));
  one('!controller.signal.aborted &&\n      i &&\n      !e &&\n      s.getState().setLastCheck(Date.now());','if(!controller.signal.aborted&&s.getState().keepLiked){if(!i)s.getState().setLastCheck(0);else if(!e)s.getState().setLastCheck(Date.now())}');
  one('r({ error: e instanceof Error ? e.message : String(e) });','if(s.getState().keepLiked&&!controller.signal.aborted)s.getState().setLastCheck(0);bc24.note("Liked songs sync failed");r({error:e instanceof Error?e.message:String(e)});');
 }else if(j===4){
  one('bufferingGoal: 120,','bufferingGoal:75,');
  one('rebufferingGoal: 0.01,','rebufferingGoal:1.5,');
  one('bufferBehind: 300,','bufferBehind:45,');
  one('maxAttempts: 1,\n              baseDelay: 1e3,','maxAttempts:2,baseDelay:450,');
  one('preferredAudioCodecs: this.preferredCodecs,','preferredAudioCodecs:[],');
  one('async warm() {','bcMoreBuffer(){try{this.player?.configure({streaming:{bufferingGoal:120,rebufferingGoal:4}})}catch{}} async warm(){');
  one('this.checkCurrent(g);\n        if (y) {','this.checkCurrent(g);p.configure?.({streaming:{bufferingGoal:75,rebufferingGoal:1.5}});if(y){');
  one('await this.firstAudio(i, r)','bc24.level(this.audio,l.player_config?.audio_config?.loudness_db), await this.firstAudio(i,r)');
  one('await this.firstAudio(c, i)','bc24.level(this.audio,null),await this.firstAudio(c,i)');
  one('if (primary.length) candidates = primary;','if(primary.length)candidates=primary;if(bc24.get().quality==="balanced"){const limited=candidates.filter(t=>bcRate(t)>0&&bcRate(t)<=165000);if(limited.length)candidates=limited}');
  one('let g = l.basic_info;', 'let g=l.basic_info;const playing=e.getVariantTracks().find(t=>t.active); if(playing)m.stats={codec:Tt(playing.audioCodec),itag:(playing.originalAudioId??"").split("-")[0]||null,bitrateKbps:Math.round(bcRate(playing)/1000)||null,sampleRateHz:playing.audioSamplingRate,channels:playing.channelsCount};');
  one('a.w("Could not play the downloaded copy. Trying the stream.", e);','bc24.note("Downloaded file unavailable. Switched to streaming");a.w("Could not play the downloaded copy. Trying the stream.",e);');
 }else if(j===5){
  one('function $e() {','function BcExistingPlayback() {');
  one('function et() {','function BcExistingMisc() {');
  one('function rt() {',read('ui')+'\nfunction $e(){return Q.jsxs(Q.Fragment,{children:[Q.jsx(BcExistingPlayback,{}),Q.jsx(BcSound,{})]})}function et(){return Q.jsxs(Q.Fragment,{children:[Q.jsx(BcExistingMisc,{}),Q.jsx(BcHealth,{})]})}function rt(){');
 }else if(j===6){
  one('let l = () => Math.max(1, window.innerHeight),','const hint=enabled=>{if(r.current)r.current.style.willChange=enabled?"transform":"";if(i.current)i.current.style.willChange=enabled?"opacity":"";if(a.current)a.current.style.willChange=enabled?"transform":""};let l=()=>Math.max(1,window.innerHeight),');
  one('u = (e) => {\n      let t = s.current;\n      t.y = e;\n      let n = l(),','u=(e,height)=>{let t=s.current;t.y=e;let n=height??l(),');
  one('((t.target = e), cancelAnimationFrame(t.frame));','hint(true);t.target=e;cancelAnimationFrame(t.frame);');
  one('u(target);','u(target,height);hint(false);');
  one('u(pos);','u(pos,height);');
  one('return () => cancelAnimationFrame(s.current.frame);','return ()=>{hint(false);cancelAnimationFrame(s.current.frame)};');
  one('s.current.v = 0;\n        u(0);','s.current.v=0;hint(false);u(0);');
  one('if (e.pointerId !== m || (y(), !g)) return;','if(e.pointerId!==m||(y(),!g))return;if(e.type==="pointercancel"){r.dragging=false;r.v=0;f(0);return}');
  one('(r.dragging = !0),','(r.dragging = !0),hint(true),');

  one('return !e || !t\n    ? null\n    : (0, H.jsxs)(`div`, {',`const show=V.useSyncExternalStore(bc24.watch,bc24.get).indicator;
    if(!e&&t?.stream&&show){const info=t.stream;return H.jsx("span",{className:"mt-1 truncate type-callout text-secondary",style:{fontSize:12,opacity:.82,fontVariantNumeric:"tabular-nums"},title:et(t),children:[info.codec,info.bitrateKbps?(info.estimated?"~":"")+info.bitrateKbps+" kbps":null,info.mode==="file"?"File":null].filter(Boolean).join(" · ")})}
    return !e||!t?null:H.jsxs("div",{`);
 }else if(j===7){
  sub('function bcNear(a, b) {','function bcScore(input, item) {',read('search'));
  sub('  if (media && q !== title) {','  return score;', 'if(media)score+=bcVersionScore(q,title,artist,item,score);');
  src=src.replaceAll('staleTime: 6e5,','staleTime: 3e5,gcTime: 3e5,');
  one('item.artists?.map((a) => a.name)', 'item.artists?.map((a)=>a?.name)');
 }else if(j===8){
  sub('function Ys({ motion: e, className: t, playing: n = !0 }) {','var Xs =',read('motion'));
 }else if(j===9){
  sub('    try {\n      localStorage.setItem(', '\n  };\n  return {\n    ...o(),','bc24.save(i,{order:r,disabled:a,preferSyllables:o,cardLogo:s});');
 }else if(j===10){
  one('e && n && (i ? e.play().catch(() => void 0) : e.pause());',`if(!e||!n)return;
   const mq=matchMedia("(prefers-reduced-motion: reduce)");
   const update=()=>{if(i&&!document.hidden&&!mq.matches)e.play().catch(()=>{});else e.pause()};
   update();document.addEventListener("visibilitychange",update);mq.addEventListener("change",update);
   return ()=>{document.removeEventListener("visibilitychange",update);mq.removeEventListener("change",update);e.pause()};`);
 }else if(j===11){
  one('var H = { staleTime: 1 / 0, gcTime: 18e5, retry: !1 };','var H={staleTime:30*60*1000,gcTime:5*60*1000,retry:false};');
 }
 if([2,3,4,5,6,9].includes(j))src='import {bc24} from "./bc24.js";\n'+src;
 if(j>=2)src=await pretty(src);
 fs.writeFileSync('v24/'+name.split('/').pop(),src);edits.set(v,Buffer.from(src));
}
}

function repack(){
 const all=[];
 function walk(o,p=''){for(const [name,v] of Object.entries(o.files)){if(v.files)walk(v,p+name+'/');else if('offset' in v&&!v.unpacked)all.push({v,path:p+name});}}
 walk(h);all.sort((a,b)=>Number(a.v.offset)-Number(b.v.offset));
 const chunks=[]; let size=0;
 for(const {v,path} of all){
   const data=edits.get(v)||original(v);
   if(edits.has(v)){ assert(data.length<v.integrity.blockSize);v.size=data.length;v.integrity.hash=hash(data);v.integrity.blocks=[v.integrity.hash]; }
   assert.equal(data.length,v.size);
   if(v.integrity)assert.equal(hash(data),v.integrity.hash,path);
   v.offset=String(size);chunks.push(data);size+=v.size;
 }
 const json=Buffer.from(JSON.stringify(h)),head=Buffer.alloc(16+Math.ceil(json.length/4)*4);
 [4,head.length-8,head.length-12,json.length].forEach((x,i)=>head.writeUInt32LE(x,i*4));json.copy(head,16);
 const result=Buffer.concat([head,...chunks]);fs.writeFileSync('v24/updated.asar',result);
 console.log('validated',all.length,'changed',edits.size,'hash',hash(result));
}
(async()=>{await prepare();repack()})().catch(err=>{console.error(err);process.exitCode=1});







