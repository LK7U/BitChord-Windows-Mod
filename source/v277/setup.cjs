const fs=require('fs'),read=p=>fs.readFileSync('v276/'+p,'utf8').replace(/^\uFEFF/,'').replaceAll('\r',''),put=(f,s)=>fs.writeFileSync("v277/"+f,s.replaceAll('v276/','v277/'));
for(const f of ['verify.cjs','tail.txt','render-setup.cjs','render.js','suite.mjs','deadline.mjs','bc25.js'])put(f,read(f));
fs.writeFileSync('v277/base.cjs',read('base.cjs').replace('v275/','v276/'));
let b=read('build.cjs');put('build.cjs',b.slice(0,b.indexOf('if(name.includes'))+fs.readFileSync("v277/edit.txt","utf8")+'\n'+b.slice(b.lastIndexOf(" if(name.endsWith")));
