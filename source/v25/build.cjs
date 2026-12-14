const {fs,h,b,base,assets,hash}=require('./base.cjs'),assert=require('node:assert/strict'),prettier=require('prettier');
const edits=new Map(),original=v=>b.subarray(base+Number(v.offset),base+Number(v.offset)+v.size);
const get=f=>fs.readFileSync('v25/'+f,'utf8').trim(),read=f=>get(f+'.txt');
const pretty=s=>prettier.format(s,{parser:'babel'});
const names=['out/main.cjs','renderer/index.html','LyricsPanel-IY26-nUW.js','SettingsPage-iyYw7PSB.js'];
async function prepare(){
 const kt=fs.readFileSync('BitChord-android/shared/src/jvmSharedMain/kotlin/com/music/bitchord/data/lyrics/TranslationLanguages.kt','utf8');
 const langs=Array.from(kt.matchAll(/TranslationLanguage\("([^"]+)", "([^"]+)"\)/g),m=>[m[1],m[2]]);
 assert.equal(langs.length,133);assert.equal(new Set(langs.map(x=>x[0])).size,133);
 const panel=original(assets[names[2]]).toString();
 const aux=assets['bc25.js']={offset:String(b.length),size:0,integrity:{algorithm:'SHA256',blockSize:4194304}};
 const group=panel.slice(panel.indexOf("function bcEnGroup("),panel.indexOf("function bcEnPacks("));
 const code=await pretty(read('module').replace('__LANGUAGES__',JSON.stringify(langs)).replace('__GROUP__',()=>group));
 fs.writeFileSync('v25/bc25.js',code);
 edits.set(aux,Buffer.from(code));
 for(const [j,name] of names.entries()){
 const v=name.includes('/')?name.split('/').reduce((o,k)=>o.files[k],h):assets[name];
 let src=original(v).toString();
 function one(x,y){assert.equal(src.split(x).length,2,name+' missing/ambiguous '+x);src=src.replace(x,()=>y)}
 function sub(x,y,z){let a=src.indexOf(x),c=src.indexOf(y,a+1);assert(a>=0&&c>a,name+' bad '+x);src=src.slice(0,a)+z+'\n'+src.slice(c)}
 if(j<=1)one("BitChord v2.4","BitChord v2.5");
 if(j===0){
  one("let bcLocalThread=null",read("main")+"\nlet bcLocalThread=null");
  one("'bc-en-v22','engine.cjs'","'bc-lyrics-v25','engine.cjs'");
  one("function bcTranslateLocal({lang,texts}={}){\n if(!['fr','es'].includes(lang)",'function bcTranslateLocal({lang,texts,target="en"}={}){\n if(!(target==="pt"&&["en","fr","es"].includes(lang)||target==="en"&&["fr","es"].includes(lang))');
  one('thread.postMessage({id,lang,texts});','thread.postMessage({id,lang,texts,target});');
  one('case "lyrics.translateLocal":','case "lyrics.translate25": return okResponse(request.id, await bc25Fetch(request.params));\n        case "lyrics.cancel25": return okResponse(request.id, bc25Cancel(request.params));\n        case "lyrics.translateLocal":');
 }else if(j===2){
  sub('var G = {\n    GOOGLE:', '  _t = '+String.fromCharCode(96)+'1.8.2','var');
  sub('    async toggleRomanization() {','    finishLineRewind() {',read("methods"));
  one('this.bcRomanJob = null;','this.bcUnwatch?.();this.bcUnwatch=null;');
  one('    connectedCallback() {\n      (super.connectedCallback(),\n        (this.motionPreference', '    connectedCallback(){this.bcUnwatch?.();this.bcUnwatch=bc25.watch(()=>{this.bcResetAlternates();void this.bcApply()}); (super.connectedCallback(),(this.motionPreference');
  one('if (this.showTranslation) void this.applyTranslation();\n      if (this.showRomanization) void this.applyRomanization();','if(this.showTranslation||this.showRomanization)void this.bcApply();');
  one('if (/^en([-_]|$)/i.test(lang)) bcNative.set(i, n.textContent);','if(lang){if(!bcNative.has(i))bcNative.set(i,new Map());bcNative.get(i).set(bc25.normalize(lang),n.textContent)}');
  one('bcEnNative: a ? bcNative.get(a) : undefined,','bcNative:a?bcNative.get(a):undefined,');
  // Both modes use one sub-line. Keep the provider data and timed spans untouched.
  sub('s =\n                        this.showRomanization &&\n                        t.romanizedText','                      c = u[n],','s="",');
  sub('s =\n                        this.showRomanization &&\n                        e.romanizedText','                      p = c && !l,','s="",');
  sub('bcValue = this.showTranslation','            D = null,',read('subline'));
  one('bcValue && bcValue !== bcEnLine(T) ? bcValue : ""','bcValue || ""');
  one('$'+'{E} $'+'{ee} </div> </div> ','$'+'{ee} </div> </div> ');
  sub('// Local v2.2. Translations','var Z = e(t(), 1),','let bcLastMode={track:null,mode:null};');
  one('(a.showTranslation = bcEnEnabled),','(a.bcTrack=s||""),(a.showTranslation=!!s&&bcLastMode.track===s&&bcLastMode.mode==="translation"),(a.showRomanization=!!s&&bcLastMode.track===s&&bcLastMode.mode==="romanization"),');
  one('ttml: c.ttml,\n                full: l,\n                onElement: m,\n              })','ttml:c.ttml,full:l,onElement:m},r)');
  src=src.replaceAll('data-bc-en','data-bc-alt').replaceAll('bc-en-change','bc-lyrics-change');
  one('.lyrics-translation-container[lang="en"] {','.lyrics-translation-container[lang] {');
  one('.lyrics-translation-container {opacity:1;}', '.lyrics-translation-container {opacity:1;} .bc-back {display:block;font-size:.89em;opacity:.84} @media (prefers-reduced-motion:no-preference){.lyrics-translation-container {animation:bcAppear .18s ease-out;}@keyframes bcAppear{from{opacity:0;transform:translateY(2px)}to{opacity:.96;transform:none}}}');
  one('element?.bcEnState', 'element?.bcState');
  one('if (\n    !element ||\n    !element.showTranslation ||', 'const lang=Z.useSyncExternalStore(bc25.watch,bc25.get),roman=!!element?.showRomanization;\nif(!element||(!element.showTranslation&&!roman)||');
  sub('    loading: "Translating into English', '  return (0, $.jsxs)("div", {','loading:roman?"Romanizing lyrics…":"Translating into "+bc25.name(lang)+"…",error:roman?"Could not romanize these lyrics.":"Could not translate these lyrics.",partial:roman?"Some lines could not be romanized.":"Some lines could not be translated.",limited:"This service is temporarily unavailable.",same:"Lyrics are already in "+bc25.name(lang)+".",latin:"These lyrics already use the Latin alphabet."};');
  one('onClick: () => element.applyTranslation(),','onClick:()=>element.bcApply(),');
  one('function dn({ element: e, which: t, label: n, icon: r }) {','function dn({element:e,which:t,label:n,icon:r}){const lang=Z.useSyncExternalStore(bc25.watch,bc25.get);');
  one(': "Translate into English"\n    : n;',': "Translate into "+bc25.name(lang)\n    : pressed?"Hide romanization":n;');
  one('title="Translate into English" aria-label="Translate into English"','title="${this.showTranslation?"Hide translation":"Translate into "+bc25.name(bc25.get())}" aria-label="${this.showTranslation?"Hide translation":"Translate into "+bc25.name(bc25.get())}"');
  one('title="Toggle Romanization" aria-label="Toggle romanization"','title="${this.showRomanization?"Hide romanization":"Romanize lyrics"}" aria-label="${this.showRomanization?"Hide romanization":"Romanize lyrics"}"');
 }else if(j===3){
   one('function Ye() {',read("ui")+'\nfunction Ye() {');
   one('          (0, Q.jsx)(ie, {}),','Q.jsx(BcLanguage,{}),(0, Q.jsx)(ie, {}),');
 }
 if(j>=2)src=await pretty('import {bc25} from "./bc25.js";\n'+src);
 fs.writeFileSync('v25/'+name.split('/').pop(),src);edits.set(v,Buffer.from(src));
 }
}

function repack(){
 const all=[];
 function walk(o,p=''){for(const [name,v] of Object.entries(o.files)){if(v.files)walk(v,p+name+'/');else if('offset' in v&&!v.unpacked)all.push({v,path:p+name});}}
 walk(h);all.sort((a,b)=>Number(a.v.offset)-Number(b.v.offset));
 const chunks=[]; let size=0;
 for(const {v,path} of all){
   const data=edits.get(v)||original(v);
   if(edits.has(v)){ assert(data.length<v.integrity.blockSize);v.size=data.length;v.integrity.hash=hash(data);v.integrity.blocks=[v.integrity.hash]; }
   assert.equal(data.length,v.size);
   if(v.integrity)assert.equal(hash(data),v.integrity.hash,path);
   v.offset=String(size);chunks.push(data);size+=v.size;
 }
 const json=Buffer.from(JSON.stringify(h)),head=Buffer.alloc(16+Math.ceil(json.length/4)*4);
 [4,head.length-8,head.length-12,json.length].forEach((x,i)=>head.writeUInt32LE(x,i*4));json.copy(head,16);
 const result=Buffer.concat([head,...chunks]);fs.writeFileSync('v25/updated.asar',result);
 console.log('validated',all.length,'changed',edits.size,'hash',hash(result));
}
(async()=>{await prepare();repack()})().catch(err=>{console.error(err);process.exitCode=1});







