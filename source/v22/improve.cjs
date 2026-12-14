const fs=require('fs');let pt=fs.readFileSync('v22/pt.txt','utf8').replace(/\r/g,'');
pt=pt.replace('je|tu es|elle','je|tu es|elle|il|ce|plus rien|avec toi|sans|aussi|toujours|jamais|faire|yeux|fais|nuit|faut|tant|encore|veux|peux|vie|jeune|tes|sont|temps|coeur|sais|amour|trop|sous|monde|lui|ton|même|cœur|aime|n\\x27|t\\x27')
.replace('love|feel|night|why|is|for','love|feel|night|why|is|for|are|let|them|out|to|no one|day|every|time|by|of|heart|afraid|more|into|up|off|life|take|then|tell|right|so much|baby|wanna|ain\\x27t|ll|ve|please|go|still|need|too|like|eyes|now|but|won\\x27t|here|think|forever|alone|on|back|know|down|tonight|oh yeah|alone|way|our')
.replace('quiero|pero|estoy','quiero|pero|estoy|tú|estás|te amo mucho|voy|eres|más|también|corazón|tus|solo yo|donde|noche|mundo sin|hasta|todo lo|nunca más|siento|contigo voy|mucho|por ti|sobre el|el|sin|en la|mi|de la|que me das')
.replace('você|eu|minha','você|eu|minha|meu|tá|isto|coração|nem|noite|seus|sempre|muito|só|tudo|a gente|quer|nós|sou|por mim|você|nossa|ainda|isso|aqui|está|mais|gente|agora|desde que|todos os|foi|das|aquela|não|ele|ela|até|quem|pode|essa|dessa|esse|desse|coisa|mim|tão|daqui|teu|te amo|tô|você|acho|olhos|amor da|casa de|pois')
.replace("if (/\\b(je|", "if(/(?:^|[^\\p{L}])(?:vocês?|amanhã|também|tô|nós|cê)(?!\\p{L})|[ãõ]/u.test(t))return 'pt';\n if (/\\b(je|")
.replace("function bcPtPacks(keys){",String.raw`function bcPtPacks(keys,groups){
`).replace("const hint=bcPtGroup(key);","const hint=groups.get(key);")
.replace("async function bcPtFetch(keys,signal){",String.raw`async function bcPtFetch(keys,signal,lang,blocked){
 if(signal.aborted)throw new DOMException('Cancelado','AbortError');
 if(lang==='pt')return {lines:keys,source:'pt'};
 if(['en','fr','es'].includes(lang)&&typeof s==='function'){
    try{
      const bridge=s();
      if(bridge){
        const lines=await bridge.call('lyrics.translateLocal',{lang,texts:keys},{signal,timeoutMs:26000});
        if(Array.isArray(lines)&&lines.length===keys.length&&lines.every(x=>typeof x==='string'&&x.trim()))
          return {lines:lines.map(bcPtLine),source:lang};
      }
    }catch(err){if(signal.aborted)throw err}
 }
 if(blocked)throw Object.assign(Error('temporarily unavailable'),{status:429});
`)
.replace("const values=new Map(),pending=[];",String.raw`const values=new Map(),pending=[],groups=new Map();
 const hints=keys.map(bcPtGroup);
 let last='';
 for(let i=0;i<keys.length;i++){
   if(hints[i])last=hints[i];
   if(!groups.has(keys[i]))groups.set(keys[i],last||hints.find(Boolean)||'');
 }
 const cacheKey=k=>groups.get(k)+'\n'+k;
`)
.replace("if(bcPtMemo.has(key))values.set(key,bcPtMemo.get(key));",String.raw`if(/^(?:o+h*|a+h+|u+h+|m{2,}|hm+|la|na|ha|[\s,!?.()–-])+$/iu.test(key)){values.set(key,key);continue}
   if(bcPtMemo.has(cacheKey(key)))values.set(key,bcPtMemo.get(cacheKey(key)));`)
.replace("bcPtPacks(pending)","bcPtPacks(pending,groups)").replace("bcPtMemo.set(key,value)","bcPtMemo.set(cacheKey(key),value)")
.replace("Math.min(60,packs.length*2+8)","Math.min(200,packs.length*2+8)")
.replaceAll(" || blocked || requests"," || requests").replaceAll("||blocked||requests","||requests").replaceAll("&&!blocked&&requests","&&requests")
.replace("bcPtFetch(keys,signal)","bcPtFetch(keys,signal,groups.get(keys[0]),blocked)")
.replace("if(failed && !values.size)break;","if(failed && !values.size && !packs.slice(cursor).some(pack=>['en','fr','es','pt'].includes(groups.get(pack[0]))))break;")
.replace("if(key===value && keys.length>1","if(key===value && !result.source.startsWith('pt') && keys.length>1")
.replace("let sent=values.size>0;","let sent=0;").replace("if(!sent && values.size && !signal.aborted){sent=true;publish(new Map(values))}","if(values.size && !signal.aborted && Date.now()-sent>350){sent=Date.now();publish(new Map(values))}");
fs.writeFileSync('v22/pt.txt',pt);
