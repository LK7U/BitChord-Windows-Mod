import {bc27} from './bc27.js';globalThis.bc27=bc27;
import fs from 'node:fs';import assert from 'node:assert/strict';
import {nt} from '../BitChord-shared-DkcDKbvR.js';
const store=new Map();globalThis.localStorage={setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)??null};
store.set("bitchord:audio24",JSON.stringify({bands:[2,-1,3,4,5],eq:true,normalize:false,indicator:true,learn:true,quality:"highest"}));
const {bc24}=await import("./bc24.js"),{bc25}=await import("./bc25.js"),{bc26}=await import("./bc26.js");
assert.deepEqual(bc24.get().bands,[2,-1,0,3,0,4,5]);bc24.set({eq:false});
const panel=fs.readFileSync("v27/player-BphAfne2.js","utf8");
const cut=(s,a,b)=>{let i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,a);return s.slice(i,j)};
const state={queue:Array.from({length:4},(_,i)=>({entryId:String(i),tier:'context',track:{videoId:String(i)}})),index:0,repeat:'all',autoplay:false};
const noop=()=>{},I={getState:()=>state,setState:v=>Object.assign(state,v)},attempts=[],timers=[];
const deck={audio:{currentTime:83,paused:false},engine:{load:async id=>{attempts.push(id);if(id==="2"){state.queue=state.queue.slice(2);state.index=0;}if(id==='3')return {videoId:id};throw Error("missing")},stop:async()=>{}}};
let played;
const env={bc24,I,de:nt,J:noop,T:x=>x,u:()=>false,je:()=>true,Z:noop,we:async()=>[deck,deck],y:noop,i:{w:noop},setTimeout:(f,ms)=>timers.push(f),V:noop,C:noop,Y:x=>played=x.videoId};
const B=Function(...Object.keys(env),'let P=0,A=0,_=0,g=null;const bcFailures=new Set();'+cut(panel,'let bcNextDeck =','function qe()')+cut(panel,'async function R(e,','function V() {')+';return B')(...Object.values(env));
await B(true);for(let i=0;i<40&&timers.length;i++){timers.shift()();await new Promise(r=>setImmediate(r))}
assert.equal(played,"3");assert.deepEqual(attempts,["1","2","3"]);