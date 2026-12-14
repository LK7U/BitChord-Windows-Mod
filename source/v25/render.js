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
   if(reload){
     check(await bc25.clear(),'clear');
     console.log('PASS cached subtitles after restart, preference, playback timings, two languages, cache clear');return;
   }
   await el.toggleRomanization();check(el.bcState==='latin','already Latin');
   await el.toggleRomanization();
   el.ttml=ttml(['今日は晴れです。','明日は雨です。']);
   await until(()=>el.lyrics?.[0]?.text?.[0]?.text?.includes('今日')&&!el.isLoading,'second fixture');
   await el.toggleRomanization();await el.updateComplete;
   console.log('CHECK romanized '+el.bcState+' '+labels().join(' / '));
   check(labels().length===2&&labels().every(s=>/[A-Za-z]/.test(s))&&!el.showTranslation,'romanization');
   await el.toggleTranslation();await el.updateComplete;
   check(el.showTranslation&&!el.showRomanization&&labels().length===2&&/hoje|sol/i.test(labels()[0]),'switch modes '+labels().join(','));
   el.remove();bc25.choose('es');console.log('PLAYBACK');
 }catch(err){console.error('FAIL '+err.message+' '+String(err.stack).slice(0,120))}
},{once:true});

