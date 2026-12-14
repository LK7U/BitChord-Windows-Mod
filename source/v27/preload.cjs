"use strict";

// src/preload.ts
var import_electron = require("electron");

// ../shared/src/bridge/protocol.ts
var BRIDGE_PROTOCOL = 1;
var BRIDGE_CHANNEL = "bitchord-bridge";
function isBridgeRequest(value) {
  const v = value;
  return typeof v === "object" && v !== null && v.channel === BRIDGE_CHANNEL && v.direction === "to-extension" && typeof v.id === "string" && typeof v.method === "string";
}
function errorResponse(id, code, message) {
  return { channel: BRIDGE_CHANNEL, protocol: BRIDGE_PROTOCOL, direction: "to-page", id, ok: false, error: { code, message } };
}

// src/preload.ts
import_electron.contextBridge.exposeInMainWorld("bitchordDesktop", {
  platform: process.platform,
  profile:{ read:()=>import_electron.ipcRenderer.sendSync("bitchord:profile:read"),save:name=>import_electron.ipcRenderer.invoke("bitchord:profile:save",name) },
  settings: {
    get: () => import_electron.ipcRenderer.invoke("bitchord-desktop:settings"),
    set: (change) => import_electron.ipcRenderer.invoke("bitchord-desktop:set-settings", change)
  }
});
window.addEventListener("message", (event) => {
  if (event.source !== window || event.origin !== location.origin) return;
  if (!isBridgeRequest(event.data)) return;
  const request = event.data;
  import_electron.ipcRenderer.invoke("bitchord-bridge:call", request).then((response) => {
    if (response) window.postMessage(response, location.origin);
  }).catch((error) => window.postMessage(errorResponse(request.id, "internal", String(error)), location.origin));
});
import_electron.ipcRenderer.on("bitchord-bridge:event", (_event, payload) => {
  const message = { channel: BRIDGE_CHANNEL, direction: "event", payload };
  window.postMessage(message, location.origin);
});
//# sourceMappingURL=preload.cjs.map

if(location.protocol==="app:"&&location.host==="bitchord"&&process.isMainFrame!==false){
 try{
  const ipc=import_electron.ipcRenderer;
  const keys=["player","audio24","taste24","lyrics","translation25","display26","player27"].map(t=>"bitchord:"+t);
  const saved=ipc.sendSync("bitchord:restore27")||{};
  const valid=(k,v)=>{try{if(!v)return false;if(k.endsWith("translation25"))return /^[a-z]{2,3}(-[A-Za-z]+)?$/.test(v);const x=JSON.parse(v);return x&&typeof x==="object"&&!Array.isArray(x)}catch{return false}};
  for(const k of keys)if(!valid(k,localStorage.getItem(k))&&valid(k,saved[k]))localStorage.setItem(k,saved[k]);
  let before="";
  const backup=()=>{
   const values={};for(const k of keys){const value=localStorage.getItem(k);if(valid(k,value))values[k]=value}
   const current=JSON.stringify(values);
   if(current!==before)ipc.invoke("bitchord:save27",values).then(ok=>{if(ok)before=current}).catch(()=>{})
  };
  window.addEventListener("DOMContentLoaded",backup,{once:true});window.addEventListener("pagehide",backup);
  setInterval(backup,15000)
 }catch{}
}
