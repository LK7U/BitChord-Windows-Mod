const fs=require('fs'),path=require('path');
const root=path.join(process.env.LOCALAPPDATA,'Programs/BitChord'),dest=path.resolve('sound/smoke'),app=path.join(dest,'resources','app');
fs.mkdirSync(app,{recursive:true});
for(const f of fs.readdirSync(root,{withFileTypes:true})){
 if(!f.isFile())continue;
 const target=path.join(dest,f.name==='BitChord.exe'?'AudioTest.exe':f.name);
 if(!fs.existsSync(target))fs.linkSync(path.join(root,f.name),target);
}
fs.mkdirSync(path.join(dest,'locales'),{recursive:true});
for(const f of ['en-US.pak','pt-BR.pak'])fs.copyFileSync(path.join(root,'locales',f),path.join(dest,'locales',f));
const put=(file,data)=>fs.writeFileSync(path.join(app,file),data);
put('package.json',JSON.stringify({name:'bc-audio-test',version:'0.0.1',main:'test.cjs'}));
put('test.cjs',String.raw`const {app,BrowserWindow}=require('electron'),path=require('path'),fs=require('fs');
app.setPath('userData',fs.mkdtempSync(path.resolve(__dirname,'../../mock-')));
app.commandLine.appendSwitch('mute-audio');
const done=msg=>{fs.writeFileSync(path.join(__dirname,'result.log'),msg);app.exit(msg.includes('PASS')?0:1)};
setTimeout(()=>done('timeout'),24000);
app.whenReady().then(async()=>{
 const w=new BrowserWindow({show:false,webPreferences:{sandbox:true,backgroundThrottling:false}});
 w.webContents.setAudioMuted(true);
 w.webContents.session.webRequest.onBeforeRequest({urls:['https://*/*','http://*/*']},(q,cb)=>cb({cancel:true}));
 w.webContents.on('console-message',(e,a,b)=>{const msg=e.message||b;if(msg&&/^(PASS|FAIL)/.test(msg))done(msg)});
 await w.loadFile(path.join(__dirname,'test.html'));
}).catch(err=>done(String(err)));`);
const {b,assets,base}=require('./base.cjs');
for(const file of ['rolldown-runtime-COiEfhsA.js','shaka-player.compiled-pk9KkCFj.js']){
 const v=assets[file];put(file,b.subarray(base+Number(v.offset),base+Number(v.offset)+v.size));
}
put('bc27.js',fs.readFileSync('v27/bc27.js'));put('bc24.js',fs.readFileSync('v27/bc24.js'));put('result.log','pending');put('test.html','<!DOCTYPE html><script type="module" src="./test.js"></script>');
const src=fs.readFileSync('v24/engine-Cauuy9xw.js','utf8');
put('test.js',String.raw`import {bc24} from './bc24.js';import {t as shaka} from './shaka-player.compiled-pk9KkCFj.js';
const X={default:shaka()},a={i(){},d(){},w(){},e(){}},s=()=>true,o=(_,id,f)=>f();
let `+src.slice(src.indexOf('Q = class extends Error'),src.indexOf('export { wt'))+String.raw`
try {
 const audio=new Audio();audio.muted=true;
 const engine=new wt(audio);
 const [p1,p2]=await Promise.all([engine.ensurePlayer(),engine.ensurePlayer()]);
 if(p1!==p2)throw Error('duplicate players');
 const rate=48000,buffer=new ArrayBuffer(44+rate*2*3),view=new DataView(buffer);
 const label=(i,t)=>[...t].forEach((k,n)=>view.setUint8(i+n,k.charCodeAt(0)));
 label(0,'RIFF');view.setUint32(4,buffer.byteLength-8,true);label(8,'WAVEfmt ');
 view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);
 view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);
 label(36,'data');view.setUint32(40,buffer.byteLength-44,true);
 for(let i=0;i<rate*3;i++)view.setInt16(44+i*2,3200*Math.sin(2*Math.PI*440*i/rate),true);
 const blob=new Blob([buffer],{type:'audio/wav'}),track={title:'test',videoId:'test',mimeType:'audio/wav',sizeBytes:blob.size};
 const info=await engine.startOffline(p1,{track,blob},0,()=>true,0);
 await new Promise(r=>setTimeout(r,440));
 const elapsed=audio.currentTime;
 if(elapsed<=0||audio.paused||info.stream.bitrateKbps!==768)throw Error('playback '+JSON.stringify(info.stream)+' '+elapsed);
 audio.pause();await engine.stop();
 await engine.startOffline(p1,{track,blob},.5,()=>false,engine.generation);
 if(!audio.paused)throw Error('unwanted autoplay');
 await engine.stop();await p1.destroy();
async function measure(hz,eq,normalize,db){
 bc24.set({eq,normalize,bands:bc24.presets.Bass});
 const ctx=new OfflineAudioContext(1,rate,rate);
 const fader=ctx.createGain(),master=ctx.createGain(),audio={},sine=ctx.createOscillator();
 sine.frequency.value=hz;fader.gain.value=.05;
 sine.connect(fader).connect(master).connect(ctx.destination);
 bc24.level(audio,db);
 bc24.attach(ctx,master,[{fader,audio}]);
 sine.start();
 const samples=(await ctx.startRendering()).getChannelData(0).slice(rate/2);
 return Math.sqrt(samples.reduce((a,b)=>a+b*b,0)/samples.length);
}
const flat=await measure(40,false,false,0),bass=await measure(40,true,false,0),mid=await measure(1000,true,false,0),quiet=await measure(1000,false,true,6);
const ratio=20*Math.log10(bass/mid),trim=20*Math.log10(quiet/flat);
if(!(Math.abs(flat-.035355)<.0001&&ratio>3&&ratio<7&&Math.abs(trim+6)<.4))throw Error([flat,ratio,trim].join(','));
const proof=' EQ bass vs mid '+ratio.toFixed(2)+' dB, leveling '+trim.toFixed(2)+' dB. ';

 console.log('PASS '+proof+'Electron Shaka WAV 48 kHz, '+info.stream.bitrateKbps+' kbps, played '+elapsed+'s, pause, stop, paused reload');
}catch(err){console.error('FAIL '+String(err)+' '+String(err.stack).slice(0,250))}`);

