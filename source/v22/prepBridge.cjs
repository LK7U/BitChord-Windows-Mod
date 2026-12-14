const fs=require('fs');
const get=f=>fs.readFileSync('v22/'+f,'utf8').replace(/\r/g,'');
const write=(f,d)=>fs.writeFileSync('v22/'+f,d);
let build=get('build.cjs').replace('const adjusted=code','let adjusted=code');
build=build.replace("assert(adjusted!==code);",String.raw`assert(adjusted!==code);
 assert.equal(adjusted.split('function createDispatcher(host2) {').length,2);
 assert.equal(adjusted.split('case "lyrics.fetch":').length,2);
 adjusted=adjusted.replace('function createDispatcher(host2) {',()=>read('localBridge')+'\nfunction createDispatcher(host2) {')
   .replace('case "lyrics.fetch":','case "lyrics.translateLocal": return okResponse(request.id, await bcTranslateLocal(request.params));\n        case "lyrics.fetch":');
 `);
write('build.cjs',build);
let test=get('test.cjs');write('test.cjs',test.slice(0,test.indexOf(' const live=stub'))+test.slice(test.indexOf('})().catch')));
let dom=get('dom.cjs');
dom=dom.replace(/^w\.fetch=.*$/m,String.raw`const api=Function('require','process',fs.readFileSync('v22/localBridge.txt','utf8')+';return {translate:bcTranslateLocal,close:()=>bcLocalThread&&bcDisposeLocal(bcLocalThread)}')(require,{resourcesPath:require('path').resolve('v22')});
w.s=()=>({call:(name,params)=>{assert.equal(name,'lyrics.translateLocal');return api.translate(params)}});
w.fetch=async()=>{throw Error('network blocked in offline test')};`).replaceAll('dom.window.close()','api.close();dom.window.close()').replace('assert.equal(lines.length,2);',"assert.equal(lines.length,2);assert.match(lines[0].textContent,/ônibus/i);assert.match(lines[1].textContent,/chuva/i);assert.equal(el.bcPtState,'done');");
write('dom.cjs',dom);
