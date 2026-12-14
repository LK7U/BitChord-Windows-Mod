import {bc24} from "./bc24.js";globalThis.bc24=bc24;globalThis.bcFailures=new Set();
import {n as ee} from '../builder-DwWFXvZB.js';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { getEventListeners } from 'node:events';
const read=(p,dir='fixes')=>fs.readFileSync(dir+'/'+fs.readdirSync(dir).find(x=>x.startsWith(p)&&x.endsWith('.js')),'utf8');
const full=read('FullScreenPlayer','v24'),main=read('index-','v24'),player=read('player-','v24'),src=read('SearchPage','v24'),bars=read('PlayingBars'),mesh=read('MeshBackdrop');
function slice(src,start,end){const a=src.indexOf(start),b=src.indexOf(end,a);assert(a>=0&&b>a,start+' '+end);return src.slice(a,b)}
function make(body,args){return Function(...Object.keys(args),body)(...Object.values(args))}
const spring=Function(slice(main,'function jl(e, t, n, r, i = 195)','function Ml(e, t, n)')+'return jl')();
function clock(){
 let id=0, time=0,queue=new Map();
 return {get queued(){return queue.size},requestAnimationFrame(f){queue.set(++id,f);return id},cancelAnimationFrame(i){queue.delete(i)},performance:{now:()=>time},step(dt=1000/60){time+=dt;const run=[...queue.values()];queue.clear();run.forEach(f=>f(time));}};
}
for(const heights of [[900],[900,600],[600,900],[900,300,740,280,470],[1080,0,480]])for(const fps of [30,60,144]){
 let frames=clock(),closed=0,w={innerHeight:heights[0]},state;
 const V={useRef:current=>{if(Number.isNaN(current.y)){current.y=0;state=current}return {current}},useLayoutEffect:()=>{},useEffect:f=>f()};
 const run=make(slice(full,'var Gt = 6','function Qt()')+'return Zt',{...frames,ne:spring,window:w,I:()=>false,V,document:{querySelector:()=>null}});
 run(false,null,()=>closed++,{sheet:{},scrim:{},dock:{}});
 let k=0;
 while(k<fps*4&&frames.queued){if(k%4===0&&k/4<heights.length)w.innerHeight=heights[k/4];frames.step(1000/fps);k++}
 assert.equal(closed,1);assert.equal(frames.queued,0);assert.equal(state.y,heights.at(-1));
 if(fps===60)console.log('Close',heights,'frames',k);
}
{
 const frames=clock(); let end=0,animate;
 const V={useRef:current=>({current}),useLayoutEffect:f=>f(),useEffect:f=>f()};
 const run=make(slice(full,'var Gt = 6','function Qt()')+'return Zt',{...frames,ne:spring,window:{innerHeight:900},I:()=>true,V,document:{querySelector:()=>null},fe:.32});
 run(false,null,()=>end++,{sheet:{current:{style:{},animate(){return animate={}}}},scrim:{},dock:{}});
 animate.onfinish();assert.equal(end,1);assert.equal(frames.queued,0);
 console.log('Reduced motion close OK')
}
{
 const frames=clock(),audio=new EventTarget(),document=new EventTarget(),clockState={sec:.5,paused:true};
 let writes=0,selected=0;
 const nodes=Array.from({length:6},()=>({style:{setProperty(k,v){writes++;this[k]=v},getPropertyValue(k){return this[k]}}}));
 const words=nodes.map((_,i)=>({text:'ola',startMs:i*1200,endMs:(i+1)*1200,syllables:[]}));
 const run=make(slice(full,'function lt(e, t)','var dt = [')+slice(full,'if (!r?.length || !i) return;', '}, [r, i, a, n, o, moving'),{...frames,r:[{timeMs:0,words},{timeMs:8000,words}],i:true,a:0,s:line=>selected=line,o:0,m:()=>clockState,bcAudio:()=>audio,document,ee:x=>x,c:{current:nodes},moving:true,noMotion:false});
 for(let i=0;i<600;i++)frames.step();
 assert.equal(writes,6);assert.equal(frames.queued,0);console.log('Paused for 600 frames: initial writes',writes,'ongoing writes',writes-6);
 clockState.paused=false;audio.dispatchEvent(new Event('playing'));assert.equal(frames.queued,1);
 clockState.sec=.6;frames.step();assert.equal(writes,7);
 document.hidden=true;document.dispatchEvent(new Event('visibilitychange'));assert.equal(frames.queued,0);
 document.hidden=false;document.dispatchEvent(new Event('visibilitychange'));assert.equal(frames.queued,1);
 clockState.paused=true;audio.dispatchEvent(new Event('pause'));assert.equal(frames.queued,0);
 clockState.sec=9;audio.dispatchEvent(new Event('seeked'));assert.equal(selected,1);
 run();assert.equal(getEventListeners(audio,'pause').length,0);assert.equal(getEventListeners(document,'visibilitychange').length,0);
 console.log('Lyrics seek, resume, visibility and cleanup OK')
}
{
 const document=new EventTarget(),motion=new EventTarget(),items=Array.from({length:3},()=>({animate(k,options){this.animation={options,play(){this.state='playing'},pause(){this.state='paused'},cancel(){this.state='idle'}};return this.animation}}));
 const cleanup=make(slice(bars,'if (!e) return;','}, [e]),'),{e:true,document,n:{current:items},a:[.38,.78,.52],matchMedia:()=>motion});
 assert(items.every(x=>x.animation.state==='playing'));
 document.hidden=true;document.dispatchEvent(new Event('visibilitychange'));assert(items.every(x=>x.animation.state==='paused'));
 motion.matches=true;motion.dispatchEvent(new Event('change'));assert(items.every(x=>x.animation.state==='idle'));
 document.hidden=false;motion.matches=false;motion.dispatchEvent(new Event('change'));assert(items.every(x=>x.animation.state==='playing'));
 cleanup();assert(items.every(x=>x.animation.state==='idle'));assert(!getEventListeners(motion,'change').length);
 console.log('Bars play/pause/reduced motion/cleanup OK')
}
{
 let obs,draws=0,disposed=0;const document=new EventTarget(),frames=clock(),canvas=new EventTarget(),scene={drift:true,fadeStart:-Infinity,seconds:0};
 class Observer{constructor(cb){obs=cb} observe(){} disconnect(){}}
 const cleanup=make(slice(mesh,'const r = v.current;','}, [f, h]),'),{...frames,v:{current:scene},e:canvas,s:1200,t:{draw(){draws++},dispose(){disposed++}},document,ResizeObserver:Observer,IntersectionObserver:Observer});
 for(let i=0;i<60;i++)frames.step();
 assert.equal(draws,30);obs([{isIntersecting:false}]);assert.equal(frames.queued,0);
 obs([{isIntersecting:true}]);frames.step();assert.equal(draws,31);
 document.hidden=true;document.dispatchEvent(new Event('visibilitychange'));assert.equal(frames.queued,0);
 scene.drift=false;document.hidden=false;document.dispatchEvent(new Event('visibilitychange'));frames.step();assert.equal(frames.queued,0);
 cleanup();assert.equal(disposed,1);assert.equal(getEventListeners(document,'visibilitychange').length,0);
 console.log('Backdrop frame rate, out of view, pause, cleanup OK')
}
const song=(title,name)=>({id:title+name,title,kind:'song',artists:[{name}]});
const x=song('Coração','João'),y=song('Coração','Paulo'),z=song('Coração (Ao Vivo)','João'),r=song('Coração Remix','João'),a={kind:'artist',title:'João',id:'artist'};
const data=(songs=[z,y,r,x],top=[z])=>({top,songs,artists:[a],videos:[],albums:[],playlists:[]});
let opts,answer={isFetching:true},api=async()=>data();
const {bcRank,bcUnique,bcNeedsMore,bcCombined,useBcSupplement,Se}=make(slice(src,'function bcClean','var Ce =')+'return {bcRank,bcUnique,bcNeedsMore,bcCombined,useBcSupplement,Se}',{I:{useMemo:fn=>fn()},bcUseQuery:o=>{opts=o;return answer},m:async()=>({music:{search:api}}),_:v=>v});
for(const [q,target] of [['coracao joao',x],['João - Coração',x],['coracao paulo',y],['coracoa joao',x],['coracao remix joao',r],['joao',a],['coracao ao vivo',z],['coraco joao',x]])assert.equal(bcRank(q,data()).top[0],target);
assert.equal(bcUnique([{...x,artists:[]},x,x])[0],x);
const base=data(Array.from({length:6},(_,i)=>song('Outro '+i,'Ana')),[]),extra=Array.from({length:20},(_,i)=>song(i===19?'Estrela':'Outro '+(i+6),'Ana'));
const query='estrela ana',combined=bcCombined(query,base,extra);
assert.equal(combined.songs.length,25);assert.equal(combined.songs[0].title,'Estrela');assert.equal(combined.top[0].title,'Estrela');
assert.equal(useBcSupplement(query,null,base).results,base);assert(opts.enabled);
answer={data:extra};assert.equal(useBcSupplement(query,null,base).results.songs[0].title,'Estrela');
assert(!bcNeedsMore(query,combined));assert.equal(useBcSupplement(query,'filter',base).results,base);assert(!opts.enabled);
api=async()=>new Promise(()=>{});
const ctrl=new AbortController();const loading=opts.queryFn({signal:ctrl.signal});await Promise.resolve();ctrl.abort();assert.deepEqual(await loading,[]);
api=async(q,t)=>{assert(!t);return base};assert.equal((await Se(query,null)).data.songs.length,6);
console.log('Search match 26=>1, dedup, accents, typo, versions, nonblocking primary, filter and abort OK');
const track=id=>({videoId:id,title:id,artists:[{name:id}]});
const queueEntry=id=>({entryId:id,track:track(id),tier:'context'});
const result=ids=>({seedIsVideo:false,candidates:ids.map(id=>({track:track(id),isVideo:false}))});
function harness(radio){
 const state={queue:[queueEntry('Origin')],index:0,autoplay:true,repeat:'off'},errors=[];
 const code=slice(player,'let smartStation','var We =').replace('import("./api-B1LGVMR2.js")','Promise.resolve({n:{fetchRadio:radio}})');
 const {G,B}=make('let P=0,A=0;async function R(index){P++;I.setState({index})}'+code+slice(player,'function z(e) {','function V() {')+'return {G,B}',{I:{getState:()=>state,setState:s=>Object.assign(state,s)},ee,u:id=>id.startsWith('local:'),E:null,f:(track,tier,source)=>({track,tier,source,entryId:track.videoId}),i:{w:x=>errors.push(x)},radio});
 return {G,B,state,errors};
}
{
 const calls=[];
 const {state,G,B,errors}=harness(async id=>{calls.push(id);return result(id==='Origin'||id==='Pasture'?['Pasture','Thunder']:['Forest','Forest','Nature'])});
 await Promise.all([G(),G()]);assert.equal(state.queue.length,3);state.index=2;
 await Promise.all([B(true),B(true)]);assert.equal(state.queue[state.index].track.videoId,'Forest');assert.equal(state.index,3);
 assert.deepEqual(calls,['Origin','Pasture','Thunder']);assert.equal(state.queue.length,5);assert(!errors.length);assert(state.queue.slice(1).every(x=>x.source.id==='RDAMVMOrigin'));
 console.log('Autoplay repeated suggestions, advance once, anchor, duplicate requests OK',calls)
}
{
 let calls=0;
 const {state,G}=harness(async id=>{calls++; if(id==='Pasture')throw Error('offline');return result(id==='Origin'?['Pasture','Thunder']:['Ocean'])});
 state.repeat='all';await G();state.repeat='off';state.autoplay=false;await G();state.autoplay=true;state.queue.push(queueEntry('Manual'));await G();assert.equal(calls,0);
 state.queue.pop();await G();state.index=2;await G(true);assert.equal(state.queue.at(-1).track.videoId,'Ocean');assert.equal(calls,3);
 console.log('Autoplay off, manual queue, repeat, network error OK')
}
{
 let resolve;
 const {state,B,G}=harness(id=>id==='Origin'?new Promise(r=>resolve=r):result(['Ocean']));
 const old=B(true);await new Promise(r=>setImmediate(r));state.queue=[queueEntry('New')];await G();resolve(result(['Old']));await old;
 assert.equal(state.index,0);assert.deepEqual(state.queue.map(x=>x.track.videoId),['New','Ocean']);
 console.log('Late response after switching music ignored OK');
}
{
 let calls=0;const {G,state}=harness(async id=>{calls++;return result(['Beach','River','Pasture','Thunder','Forest'])});
 await G();state.index=5;await G(true);assert.equal(calls,5);assert.equal(state.queue.length,6);console.log('Duplicate-only radio calls bounded OK')
}
console.log('PASS')

