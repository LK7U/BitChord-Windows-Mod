const fs=require('fs'),read=p=>fs.readFileSync('v27/'+p,'utf8').replace(/^\uFEFF/,'').replaceAll('\r',''),put=(f,s)=>fs.writeFileSync("v271/"+f,s);
put('base.cjs',read('base.cjs').replace('v26/','v27/'));
for(let f of ['tail.txt','verify.cjs','render-setup.cjs','render.js','suite.mjs'])put(f,read(f).replaceAll('v27/','v271/').replace('v271/preload.cjs','v27/preload.cjs').replaceAll("'./bc27.js'","'../v27/bc27.js'").replaceAll('"bc27.js"','"no-added-files.js"').replace('modified.length,13','modified.length,4'));
let z=read("build.cjs").split('\n');
put("build.cjs",[...z.slice(0,5),"for(const prefix of ['out/main.cjs','renderer/index.html','bc25.js','LyricsPanel-']){",...z.slice(7,12),fs.readFileSync("v271/change.txt","utf8"),...z.slice(z.findIndex(t=>t.includes("if(name.endsWith('.js'))s=await")))].join('\n').replaceAll("v27/","v271/"));
