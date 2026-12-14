import {bc24} from "./bc24.js";globalThis.bc24=bc24;globalThis.bcFailures=new Set();
import { n as ee } from '../builder-DwWFXvZB.js';
import { P as windowRange } from '../BitChord-shared-DkcDKbvR.js';
import fs from 'node:fs';import assert from 'node:assert/strict';
const read=(p,dir='fixes')=>fs.readFileSync(dir+'/'+fs.readdirSync(dir).find(x=>x.startsWith(p)&&x.endsWith('.js')),'utf8');
const player=read('player-','v24'),search=read('SearchPage','v24'),queries=read('queries-a','revision'),last=read('lastQueue','v23');
function slice(src,start,end){const a=src.indexOf(start),b=src.indexOf(end,a);assert(a>=0&&b>a,start+' '+end);return src.slice(a,b)}
function make(body,args){return Function(...Object.keys(args),body)(...Object.values(args))}
const track=id=>({videoId:id,title:id,artists:[{name:id+' Artist'}]});
const entry=(id,tier='context')=>({track:track(id),entryId:id,tier});
const choices=['Ocean','Forest','Meadow','River','Mountain','Spring'];
const radio=async id=>({seedIsVideo:false,candidates:choices.map(t=>({track:track(t),isVideo:false}))});
function store(init){
 let state,subs=new Set();const I={getState:()=>state,setState(update){const prev=state;state={...state,...update};for(let fn of subs)fn(state,prev)},subscribe(fn){subs.add(fn);return ()=>subs.delete(fn)}};
 state=init(I.setState,I.getState);return I;
}
const noop=()=>{};
const code=slice(player,'var te = 0','var se =')+slice(player,'function He(','async function R(')+slice(player,'var Le = 4500','var L = 0;')+slice(player,'let smartStation','var We =').replace('import("./api-B1LGVMR2.js")','Promise.resolve({n:{fetchRadio:radio}})');

import {trimmedHistory} from '../history-CqIVpRTA.js';
const ready=make(code+';return {I,G,bcSnapshot,bcRestore}',{e:()=>store,be:()=>({autoplay:true,repeat:'off'}),ee,radio,E:null,u:()=>false,D:noop,i:{w:console.error},setTimeout:()=>1,clearTimeout:noop});
function setup(request=radio){
 const errors=[];
 const obj=make(code+';return {I,G,bcSnapshot,bcRestore}',{e:()=>store,be:()=>({autoplay:true,repeat:'off'}),ee,radio:request,E:null,u:()=>false,D:noop,i:{w:x=>errors.push(x)},setTimeout:()=>1,clearTimeout:noop});
 const {I}=obj;
 I.setState({queue:[entry('Source')],index:0});
 return {...obj,errors,get:I.getState,ids:()=>I.getState().queue.map(x=>x.track.videoId)}
}
{
 const {get,ids,G,bcSnapshot,errors}=setup();
 await G();
 const original=get().queue;
 get().removeEntries([original[1].entryId]);
 assert(get().undoNotice); await G();assert(get().undoNotice);
 assert(!ids().includes('Ocean'));assert.deepEqual(bcSnapshot().rejected,['Ocean']);
 console.log('after removal',ids(),'undo:',!!get().undoNotice);
 get().undo(); assert.deepEqual(get().queue,original);assert.deepEqual(bcSnapshot().rejected,[]);
 const target=original[3];
 get().removeAt(3);get().playNext([target.track],target.source);await G();
 assert.deepEqual(bcSnapshot().rejected,[]);assert.equal(ids()[1],target.track.videoId);
 assert.equal(ids().filter(id=>id===target.track.videoId).length,1);
 assert(!errors.length);console.log('Undo exact order and Play Next OK')
}
{
 const {get,ids,G,bcSnapshot,I}=setup();
 await G();const before=get().queue;
 get().removeEntries(before.slice(1,4).map(x=>x.entryId));await G();
 assert.deepEqual(bcSnapshot().rejected,choices.slice(0,3));
 assert(!ids().some(id=>choices.slice(0,3).includes(id)));
 assert(get().undoNotice); get().move(1,2);assert(!get().undoNotice);
 const order=ids();get().undo();assert.deepEqual(ids(),order);
 I.setState({queue:[entry('New')],index:0});await G();assert.deepEqual(bcSnapshot().rejected,[]);
 console.log('Multiple removals, manual changes and new session OK')
}
{
 let resolve;
 const {get,G,bcSnapshot}=setup(async id=>id==='Source'?{seedIsVideo:false,candidates:choices.slice(0,5).map(id=>({track:track(id)}))}:new Promise(r=>resolve=r));
 await G(); const orig=get().queue;get().removeEntries([orig[1].entryId]);const pending=G();await new Promise(r=>setImmediate(r));
 get().undo();resolve(await radio());await pending;assert.deepEqual(get().queue,orig);assert.deepEqual(bcSnapshot().rejected,[]);
 console.log('Undo during delayed response OK');
}
for(const late of [true,false])for(const rejected of [false,true]){
 const names=Array.from({length:50},(_,i)=>'Song'+(i+1));
 let fetches=0;const request=async()=>{fetches++;return {seedIsVideo:false,candidates:names.map(id=>({track:track(id)}))}};
 let st=setup(request);const played=[];
 await st.G();
 if(rejected) {st.get().removeEntries([st.get().queue[2].entryId]);await st.G()}
 for(let k=0;k<100;k++){
   const pending=st.G();
   if(late)await pending;
   const state=st.get(),cut=trimmedHistory(state.queue,state.index,false);if(cut)st.I.setState(cut);
   await pending;
   const {queue,index}=st.get();if(!queue[index+1])break;
   played.push(queue[index+1].track.videoId);st.I.setState({index:index+1});
   if(rejected&&k===36) {
     const saved=JSON.parse(JSON.stringify({queue,index:index+1,memory:st.bcSnapshot()}));
     st=setup(request);st.I.setState({queue:saved.queue,index:saved.index});st.bcRestore(saved.memory);
   }
 }
 const firstRepeat=played.findIndex((v,i)=>played.indexOf(v)!==i)+1;
 console.log('100 skips',{late,rejected,unique:new Set(played).size,firstRepeat,fetches});
 assert(!st.errors.length);assert.equal(played.length,100);assert.equal(firstRepeat,rejected?50:51);assert.equal(new Set(played).size,rejected?49:50);
 if(rejected)assert(!played.includes('Song2'));
}
{
 const doc=new EventTarget(),win=new EventTarget();let saved,tick;
 const storage={getItem:()=>null,removeItem:()=>saved=null,setItem:(k,v)=>saved=JSON.parse(v)};
 const audio={currentTime:83,paused:false};
 const a=store(()=>({queue:[entry('One'),entry('Two')],index:0,status:'playing',mixing:false}));
 const clock=make(slice(player,'function Se()','function Ce()')+';return Se',{v:()=>audio,I:a});
 const keep=make(slice(last,'var o =','export {')+';return u',{t:windowRange,a,localStorage:storage,document:doc,window:win,r:clock,bcOnTime:cb=>tick=cb,bcSnapshot:()=>({seed:'Two',rejected:['Test']}),bcRestore:noop});keep();
 const R=make('let P=0,A=0;'+slice(player,'async function R(e,','function z(e)')+'return R',{I:a,J:noop,T:x=>x,Z:noop,u:()=>false,je:()=>true,we:()=>new Promise(()=>{})});
 R(1);assert.equal(saved.positionSec,0);assert.equal(saved.queue[saved.index].entryId,'Two');tick();assert.equal(saved.positionSec,0);
 a.setState({status:'paused'});assert.equal(saved.positionSec,0);audio.currentTime=0;a.setState({status:'playing',loadingStartSec:null});audio.currentTime=4;tick();assert.equal(saved.positionSec,0);
 audio.currentTime=10.2;tick();assert.equal(saved.positionSec,10.2);
 audio.currentTime=16;win.dispatchEvent(new Event('pagehide'));assert.equal(saved.positionSec,16);
 R(1,{startSec:27});win.dispatchEvent(new Event('pagehide'));assert.equal(saved.positionSec,27);
 let restored,memory;
 const reader=make(slice(last,'var o =','export {')+';return u',{t:windowRange,a:store(()=>({queue:[]})),localStorage:{getItem:()=>JSON.stringify(saved)},document:new EventTarget(),window:new EventTarget(),r:noop,i:(q,x,t)=>restored=[q[x].entryId,t],n:()=>false,bcOnTime:noop,bcSnapshot:noop,bcRestore:m=>memory=m});
 reader();assert.deepEqual(restored,['Two',27]);assert.deepEqual(memory.rejected,['Test']);
 console.log('83s -> new track at 0s, checkpoint, normal close, restore at 27s + station memory OK')
}
{
 let value='rock',timer;
 const hook=make(slice(queries,'function la(e)','function ua(e)')+'return la',{ta:()=>({ready:true}),V:{useState:()=>[value,s=>value=s],useEffect:f=>f()},setTimeout:f=>(timer=f,0),clearTimeout:noop,qi:1,n:opts=>opts,v:s=>s});
 const first=hook('rock');const opts=hook('jazz');
 assert.notDeepEqual(first.queryKey,opts.queryKey);assert.equal(opts.enabled,false);
 assert.equal(opts.placeholderData,undefined);timer();const latest=hook('jazz');assert(latest.enabled);assert.equal(latest.queryFn(),'jazz');
 assert.equal(hook('   ').enabled,false);console.log('Suggestions switch to jazz immediately, request debounced, empty disabled OK');
}
console.log('PASS');

