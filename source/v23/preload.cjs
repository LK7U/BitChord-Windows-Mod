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
