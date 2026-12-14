const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'').replaceAll('\r',''),put=(p,s)=>fs.writeFileSync('v27/'+p,s);
put('base.cjs',read('v26/base.cjs').replaceAll('v25/','v26/'));
put('verify.cjs',read('v26/verify.cjs').replaceAll('v26/','v27/').replaceAll('bc26.js','bc27.js').replace('modified.length,10','modified.length,13').replace('if(k==="main.cjs")','if(k.endsWith(".cjs"))'));
put('tail.txt',read('v26/tail.txt').replaceAll('v26/','v27/'));
for(const f of ['checks.mjs','preload.mjs','render-setup.cjs','render.js','suite.mjs','smoke.cjs']){
 let src=read('v26/'+f).replaceAll('v26/','v27/').replaceAll("v26/updated","v27/updated");
 if(f.endsWith('.mjs'))src="import {bc27} from './bc27.js';globalThis.bc27=bc27;\n"+src;
 if(f==='render-setup.cjs')src=src.replace("fs.copyFileSync('v23/preload.cjs'","fs.copyFileSync('v27/preload.cjs'").replace("const {ipcMain}=require(\"electron\");","const {ipcMain}=require(\"electron\");ipcMain.on(\"bitchord:restore27\",e=>e.returnValue={});ipcMain.handle(\"bitchord:save27\",()=>true);");
 if(f==="smoke.cjs")src=src.replace("put('bc24.js',","put('bc27.js',fs.readFileSync('v27/bc27.js'));put('bc24.js',");
 put(f,src);
}

