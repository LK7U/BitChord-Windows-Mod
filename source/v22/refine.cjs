const fs=require('fs');
const read=f=>fs.readFileSync('v22/'+f,'utf8').replace(/\r/g,'');
const write=(f,v)=>fs.writeFileSync('v22/'+f,v);
const css=[
 '.lyrics-translation-container[lang="pt-BR"] { unicode-bidi:plaintext; line-height:1.26; opacity:.96; font-weight:500; font-size:max(15px,.705em); white-space:normal; overflow-wrap:anywhere; text-wrap:pretty; padding-top:.22em; color:var(--lyplus-text-primary); }',
 ':host([data-bc-pt]) .lyrics-container { --lyplus-text-secondary:color-mix(in srgb,var(--lyplus-lyrics-palette),transparent 16%); }',
 ':host([data-bc-pt]) .lyrics-line:not(.lyrics-gap):not(.active):not(.pre-active):not(.lyrics-footer):not(.played) {filter:none!important; opacity:.82!important;}',
 ':host([data-bc-pt]) .lyrics-line.active .lyrics-translation-container {opacity:1;}',
 ':host([data-bc-pt]) .lyrics-line:not(.lyrics-gap):hover {opacity:1!important;}'
].join(' ');
let build=read('build.cjs');
let old=build.match(/\.lyrics-translation-container\[lang="pt-BR"\] \{[^}]+\}/)[0];
build=build.replace(old,css);
const code=String.raw`replace('((a.ttml = e),','((a.ttml = e), (a.showTranslation = bcPtEnabled),');
 replace('if (\\n          ((this.hasFetchedAllProviders ='.replace('\\n','\n'),'if(t.signal.aborted)return;\nif (((this.hasFetchedAllProviders =');
 replace('aria-label="'+ '$'+'{n ? T : '+String.fromCharCode(96)+'Seek to lyric: '+'$'+'{T}'+String.fromCharCode(96)+'}" data-start-time=', 'aria-label="'+ '$'+'{n ? T : '+String.fromCharCode(96)+'Seek to lyric: '+'$'+'{T}'+String.fromCharCode(96)+'}" aria-description="'+'$'+'{bcValue && bcValue!==bcPtLine(T) ? bcValue : ""}" data-start-time=');
 `;
build=build.replace("replace('var Z = e(t(), 1),'",()=>code+"replace('var Z = e(t(), 1),'");
write('build.cjs',build);
const methods=read('methods.txt').replace('this.bcPtState=state;', "this.bcPtState=state;\n if(state==='off'||state==='same'||state==='error')this.toggleAttribute?.('data-bc-pt',false);")
 .replace('this.bcTranslations=next;', "this.bcTranslations=next;\n this.toggleAttribute?.('data-bc-pt',!!this.showTranslation && [...next].some(([a,b])=>a!==b));")
 .replace('this.showTranslation=!this.showTranslation;', 'this.showTranslation=!this.showTranslation;\n bcPtEnabled=this.showTranslation;')
 .replace("if(line.bcPtNative && keys[index])", "if(line.bcPtNative && keys[index] && bcPtLine(line.bcPtNative)!==keys[index])");
write('methods.txt',methods);
let pt=read('pt.txt').replace('const bcPtMemo=new Map();','const bcPtMemo=new Map();\nlet bcPtEnabled=false;');
pt=pt.replace("function bcPtGroup(text){",String.raw`function bcPtBrazil(text){
 const terms={autocarro:"ônibus",autocarros:"ônibus",telemóvel:"celular",telemóveis:"celulares",rapariga:"garota",raparigas:"garotas",rapazinho:"garotinho",ecrã:"tela",ecrãs:"telas",ficheiro:"arquivo",ficheiros:"arquivos"};
 return bcPtLine(text).replace(/[\p{L}]+/gu,word=>{
   const key=word.toLowerCase();
   if(!Object.hasOwn(terms,key))return word;
   const value=terms[key];
   return word===key?value:word===word.toUpperCase()?value.toUpperCase():value[0].toUpperCase()+value.slice(1);
 }).replace(/^O que ((?:eu |você |ele |ela |nós |eles |elas |vocês )?(?:tenho|tem|temos|têm|tinha|tinham|teria) (?:tanto |muito |mais )?medo)(\s*[?!.…]*)$/iu,'De que $1$2');
}
function bcPtGroup(text){`);
pt=pt.replace('lines:lines.map(bcPtLine)','lines:lines.map(bcPtBrazil)').replace('const hints=keys.map(bcPtGroup);','const hints=keys.map(bcPtGroup),firstHint=hints.find(Boolean);').replace("last||hints.find(Boolean)||''","last||firstHint||''");
pt=pt.replace('if(values.size)publish(new Map(values));','if(values.size && pending.length)publish(new Map(values));')
 .replace('if(values.size && !signal.aborted && Date.now()-sent>350)', 'if(cursor<packs.length && values.size && !signal.aborted && Date.now()-sent>350)')
 .replace("if(attempt||err.status>=400&&err.status<500){failed=true;return}","if(attempt||err.status>=400&&err.status<500){failed=true;return}")
 .replace("if (/[\\u3040-", "if (/[\\u3040-");
pt=pt.replace(/if \(\/\\b\(([^)]+)\)\\b(.*)return '(en|fr|es|pt)';/g,(m,a,z,lang)=>{
 let words=[...new Set(a.split('|'))];
 if(lang==='fr')words=words.filter(w=>!['il','ton','vie','tes'].includes(w)).concat(['français','fille','femme','sourire','maison','être','sans toi','ma tête','nuit','jour','bonheur','jamais','coeur','quand','chaque','seule','encore']);
 if(lang==='en')words=words.filter(w=>!['ve'].includes(w)).concat(['us','were','hear','own','miss','hold','always','dream','shine','sweet','blue','falling','fire','song','rain','light','home','friends','believe','wish','hello','stay','friend','little','wait','kiss','dance','sun','world','dreams','tonight','rain','again']);
 if(lang==='pt')words=words.filter(w=>w!=='te amo').concat(['saudades','de mim','olhar','amar você','junto','gosto','lembro','tem','cantar','de novo']);
 if(lang==='es')words=words.filter(w=>w!=='sin').concat(['sin ti','te quiero','vida mía','sueño','ojos','quieres','lluvia','cielo','español','nadie','estaba','dices','sueños','la vida','luna','mujer']);
 let tail=z.replace('|[ñ¿¡]','|[ñ¿¡]').replace('|[ãõ]','');
 return 'if (/(?:^|[^\\p{L}])(?:'+[...new Set(words)].map(w=>w.endsWith("'")||w.endsWith("\\x27")? w+'(?=\\p{L})':w+'(?!\\p{L})').join('|')+')'+tail+"return '"+lang+"';"
});
pt=pt.replaceAll('(?!\\p{L})|','|').replaceAll("aime|n\\x27(?=\\p{L})|t\\x27(?=\\p{L})|avec","aime|avec")
  .replace("c'est|j'(?=\\p{L})|qu'(?=\\p{L})|l'(?=\\p{L})|d'(?=\\p{L})|m'(?=\\p{L})|s'(?=\\p{L})|français","c'est|français")
  .replaceAll('(?!\\p{L}))/', ')(?!\\p{L})/').replaceAll('(?!\\p{L}))|[ñ¿¡]', ')(?!\\p{L})|[ñ¿¡]')
  .replace("if (/(?:^|[^\\p{L}])(?:je|","if(/(?:^|[^\\p{L}])(?:[jldmtsn]|qu)'(?=\\p{L})/u.test(t))return 'fr';\n if (/(?:^|[^\\p{L}])(?:je|");
write('pt.txt',pt);
