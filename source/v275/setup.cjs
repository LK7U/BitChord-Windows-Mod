const fs=require('fs'),read=p=>fs.readFileSync('v274/'+p,'utf8').replace(/^\uFEFF/,'').replaceAll('\r',''),put=(f,s)=>fs.writeFileSync("v275/"+f,s.replaceAll('v274/','v275/'));
for(const f of ['verify.cjs','tail.txt','render-setup.cjs','render.js','suite.mjs','deadline.mjs','bc25.js'])put(f,read(f));
fs.writeFileSync('v275/base.cjs',read('base.cjs').replace('v273/','v274/'));
let b=read('build.cjs');put('build.cjs',b.slice(0,b.indexOf('if(name.includes'))+fs.readFileSync("v275/edit.txt","utf8")+'\n'+b.slice(b.lastIndexOf(" if(name.endsWith")));
