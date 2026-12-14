localStorage.setItem('bitchord:onboarded','1');
localStorage.setItem('bitchord:party',JSON.stringify({nickname:'Test user'}));
localStorage.setItem('bitchord:audio24',JSON.stringify({eq:true,bands:[0,0,0,0,0],normalize:true,quality:'highest',learn:true,indicator:true}));
const checkPlayback=location.search.includes('playback');
const wanted=checkPlayback?['Streaming quality','Equalizer','Personalize AutoPlay','Bass','12 kHz','Normalize volume','Show audio quality']:['Recent events','Diagnostics'];
let audioVerified=!checkPlayback;
if(checkPlayback)window.addEventListener('load',async()=>{
 try{
  const [{bc24:api},{createAutomixGraph}]=await Promise.all([import('/assets/bc24.js'),import('/assets/automix--ik6yuRz.js')]);
  const audio=[new Audio(),new Audio()];
  const mix=createAutomixGraph(audio,()=>({}),()=>{});
  api.attach(mix.ctx,mix.master,mix.decks);
  api.level(audio[0],4);api.level(audio[1],8);
  if(mix.decks.length!==2||mix.decks[1].audio!==audio[1])throw Error('deck mismatch');
  api.set({eq:false,normalize:false});api.set({eq:true,normalize:true,bands:api.presets.Bass});
  api.set({bands:api.presets.Flat});
  await mix.ctx.close();
  audioVerified=true;
 }catch(err){console.error('FAIL '+String(err))}
},{once:true});
const poll=setInterval(()=>{
 const content=document.body?.innerText||'';
 if(audioVerified&&wanted.every(s=>content.toLowerCase().includes(s.toLowerCase()))){clearInterval(poll);console.log(checkPlayback?'PLAYBACK':'PASS packaged renderer, playback settings, EQ presets and sliders, diagnostics')}
},100);
setTimeout(()=>console.log('FAIL '+document.body?.innerText?.replace(/\n/g,' ').slice(-190)),5800);
