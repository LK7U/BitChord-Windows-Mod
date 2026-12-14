const fs=require('fs'),path=require('path'),folder=path.resolve('sound/smoke/resources/app');
const read=f=>fs.readFileSync('v276/'+f,'utf8').replace(/^\uFEFF/,'');
const original=fs.readFileSync('v24/render-test.cjs','utf8');
const main=read('main.cjs');
const part=(a,b)=>{const i=main.indexOf(a),j=main.indexOf(b,i+1);if(i<0||j<i)throw Error(a);return main.slice(i,j)};
const logic=part("var BRIDGE_PROTOCOL = 1;","// ../extension/lib/rules.ts")+part("const bc25Requests=","function createCookieWatcher(").replace("process.resourcesPath,'bc-lyrics-v25'",JSON.stringify(path.resolve("v25/bc-lyrics-v25")));
const stub=String.raw2||'';
const extra=logic+'\n'+[
'const {ipcMain}=require("electron");ipcMain.on("bitchord:restore27",e=>e.returnValue={});ipcMain.handle("bitchord:save27",()=>true);',
'const failure=(id,e)=>errorResponse(id,"error",String(e));',
'const handler=createDispatcher({version:"0.4.4",browser:"chromium",capabilities:["yt","yt.auth","yt.stats","lyrics","spotify"],broadcast(){}});',
'ipcMain.on("bitchord:profile:read",e=>e.returnValue={nickname:"Test"});',
'ipcMain.handle("bitchord:profile:save",()=>true);',
'ipcMain.handle("bitchord-desktop:settings",()=>null);',
'ipcMain.handle("bitchord-bridge:call",async(e,q)=>{if(!isBridgeRequest(q))return null; if(q.method==="ping"||["lyrics.translate25","lyrics.cancel25","lyrics.translateLocal"].includes(q.method)){trace(q.method);return handler(q)}return errorResponse(q.id,"stub","offline")});'
].join('\n')+'\n';
const app=original.replace("v24/updated","v276/updated").replace("app.whenReady()",extra+"app.whenReady()").replace("16000","42000").replace("sandbox:true,","sandbox:true,preload:path.join(__dirname,'preload.cjs'),").replaceAll('category=playback','category=appearance').replace('category=misc','category=appearance&reload=1').replace("else if(e.level===","else if(text.startsWith('CHECK')||e.level===");
fs.writeFileSync(path.join(folder,'test.cjs'),app);
fs.writeFileSync(path.join(folder,'assert-render.js'),read('render.js'));
fs.copyFileSync('v27/preload.cjs',path.join(folder,'preload.cjs'));
