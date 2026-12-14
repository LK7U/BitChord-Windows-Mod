const fs=require('fs'),read=p=>fs.readFileSync('v275/'+p,'utf8').replace(/^\uFEFF/,'').replaceAll('\r',''),put=(f,s)=>fs.writeFileSync("v276/"+f,s.replaceAll('v275/','v276/'));
for(const f of ['verify.cjs','tail.txt','render-setup.cjs','render.js','suite.mjs','deadline.mjs','bc25.js'])put(f,read(f));
fs.writeFileSync('v276/base.cjs',read('base.cjs').replace('v274/','v275/'));
let b=read('build.cjs');put('build.cjs',b.slice(0,b.indexOf('if(name.includes'))+fs.readFileSync("v276/edit.txt","utf8")+'\n'+b.slice(b.lastIndexOf(" if(name.endsWith")));
