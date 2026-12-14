import fs from 'node:fs';import assert from 'node:assert/strict';
const src=fs.readFileSync("v26/player-BphAfne2.js","utf8"),cut=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
let n=0,play=0,stop=0,track;
const deck=()=>({audio:{duration:100,currentTime:86,paused:false,play:async()=>play++},engine:{stop:async()=>stop++,load:async videoId=>{n++;return{videoId}}}});
const decks=[deck(),deck()];
const st={queue:['a','b'].map(id=>({entryId:id,track:{videoId:id}})),index:0,status:'playing',deck:0};
const noop=()=>{},env={g:decks,bc24:{get:()=>({quality:"highest"})},J:noop,y:noop,I:{getState:()=>st,setState:x=>Object.assign(st,x)},E:null,we:async()=>decks,u:()=>false,je:()=>true,V:noop,C:noop,Y:x=>track=x.videoId,Z:noop,T:x=>x};
const {warm,next}=Function(...Object.keys(env),'let _=0,q=null,k=false,P=0,A=0;const bcFailures=new Set();'+cut('let bcNextDeck =','function qe()')+cut('async function R(e,','function V()')+';return {warm:bcPrepareNext,next:R}')(...Object.values(env));
warm();warm();await Promise.resolve();assert.equal(n,1);assert.equal(play,0);st.queue[1]={entryId:'c',track:{videoId:'c'}};warm();await Promise.resolve();assert.equal(stop,1);await next(1,{auto:true});assert.equal(track,'c');assert.equal(n,2);assert.equal(play,1);assert.equal(st.deck,1);console.log("PASS preload, queue changed, no duplicate load, handoff");
