const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'').replaceAll('\r',''),put=(p,s)=>fs.writeFileSync('v26/'+p,s);
put('base.cjs',read('v25/base.cjs').replace('v24','v25'));
put('verify.cjs',read('v25/verify.cjs').replaceAll('v25/','v26/').replaceAll('bc25.js','bc26.js').replace('modified.length,5','modified.length,10'));
put('render-setup.cjs',read('v25/render-setup.cjs').replaceAll("v25/","v26/").replace('v25/bc-lyrics-v25','v25/bc-lyrics-v25').replace("path.resolve(\"v26/bc-lyrics-v25\")","path.resolve(\"v25/bc-lyrics-v25\")"));
put('render.js',read('v25/render.js'));
put('suite.mjs',read('v25/suite.mjs').replace('v25/main.cjs','v26/main.cjs'));
const build=read('v25/build.cjs');put('tail.txt',build.slice(build.indexOf('function repack()')).replace('v25/updated','v26/updated'));

