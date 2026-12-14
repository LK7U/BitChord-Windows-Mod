const {fs,h,b,base,assets,hash}=require('./base.cjs'),assert=require('node:assert/strict'),prettier=require('prettier');
const edits=new Map(),original=v=>b.subarray(base+Number(v.offset),base+Number(v.offset)+v.size);
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'').replaceAll('\r',''),get=p=>read('v26/'+p+'.txt');
const pretty=s=>prettier.format(s,{parser:'babel'});
async function prepare(){
assets['bc26.js']={offset:String(b.length),size:0,integrity:{algorithm:'SHA256',blockSize:4194304}};
for(const prefix of ['out/main.cjs','renderer/index.html','bc26.js','bc24.js','bc25.js','LyricsPanel-','SettingsPage-','player-','FullScreenPlayer-','SearchPage-']){
 const name=prefix.includes('/')?prefix:Object.keys(assets).find(k=>k.startsWith(prefix));
 const v=name.includes('/')?name.split('/').reduce((o,k)=>o.files[k],h):assets[name];
 let s=original(v).toString();
 function one(a,z){assert.equal(s.split(a).length,2,name+' missing '+a);s=s.replace(a,()=>z)}
 if(name.includes('/'))one('BitChord v2.5','BitChord v2.6');
 else if(name==='bc26.js')s=get('bc26');
 else if(name==='bc24.js'){
 s=read('v24/bc24.js');
 one('bands:[0,0,0,0,0]','bands:[0,0,0,0,0,0,0]');
 s=s.replace(/const presets=.*\nconst frequencies=.*\n/,'const presets={Flat:[0,0,0,0,0,0,0],Bass:[5,3,1,0,0,-1,0],Vocal:[-2,-1,1,3,3,2,0],Bright:[-1,0,0,0,1,2,4],Acoustic:[3,1.5,0,1.5,2.5,2,1],Rock:[4,2,-1,-2,1,3,4],Jazz:[3,1,0,1,2,2,3],"Bass cut":[-6,-3,-1,0,0,0,0]};const frequencies=[60,250,500,1000,2000,4000,12000];\n');
 one('b.length===5','[5,7].includes(b.length)');one('v>=-9&&v<=9','v>=-12&&v<=12');
 one('function set(change){','if(prefs.bands.length===5){const [a,b,c,d,e]=prefs.bands;prefs={...prefs,bands:[a,b,0,c,0,d,e]};save(key,prefs)}function set(change){');
 one('if(!validPrefs(next))','if(!validPrefs(next)||next.bands.length!==7)');
 one('i===4?','i===6?');
 one('const peak=Math.max(0,...bands);','const peak=Math.max(0,...bands.map((v,i)=>v+.35*Math.max(0,bands[i-1]||0)+.35*Math.max(0,bands[i+1]||0)));');
 one('const end=filters.reduce((input,f)=>input.connect(f),gain);','const end=ctx.createWaveShaper();end.curve=Float32Array.from({length:8193},(_,i)=>{const x=i/4096-1;return Math.abs(x)<=.92?x:Math.sign(x)*(.92+.08*Math.tanh((Math.abs(x)-.92)/.08))});filters.reduce((input,f)=>input.connect(f),gain).connect(end);');
 one('let taste=parse(read(memory));','const period=()=>Math.floor(new Date().getHours()/6);let taste=recover(memory,x=>object(x)&&Array.isArray(x.recent)&&["genres","songs","artists"].every(k=>object(x[k])));');
 s=s.replaceAll('write(memory,JSON.stringify(taste))','save(memory,taste)');
 one('change(taste.genres,d.genre,score*.6,30);','change(taste.genres,d.genre,score*.6,64);if(d.genre)change(taste.genres,period()+d.genre,score*.8,64);');
 one('["genres",30]','["genres",64]');
 one('const scored=[];', 'const recent=state.queue.slice(Math.max(0,state.index-5),state.index+1).map(e=>describe(e.track).genre).filter(Boolean);const scored=[];');
 one('const ref=seed.genre||anchor.genre;', 'const ref=seed.genre||anchor.genre;if(d.genre)score+=weight(taste.genres,period()+d.genre)+recent.filter(g=>g===d.genre).length*.85;');
 }else if(name==='bc25.js'){
 const old=read('v25/bc25.js');s=read('v25/module.txt').replace('__LANGUAGES__',()=>old.slice(old.indexOf('const languages = ')+18,old.indexOf(';\nconst names'))).replace('__GROUP__',()=>old.slice(old.indexOf('function bcEnGroup'),old.indexOf('function collect')));
 one('[1,track,mode','[2,track,mode');
 one('const slots=collect(lines,mode,lang);','const slots=collect(lines,mode,lang).flatMap(slot=>{if(slot.text.length<=1450||slot.native)return [slot];const parts=[];let text=slot.text;while(text.length>1450){let end=text.lastIndexOf(" ",1450);if(end<750)end=1450;if(/[\\uD800-\\uDBFF]/.test(text[end-1]))end--;parts.push({...slot,text:text.slice(0,end)});text=text.slice(end).trimStart()}if(text)parts.push({...slot,text});return parts});');
 one('item[slot.type]=v;', 'item[slot.type]=[item[slot.type],v].filter(Boolean).join(" ");');
 one('if(!already&&!roman&&same(slot.text,value)&&result.lines.every((v,k)=>same(v,block[k].text))){unresolved++;continue}', 'if(!already&&!roman&&same(slot.text,value)){if(block.length>1&&depth<3){await run({block:[slot],hint},depth+1);continue}unresolved++;continue}');
 }else if(prefix==='player-'){
 one('bcFailures.size >= Math.min(30, I.getState().queue.length)','bcFailures.size >= I.getState().queue.length');
 one('function qe() {',get('buffer')+'\nfunction qe(){bcPrepareNext();');
 one('function C() {','function C(){if(I.getState().automix)bcReleaseNext();');
 one('let n = e[_];\n      (e[1 - _].engine.stop()',get('handoff')+'\nlet n=e[_];(e[1 - _].engine.stop()');
 }else if(prefix==='FullScreenPlayer-'){
 one('info.mode === "file" ? "File" : null,','info.sampleRateHz?info.sampleRateHz/1000+" kHz":null,info.client==="LOCAL"?"Local":info.mode==="file"?"Downloaded":"Stream",');
 }else{
 if(prefix==='SettingsPage-'){
 one('function BcLanguage()',get('controls')+'\nfunction BcLanguage()');one('Q.jsx(BcLanguage, {}),','Q.jsx(BcLanguage,{}),Q.jsx(BcDisplay,{}),');
 one('Adjust five','Adjust seven');one('min: -9,','min:-12,');one('max: 9,','max:12,');one('max:12,\n                      step: 1,','max:12, step:.5,');
 }else if(prefix==='LyricsPanel-'){
  one('e.addEventListener(`seeking`, h),','document.addEventListener("visibilitychange",visible),e.addEventListener(`seeking`, h),');
 one('e.removeEventListener(`seeking`, h),','document.removeEventListener("visibilitychange",visible),e.removeEventListener(`seeking`, h),');
 one('e.paused ? p() : m(),','visible(),');
 one('h = () => {\n          (a++, e.paused && p());','visible=()=>{if(document.hidden||e.paused)p();else m()},h = () => {\n          (a++, e.paused && p());');
 one('e.addEventListener(`play`, m),','e.addEventListener(`play`,visible),');
 one('e.removeEventListener(`play`, m));','e.removeEventListener(`play`,visible));');
one('function an({',get('panel')+'\nfunction an({');
 one('f = w((e) => e.offsetMs);','settings=Z.useSyncExternalStore(bc26.watch,bc26.get),f=w(e=>e.offsetMs)+bc26.offset(s);Z.useEffect(()=>{const el=i.current;if(el){el.noBlur=!settings.blur;el.hidePlayedLines=settings.hide;el.lineMotion=settings.motion;el.style.setProperty("--am-lyrics-font-size",settings.size+"%");el.style.zoom=String(settings.size/100)}},[settings,e]);');
 one('r.current?.append(a),','r.current?.append(a),a.noBlur=!settings.blur,a.hidePlayedLines=settings.hide,a.lineMotion=settings.motion,a.style.zoom=String(settings.size/100),');
 one('C(t, w.getState().offsetMs)','C(t, w.getState().offsetMs+bc26.offset(s))');
 one('async onLyricsLoaded() {','async onLyricsLoaded(){if(this.bcTrack){const st=d.getState(),item=st.queue[st.index];if(item?.track?.videoId===this.bcTrack)bc26.remember(item,this.lyrics)}');
 one('c && (0, $.jsx)(bcTranslationNotice, { element: p }),','c&&p&&$.jsx(BcTools,{element:p},r),c&&$.jsx(bcTranslationNotice,{element:p}),');
 one('gcTime: 18e5,','gcTime: 3e5,');
 }else if(prefix==='SearchPage-'){
 one('function bcRank(query, data) {','function bcRank(query,data){const hits=bc26.matches(query);if(hits.length)data={...data,songs:[...hits,...data.songs]};');
 one('if (media) score += bcVersionScore','if(item.bcLyric)score+=118;if(media&&q.length>=4&&title.startsWith(q)&&title!==q)score+=14;if (media) score += bcVersionScore');
 }
 s='import {bc26,clip} from "./bc26.js";\n'+s;
 }
 if(name.endsWith('.js'))s=await pretty(s);
 fs.writeFileSync('v26/'+name.split('/').pop(),s);edits.set(v,Buffer.from(s));
}
}
eval(get('tail'));

