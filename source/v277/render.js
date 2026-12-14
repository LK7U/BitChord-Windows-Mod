localStorage.setItem('bitchord:onboarded','1');
localStorage.setItem('bitchord:party',JSON.stringify({nickname:'Test profile'}));
const wait=t=>new Promise(r=>setTimeout(r,t));
const check=(v,label)=>{if(!v)throw Error(label)};
const until=async(fn,label,limit=5000)=>{const end=Date.now()+limit;while(Date.now()<end){const r=fn();if(r)return r;await wait(60)}throw Error(label)};
const findText=(selector,text)=>Array.from(document.querySelectorAll(selector)).find(x=>x.textContent.includes(text));
window.addEventListener('load',async()=>{
 try{
   const {bc25}=await import('/assets/bc25.js');
   const reload=location.search.includes('reload');
   const choose=await until(()=>findText('button','Translation language'),'missing settings '+location.pathname);
   check(bc25.get()===(reload?'es':'pt'),'target persistence '+bc25.get());
   check(choose.textContent.includes(reload?'Spanish':'Portuguese'),'choice label');
   choose.click();
   const dialog=await until(()=>document.querySelector('.bc25-dialog[open]'),'language picker');
   check(dialog.querySelectorAll('button[aria-pressed]').length===133,'catalogue');
   const option=Array.from(dialog.querySelectorAll('.bc25-option')).find(e=>e.textContent.startsWith(reload?'Portuguese':'Spanish'));
   option.click();await wait(150);
   check(bc25.get()===(reload?'pt':'es'),'selection');
   console.log('CHECK picker 133 items and language change');
   if(!reload)bc25.choose('pt');
   const bridge=await import('/assets/bridge-nFBtROXQ.js');
   await until(()=>bridge.t(),'no desktop bridge');
   await import('/assets/LyricsPanel-IY26-nUW.js');
   const el=document.createElement('am-lyrics');
   el.bcTrack='synthetic-25';
   const ttml=(lines)=>'<tt xmlns="http://www.w3.org/ns/ttml" xmlns:itunes="http://music.apple.com/lyrics"><body><div>'+lines.map((s,i)=>'<p begin="00:00:0'+(i*4+1)+'.000" end="00:00:0'+(i*4+4)+'.000">'+s+'</p>').join("")+'</div></body></tt>';
   const example=['The blue train arrives today.','Je regarde la pluie tomber.'];
   el.ttml=ttml(example);el.style.cssText='display:block;height:360px;width:440px';
   document.body.append(el);
   const labels=()=>Array.from(el.shadowRoot.querySelectorAll('.lyrics-translation-container')).map(x=>x.textContent.trim());
   const timing=()=>Array.from(el.shadowRoot.querySelectorAll('.lyrics-line:not(.lyrics-gap)')).slice(0,2).map(x=>x.getAttribute('data-start-time')).join(',');
   await until(()=>el.lyrics?.length===2&&!el.isLoading,'missing lyrics');
   await el.updateComplete;const times=timing();check(el.shadowRoot.querySelectorAll('[aria-label="Translate into Portuguese"]').length===1,'wrong button label');
   check(labels().length===0&&times.length>2,'initial '+times);
   await el.toggleTranslation();await el.updateComplete;
   console.log('CHECK synthetic '+el.bcState+' '+labels().join(' / '));
   check(el.bcState==='done'&&labels().length===2&&/trem|comboio/i.test(labels()[0])&&/chuva/i.test(labels()[1]),"no translation "+el.bcState);
   check(timing()===times&&el.shadowRoot.textContent.includes('blue train')&&el.shadowRoot.querySelector('[lang="pt"]'),'original, lang or timing');
   await el.toggleTranslation();await el.updateComplete;check(!labels().length,'hide');
   if(!reload){const big=document.createElement("am-lyrics");big.setAttribute("data-full","");big.style.cssText="display:block;height:480px;width:550px";big.bcTrack="stress";
const ts=n=>new Date(n).toISOString().slice(11,23);
big.ttml='<tt xmlns="http://www.w3.org/ns/ttml"><body><div>'+Array.from({length:100},(_,i)=>{const n=i*3000;return '<p begin="'+ts(n)+'" end="'+ts(n+2950)+'">'+['Je ','regarde ','la ','pluie ','tomber.'].map((w,k)=>'<span begin="'+ts(n+k*580)+'" end="'+ts(n+k*580+570)+'">'+w+'</span>').join('')+'</p>'}).join('')+'</div></body></tt>';
document.body.append(big);await until(()=>big.lyrics?.length===100&&!big.isLoading,"long fixture");await big.updateComplete;
const root=big.shadowRoot;let seek;big.addEventListener("line-click",e=>seek=e.detail.timestamp);
let start=performance.now();for(let j=0;j<3000;j++)big.currentTime=40000+j*10;
console.log("CHECK stress",root.querySelectorAll("*").length,performance.now()-start,root.querySelectorAll(".lyrics-line.active").length,big.lyricsContainer.scrollTop);
root.getElementById("lyrics-line-10").click();check(seek===30000,"seek "+seek);
await big.toggleTranslation();await big.updateComplete;console.log("CHECK long",big.bcState,root.querySelectorAll('[lang="pt"]').length,big.lyricsContainer.scrollTop);check(root.querySelectorAll('[lang="pt"]').length===100,"long translation");big.remove();
} if(reload){
     check(await bc25.clear(),'clear');
     console.log('PASS cached subtitles after restart, preference, playback timings, two languages, cache clear');return;
   }
   const {clip,bc26}=await import('/assets/bc26.js');
   check(document.body.innerText.includes("Lyric size"),"missing display settings");
   const {bc24}=await import('/assets/bc24.js');
   check(bc24.get().bands.length===7,"EQ band migration");
   bc26.shift("one",200);check(bc26.offset("one")===200&&bc26.offset("two")===0,"timing");
   const audio=new Audio(),rate=48000,buf=new ArrayBuffer(44+rate*12),v=new DataView(buf);
   const str=(n,s)=>[...s].forEach((x,i)=>v.setUint8(n+i,x.charCodeAt(0)));
   str(0,"RIFF");v.setUint32(4,buf.byteLength-8,true);str(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,"data");v.setUint32(40,rate*12,true);
   for(let i=0;i<rate*6;i++)v.setInt16(44+i*2,2400*Math.sin(i*.05),true);
   audio.src=URL.createObjectURL(new Blob([buf],{type:"audio/wav"}));audio.muted=true;
   let output;const click=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){output=this.href};
   await audio.play();await clip(el,{title:"Test",artist:"Test"},audio,{square:true,duration:5,subtitles:false});HTMLAnchorElement.prototype.click=click;
   const blob=await (await fetch(output)).blob();const data=new Uint8Array(await blob.arrayBuffer());const bytes=new TextDecoder("latin1").decode(data);
   check(bytes.includes("ftyp")&&bytes.includes("soun")&&bytes.includes("vide"),"MP4 tracks "+data.length+" video "+bytes.includes("vide")+" sound "+bytes.includes("soun"));
   console.log("CHECK MP4 verified, picture and sound "+data.length);
   
await el.toggleRomanization();check(el.bcState==='latin','already Latin');
   await el.toggleRomanization();
   el.ttml=ttml(['今日は晴れです。','明日は雨です。']);
   await until(()=>el.lyrics?.[0]?.text?.[0]?.text?.includes('今日')&&!el.isLoading,'second fixture');
   await el.toggleRomanization();await el.updateComplete;
   console.log('CHECK romanized '+el.bcState+' '+labels().join(' / '));
   check(labels().length===2&&labels().every(s=>/[A-Za-z]/.test(s))&&!el.showTranslation,'romanization');
   await el.toggleTranslation();await el.updateComplete;
   check(el.showTranslation&&!el.showRomanization&&labels().length===2&&/hoje|sol/i.test(labels()[0]),'switch modes '+labels().join(','));
   el.remove();const {bc27}=await import('/assets/bc27.js');
   const playbackLink=await until(()=>document.querySelector('a[href*="category=playback"]'),'playback link');
   playbackLink.click();
   const chooser=await until(()=>document.querySelector('[aria-label="Audio output"]'),'Output selector');
   for(const title of ['Spatial audio','Automatic quality upgrade','Gapless playback','Smart Shuffle','Prefer music-only versions'])check(document.body.innerText.includes(title),title);
   check(!bc27.get().spatial,'Default spatial');
   bc27.set({spatial:true,width:70,phones:true});
   await until(()=>document.querySelector('[aria-label="Stereo width"]'),'width');
   const ctx=new OfflineAudioContext(2,48000,48000);
   const sine=ctx.createOscillator(),merge=ctx.createChannelMerger(2);sine.connect(merge,0,0);
   bc27.spatial(ctx,merge,ctx.destination);sine.start();const rendered=await ctx.startRendering();
   const amps=[0,1].map(c=>rendered.getChannelData(c).reduce((max,x)=>Math.max(max,Math.abs(x)),0));
   check(amps[0]>.55&&amps[0]<1&&amps[1]>.01&&amps[1]<amps[0],'spatial levels '+amps);
   bc27.set({spatial:false,phones:false});
   console.log('CHECK audio output controls, spatial L/R '+amps);
   
bc25.choose('es');console.log('PLAYBACK');
 }catch(err){console.error('FAIL '+err.message+' '+String(err.stack).slice(0,120))}
},{once:true});



