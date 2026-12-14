'use strict';
const fs=require('node:fs'),path=require('node:path'),{parentPort}=require('node:worker_threads');
const Engine=require('./runtime.cjs');
const engine=new Engine();
let chain=engine.initialize({cacheSize:0,useNativeIntGemm:false});
function load(spec){
 if(engine.hasTranslationModel(spec))return;
 const bin=key=>fs.readFileSync(path.join(__dirname,'models',spec.from+spec.to,key+'.bin'));
 engine.loadTranslationModel(spec,{model:bin('model'),shortlist:bin('lex'),vocabs:[bin('vocab')]});
}
function translate(lang,texts,target){
 if(!['en','fr','es'].includes(lang))throw Error('language');
 const models=target==='pt'?[{from:'en',to:'pt'}]:[];
 if(lang!=='en')models.unshift({from:lang,to:'en'});
 models.forEach(load);
 return engine.translate({models,texts:texts.map(text=>({text,html:false,qualityScores:false}))}).map(t=>t.target.text.trim());
}
parentPort.on('message',({id,lang,texts,target})=>{
 chain=chain.then(()=>{
   parentPort.postMessage({id,lines:translate(lang,texts,target)});
 }).catch(err=>{parentPort.postMessage({id,error:String(err.message).slice(0,160)})});
});
