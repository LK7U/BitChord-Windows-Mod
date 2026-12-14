import assert from 'node:assert/strict';
globalThis.localStorage={getItem(){},setItem(){}};
const {bc25}=await import('./bc25.js');
const real=setTimeout;globalThis.setTimeout=(fn,t)=>real(fn,t===24000?200:t);
const lines=Array.from({length:12},(_,i)=>({text:[{text:"Je regarde la pluie tomber "+i,timestamp:i*1000,endtime:i*1000+950}]}));
let count=0,progress=0;
const result=await bc25.transform({track:"slow",lines,mode:"translation",lang:"pt",signal:new AbortController().signal,progress:m=>progress=m.size,bridge:{async call(method,p){if(method==="lyrics.cancel25")return true;if(count++)return new Promise(()=>{});return {source:"fr",text:p.text.replaceAll("Je regarde la pluie tomber","Observo a chuva cair")}}}});
assert.equal(progress,10);assert.equal(result.state,"partial");assert.equal(result.map.size,10);console.log("PASS stalled bridge retains 10/12 visible rows");
