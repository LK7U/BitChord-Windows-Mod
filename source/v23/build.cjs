const {fs,h,b,base,assets,hash}=require('./base.cjs'),assert=require('assert/strict'),prettier=require('prettier');
const edits=new Map(),raw=v=>b.subarray(base+Number(v.offset),base+Number(v.offset)+v.size),original=raw;
const read=f=>fs.readFileSync('v23/'+f+'.txt','utf8').trim();
const names=['out/main.cjs','out/preload.cjs','renderer/index.html','index-D4KmC3wO.js','player-BphAfne2.js','lastQueue-BxsAgZpR.js','settings-CWY0EJsu.js','likedSync-X9zK-eG0.js','library-CpppAHbV.js','store-D8PhrCn5.js'];
async function prepare(){
for(const [j,name] of names.entries()){
 const v=name.includes('/')?name.split('/').reduce((o,k)=>o.files[k],h):assets[name];
 let src=raw(v).toString();
 const format=async()=>{src=await prettier.format(src,{parser:'babel'})};
 if(j>2)await format();
 function one(x,y){assert.equal(src.split(x).length,2,name+' missing/ambiguous '+x);src=src.replace(x,()=>y)}
 function sub(x,y,z){let a=src.indexOf(x),b=src.indexOf(y,a+1);assert(a>0&&b>a,name+' bad '+x);src=src.slice(0,a)+z+'\n'+src.slice(b)}
 if(j===0){
  one('title: "BitChord v2.2"','title: "BitChord v2.3"');
  one('function serveBridge() {',read('profile-main')+'\nfunction serveBridge(){bcServeProfile();');
  one('  flush() {\n    clearTimeout(this.writing);','  flush(){try{this.flushToDisk()}catch{console.warn("BitChord could not save local settings.");}}\n  flushToDisk() {\n    clearTimeout(this.writing);');
  one('const relative = (0, import_node_path5.normalize)(decodeURIComponent(pathname))','let decoded;try{decoded=decodeURIComponent(pathname)}catch{return new Response("Invalid path",{status:400})} if(decoded.includes("\\0"))return new Response("Invalid path",{status:400});const relative=(0,import_node_path5.normalize)(decoded)');
 }else if(j===1){
  one('  platform: process.platform,','  platform: process.platform,\n  profile:{ read:()=>import_electron.ipcRenderer.sendSync("bitchord:profile:read"),save:name=>import_electron.ipcRenderer.invoke("bitchord:profile:save",name) },');
 }else if(j===2){one('BitChord v2.2','BitChord v2.3')}
 else if(j===3){
  const start=src.indexOf('function ln() {',src.indexOf('sn = `bitchord:party`'));
  assert(start>0);src=src.slice(0,start)+read('profile')+'\n'+src.slice(src.indexOf('function dn() {',start));
  sub('function hs() {\n  try {\n    return localStorage.getItem(ss)', 'function gs() {','function hs(){bcRestoreProfile();return bcCompleted}');
  one('localStorage.setItem(ss, `1`);','bcCompleteProfile();');
  one('let e = localStorage.getItem(bc),','let e=bcGet(bc),');
  sub('function Cc(e) {\n  (e === `auto`','var wc =','function Cc(e){try{if(e==="auto")localStorage.removeItem(bc);else bcSet(bc,String(e))}catch{} Sc.setState({quality:e})}');
  one('let e = localStorage.getItem(`bitchord:deviceId`);','let e=bcGet("bitchord:deviceId")||bcSessionId;');
  one('function mn() {\n  let e=bcGet','let bcSessionId;function mn() {\n  let e=bcGet');
  one('localStorage.setItem(`bitchord:deviceId`, e)','bcSessionId=e,bcSet("bitchord:deviceId",e)');
 }else if(j===4){
  one('const prefs = { ...ye, ...JSON.parse(localStorage.getItem(ve) ?? "{}") };',`
  const input=JSON.parse(localStorage.getItem(ve)??"{}"),prefs={...ye};
  for(const key of Object.keys(ye))if(typeof input?.[key]===typeof ye[key])prefs[key]=input[key];
  if(!["all","one","off"].includes(prefs.repeat))prefs.repeat=ye.repeat;
  if(![4,8,16,32].includes(prefs.automixBars))prefs.automixBars=ye.automixBars;`);
  one('  localStorage.setItem(\n    ve,','  try{localStorage.setItem(\n    ve,');
  one('  );\n}\nvar g = null,','  );}catch{ i.w("Could not save player preferences") }\n}\nvar g = null,');
  one('function h(e) {\n  let {\n    shuffle: t,','function h(e) {\n  let {\n    shuffle: t,');
  one('catch{ i.w("Could not save player preferences") }','catch{console.warn("Could not save player preferences")}');
  one('e.play() : I.setState({ status: `paused` })','e.play().catch(()=>{if(e===v() && e.paused)I.setState({status:"paused"})}) : I.setState({ status: `paused` })');
  one('if (!Number.isFinite(e)) return;\n      let t = v();','if(!Number.isFinite(e))return;let t=v();if(!t){const state=I.getState();if(state.status==="paused"&&state.nowPlaying){L=Math.max(0,Math.min(e,state.nowPlaying.durationSec||e));I.setState({loadingStartSec:L});D()}return}');
  one('setAutomixBars(n) {','setAutomixBars(n) { if(![4,8,16,32].includes(n))return;');
  one('if (i && i.currentTime > 10) return t().seek(0);','if ((i?.currentTime??L)>10)return t().seek(0);');
  one('let e = v();\n  if (!(', 'let e = v();\n  if (!(');
 }else if(j===5){
  sub('function l(e) {\n  try {','function u() {',read('queue'));
  one('data.radioMemory = bcSnapshot();','data.radioMemory=bcSnapshot();data.queue=data.queue.map(entry=>entry.track.thumbnail?.startsWith?.("blob:")?{...entry,track:{...entry.track,thumbnail:null}}:entry);');
  one('    } catch {}\n  }\n  a.subscribe',`    } catch {
    try{
      const brief=s(state.queue,state.index,position);
      brief.queue=brief.queue.map(({track,...entry})=>({...entry,track:{...track,thumbnail:null}}));
      localStorage.setItem(o,JSON.stringify(brief));checkpoint=position;
    }catch{}
    }
  }
  a.subscribe`);
 }else if(j===6){
  one('return { ...a, ...e, order: r(e.order ?? a.order) };',`return {order:r(Array.isArray(e?.order)?e.order:a.order),
  disabled:Array.isArray(e?.disabled)?[...new Set(e.disabled)].filter(id=>a.order.includes(id)):[],
  preferSyllables:typeof e?.preferSyllables==="boolean"?e.preferSyllables:a.preferSyllables,
  cardLogo:typeof e?.cardLogo==="boolean"?e.cardLogo:a.cardLogo};`);
  one('    localStorage.setItem(','    try{localStorage.setItem(');
  one('    );\n  };\n  return {\n    ...o(),','    );}catch{console.warn("Could not save lyric preferences")}\n  };\n  return {\n    ...o(),');
 }else if(j===7){
  one('return i.filter((e) => !e.unavailable);','const seen=new Set();return i.filter(x=>x?.videoId&&!x.unavailable&&!seen.has(x.videoId)&&seen.add(x.videoId));');
  one('let n = await l(e.videoId, t);','const generation=bcDownloadEpoch();let n=await l(e.videoId,t);t?.throwIfAborted?.();');
  one('new Uint8Array(n.bytes),','new Uint8Array(n.bytes),generation,t,');
  one('import { o as i, r as a }','import { o as i, r as a,bcDownloadEpoch }');
  one('var v = null;','var v=null;let bcSyncAbort; s.subscribe(state=>{if(!state.keepLiked)bcSyncAbort?.abort()});');
  one('let r = o.setState;','if(!s.getState().keepLiked)return;const controller=bcSyncAbort=new AbortController();let r=o.setState;');
  one('if (!s.getState().keepLiked) return;','if(controller.signal.aborted||!s.getState().keepLiked)return;');
  one('await _(e);','controller.signal.throwIfAborted();await _(e,controller.signal);');
  one('} catch (t) {\n        ((i = !1),','} catch (t) {if(controller.signal.aborted)return;\n        ((i = !1),');
  one('i && !e && s.getState().setLastCheck','!controller.signal.aborted&&i && !e && s.getState().setLastCheck');
  one('r({ running: !1 });','bcSyncAbort=null;r({ running: !1 });');
 }else if(j===8){
  one('async function B(e) {','let bcFolderRevision=0;async function B(e) {bcFolderRevision++;clearTimeout(Ue);');
  one('async function Ne({ files: e, art: t }) {\n  let n = (await z()).transaction','async function Ne({files:e,art:t},valid){const db=await z();if(!valid())return;let n=db.transaction');
  one('let r = await Ae(H, {','let r = await Ae(folder, {');
  one('V.setState({ scanning: 0, error: null });','const folder=H,version=bcFolderRevision,valid=()=>folder===H&&version===bcFolderRevision;V.setState({ scanning: 0, error: null });');
  one('(await Ne(r),\n      Ve(r.art),','if(!valid())return;await Ne(r,valid);if(!valid())return;const arts=new Set(r.files.map(f=>f.art));for(const [id,url] of U){if(!arts.has(id)){URL.revokeObjectURL(url);U.delete(id)}}(Ve(r.art),');
  one('} catch (e) {\n    V.setState({ error: e instanceof Error ? e.message : String(e) });\n  } finally','} catch (e) {if(valid())V.setState({error:e instanceof Error?e.message:String(e)});\n  } finally');
  one('let t = new e(() => {','const observed=H,version=bcFolderRevision;let t = new e(() => {if(observed!==H||version!==bcFolderRevision)return;');
  one('(await t.observe(H, { recursive: !0 }), (X = t));','await t.observe(observed,{recursive:true});if(observed!==H||version!==bcFolderRevision)t.disconnect();else X=t;');
  one('let e = await H.requestPermission({ mode: `read` }).catch(() => `prompt`);','const handle=H;let e=await handle.requestPermission({mode:"read"}).catch(()=>"prompt");if(H!==handle)return;');
 }else if(j===9){
  one('async function o(n, i) {','let bcEpoch=0;function bcDownloadEpoch(){return bcEpoch}async function o(n,i,generation=bcEpoch,signal){');
  one('await (\n    await caches.open(e)\n  ).put(', 'const cache=await caches.open(e);signal?.throwIfAborted?.();if(generation!==bcEpoch)throw new DOMException("Download cancelled","AbortError");await cache.put(');
  one('async function u() {','async function u() {bcEpoch++;');
  one('export { l as a,','export {bcDownloadEpoch, l as a,');
 }
 if(j>2)await format();
 fs.writeFileSync('v23/'+name.split('/').pop(),src);edits.set(v,Buffer.from(src));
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
 const result=Buffer.concat([head,...chunks]);fs.writeFileSync('v23/updated.asar',result);
 console.log('validated',all.length,'changed',edits.size,'hash',hash(result));
}
(async()=>{await prepare();repack()})().catch(err=>{console.error(err);process.exitCode=1});







