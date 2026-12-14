const fs=require('fs'),d='sound/smoke/resources/app/',p=d+'test.cjs',f=d+'assert-render.js';
let s=fs.readFileSync(p,'utf8').replace("return new Response(fs.readFileSync(file),", `let raw=fs.readFileSync(file);
if(name.includes("FullScreenPlayer-"))raw=raw.toString()+";window.fx={h,v};";
if(name.includes("LyricsPanel-"))raw=raw.toString().replace('let t = qt(),','let t = {data:{source:"LyricsPlus",ttml:window.fixture,lines:[]}},');
return new Response(raw,`);
fs.writeFileSync(p,s.replace(/app.commandLine.appendSwitch\(.disable-direct-composition.\);/,''));
let a=fs.readFileSync(f,'utf8');a=a.slice(0,a.indexOf('   if(!reload){const big'))+a.slice(a.indexOf('const ts=n'),a.indexOf('big.style.cssText+=')).replace('big.ttml=','window.fixture=')+
`await import('/assets/FullScreenPlayer-dsYGLR8J.js');
const {h,v}=window.fx;
h.setState({nowPlaying:{videoId:"fixture1234",title:"Test",artist:"Fixture",durationSec:300,artworkUrl:""},status:"paused"});v.setState({fullScreen:true});
await wait(900);document.querySelector('[data-full-screen] [aria-label="Lyrics"]')?.click();
const panel=await until(()=>document.querySelector('am-lyrics[data-full]'),'panel '+document.body.innerText.slice(-110));
await wait(650);
for(let i=0;i<3;i++){
if(i)await panel.toggleTranslation();
panel.currentTime=[19000,54000,78000][i];await wait(800);for(let j=0;j<25;j++){panel.currentTime+=17;await wait(17)}
const row=panel.shadowRoot.querySelector('.lyrics-line.active');const root=panel.shadowRoot;const blur=[...root.querySelectorAll('.lyrics-line')].some(x=>getComputedStyle(x).filter.includes('blur'));console.log('CHECK effects',blur,root.querySelectorAll('.lyrics-syllable').length);check(row&&root.querySelector('.lyrics-syllable')&&(i===1||blur),'missing effects');let host=panel.parentElement.parentElement;console.log('CHECK count',host.children.length,document.querySelectorAll('am-lyrics').length,host.clientHeight);if(!i)for(let k of [...host.children].slice(0,6))console.log('CHECK child',k.clientHeight,k.className,k.textContent.slice(0,40));console.log('CHECK panel',panel.bcState,panel.clientHeight,row?.getBoundingClientRect().top,panel.lyricsContainer.scrollTop);
check(panel.isConnected && document.querySelectorAll('am-lyrics[data-full]').length===1 && panel.clientHeight>350,'duplicate or collapsed');check(panel.shadowRoot.querySelectorAll('[lang=pt]').length===(i===1?100:0),'translation count');console.log('CHECK snap'+i);await wait(600);}
for(let j=0;j<4;j++){document.querySelector('[aria-label="Close lyrics"]').click();await wait(470);check(!document.querySelector("am-lyrics[data-full]"),"leaked");document.querySelector('[data-full-screen] [aria-label="Lyrics"]').click();await wait(500);check(document.querySelectorAll("am-lyrics[data-full]").length===1,"double mount")}console.log("PASS player 4 reopen cycles");}catch(err){console.log("FAIL "+err.stack)}});`;
fs.writeFileSync(f,a)
