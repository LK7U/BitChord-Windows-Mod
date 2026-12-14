const {JSDOM}=require('jsdom'),fs=require('fs'),assert=require('assert/strict');
const dom=new JSDOM('<body></body>',{runScripts:"outside-only",pretendToBeVisual:true,url:'https://localhost/'});
const w=dom.window;
const src=fs.readFileSync('v22/LyricsPanel-IY26-nUW.js','utf8');
const api=Function('require','process',fs.readFileSync('v22/localBridge.txt','utf8')+';return {translate:bcTranslateLocal,close:()=>bcLocalThread&&bcDisposeLocal(bcLocalThread)}')(require,{resourcesPath:require('path').resolve('v22')});
w.s=()=>({call:(name,params)=>{assert.equal(name,'lyrics.translateLocal');return api.translate(params)}});
w.fetch=async()=>{throw Error('network blocked in offline test')};
w.matchMedia=()=>({addEventListener(){},removeEventListener(){},matches:true});
w.IntersectionObserver=w.ResizeObserver=class {observe(){} disconnect(){}};
w.HTMLElement.prototype.scrollTo=function(){};
w.HTMLElement.prototype.animate=()=>({cancel(){},finished:Promise.resolve()});
w.eval((src.slice(src.indexOf('function k(e, t, n, r)'),src.indexOf('var Z = e(t(), 1)'))).replaceAll('catch (err) {','catch (err) {console.warn(err);'));
const el=w.document.createElement('am-lyrics');
el.ttml='<tt xmlns="http://www.w3.org/ns/ttml" xmlns:itunes="http://music.apple.com/lyrics"><body><div><p begin="00:00:01.000" end="00:00:04.000">My bus leaves at seven.</p><p begin="00:00:04.500" end="00:00:07.000">Je regarde la pluie tomber.</p></div></body></tt>';
el.addEventListener('bc-pt-change',()=>console.log('status',el.bcPtState));
w.document.body.append(el);
(async()=>{
 await el.updateComplete;await new Promise(r=>setTimeout(r,80));console.log('lines',el.lyrics?.length);assert.equal(el.lyrics.length,2);
 await el.toggleTranslation();await el.updateComplete;
 console.log(el.bcTranslations);
 const lines=[...el.shadowRoot.querySelectorAll('.lyrics-translation-container')];console.log(lines.map(x=>x.textContent));assert.equal(lines.length,2);assert.match(lines[0].textContent,/ônibus/i);assert.match(lines[1].textContent,/chuva/i);assert.equal(el.bcPtState,'done');
 await el.toggleTranslation();await el.updateComplete;assert.equal(el.shadowRoot.querySelectorAll('.lyrics-translation-container').length,0);

 const swap=async rows=>{
   const done=new Promise((resolve,reject)=>{
     const limit=setTimeout(()=>reject(Error('timeout')),12000);
     const check=()=>{if(['done','same','partial','error'].includes(el.bcPtState)){clearTimeout(limit);el.removeEventListener('bc-pt-change',check);resolve(el.bcPtState)}};
     el.addEventListener('bc-pt-change',check)
   });
   el.ttml='<tt xmlns="http://www.w3.org/ns/ttml"><body><div>'+rows.map((row,i)=>'<p begin="00:00:0'+(i+1)+'.000" end="00:00:0'+(i+2)+'.000">'+row+'</p>').join('')+'</div></body></tt>';
   el.currentTime=.1;
   const result=await done;await el.updateComplete;return result;
 };
 await el.toggleTranslation();await el.updateComplete;
 assert(el.hasAttribute('data-bc-pt'));
 assert.equal(await swap(['How did we get here?','Dans une maison près des montagnes','Je regarde la pluie tomber.','El coche de mi padre es azul.','Eu estou em casa.','Ooh-ooh, ooh-ooh']),'done');
 const translated=[...el.shadowRoot.querySelectorAll('.lyrics-translation-container')].map(e=>e.textContent);
 console.log(translated);
 assert.equal(translated.length,4);
 assert.match(translated[0],/aqui/i);assert.match(translated[1],/casa/i);assert.match(translated[2],/chuva/i);assert.match(translated[3],/carro/i);
 assert.equal(await swap(['Uma noite de verão','Eu tenho uma casa','Quero viver aqui']),'same');assert(!el.hasAttribute('data-bc-pt'));
 assert.equal(el.shadowRoot.querySelectorAll('.lyrics-translation-container').length,0);
 assert.equal(await swap(['What are we afraid of?','You make me feel alive']),'done');
 assert.match(el.shadowRoot.querySelector('.lyrics-translation-container').textContent,/^De que/i);
 assert(el.shadowRoot.querySelector('[aria-description]').getAttribute('aria-description'));
 console.log('PASS EN/FR/ES/PT, native PT, translated line description, mid-session TTML switch, re-enable');
 console.log('DOM OK');api.close();dom.window.close()
})().catch(e=>{console.error(e);api.close();dom.window.close();process.exitCode=1});
