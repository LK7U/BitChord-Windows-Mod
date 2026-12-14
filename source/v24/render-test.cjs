const {app,BrowserWindow,protocol,session}=require('electron'),fs=require('fs'),path=require('path');
const profile=fs.mkdtempSync(path.join(__dirname,'../../mock-'));
app.setPath('userData',profile);app.setPath('sessionData',profile);app.commandLine.appendSwitch('mute-audio');
const resource=path.resolve(__dirname,'../../../../v24/updated.asar/renderer');
const log=path.join(__dirname,'render.log');
fs.writeFileSync(log,'');
function trace(text){fs.appendFileSync(log,String(text).slice(0,215)+'\n')}
protocol.registerSchemesAsPrivileged([{scheme:"app",privileges:{standard:true,secure:true,supportFetchAPI:true}}]);
const done=msg=>{trace(msg);app.exit(msg.startsWith("PASS")?0:1)};
setTimeout(()=>done('FAIL timeout'),16000);
app.whenReady().then(async()=>{
 session.defaultSession.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*']},(q,cb)=>cb({cancel:true}));
 protocol.handle('app',req=>{
   const name=new URL(req.url).pathname;
   if(name.startsWith('/assets/')){
     const file=path.join(resource,name);
     if(!file.startsWith(resource)||!fs.existsSync(file))return new Response('missing',{status:404});
     return new Response(fs.readFileSync(file),{headers:{'Content-Type':name.endsWith('.js')?'text/javascript':name.endsWith('.css')?'text/css':'application/octet-stream'}})
   }
   if(name!='/settings')return new Response('missing',{status:404});
   const js=fs.readFileSync(path.join(__dirname,'assert-render.js'),'utf8');
   const html=fs.readFileSync(path.join(resource,'index.html'),'utf8').replace('<head>','<head><script>'+js+'</script>');
   return new Response(html,{headers:{'Content-Type':'text/html'}})
 });
 let w=new BrowserWindow({show:false,width:1300,height:950,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
 w.webContents.on('console-message',(e,lev,msg)=>{
    let text=e.message||msg||'';
    if(text==='PLAYBACK'){trace(text);setTimeout(()=>w.loadURL('app://bitchord/settings?category=misc'),50);return}
    if(/^PASS|^FAIL/.test(text))done(text);
    else if(e.level==='error'||lev===3)trace(text);
 });
 await w.loadURL('app://bitchord/settings?category=playback');
}).catch(e=>done('FAIL '+String(e)));

