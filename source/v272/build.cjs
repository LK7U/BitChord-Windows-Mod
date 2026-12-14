const {fs,h,b,base,assets,hash}=require('./base.cjs'),assert=require('node:assert/strict'),prettier=require('prettier');
const edits=new Map(),original=v=>b.subarray(base+Number(v.offset),base+Number(v.offset)+v.size);
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'').replaceAll('\r',''),get=p=>read('v272/'+p+'.txt');
const pretty=s=>prettier.format(s,{parser:'babel'});
async function prepare(){
for(const prefix of ['out/main.cjs','renderer/index.html','LyricsPanel-']){
 const name=prefix.includes('/')?prefix:Object.keys(assets).find(k=>k.startsWith(prefix));
 const v=name.includes('/')?name.split('/').reduce((o,k)=>o.files[k],h):assets[name];
 let s=original(v).toString();
 function one(a,z){assert.equal(s.split(a).length,2,name+' missing '+a);s=s.replace(a,()=>z)}
 function sub(a,b,z){const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,name+' missing '+a+' to '+b);s=s.slice(0,i)+z+'\n'+s.slice(j)}
if(name.includes('/')){
one('BitChord v2.7.1','BitChord v2.7.2');
if(name==='out/main.cjs')one('import_electron5.app.commandLine.appendSwitch("disable-renderer-backgrounding");','if(process.platform==="win32")import_electron5.app.commandLine.appendSwitch("disable-direct-composition");');
}else{
one('    firstUpdated() {','    firstUpdated() {if(this.hasAttribute("data-full")){const sheet=new CSSStyleSheet();sheet.replaceSync('+JSON.stringify(get("full"))+');this.shadowRoot.adoptedStyleSheets=[sheet];}');
one('e.adoptedStyleSheets = [...e.adoptedStyleSheets, t]', 'a.hasAttribute("data-full")||(e.adoptedStyleSheets = [...e.adoptedStyleSheets, t])');
one('flex min-h-0 flex-1 [mask-image:linear-gradient(180deg,transparent,#000_14%,#000_86%,transparent)]','flex min-h-0 min-w-0 flex-1 overflow-hidden');
one('el.style.zoom = String(settings.size / 100);','if(t)el.style.setProperty("--bc-factor",String(settings.size/100));else el.style.zoom=String(settings.size/100);el.bcTick(true);');
one('(a.style.zoom = String(settings.size / 100))','(t?a.style.setProperty("--bc-factor",String(settings.size/100)):a.style.zoom=String(settings.size/100))');
sub('          const top =\n            box.scrollTop +','        this.bcWords =','const top=Math.max(0,row.offsetTop-box.clientHeight*.34);if(Math.abs(box.scrollTop-top)>1)box.scrollTop=top;}');
one('!!this.hidePlayedLines && !on && this.lyrics[i]?.timestamp < time','!!this.hidePlayedLines && !on && i<(indices[0]??gap??0)');
one('        (a.interpolate = !0),','        (a.interpolate = !1),');
one('        r.current?.append(a),','        r.current?.append(a),');
one('        (i.current = a),','        (i.current = a), (a.bcResize=new ResizeObserver(()=>{if(a.isConnected)a.bcTick(true)})),a.bcResize.observe(a),');
one('            a.removeEventListener(`line-click`, o),','            a.bcResize.disconnect(),a.removeEventListener(`line-click`, o),');
one('          bc26.remember(item, this.lyrics);','          try{bc26.remember(item,this.lyrics)}catch{}');
}

 if(name.endsWith('.js'))s=await pretty(s);
 fs.writeFileSync('v272/'+name.split('/').pop(),s);edits.set(v,Buffer.from(s));
}
}
eval(get('tail'));
