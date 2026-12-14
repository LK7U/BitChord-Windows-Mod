const fs=require('fs');
const src=fs.readFileSync('v22/dom.cjs','utf8');
const mix=src.slice(0,src.indexOf(" console.log('DOM OK')"))+String.raw`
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
`+src.slice(src.indexOf(" console.log('DOM OK')"));
fs.writeFileSync('v22/switch.cjs',mix);
