import assert from 'node:assert/strict';import {bc24} from './bc24.js';globalThis.bc24=bc24;
import fs from 'node:fs';
import {nt} from '../BitChord-shared-DkcDKbvR.js';
const read=p=>fs.readFileSync('v24/'+fs.readdirSync('v24').find(f=>f.startsWith(p)&&f.endsWith('.js')),'utf8');
const cut=(src,a,b)=>{let i=src.indexOf(a),j=src.indexOf(b,i); if(i<0||j<0)throw Error(a+' '+b); return src.slice(i,j)};
const run=(code,env)=>Function(...Object.keys(env),code)(...Object.values(env));
const player=read('player-'), sync=read('likedSync-'), noop=()=>{};
const state={queue:['A','B'].map(id=>({entryId:id,tier:'context',track:{videoId:id}})),index:0,repeat:'all',autoplay:false};
const I={getState:()=>state,setState:value=>Object.assign(state,value)}, attempts=[],timers=[];
const audio={currentTime:83,paused:false},deck={audio,engine:{load:async (id,opt)=>{attempts.push(id);throw Error('unavailable')},stop:async()=>{}}};
const B=run('const bcFailures=new Set();let P=0,A=0,_=0;'+cut(player,'async function R(e,','function V() {')+';return B',{I,de:nt,J:noop,T:x=>x,u:()=>false,je:()=>true,Z:noop,we:async()=>[deck,deck],y:noop,i:{w:noop},setTimeout:(f,ms)=>timers.push({f,ms})});
await B(true);for(let i=0;i<7&&timers.length;i++){timers.shift().f();await new Promise(r=>setImmediate(r))}
console.log('repeat all, unavailable tracks',attempts.join(','),'scheduled',timers.length,timers[0]?.ms);
assert.deepEqual(attempts,['B','A']);assert.equal(timers.length,0);let retry;
const controls=run('return {'+cut(player,'togglePlay() {','    seek(e) {')+'}',{v:()=>audio,t:I.getState,b:null,E:null,D:noop,L:0,R:(i,opt)=>{retry=opt.startSec}});
controls.togglePlay();console.log('new song requested at',state.loadingStartSec,'retry at',retry);
assert.equal(retry,0);let next,seen=[],done,resolve;const start=new Promise(r=>resolve=r);
const list=[{videoId:'A',artists:[]}];
const y=run(cut(sync,'var u =','var x = !1;')+';return y',{bcDownloadEpoch:()=>0,s:{getState:()=>({keepLiked:true,setLastCheck:()=>done=true}),subscribe:noop},r:async()=>({page:{tracks:[...list]}}),t:async()=>({signedIn:true}),a:async()=>seen.map(videoId=>({videoId})),o:{setState:noop},navigator:{},l:async id=>{seen.push(id);if(seen.length>1)return {bytes:new ArrayBuffer(1)};resolve();return new Promise(r=>next=r)},i:noop});
const p=y(false);await start;list.unshift({videoId:'B',artists:[]});const second=y(true);next({bytes:new ArrayBuffer(1)});await Promise.all([p,second]);console.log('new like mid-sync:',seen,'shared task',second===p,'marked up to date',done);
assert.deepEqual(seen,['A','B']);assert.equal(done,true);

