const fs=require('fs');
let s=fs.readFileSync('sound/smoke.cjs','utf8').replace("path.resolve(__dirname,'../../profile')","fs.mkdtempSync(path.resolve(__dirname,'../../mock-'))").replace("sound/engine-","v24/engine-").replace("put('test.html',","put('bc24.js',fs.readFileSync('v24/bc24.js'));put('result.log','pending');put('test.html',").replace("import {t as shaka}","import {bc24} from './bc24.js';import {t as shaka}").replace(" console.log('PASS Electron",fs.readFileSync('v24/spectrum.txt','utf8')+"\n console.log('PASS '+proof+'Electron");
fs.writeFileSync('v24/smoke.cjs',s);
