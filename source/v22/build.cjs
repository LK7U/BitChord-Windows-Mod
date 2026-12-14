const {fs,b,base,assets,h,hash}=require('./base.cjs');
const prettier=require('prettier'),assert=require('assert/strict');
const read=k=>fs.readFileSync('v22/'+k+'.txt','utf8').replace(/\r/g,'').trim();
const original=v=>b.subarray(base+Number(v.offset),base+Number(v.offset)+v.size);
const edits=new Map();
const key='LyricsPanel-IY26-nUW.js';
async function prepare(){
 const v=assets[key];let src=await prettier.format(original(v).toString(),{parser:'babel'});
 function replace(a,z){assert.equal(src.split(a).length,2,'missing/ambiguous '+a);src=src.replace(a,()=>z)}
 function splice(a,z,insert){let start=src.indexOf(a),end=src.indexOf(z,start);assert(start>=0&&end>start,a+' / '+z);src=src.slice(0,start)+insert+'\n'+src.slice(end)}
 splice('static async translate(t, n) {','static async romanize(e) {','');
 splice('async toggleTranslation() {','finishLineRewind() {',read('methods'));
 replace('this.fetchAbortController?.abort();\n      let t = new AbortController();','this.bcLastTtml=this.ttml;this.bcResetAlternates();this.fetchAbortController?.abort();\nlet t = new AbortController();');
 replace('disconnectedCallback() {\n      (this.finishLineRewind(),','disconnectedCallback() {\nthis.bcStopTranslation(); this.bcRomanJob=null;\n(this.finishLineRewind(),');
 replace('async onLyricsLoaded() {','async onLyricsLoaded() {\n this.bcResetAlternates();');
 splice('async autoProcessLyrics() {','static getRankForCollected(', 'async autoProcessLyrics(){ if(this.noAutoAlternates)return; if(this.showTranslation) void this.applyTranslation(); if(this.showRomanization) void this.applyRomanization(); }');
 replace('this.isLoading = !0;\n        try {\n          let e = await gt.romanize(this.lyrics);\n          this.lyrics = e;', 'const job=this.bcRomanJob={};try{const before=this.lyrics; const out=await gt.romanize(before); if(this.bcRomanJob===job&&this.isConnected&&this.lyrics===before&&this.showRomanization)this.lyrics=out;');
 replace('console.error('+String.fromCharCode(96)+'Romanization failed'+String.fromCharCode(96)+', e);\n        } finally {\n          this.isLoading = !1;', 'console.warn("Romanization unavailable");} finally{ if(this.bcRomanJob===job)this.bcRomanJob=null;');
 replace('let u = n.getElementsByTagName('+String.fromCharCode(96)+'translation'+String.fromCharCode(96)+');','const bcNative=new Map();let u=n.getElementsByTagName("translation");');
 replace('i && n.textContent && (r[i] = n.textContent);','if(i&&n.textContent){ const lang=n.getAttribute("xml:lang")||n.getAttribute("lang")||n.closest("translation")?.getAttribute("xml:lang")||n.closest("translation")?.getAttribute("lang")||"";if(/^pt[-_]br$/i.test(lang))bcNative.set(i,n.textContent); }');
 replace('translation: a ? r[a] : void 0,','bcPtNative: a ? bcNative.get(a) : undefined,');
 replace('e.has('+String.fromCharCode(96)+'showTranslation'+String.fromCharCode(96)+') ||','e.has("showTranslation") || e.has("bcTranslations") ||');
 replace('!t.has('+String.fromCharCode(96)+'currentTime'+String.fromCharCode(96)+') &&\n            this.fetchLyrics(),','(this.ttml ? this.bcLastTtml!==this.ttml : !t.has("currentTime")) && this.fetchLyrics(),');
 splice('ee =\n              this.showTranslation &&','            E =\n              this.showRomanization',[
 'bcValue=this.showTranslation?this.bcTranslations?.get(bcPtLine(T)):null,',
 'ee=bcValue&&bcValue!==bcPtLine(T) ? L'+String.fromCharCode(96)+'<div class="lyrics-translation-container" lang="pt-BR" dir="ltr">'+ '$'+'{bcValue}</div>'+String.fromCharCode(96)+' : "",'].join('\n'));
 replace('title="Toggle Translation" aria-label="Toggle translation"','title="Tradução em português (Brasil)" aria-label="Tradução em português (Brasil)"');
 replace('.lyrics-translation-container { unicode-bidi: plaintext; }','.lyrics-translation-container[lang="pt-BR"] { unicode-bidi:plaintext; line-height:1.26; opacity:.96; font-weight:500; font-size:max(15px,.705em); white-space:normal; overflow-wrap:anywhere; text-wrap:pretty; padding-top:.22em; color:var(--lyplus-text-primary); } :host([data-bc-pt]) .lyrics-container { --lyplus-text-secondary:color-mix(in srgb,var(--lyplus-lyrics-palette),transparent 16%); } :host([data-bc-pt]) .lyrics-line:not(.lyrics-gap):not(.active):not(.pre-active):not(.lyrics-footer):not(.played) {filter:none!important; opacity:.82!important;} :host([data-bc-pt]) .lyrics-line.active .lyrics-translation-container {opacity:1;} :host([data-bc-pt]) .lyrics-line:not(.lyrics-gap):hover {opacity:1!important;}');
 splice('function dn({ element: e, which: t, label: n, icon: r }) {','function fn({ current: e, full: t, lines: n, element: r = null }) {',read('controls'));
 replace('onElement: l ? m : void 0,','onElement: m,');
 replace('      l && h,\n    ],','      c && (0,$.jsx)(bcTranslationNotice,{element:p}),\n      l && h,\n    ],');
 replace('if (!e) return;\n          let t = new CSSStyleSheet();','if (!e || i.current!==a || !a.isConnected) return;\n          let t = new CSSStyleSheet();');
 replace('((a.ttml = e),','((a.ttml = e), (a.showTranslation = bcPtEnabled),');
 replace('if (\\n          ((this.hasFetchedAllProviders ='.replace('\\n','\n'),'if(t.signal.aborted)return;\nif (((this.hasFetchedAllProviders =');
 replace('aria-label="'+ '$'+'{n ? T : '+String.fromCharCode(96)+'Seek to lyric: '+'$'+'{T}'+String.fromCharCode(96)+'}" data-start-time=', 'aria-label="'+ '$'+'{n ? T : '+String.fromCharCode(96)+'Seek to lyric: '+'$'+'{T}'+String.fromCharCode(96)+'}" aria-description="'+'$'+'{bcValue && bcValue!==bcPtLine(T) ? bcValue : ""}" data-start-time=');
 replace('var Z = e(t(), 1),', read('pt')+'\nvar Z = e(t(), 1),');
 src=await prettier.format(src,{parser:'babel'});
 fs.writeFileSync('v22/'+key,src);edits.set(v,Buffer.from(src));
 const main=h.files.out.files['main.cjs'],html=h.files.renderer.files['index.html'];
 const code=original(main).toString(),idx=code.indexOf('function createMainWindow() {');
 assert(idx>0);
 let adjusted=code.slice(0,idx)+code.slice(idx).replace('title: "BitChord",','title: "BitChord v2.2",');
 assert(adjusted!==code);
 assert.equal(adjusted.split('function createDispatcher(host2) {').length,2);
 assert.equal(adjusted.split('case "lyrics.fetch":').length,2);
 adjusted=adjusted.replace('function createDispatcher(host2) {',()=>read('localBridge')+'\nfunction createDispatcher(host2) {')
   .replace('case "lyrics.fetch":','case "lyrics.translateLocal": return okResponse(request.id, await bcTranslateLocal(request.params));\n        case "lyrics.fetch":');
 fs.writeFileSync('v22/main.cjs',adjusted);edits.set(main,Buffer.from(adjusted));
 const view=original(html).toString().replace('<title>BitChord</title>','<title>BitChord v2.2</title>');
 assert(view.includes('<title>BitChord v2.2</title>'));fs.writeFileSync('v22/index.html',view);edits.set(html,Buffer.from(view));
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
 const result=Buffer.concat([head,...chunks]);fs.writeFileSync('v22/updated.asar',result);
 console.log('validated',all.length,'changed',edits.size,'hash',hash(result));
}
(async()=>{await prepare();repack()})().catch(err=>{console.error(err);process.exitCode=1});







