const fs=require('fs');
for(const f of ['verify.cjs','tests.cjs','checks.cjs','suite.mjs','regression.mjs']){
let s=fs.readFileSync('v23/'+f,'utf8');
if(f==='verify.cjs')s=s.replaceAll('v23/','v24/').replace('Object.keys(a.files)','Object.keys(a.files).filter(k=>k!=="bc24.js")').replace('if(!raw.equals','if(k==="bc24.js"){assert(!ov);modified.push(k);continue}if(k==="main.cjs")new vm.Script(raw.toString());if(!raw.equals').replace('modified.length,10','modified.length,13');
else {
 s=(f.endsWith('mjs')?'import {bc24} from "./bc24.js";globalThis.bc24=bc24;':'globalThis.bc24=require("./bc24.js").bc24;')+'globalThis.bcFailures=new Set();\n'+s;
 s=s.replace("read('player-','v23')","read('player-','v24')").replace("read('FullScreenPlayer','sound')","read('FullScreenPlayer','v24')").replace("read('index-','audit')","read('index-','v24')").replace("read('SearchPage')","read('SearchPage','v24')").replace("get('engine-')","fs.readFileSync('v24/engine-Cauuy9xw.js','utf8')").replace("v23/player-","v24/player-").replace("const read=p=>fs","const read=p=>/^(likedSync|player)/.test(p)?fs.readFileSync('v24/'+fs.readdirSync('v24').find(f=>f.startsWith(p)&&f.endsWith('.js')),'utf8'):fs");
}
fs.writeFileSync('v24/'+f,s);
}
