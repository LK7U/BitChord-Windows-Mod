const fs=require('fs'),p="sound/smoke/resources/app/assert-render.js";
fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace('const row=panel.shadowRoot',`if(i===1){
for(const ms of [56980,57000,57016,57100,57200]){
panel.currentTime=ms;await new Promise(requestAnimationFrame);
const active=panel.shadowRoot.querySelector('.lyrics-line.active:not(.lyrics-gap)'),tr=active?.querySelector('[lang=pt]');
console.log("CHECK sync",ms,active?.dataset.startTime,active&&getComputedStyle(active).filter,tr&&getComputedStyle(tr).opacity);
if(ms===57016)check(+active?.dataset.startTime===57000&&tr&&getComputedStyle(tr).opacity==="1"&&getComputedStyle(active).filter==="none","sync failed")}
await wait(650)}
const row=panel.shadowRoot`))
