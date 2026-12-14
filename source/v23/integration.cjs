const fs=require('fs'),path=require('path');
const folder=path.resolve('sound/smoke/resources/app');
const get=f=>fs.readFileSync('v23/'+f,'utf8');
const app=get('main.cjs'),src=get('index-D4KmC3wO.js');
const cut=(s,x,y)=>{let i=s.indexOf(x),j=s.indexOf(y,i);if(i<0||j===-1)throw Error(x);return s.slice(i,j)};
const prefix=cut(app,'function originOf(url)','var PARTY_PATH')+cut(app,'function fromPage(event)','// Small desktop fallback')+get('profile-main.txt');
const logic='var sn="bitchord:party";'+cut(src,'let bcProfileReady','function dn() {')+cut(src,'function hs() {','function gs() {');
const test=String.raw`
try{
const stage=Number(location.pathname.slice(1));
const p="bitchord:party",o="bitchord:onboarded",n="Test 23";
function check(ok,label){if(!ok)throw Error(label)}
if(stage===0){
 check(!hs(),"clean install");
 localStorage.setItem(p,JSON.stringify({customServer:"example.invalid",nickname:n}));
 localStorage.setItem(o,"1");
}else if(stage===1){
 check(hs()&&ln().nickname===n,"existing installation");
 check(window.bitchordDesktop.profile.read()?.nickname===n,"desktop backup after update");
 localStorage.removeItem(o);
}else if(stage===2){
 check(hs()&&ln().nickname===n&&localStorage.getItem(o)==="1","missing onboarding flag");
 localStorage.removeItem(p);localStorage.removeItem(o);
}else if(stage===3){
 check(hs()&&ln().nickname===n,"restore across reload");
 check(JSON.parse(localStorage.getItem(p)).nickname===n,"restored name not persisted");
 un({nickname:"Another test"});localStorage.setItem(p,"{");
}else if(stage===4){
 check(hs()&&ln().nickname==="Another test","changed name / corrupt settings");
 un({nickname:""});
}else if(stage===5){
 check(hs()&&ln().nickname==="","blank nickname");
 localStorage.removeItem(p);localStorage.removeItem(o);
}else if(stage===6){
 check(hs()&&ln().nickname==="","blank by choice after storage reset");
}
console.log('STEP '+stage);
}catch(err){console.error('FAIL '+String(err))}
`;
const head=String.raw`const import_electron5=require('electron'),{app,BrowserWindow,protocol}=import_electron5,fs=require('fs'),path=require('path');
const profile=fs.mkdtempSync(path.join(__dirname,'../../mock-'));
app.setPath('userData',profile);app.setPath('sessionData',profile);
app.commandLine.appendSwitch('mute-audio');const PAGE_ORIGIN="app://bitchord";let mainWindow;
protocol.registerSchemesAsPrivileged([{scheme:"app",privileges:{standard:true,secure:true,supportFetchAPI:true}}]);
const done=msg=>{fs.writeFileSync(path.join(__dirname,'integration.log'),msg);app.exit(msg.startsWith("PASS")?0:1)};
setTimeout(()=>done('FAIL timeout'),19000);
`;
const body=String.raw`
app.whenReady().then(async()=>{
 bcServeProfile();
 protocol.handle('app',req=>new Response('<!doctype html><script>'+fixture+'</script>',{headers:{'content-type':'text/html'}}));
 mainWindow=new BrowserWindow({show:false,webPreferences:{preload:path.join(__dirname,'preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false}});
 mainWindow.webContents.on('console-message',(e,level,message)=>{
 const text=e.message||message||'';
 if(text.startsWith('FAIL'))return done(text);
 if(text.startsWith('STEP ')){
 const step=Number(text.slice(5));
 if(step===6)return done('PASS new install, v2.2 migration, missing flag, both keys missing, renamed profile, damaged settings, explicit blank');
 setTimeout(()=>mainWindow.loadURL(PAGE_ORIGIN+'/'+(step+1)),15)
 }
 });
 await mainWindow.loadURL(PAGE_ORIGIN+'/0')
}).catch(err=>done('FAIL '+String(err)));
`;
fs.writeFileSync(path.join(folder,'test.cjs'),head+prefix+'\nconst fixture='+JSON.stringify(logic+'\n'+test)+';\n'+body);
fs.writeFileSync(path.join(folder,'preload.cjs'),get('preload.cjs'));
for(const f of ['suite.mjs','regression.mjs','tests.cjs']){
 let t=fs.readFileSync('sound/'+f,'utf8').replaceAll("read('player-','sound')","read('player-','v23')").replaceAll("read('lastQueue','revision')","read('lastQueue','v23')").replace("pl=get('player-')","pl=fs.readFileSync('v23/player-BphAfne2.js','utf8')");
 fs.writeFileSync('v23/'+f,t);
}
