globalThis.bc24=require("./bc24.js").bc24;globalThis.bcFailures=new Set();
const fs=require('fs'),assert=require('node:assert/strict');
const read=p=>/^(likedSync|player)/.test(p)?fs.readFileSync('v24/'+fs.readdirSync('v24').find(f=>f.startsWith(p)&&f.endsWith('.js')),'utf8'):fs.readFileSync('v23/'+fs.readdirSync('v23').find(f=>f.startsWith(p)&&f.endsWith('.js')),'utf8');
const extract=(str,a,b)=>{let x=str.indexOf(a),y=str.indexOf(b,x+1);assert(x>=0&&y>x,a);return str.slice(x,y)};
const run=(str,env={})=>Function(...Object.keys(env),str)(...Object.values(env));
const queue=run(extract(read('lastQueue-'),'var c = new Set','function u()')+';return l');
const item=id=>({entryId:id,tier:'user',track:{videoId:id,title:'test',artists:[null,{name:'One'}],thumbnail:'blob:test'}});
const bad={entryId:'bogus',tier:'user',track:null};
const data=(index,entries)=>queue(JSON.stringify({index,queue:entries,positionSec:56}));
assert.equal(queue('{'),null);assert.equal(data(0,[bad]),null);
const saved=data(2,[item('a'),bad,item('b'),item('c')]);assert.equal(saved.index,1);assert.equal(saved.positionSec,56);assert.equal(saved.queue.length,3);assert.equal(saved.queue[0].track.thumbnail,null);
const missing=data(1,[item('a'),bad,item('b')]);assert.equal(missing.index,1);assert.equal(missing.positionSec,0);
const prefs=run(extract(read('player-'),'var he =','function h(e)')+';return be()', {localStorage:{getItem:()=>JSON.stringify({volume:0.3,queue:[1],repeat:'invalid',autoplay:false,automixBars:999})}});
assert.equal(prefs.autoplay,false);assert.equal(prefs.repeat,'off');assert.equal(prefs.automixBars,16);assert(!prefs.queue);
console.log("PASS queue corruption isolation, progress, invalid playback preferences");
(async()=>{
 const stale=read('library-');
 let resume,changes=[],ok=true;
 const gate=new Promise(res=>resume=res);
 const api=run('let H={},bcFolderRevision=0;'+extract(stale,'async function He() {','var X = null')+';return {start:He,change:()=>{bcFolderRevision++;H=null}}',{V:{getState:()=>({access:'granted',files:[]}),setState:state=>changes.push(state)},U:new Map(),Ae:()=>gate,Ne:()=>{ok=false}});
 const job=api.start();api.change();resume({files:[{}],art:new Map()});await job;
 assert(ok);assert(!changes.some(x=>x.files));assert.equal(changes.at(-1).scanning,null);
 console.log("PASS late scan ignored after folder change");
 const store=read('store-');let puts=0,listener,go,writing;
 const cache={open:async()=>({put:async()=>{puts++}}),delete:async()=>true};
 const repo=run(extract(store,'var e =','export {')+';return {bcDownloadEpoch,o,u}',{caches:cache,location:{protocol:'app:'}});
 const bytes=new Uint8Array([26,69,223,163]); const previous=repo.bcDownloadEpoch();
 await repo.u();await assert.rejects(repo.o({videoId:'a'},bytes,previous),{name:'AbortError'});assert.equal(puts,0);
 await repo.o({videoId:'a'},bytes);assert.equal(puts,1);
 const sync=read('likedSync-');let keep=true;
 const queued=new Promise(res=>go=res);
 const like=run(extract(sync,'var u =','var x = !1')+';return {m,y}',{bcDownloadEpoch:repo.bcDownloadEpoch,s:{getState:()=>({keepLiked:keep}),subscribe:f=>listener=f},r:async()=>({page:{tracks:[{videoId:'a',artists:[]},{videoId:'a',artists:[]},null]}}),t:async()=>({signedIn:true}),a:async()=>[],o:{setState:()=>{}},navigator:{},l:async()=>{go();return new Promise(r=>writing=r)},i:repo.o});
 assert.equal((await like.m(true)).length,1);const downloading=like.y(true);await queued;keep=false;listener({keepLiked:false});writing({bytes:bytes.buffer});await downloading;assert.equal(puts,1);
 console.log('PASS cancelled download, deduplication, removal during download');
})().catch(e=>{console.error(e);process.exitCode=1})

