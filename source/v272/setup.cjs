const fs=require('fs'),read=p=>fs.readFileSync('v271/'+p,'utf8').replace(/^\uFEFF/,'').replaceAll('\r',''),put=(f,s)=>fs.writeFileSync("v272/"+f,s.replaceAll('v271/','v272/'));
for(const f of ['verify.cjs','tail.txt','render-setup.cjs','render.js','suite.mjs','deadline.mjs','bc25.js'])put(f,read(f).replace("modified.length,4","modified.length,3"));
fs.writeFileSync('v272/base.cjs',read('base.cjs').replace('v27/','v271/'));
let b=read('build.cjs');put('build.cjs',b.slice(0,b.indexOf('if(name.includes')) .replace("'bc25.js',","")+fs.readFileSync("v272/edit.txt","utf8")+'\n'+b.slice(b.lastIndexOf(" if(name.endsWith")));
