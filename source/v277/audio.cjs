const fs=require('fs'),d='sound/smoke/resources/app/',p=d+'test.cjs',f=d+'assert-render.js';
fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace('if(name.includes("LyricsPanel-"))raw=raw.toString()',`if(name.includes("LyricsPanel-"))raw=raw.toString().replace(/let e = u\\(\\),\\s*t = i.current;/,"let e=window.testAudio,t=i.current;")`));
let a=fs.readFileSync(f,'utf8').replace('const {h,v}=window.fx;',`
const pcm=new Uint8Array(8000*80+44).fill(128),dv=new DataView(pcm.buffer);
pcm.set(new TextEncoder().encode("RIFF    WAVEfmt "));pcm.set(new TextEncoder().encode("data"),36);
for(const [k,n] of [[4,pcm.length-8],[16,16],[20,65537],[24,8000],[28,8000],[32,524289],[40,pcm.length-44]])dv.setUint32(k,n,true);
const au=window.testAudio=new Audio(URL.createObjectURL(new Blob([pcm],{type:"audio/wav"})));au.muted=true;await until(()=>au.readyState>=2,"audio");
const {h,v}=window.fx;`);
a=a.slice(0,a.indexOf('for(let i=0;i<3;i++){'))+`
await panel.toggleTranslation();await panel.updateComplete;check(panel.bcState==="done","translate");
au.currentTime=18.7;await au.play();let off=false,seen=new Set();
while(au.currentTime<28){
await new Promise(requestAnimationFrame);
if(!off&&au.currentTime>=22.1){off=true;await panel.toggleTranslation();await panel.updateComplete}
const row=panel.shadowRoot.querySelector('.lyrics-line.active:not(.lyrics-gap)');
if(!row)continue;
const start=+row.dataset.startTime,now=Math.round(au.currentTime*1000);
if(start<21000||seen.has(start))continue;
seen.add(start);const style=getComputedStyle(row);console.log("CHECK transition",off,start,now,Math.round(panel.currentTime),style.filter,style.opacity,row.getBoundingClientRect().top,row.querySelectorAll('.lyrics-syllable').length);
if(window.strictSync)check(style.filter==='none'&&style.opacity==='1'&&row.querySelectorAll('[lang=pt]').length===(off?0:1),'delayed');
}
au.pause();check(seen.has(21000)&&seen.has(24000)&&seen.has(27000),'missing transition');console.log('PASS continuous Portuguese to original');}catch(err){console.log("FAIL "+err.stack)}});`;
fs.writeFileSync(f,a)
