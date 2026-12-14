import fs from 'node:fs';import assert from 'node:assert/strict';
const store=new Map();
globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
const {bc24:api}=await import('./bc24.js');
const read=p=>fs.readFileSync('v24/'+fs.readdirSync('v24').find(f=>f.startsWith(p)&&f.endsWith('.js')),'utf8');
function cut(s,start,end){let a=s.indexOf(start),b=s.indexOf(end,a);assert(a>=0&&b>a);return s.slice(a,b)}
const {bcRank,bcScore}=Function(cut(read('SearchPage-'),'function bcClean','var Ce =')+'return {bcRank,bcScore}')();
function item(title,id,artist="Linkin Park"){return {id,kind:"song",title,artists:[{name:artist}]}}
const original=item("In the End","orig"),bad=item("Some other title","none"),official=item("In The End (Official Audio)","official");
const variants=['Remix','Sped Up','Live','Slowed + Reverb','Acoustic','Cover','Karaoke','Instrumental'];
function find(q,list){
return bcRank(q,{top:[bad],songs:list,videos:[],artists:[],albums:[],playlists:[]}).top[0]?.id
}
const all=variants.map(t=>item("In the End ("+t+")",t)).concat(original,official);
for(let q of ["intheend","linkin park in the end","in teh end linkin pr ak".replace("pr ak","prak"),"In the end"])assert.equal(find(q,all),"orig",q);
for(let v of variants)assert.equal(find("in the end "+v,all),v,v);
assert.equal(find("in the end",all.filter(x=>x!==original)),"official");
assert.equal(find("linkin park in the end",[item('In The End','cover','Tribute to Linkin Park'),original]),'orig');
assert.doesNotThrow(()=>bcScore('hi',{title:'hi',kind:'song',artists:[null]}));
console.log('PASS combined titles, transpositions, originals, variants, official audio, missing artist');
const ot=Function('bc24',cut(read('engine-'),'function bcRate','export { wt')+'return Ot')(api);
const codec=['opus','mp4a'];const tracks=[128000,160000,256000].map(bandwidth=>({bandwidth,audioCodec:'opus',language:'en'}));
assert.equal(ot(tracks,codec).track.bandwidth,256000);api.set({quality:'balanced'});assert.equal(ot(tracks,codec).track.bandwidth,160000);
api.set({eq:true,bands:[2,1,-4,0,1]});api.set({bands:[99,0,0,0,0]});assert.equal(api.selected(),'Custom');
api.save('bitchord:player',{volume:.33,muted:false,autoplay:true,crossfadeSec:3,repeat:'all'});
api.save('bitchord:lyrics',{disabled:[],order:['test']});
for(let p of ['player','lyrics','audio24'])store.set('bitchord:'+p,'{"');
const {bc24:reload}=await import('./bc24.js?corrupt');
assert.equal(reload.get().quality,'balanced');assert.deepEqual(reload.get().bands,[2,1,-4,0,1]);
assert.equal(JSON.parse(store.get('bitchord:player')).volume,.33);assert.deepEqual(JSON.parse(store.get('bitchord:lyrics')).order,['test']);
for(let j=0;j<33;j++)api.note('Item '+j);assert.equal(api.events().length,20);api.resetLog();assert.equal(api.events().length,0);
console.log('PASS quality, EQ persistence, local settings recovery, diagnostics cap and clear');
const entry=(id,genre,bpm,artist=id,title=id)=>({entryId:id,track:{title,videoId:id,genre,bpm,artists:[{name:artist}],durationSec:100}});
const seed=entry('seed','rock',100);
const station={seed:seed.track,pool:[]},state={index:0,queue:[seed]};
const a=entry('A','rock',103),b=entry('B','rock',107),c=entry('C','pop',100),d=entry('D','rock',165),duplicate=entry('DUP','rock',100,'seed','seed (Official Audio)');
const order=list=>api.rank(list,station,state).map(x=>x.entryId);
assert.deepEqual(order([c,d,duplicate,a,b]),['A','B','D','C']);
api.begin(a.track,a.entryId);api.finish(a,true);assert.equal(order([a,b])[0],'B');
api.set({learn:false});assert.equal(order([a,b])[0],'A');const before=store.get('bitchord:taste24');api.begin(b.track,b.entryId);api.finish(b,true);assert.equal(before,store.get('bitchord:taste24'));
api.set({learn:true});api.resetTaste();assert.equal(order([a,b])[0],'A');
api.begin(b.track,b.entryId);for(let t=0;t<84;t++)api.tick({duration:100,currentTime:t},b);
assert.equal(Object.values(JSON.parse(store.get('bitchord:taste24')).artists)[0],1);
assert.equal(order([a,entry('new','rock',100,'B')])[0],'new');
api.begin(a.track,a.entryId);api.tick({duration:100,currentTime:1},a);api.tick({duration:100,currentTime:95},a);api.finish(a,false);assert.equal(JSON.parse(store.get('bitchord:taste24')).recent.length,1);
assert(!store.get('bitchord:taste24').includes('"seed"'));
console.log('PASS genre, energy, duplicate recording, early skip, reset, completed track, opt out, seek');
