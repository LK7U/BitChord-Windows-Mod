const {fs,h,b,base,assets,hash}=require('./base.cjs'),assert=require('node:assert/strict'),prettier=require('prettier');
const edits=new Map(),original=v=>b.subarray(base+Number(v.offset),base+Number(v.offset)+v.size);
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'').replaceAll('\r',''),get=p=>read('v27/'+p+'.txt');
const pretty=s=>prettier.format(s,{parser:'babel'});
async function prepare(){
assets['bc27.js']={offset:String(b.length),size:0,integrity:{algorithm:'SHA256',blockSize:4194304}};
for(const prefix of ['out/main.cjs','out/preload.cjs','renderer/index.html','bc27.js','bc26.js','bc25.js','bc24.js','LyricsPanel-','SettingsPage-','player-','engine-','FullScreenPlayer-','SearchPage-']){
 const name=prefix.includes('/')?prefix:Object.keys(assets).find(k=>k.startsWith(prefix));
 const v=name.includes('/')?name.split('/').reduce((o,k)=>o.files[k],h):assets[name];
 let s=original(v).toString();
 function one(a,z){assert.equal(s.split(a).length,2,name+' missing '+a);s=s.replace(a,()=>z)}
 function sub(a,b,z){const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,name+' missing '+a+' to '+b);s=s.slice(0,i)+z+'\n'+s.slice(j)}
 if(name.includes('/')){
 if(name==='out/preload.cjs')s+='\n'+get('preload');
 else one('BitChord v2.6','BitChord v2.7');
 if(name==='out/main.cjs')one('function serveBridge(){bcServeProfile();',get('backup')+'\nfunction serveBridge(){bcServeProfile();bcSetupSnapshots();')
 }else if(name==='bc27.js')s=get('bc27');
 else if(name==='bc26.js'){
 s=read('v26/bc26.txt');
 one('const hashes=[...new Set(grams(lines.map(x=>x.text?.map(p=>p.text).join("")).join(" ")))].slice(0,800);','const hashes=grams(lines.map(x=>x.text?.map(p=>p.text).join("")).join(" ")).slice(0,800);');
 one('const item={kind:"song"','const item={ordered:true,kind:"song"');
 one('terms.slice(0,16).every(h=>hashes.includes(h))','(x.ordered||terms.length===1)&&hashes.some((v,i)=>v===terms[0]&&terms.every((h,j)=>hashes[i+j]===h))');
 one('export async function clip(panel,info,audio){','export function activeLine(lines,ms){const candidate=lines.findLast(x=>x.text[0].timestamp<=ms);const end=candidate?.text.at(-1)?.endtime;return Number.isFinite(end)&&end<=ms?null:candidate}\nexport async function clip(panel,info,audio,options={}){const duration=[5,10,15,30].includes(options.duration)?options.duration:15,square=options.square===true;');
 one('canvas.height=1280','canvas.height=square?720:1280');
 one('ctx.roundRect(128,98,464,464,24);ctx.clip();ctx.drawImage(art,128,98,464,464);','const size=square?218:464,top=square?26:98;ctx.roundRect((720-size)/2,top,size,size,24);ctx.clip();ctx.drawImage(art,(720-size)/2,top,size,size);');
 one('info.title,645,42','info.title,square?300:645,square?32:42');one('info.artist||"",696,30','info.artist||"",square?340:696,square?24:30');
 one('lines.findLast(x=>x.text[0].timestamp<=panel.currentTime)','activeLine(lines,panel.currentTime)');
 one('836,46,true,4);const sub=panel.bcTranslations?.get(line)?.lead;', 'square?406:815,square?32:44,true,4);const sub=options.subtitles===false?null:panel.bcTranslations?.get(line)?.lead;');
 one('y+10,31,false,3','y+10,square?23:30,false,3');
 one('1215,26,true,1);ctx.fillRect(60,1250,600*Math.min(1,sec/15)','square?680:1215,24,true,1);ctx.fillRect(60,square?698:1250,600*Math.min(1,sec/duration)');
 one("rec.start(1000);","rec.start(1000);draw();stream.getVideoTracks()[0]?.requestFrame?.();");
 one('const url=URL.createObjectURL(new Blob(chunks,{type:"video/mp4"}))','const file=new Blob(chunks,{type:"video/mp4"});const header=new TextDecoder("latin1").decode(await file.slice(0,524288).arrayBuffer());if(!header.includes("ftyp")||!header.includes("vide")||!header.includes("soun"))throw Error("No complete audio and video tracks. Start earlier in the song and try again.");const url=URL.createObjectURL(file)');
 one('start>=15000','start>=duration*1000');
 }else if(name==='bc25.js'){
 sub('function toMap(slots, values)','function packets(slots, rows)',get('map'));
 one('      2,\n      track,','      3,\n      track,');
 one('if (already) confirmed++;','if(already){if(block.length>1&&hint&&hint!==lang&&depth<2&&!same(value,slot.text)){await run({block:[slot],hint},depth+1);continue}confirmed++}');
 }else if(name==='bc24.js'){
 one('!prefs.eq && !prefs.normalize','!prefs.eq && !prefs.normalize&&!bc27.get().spatial');
 one('filters.reduce((input, f) => input.connect(f), gain).connect(end);','const last=filters.reduce((input,f)=>input.connect(f),gain);bc27.spatial(ctx,last,end);');
 one('listeners.add(() => {\n  if (source', 'bc27.watch(()=>{if(source&&bc27.get().spatial&&graph?.ctx!==source.ctx)attach(source.ctx,source.master,source.decks)});\nlisteners.add(() => {\n  if (source');
 one('function resetTaste() {','function resetTaste(){bc27.reset();');
 one('score = early ? -1 : 1;', 'score=early?-1:1;bc27.feedback(d,early);');
 one('const ref = seed.genre || anchor.genre;','const session=bc27.session(seed.genre||anchor.genre,d);const ref=prefs.learn?session.genre:seed.genre||anchor.genre;if(prefs.learn)score+=session.bonus;');
 }else if(prefix==='SettingsPage-'){
 one('function BcSound() {',get('ui')+'\nfunction BcSound(){');
 one('Q.jsx(BcExistingPlayback, {}), Q.jsx(BcSound, {})','Q.jsx(BcExistingPlayback,{}),Q.jsx(BcSound,{}),Q.jsx(BcOutput,{})');
 }else if(prefix==='LyricsPanel-'){
 const tools=read('v26/panel.txt').replace('const el=$.jsx','const [duration,seconds]=Z.useState(15),[square,format]=Z.useState(false),[subs,include]=Z.useState(true);const el=$.jsx').replace('tell("Recording up to 15 seconds…")','tell("Recording up to "+duration+" seconds…")').replace('clip(element,info,u())','clip(element,info,u(),{duration,square,subtitles:subs})').replace('button("Export MP4"','el("select",{"aria-label":"Video duration",style:{background:"var(--pageBG)",color:"var(--systemPrimary)",borderRadius:6,padding:4},value:duration,disabled:busy,onChange:e=>seconds(Number(e.target.value)),children:[5,10,15,30].map(v=>el("option",{value:v,children:v+" s"},v))}),button(square?"Square":"Vertical",()=>format(!square),"Switch video format",busy),button(subs?"Subtitles on":"Subtitles off",()=>include(!subs),"Include displayed translation or romanization",busy),button("Export MP4"').replace('Record the next 15 seconds with audio','Record with audio');
 sub('function BcTools({ element })','function an({ ttml:',tools);
 }else if(prefix==='SearchPage-'){
 one('if (item.bcLyric) score += 118;', 'if(item.bcLyric&&q!==title)score=Math.max(96,score+42);if(media&&(q===title||artist&&(q===title+" "+artist||q===artist+" "+title)))score+=80;');
 one('songs: [...hits, ...data.songs]','songs:[...data.songs.map(x=>hits.some(h=>h.id===x.id&&h.bcLyric)?{...x,bcLyric:true}:x),...hits]');
 }else if(prefix==='FullScreenPlayer-'){
 one("n && (0, H.jsx)(tt, { videoId: t.videoId }),",'H.jsx("span",{className:"truncate text-secondary",title:details,children:details}),n && (0, H.jsx)(tt, { videoId: t.videoId }),');
 one('const show = V.useSyncExternalStore(bc24.watch, bc24.get).indicator;', 'const prefs=V.useSyncExternalStore(bc24.watch,bc24.get),show=prefs.indicator,output=V.useSyncExternalStore(bc27.watch,bc27.get),details=["Output · "+output.route,output.rate?output.rate/1000+" kHz processing":null,output.spatial?"Spatial":null,prefs.eq?"EQ":null,prefs.normalize?"Normalized":null,n?"Automix":null].filter(Boolean).join(" · ");');
 one('title: et(t),','title:[et(t),details].join("\\n"),');
 one('info.codec,\n        info.bitrateKbps','info.codec,info.channels===2?"Stereo":info.channels===1?"Mono":null,\n        info.bitrateKbps');
 }else if(prefix==='engine-'){
 one('    bcMoreBuffer() {',get('upgrade')+'\n bcMoreBuffer(){');
 }else if(prefix==='player-'){
 one('bcFailures.has(next.queue[next.index]?.entryId) ||\n        bcFailures.size >= I.getState().queue.length;','bcFailures.has(next.queue[next.index]?.entryId);');
 one('e({ queue: pe(c.timeline, c.startIndex) }),','e({queue:(list=>[list[0],...bc27.spread(list.slice(1),list[0])])(pe(c.timeline,c.startIndex))}),');
 one('queue: [...a, ...t.map((e) => o[e])]','queue:[...a,...bc27.spread(t.map(e=>o[e]),a.at(-1))]');
 one('        y(),\n        g\n','        bc27.bind(g),y(),\n        g\n');
 one('bc24.attach(b.ctx, b.master, b.decks);','bc27.bind(g,b.ctx);bc24.attach(b.ctx,b.master,b.decks);');
 one('bc24.watch(() => {','bc27.watch(()=>{if(bc27.get().spatial&&g&&!b)void bcSoundReady()});bc24.watch(() => {');
 one('if (bc24.get().eq || bc24.get().normalize) await bcSoundReady();','if(bc24.get().eq||bc24.get().normalize||bc27.get().spatial)await bcSoundReady();');
 sub('let r = await n.engine.load(a.track.videoId, {','      (Y(r, a.track),',get('load'));
 one('function Y(e, t) {',get('quality')+'\nfunction Y(e,t){bcScheduleUpgrade(e);');
 one("bcNextDeck &&\n    (entry?.entryId","bcNextDeck &&\n    (!bc27.get().fast||entry?.entryId");
 one('left > 30 ||','left > 40 ||');
 one('left > 16 ||','left>bc27.lead()||!bc27.get().fast||');
 one('prepared.ready &&','prepared.ready && bc27.get().fast && !bc27.eligible(a.track) && !a.track.bcSource &&');
 one('const deck = g[1 - _],\n    ticket =','if(bc27.eligible(entry.track)){void bc27.song(entry.track);return}const began=performance.now();const deck=g[1-_],ticket=');
 one('if (ticket === bcNextDeck) ticket.ready = result;', 'if(ticket===bcNextDeck){ticket.ready=result;bc27.latency((performance.now()-began)/1000)}');
 one('        previous.engine.stop().catch(() => {});','        queueMicrotask(()=>{if(previous!==g?.[_])previous.engine.stop().catch(()=>{})});');
 }
 if(['bc24.js','SettingsPage-','player-','FullScreenPlayer-'].includes(prefix))s='import {bc27} from "./bc27.js";\n'+s;
 if(name.endsWith('.js'))s=await pretty(s);
 fs.writeFileSync('v27/'+name.split('/').pop(),s);edits.set(v,Buffer.from(s));
}
}
eval(get('tail'));
