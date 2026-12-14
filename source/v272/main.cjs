"use strict";

// src/browserShim.ts
var import_electron = require("electron");
var import_node_path2 = require("node:path");

// src/dnr.ts
var OWN_REQUEST_HEADER = "X-BitChord-Own";
var dynamicRules = /* @__PURE__ */ new Map();
var sessionRules = /* @__PURE__ */ new Map();
function compileUrlFilter(filter) {
  let source = "";
  let rest = filter;
  if (rest.startsWith("||")) {
    source = "^[a-z][a-z0-9+.-]*://(?:[^/?#]*\\.)?";
    rest = rest.slice(2);
  } else if (rest.startsWith("|")) {
    source = "^";
    rest = rest.slice(1);
  }
  const anchoredEnd = rest.endsWith("|");
  if (anchoredEnd) rest = rest.slice(0, -1);
  for (const char of rest) {
    if (char === "*") source += ".*";
    else if (char === "^") source += "(?:[^a-zA-Z0-9_.%-]|$)";
    else source += char.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
  }
  if (anchoredEnd) source += "$";
  return new RegExp(source, "i");
}
function compile(rule) {
  return { rule, url: rule.condition.urlFilter ? compileUrlFilter(rule.condition.urlFilter) : null };
}
function updateRules(scope, options) {
  const rules = scope === "dynamic" ? dynamicRules : sessionRules;
  for (const id of options.removeRuleIds ?? []) rules.delete(id);
  for (const rule of options.addRules ?? []) rules.set(rule.id, compile(rule));
}
function resourceTypeOf(type) {
  switch (type) {
    case "xhr":
    case "other":
      return "xmlhttprequest";
    case "mainFrame":
      return "main_frame";
    case "subFrame":
      return "sub_frame";
    case "webSocket":
      return "websocket";
    case "cspReport":
      return "csp_report";
    default:
      return type;
  }
}
function matches({ rule, url }, request) {
  const { condition } = rule;
  if (url && !url.test(request.url)) return false;
  if (condition.resourceTypes && !condition.resourceTypes.includes(resourceTypeOf(request.resourceType))) {
    return false;
  }
  if (condition.tabIds && !(request.own && condition.tabIds.includes(-1))) return false;
  if (condition.initiatorDomains) {
    const host2 = request.initiator;
    if (request.own || !host2) return false;
    if (!condition.initiatorDomains.some((domain) => host2 === domain || host2.endsWith(`.${domain}`))) return false;
  }
  return true;
}
function matching(request) {
  const found = [];
  for (const rules of [sessionRules, dynamicRules]) {
    for (const compiled of rules.values()) {
      if (compiled.rule.action.type === "modifyHeaders" && matches(compiled, request)) found.push(compiled.rule);
    }
  }
  return found.sort((a, b) => (b.priority ?? 1) - (a.priority ?? 1));
}
function apply(headers, infos, touched) {
  for (const info of infos) {
    const name = info.header.toLowerCase();
    if (touched.has(name)) continue;
    touched.add(name);
    for (const key of Object.keys(headers)) if (key.toLowerCase() === name) delete headers[key];
    if (info.operation === "set" && info.value !== void 0) headers[info.header] = info.value;
    if (info.operation === "append" && info.value !== void 0) headers[info.header] = info.value;
  }
}
function headerValue(headers, name) {
  const lower = name.toLowerCase();
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() === lower) return Array.isArray(value) ? value[0] : value;
  }
  return void 0;
}
function hostnameOf(url) {
  if (!url || url === "null") return null;
  try {
    return new URL(url).hostname || null;
  } catch {
    return null;
  }
}
function contextOf(details, options, own, requestHeaders) {
  let initiator = null;
  if (!own) {
    if (options.isAppContents(details.webContentsId)) initiator = options.appHost();
    else {
      initiator = hostnameOf(details.frame?.origin) ?? hostnameOf(requestHeaders && headerValue(requestHeaders, "Origin")) ?? hostnameOf(details.referrer);
    }
  }
  return { url: details.url, resourceType: details.resourceType, own, initiator };
}
var ownRequests = /* @__PURE__ */ new Set();
function installEngine(session3, options) {
  session3.webRequest.onBeforeSendHeaders((details, callback) => {
    const headers = { ...details.requestHeaders };
    const own = headerValue(headers, OWN_REQUEST_HEADER) !== void 0;
    if (own) {
      ownRequests.add(details.id);
      for (const key of Object.keys(headers)) if (key.toLowerCase() === OWN_REQUEST_HEADER.toLowerCase()) delete headers[key];
    }
    const request = contextOf(details, options, own, details.requestHeaders);
    const touched = /* @__PURE__ */ new Set();
    for (const rule of matching(request)) apply(headers, rule.action.requestHeaders ?? [], touched);
    options.extraRequestHeaders?.(request, headers);
    callback({ requestHeaders: headers });
  });
  session3.webRequest.onHeadersReceived((details, callback) => {
    const own = ownRequests.has(details.id);
    const request = contextOf(details, options, own);
    const rules = matching(request).filter((rule) => rule.action.responseHeaders?.length);
    if (!rules.length && !options.extraResponseHeaders) return callback({});
    const headers = { ...details.responseHeaders ?? {} };
    const touched = /* @__PURE__ */ new Set();
    for (const rule of rules) apply(headers, rule.action.responseHeaders ?? [], touched);
    for (const [key, value] of Object.entries(headers)) if (typeof value === "string") headers[key] = [value];
    options.extraResponseHeaders?.(request, headers);
    callback({ responseHeaders: headers });
  });
  const forget = (details) => ownRequests.delete(details.id);
  session3.webRequest.onCompleted(forget);
  session3.webRequest.onErrorOccurred(forget);
}

// src/storage.ts
var import_node_fs = require("node:fs");
var import_node_path = require("node:path");
var FileStorage = class {
  constructor(file) {
    this.file = file;
    try {
      const parsed = JSON.parse((0, import_node_fs.readFileSync)(file, "utf8"));
      this.data = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
      this.data = {};
    }
  }
  file;
  data = {};
  listeners = /* @__PURE__ */ new Set();
  dirty = false;
  writing;
  async get(keys) {
    if (keys === void 0 || keys === null) return structuredClone(this.data);
    if (typeof keys === "string") keys = [keys];
    if (Array.isArray(keys)) {
      const out2 = {};
      for (const key of keys) if (key in this.data) out2[key] = structuredClone(this.data[key]);
      return out2;
    }
    const out = {};
    for (const [key, fallback] of Object.entries(keys)) out[key] = key in this.data ? structuredClone(this.data[key]) : fallback;
    return out;
  }
  async set(items) {
    const changes = {};
    for (const [key, value] of Object.entries(items)) {
      changes[key] = { oldValue: this.data[key], newValue: value };
      this.data[key] = structuredClone(value);
    }
    this.changed(changes);
  }
  async remove(keys) {
    const changes = {};
    for (const key of typeof keys === "string" ? [keys] : keys) {
      if (!(key in this.data)) continue;
      changes[key] = { oldValue: this.data[key] };
      delete this.data[key];
    }
    this.changed(changes);
  }
  async clear() {
    await this.remove(Object.keys(this.data));
  }
  onChanged(listener2) {
    this.listeners.add(listener2);
  }
  /** Writes now, for quitting. */
  flush(){try{this.flushToDisk()}catch{console.warn("BitChord could not save local settings.");}}
  flushToDisk() {
    clearTimeout(this.writing);
    this.writing = void 0;
    if (!this.dirty) return;
    (0, import_node_fs.mkdirSync)((0, import_node_path.dirname)(this.file), { recursive: true });
    const temp = `${this.file}.tmp`;
    (0, import_node_fs.writeFileSync)(temp, JSON.stringify(this.data));
    (0, import_node_fs.renameSync)(temp, this.file);
    this.dirty = false;
  }
  changed(changes) {
    if (!Object.keys(changes).length) return;
    this.dirty = true;
    clearTimeout(this.writing);
    this.writing = setTimeout(() => this.flush(), 250);
    for (const listener2 of this.listeners) {
      try {
        listener2(changes, "local");
      } catch (error) {
        console.error("BitChord: storage listener", error);
      }
    }
  }
};

// src/browserShim.ts
var tabsHost = null;
function setTabsHost(host2) {
  tabsHost = host2;
}
function host() {
  if (!tabsHost) throw new Error("The app is still starting.");
  return tabsHost;
}
var EXTENSION_ORIGIN = "bitchord-extension://app";
function appSession() {
  return import_electron.session.defaultSession;
}
async function sessionFetch(input, init) {
  const url = input instanceof Request ? input.url : String(input);
  const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : void 0));
  headers.set(OWN_REQUEST_HEADER, "1");
  const response = await appSession().fetch(input instanceof Request ? input : url, { ...init, headers });
  if (!response.url) Object.defineProperty(response, "url", { value: url });
  return response;
}
function toCookie(cookie) {
  return {
    name: cookie.name,
    value: cookie.value,
    domain: cookie.domain ?? "",
    hostOnly: cookie.hostOnly ?? false,
    path: cookie.path ?? "/",
    secure: cookie.secure ?? false,
    httpOnly: cookie.httpOnly ?? false,
    sameSite: cookie.sameSite === "no_restriction" ? "no_restriction" : cookie.sameSite ?? "unspecified",
    session: cookie.session ?? true,
    expirationDate: cookie.expirationDate,
    storeId: "0"
  };
}
var cookieListeners = /* @__PURE__ */ new Set();
var watchingCookies = false;
function watchCookies() {
  if (watchingCookies) return;
  watchingCookies = true;
  appSession().cookies.on("changed", (_event, cookie, cause, removed) => {
    for (const listener2 of cookieListeners) listener2({ cookie: toCookie(cookie), removed, cause });
  });
}
var storage = null;
function extensionStorage() {
  storage ??= new FileStorage((0, import_node_path2.join)(import_electron.app.getPath("userData"), "bitchord-extension.json"));
  return storage;
}
function patternMatches(pattern, url) {
  const regex = new RegExp(`^${pattern.replace(/[.+?^${}()|[\]\\/]/g, "\\$&").replace(/\*/g, ".*")}$`);
  return regex.test(url);
}
function osName() {
  return process.platform === "win32" ? "win" : process.platform === "darwin" ? "mac" : "linux";
}
var shim = {
  runtime: {
    id: "bitchord-desktop",
    getURL: (path2) => `${EXTENSION_ORIGIN}${path2.startsWith("/") ? "" : "/"}${path2}`,
    getManifest: () => ({ version: "0.4.4", manifest_version: 3, name: "BitChord" }),
    getPlatformInfo: async () => ({ os: osName(), arch: process.arch === "arm64" ? "arm64" : "x86-64" })
  },
  cookies: {
    async get({ url, name }) {
      const [cookie] = await appSession().cookies.get({ url, name });
      return cookie ? toCookie(cookie) : null;
    },
    async getAll(filter) {
      return (await appSession().cookies.get(filter)).map(toCookie);
    },
    onChanged: {
      addListener(listener2) {
        watchCookies();
        cookieListeners.add(listener2);
      },
      removeListener(listener2) {
        cookieListeners.delete(listener2);
      }
    }
  },
  declarativeNetRequest: {
    async updateDynamicRules(options) {
      updateRules("dynamic", options);
    },
    async updateSessionRules(options) {
      updateRules("session", options);
    }
  },
  storage: {
    local: {
      get: (keys) => extensionStorage().get(keys),
      set: (items) => extensionStorage().set(items),
      remove: (keys) => extensionStorage().remove(keys),
      clear: () => extensionStorage().clear()
    },
    onChanged: {
      addListener(listener2) {
        extensionStorage().onChanged(listener2);
      }
    }
  },
  permissions: {
    contains: async () => true,
    request: async () => true
  },
  tabs: {
    async create({ url }) {
      if (url.startsWith(EXTENSION_ORIGIN)) {
        await host().openExtensionPage(url.slice(EXTENSION_ORIGIN.length));
        return { id: void 0, url };
      }
      return { id: await host().open(url), url };
    },
    async query({ url }) {
      const patterns = url === void 0 ? null : Array.isArray(url) ? url : [url];
      return host().list().filter((tab) => !patterns || patterns.some((p) => patternMatches(p, tab.url)));
    },
    async remove(ids) {
      for (const id of Array.isArray(ids) ? ids : [ids]) host().close(id);
    }
  },
  scripting: {
    async executeScript({
      target,
      func,
      args = []
    }) {
      const contents = import_electron.webContents.fromId(target.tabId);
      if (!contents || contents.isDestroyed()) throw new Error(`No window ${target.tabId}`);
      const source = `(${func.toString()})(...${JSON.stringify(args)})`;
      return [{ frameId: 0, result: await contents.executeJavaScript(source, true) }];
    }
  }
};
function chromeUserAgent() {
  const platform = process.platform === "win32" ? "Windows NT 10.0; Win64; x64" : process.platform === "darwin" ? "Macintosh; Intel Mac OS X 10_15_7" : "X11; Linux x86_64";
  const major = process.versions.chrome.split(".")[0];
  return `Mozilla/5.0 (${platform}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major}.0.0.0 Safari/537.36`;
}
var globals = globalThis;
globals.browser = shim;
globals.chrome = shim;
globals.fetch = sessionFetch;
Object.defineProperty(globalThis, "navigator", {
  configurable: true,
  value: { userAgent: chromeUserAgent(), language: "en-US", languages: ["en-US", "en"], platform: process.platform }
});

// src/main.ts
var import_electron5 = require("electron");
var import_node_fs2 = require("node:fs");
var import_node_path5 = require("node:path");
var import_node_url = require("node:url");

// ../shared/src/bridge/protocol.ts
var BRIDGE_PROTOCOL = 1;
var BRIDGE_CHANNEL = "bitchord-bridge";
function isBridgeRequest(value) {
  const v = value;
  return typeof v === "object" && v !== null && v.channel === BRIDGE_CHANNEL && v.direction === "to-extension" && typeof v.id === "string" && typeof v.method === "string";
}
function okResponse(id, result) {
  return { channel: BRIDGE_CHANNEL, protocol: BRIDGE_PROTOCOL, direction: "to-page", id, ok: true, result };
}
function errorResponse(id, code, message) {
  return { channel: BRIDGE_CHANNEL, protocol: BRIDGE_PROTOCOL, direction: "to-page", id, ok: false, error: { code, message } };
}

// ../extension/lib/rules.ts
var XHR = ["xmlhttprequest"];
var XHR_AND_MEDIA = ["xmlhttprequest", "media"];
var set = (header, value) => ({ header, operation: "set", value });
var remove = (header) => ({ header, operation: "remove" });
var CORS_RESPONSE = [
  set("Access-Control-Allow-Origin", "*"),
  set("Access-Control-Expose-Headers", "*")
];
function impersonate(origin) {
  return [set("Origin", origin), set("Referer", `${origin}/`), set("X-Origin", origin)];
}
function youtubeRules(initiatorDomains) {
  const rule = (id, urlFilter, requestHeaders, resourceTypes = XHR, priority = 1) => ({
    id,
    priority,
    condition: { urlFilter, initiatorDomains, resourceTypes },
    action: {
      type: "modifyHeaders",
      ...requestHeaders && { requestHeaders },
      responseHeaders: CORS_RESPONSE
    }
  });
  return [
    // InnerTube, as the YouTube Music and YouTube web clients.
    rule(1, "||music.youtube.com/youtubei/", impersonate("https://music.youtube.com")),
    rule(2, "||www.youtube.com/youtubei/", impersonate("https://www.youtube.com")),
    // What YouTube.js reads to build a session and decipher stream URLs.
    rule(3, "||www.youtube.com/sw.js_data", null),
    rule(4, "||www.youtube.com/iframe_api", null),
    rule(5, "||www.youtube.com/s/player/", null),
    // SABR and media: googlevideo only serves the YouTube origin.
    rule(6, "||googlevideo.com/", impersonate("https://www.youtube.com").slice(0, 2), XHR_AND_MEDIA),
    // Direct URLs minted for VISIONOS are fetched with no Origin or Referer
    // at all, as InnerTubeX does on Android (buildHeaders sends nothing for
    // VISIONOS); a YouTube web Origin on them is refused with 403 mid-track.
    rule(7, "||googlevideo.com/*c=VISIONOS", [remove("Origin"), remove("Referer")], XHR_AND_MEDIA, 2)
  ];
}
var RULE_IDS = Array.from({ length: 99 }, (_, i) => i + 1);
function initiatorDomainsFor(origins) {
  return [...new Set(origins.map((o) => new URL(o).hostname))];
}
async function installRules(origins) {
  await browser.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: RULE_IDS,
    addRules: youtubeRules(initiatorDomainsFor(origins))
  });
}
var EXTENSION_FETCH_RULE_ID = 100;
var EXTENSION_MUSIC_FETCH_RULE_ID = 101;
var EXTENSION_STATS_FETCH_RULE_ID = 102;
async function installExtensionFetchRule() {
  const own = (id, host2, origin) => ({
    id,
    priority: 1,
    condition: { urlFilter: `||${host2}/`, tabIds: [-1], resourceTypes: ["xmlhttprequest"] },
    action: { type: "modifyHeaders", requestHeaders: impersonate(origin).slice(0, 2) }
  });
  await browser.declarativeNetRequest.updateSessionRules({
    removeRuleIds: [EXTENSION_FETCH_RULE_ID, EXTENSION_MUSIC_FETCH_RULE_ID, EXTENSION_STATS_FETCH_RULE_ID],
    addRules: [
      own(EXTENSION_FETCH_RULE_ID, "www.youtube.com", "https://www.youtube.com"),
      own(EXTENSION_MUSIC_FETCH_RULE_ID, "music.youtube.com", "https://music.youtube.com"),
      own(EXTENSION_STATS_FETCH_RULE_ID, "s.youtube.com", "https://music.youtube.com")
    ]
  });
}
var SPOTIFY_RULE_IDS = [300, 301, 302];
async function installSpotifyFetchRule() {
  const hosts = ["open.spotify.com", "api-partner.spotify.com", "clienttoken.spotify.com"];
  await browser.declarativeNetRequest.updateSessionRules({
    removeRuleIds: SPOTIFY_RULE_IDS,
    addRules: hosts.map((host2, i) => ({
      id: SPOTIFY_RULE_IDS[i],
      priority: 1,
      condition: { urlFilter: `||${host2}/`, tabIds: [-1], resourceTypes: ["xmlhttprequest"] },
      action: { type: "modifyHeaders", requestHeaders: impersonate("https://open.spotify.com").slice(0, 2) }
    }))
  });
}
var DISCORD_RULE_ID = 400;
async function installDiscordFetchRule() {
  await browser.declarativeNetRequest.updateSessionRules({
    removeRuleIds: [DISCORD_RULE_ID],
    addRules: [
      {
        id: DISCORD_RULE_ID,
        priority: 1,
        condition: { urlFilter: "||discord.com/api/", tabIds: [-1], resourceTypes: ["xmlhttprequest"] },
        action: { type: "modifyHeaders", requestHeaders: impersonate("https://discord.com").slice(0, 2) }
      }
    ]
  });
}

// ../extension/lib/discord.ts
var APPLICATION_ID = "1543679166967193620";
var GATEWAY = "wss://gateway.discord.gg/?v=9&encoding=json";
var API = "https://discord.com/api/v9";
var PROJECT_URL = "https://github.com/kushagrasinghx/BitChord";
var DEFAULT_BUTTON_1 = "Listen on YouTube Music";
var DEFAULT_BUTTON_2 = "Visit BitChord";
var APP_NAME = "BitChord";
var INITIAL_RECONNECT_MS = 1e3;
var MAX_RECONNECT_MS = 6e4;
var STALE_GRACE_MS = 15e3;
var SESSION_WAIT_MS = 2e4;
var KEEPALIVE_MS = 2e4;
var IDLE_CLOSE_MS = 5 * 6e4;
var ACCOUNT_KEY = "discord.account";
var ENABLED_KEY = "discord.enabled";
function browserName() {
  return false ? "Firefox" : "Chrome";
}
function osName2() {
  const ua = navigator.userAgent;
  return /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "Mac OS X" : /Android/.test(ua) ? "Android" : "Linux";
}
var superProperties = null;
function superPropertiesBase64() {
  superProperties ??= btoa(
    JSON.stringify({
      os: osName2(),
      browser: browserName(),
      device: "",
      system_locale: navigator.language,
      browser_user_agent: navigator.userAgent,
      browser_version: navigator.userAgent.match(/(?:Chrome|Firefox)\/([\d.]+)/)?.[1] ?? "",
      os_version: "",
      referrer: "",
      referring_domain: "",
      release_channel: "stable",
      client_build_number: 352675,
      client_event_source: null
    })
  );
  return superProperties;
}
async function api(token, path2, init = {}) {
  await installDiscordFetchRule();
  const response = await fetch(`${API}${path2}`, {
    ...init,
    headers: {
      Authorization: token,
      "X-Super-Properties": superPropertiesBase64(),
      ...init.body && { "Content-Type": "application/json" },
      ...init.headers
    }
  });
  if (response.status === 401) throw Object.assign(new Error("Discord refused the token"), { code: "unauthenticated" });
  if (!response.ok) throw new Error(`Discord ${path2} failed (${response.status})`);
  return await response.json();
}
async function userInfo(token) {
  const me = await api(token, "/users/@me");
  return {
    id: me.id,
    username: me.username,
    name: me.global_name || me.username,
    avatarUrl: me.avatar ? `https://cdn.discordapp.com/avatars/${me.id}/${me.avatar}.png` : null
  };
}
var artwork = /* @__PURE__ */ new Map();
async function externalAsset(token, imageUrl) {
  if (artwork.has(imageUrl)) return artwork.get(imageUrl);
  try {
    const list = await api(token, `/applications/${APPLICATION_ID}/external-assets`, {
      method: "POST",
      body: JSON.stringify({ urls: [imageUrl] })
    });
    const path2 = list[0]?.external_asset_path;
    const asset = path2 ? `mp:${path2}` : null;
    artwork.set(imageUrl, asset);
    if (artwork.size > 50) artwork.delete(artwork.keys().next().value);
    return asset;
  } catch {
    return null;
  }
}
var OP = { DISPATCH: 0, HEARTBEAT: 1, IDENTIFY: 2, PRESENCE_UPDATE: 3, RESUME: 6, RECONNECT: 7, INVALID_SESSION: 9, HELLO: 10, HEARTBEAT_ACK: 11 };
var Gateway = class {
  constructor(token, onStatus, url = GATEWAY) {
    this.token = token;
    this.onStatus = onStatus;
    this.url = url;
  }
  token;
  onStatus;
  url;
  socket = null;
  sequence = 0;
  sessionId = null;
  resumeUrl = null;
  heartbeatInterval = 0;
  heartbeatTimer;
  keepAlive;
  awaitingAck = false;
  lastAckAt = 0;
  immediateRetry = false;
  backoff = INITIAL_RECONNECT_MS;
  retryTimer;
  looping = false;
  closed = false;
  ready = false;
  readyWaiters = [];
  /** Replayed onto every new session: Discord discards a presence with the session that set it. */
  lastPresence = null;
  /** What this session already has, so the replay and a push don't both send it. */
  delivered = null;
  connect() {
    if (this.closed || this.looping) return;
    this.looping = true;
    this.open();
  }
  /** Cuts a climbing backoff short: there is something to publish now. */
  retryNow() {
    if (this.closed || this.socket || !this.looping) return;
    clearTimeout(this.retryTimer);
    this.open();
  }
  open() {
    if (this.closed) return;
    this.onStatus("connecting");
    const socket = new WebSocket(this.resumeUrl ?? this.url);
    this.socket = socket;
    let opened = false;
    socket.onopen = () => {
      opened = true;
      this.backoff = INITIAL_RECONNECT_MS;
      this.keepAlive ??= setInterval(() => void browser.runtime.getPlatformInfo(), KEEPALIVE_MS);
    };
    socket.onmessage = (event) => {
      try {
        this.onMessage(JSON.parse(String(event.data)));
      } catch (error) {
        console.warn("BitChord: Discord gateway payload", error);
      }
    };
    socket.onclose = (event) => {
      if (this.socket !== socket) return;
      this.teardown();
      if (this.closed) return;
      if (event.code === 4004) {
        this.looping = false;
        this.onStatus("error", "Discord refused the token. Connect the account again.");
        return;
      }
      if (!opened) this.forgetSession();
      if (this.immediateRetry) {
        this.immediateRetry = false;
        this.open();
        return;
      }
      this.onStatus("connecting");
      this.retryTimer = setTimeout(() => this.open(), this.backoff);
      this.backoff = Math.min(this.backoff * 2, MAX_RECONNECT_MS);
    };
  }
  teardown() {
    this.ready = false;
    this.awaitingAck = false;
    this.delivered = null;
    clearTimeout(this.heartbeatTimer);
    clearInterval(this.keepAlive);
    this.keepAlive = void 0;
    const socket = this.socket;
    this.socket = null;
    if (socket && socket.readyState <= WebSocket.OPEN) socket.close();
  }
  forgetSession() {
    this.resumeUrl = null;
    this.sessionId = null;
    this.sequence = 0;
  }
  drop(why) {
    console.info(`BitChord: Discord gateway dropped (${why})`);
    this.ready = false;
    this.socket?.close();
  }
  send(op, d) {
    if (this.socket?.readyState !== WebSocket.OPEN) return false;
    this.socket.send(JSON.stringify({ op, d }));
    return true;
  }
  onMessage(payload) {
    if (typeof payload.s === "number") this.sequence = payload.s;
    switch (payload.op) {
      case OP.DISPATCH:
        if (payload.t === "READY") {
          const ready = payload.d;
          this.sessionId = ready.session_id;
          this.resumeUrl = `${ready.resume_gateway_url}/?v=9&encoding=json`;
          this.sessionReady();
        } else if (payload.t === "RESUMED") {
          this.sessionReady();
        }
        break;
      case OP.HEARTBEAT:
        this.heartbeat();
        break;
      case OP.HEARTBEAT_ACK:
        this.awaitingAck = false;
        this.lastAckAt = Date.now();
        break;
      case OP.RECONNECT:
        this.immediateRetry = true;
        this.drop("gateway asked us to reconnect");
        break;
      case OP.INVALID_SESSION:
        this.forgetSession();
        setTimeout(() => this.identify(), 150);
        break;
      case OP.HELLO: {
        this.heartbeatInterval = payload.d.heartbeat_interval;
        if (this.sequence > 0 && this.sessionId) {
          this.send(OP.RESUME, { token: this.token, session_id: this.sessionId, seq: this.sequence });
        } else {
          this.identify();
        }
        this.startHeartbeats();
        break;
      }
    }
  }
  identify() {
    this.send(OP.IDENTIFY, {
      token: this.token,
      capabilities: 16381,
      properties: { os: osName2(), browser: browserName(), device: "" },
      presence: { status: "online", since: 0, activities: [], afk: false },
      compress: false,
      client_state: {
        guild_versions: {},
        highest_last_message_id: "0",
        read_state_version: 0,
        user_guild_settings_version: -1,
        user_settings_version: -1,
        private_channels_version: "0",
        api_code_version: 0
      }
    });
  }
  heartbeat() {
    this.send(OP.HEARTBEAT, this.sequence || null);
  }
  /** The watchdog: a heartbeat unanswered for a whole interval means the socket is gone. */
  startHeartbeats() {
    clearTimeout(this.heartbeatTimer);
    this.awaitingAck = false;
    this.lastAckAt = Date.now();
    const beat = () => {
      if (this.awaitingAck) return this.drop("heartbeat went unacknowledged");
      this.awaitingAck = true;
      this.heartbeat();
      this.heartbeatTimer = setTimeout(beat, this.heartbeatInterval);
    };
    this.heartbeatTimer = setTimeout(beat, this.heartbeatInterval * Math.random());
  }
  stale() {
    return this.heartbeatInterval > 0 && this.lastAckAt > 0 && Date.now() - this.lastAckAt > this.heartbeatInterval + STALE_GRACE_MS;
  }
  sessionReady() {
    this.lastAckAt = Date.now();
    this.ready = true;
    this.onStatus("ready");
    this.readyWaiters.splice(0).forEach((resolve) => resolve());
    if (this.lastPresence) this.deliver(this.lastPresence);
  }
  deliver(presence) {
    const json = JSON.stringify(presence);
    if (this.delivered === json) return;
    if (this.send(OP.PRESENCE_UPDATE, presence)) this.delivered = json;
  }
  /** Publishes, waiting a while for a session; a push that times out is replayed when one arrives. */
  async sendActivity(presence) {
    this.lastPresence = presence;
    if (this.closed) return;
    if (this.ready && this.stale()) this.drop("stale before a presence push");
    this.connect();
    this.retryNow();
    if (!this.ready) {
      await new Promise((resolve) => {
        const timer = setTimeout(resolve, SESSION_WAIT_MS);
        this.readyWaiters.push(() => (clearTimeout(timer), resolve()));
      });
    }
    if (this.ready) this.deliver(presence);
  }
  /** An activity-less presence clears the card; it becomes what a reconnect replays. */
  clearActivity() {
    const presence = { activities: [], afk: true, since: 0, status: "online" };
    this.lastPresence = presence;
    if (this.ready && !this.stale()) this.deliver(presence);
  }
  close() {
    this.closed = true;
    this.looping = false;
    clearTimeout(this.retryTimer);
    this.lastPresence = null;
    this.forgetSession();
    this.teardown();
    this.onStatus("off");
  }
};
function resolveVariables(text3, track) {
  return text3.replaceAll("{song_name}", track.title).replaceAll("{artist_name}", track.artist).replaceAll("{album_name}", track.album ?? "");
}
var ACTIVITY_TYPES = { playing: 0, listening: 2, watching: 3, competing: 5 };
async function buildPresence(token, track, options) {
  const now = Date.now();
  const rate = track.playbackRate > 0 ? track.playbackRate : 1;
  const watchUrl = `https://music.youtube.com/watch?v=${track.videoId}`;
  const buttons = [];
  if (options.button1Visible) buttons.push([resolveVariables(options.button1Text || DEFAULT_BUTTON_1, track), watchUrl]);
  if (options.button2Visible) buttons.push([resolveVariables(options.button2Text || DEFAULT_BUTTON_2, track), PROJECT_URL]);
  const art = track.artworkUrl?.startsWith("http") ? track.artworkUrl : null;
  const largeImage = art ? await externalAsset(token, art) ?? art : null;
  return {
    activities: [
      {
        name: options.activityName.trim() || APP_NAME,
        details: rate !== 1 ? `${track.title} [${rate.toFixed(2)}x]` : track.title,
        details_url: watchUrl,
        state: track.artist,
        state_url: null,
        type: ACTIVITY_TYPES[options.activityType] ?? 2,
        status_display_type: options.useDetails ? 2 : 1,
        timestamps: {
          start: Math.round(now - track.positionMs / rate),
          end: Math.round(now + Math.max(0, track.durationMs - track.positionMs) / rate)
        },
        assets: { large_image: largeImage, small_image: null, large_text: null, small_text: null },
        ...buttons.length && {
          buttons: buttons.map(([label]) => label),
          metadata: { button_urls: buttons.map(([, url]) => url) },
          application_id: APPLICATION_ID
        },
        url: null
      }
    ],
    afk: true,
    since: now,
    status: options.status
  };
}
var gateway = null;
var gatewayStatus = "off";
var gatewayProblem = null;
var idleTimer;
var listener = null;
var AVAILABLE = true;
function onDiscordState(callback) {
  listener = callback;
}
async function account() {
  return (await browser.storage.local.get(ACCOUNT_KEY))[ACCOUNT_KEY] ?? null;
}
async function enabled() {
  return (await browser.storage.local.get(ENABLED_KEY))[ENABLED_KEY] ?? false;
}
async function discordState() {
  const held = AVAILABLE ? await account() : null;
  return {
    available: AVAILABLE,
    connected: !!held,
    enabled: AVAILABLE && await enabled(),
    user: held ? { name: held.user.name, username: held.user.username, avatarUrl: held.user.avatarUrl } : null,
    gateway: gatewayStatus,
    problem: gatewayProblem
  };
}
async function announce() {
  listener?.(await discordState());
}
function closeGateway() {
  clearTimeout(idleTimer);
  gateway?.close();
  gateway = null;
}
function ensureGateway(token) {
  gateway ??= new Gateway(token, (status, problem2) => {
    gatewayStatus = status;
    gatewayProblem = problem2 ?? (status === "error" ? gatewayProblem : null);
    void announce();
  });
  return gateway;
}
async function setPresence(track, options) {
  if (!AVAILABLE) return;
  const held = await account();
  if (!held || !await enabled()) return;
  clearTimeout(idleTimer);
  if (!track) {
    gateway?.clearActivity();
    idleTimer = setTimeout(closeGateway, IDLE_CLOSE_MS);
    return;
  }
  const presence = await buildPresence(held.token, track, options);
  await ensureGateway(held.token).sendActivity(presence);
}
function allPagesClosed() {
  gateway?.clearActivity();
  idleTimer = setTimeout(closeGateway, 2e3);
}
async function setEnabled(on) {
  await browser.storage.local.set({ [ENABLED_KEY]: on });
  if (!on) closeGateway();
  await announce();
  return discordState();
}
async function disconnect() {
  closeGateway();
  gatewayStatus = "off";
  gatewayProblem = null;
  artwork.clear();
  await browser.storage.local.remove([ACCOUNT_KEY]);
  await announce();
  return discordState();
}
async function openConnectPage() {
  await browser.tabs.create({ url: browser.runtime.getURL("/discord.html") });
}
function readToken() {
  try {
    const frame = document.createElement("iframe");
    frame.style.display = "none";
    document.body.appendChild(frame);
    const raw = frame.contentWindow?.localStorage.getItem("token") ?? null;
    frame.remove();
    return raw ? raw.slice(1, -1) : "";
  } catch {
    return "";
  }
}
async function connectFromTab(onProgress) {
  let [tab] = await browser.tabs.query({ url: "https://discord.com/*" });
  let opened = false;
  if (!tab?.id) {
    tab = await browser.tabs.create({ url: "https://discord.com/app", active: true });
    opened = true;
    onProgress("Sign in to Discord in the tab that opened. This page will notice.");
  } else {
    onProgress("Reading your Discord session\u2026");
  }
  const deadline = Date.now() + 12e4;
  while (Date.now() < deadline) {
    try {
      const [result] = await browser.scripting.executeScript({ target: { tabId: tab.id }, func: readToken, world: "MAIN" });
      const token = typeof result?.result === "string" ? result.result : "";
      if (token) {
        const user = await userInfo(token);
        await browser.storage.local.set({ [ACCOUNT_KEY]: { token, user }, [ENABLED_KEY]: true });
        gatewayProblem = null;
        if (opened) await browser.tabs.remove(tab.id).catch(() => void 0);
        await announce();
        return discordState();
      }
    } catch {
    }
    await new Promise((r) => setTimeout(r, 1e3));
  }
  throw new Error("No Discord session turned up. Sign in at discord.com and try again.");
}

// ../extension/lib/lyricHosts.ts
var LYRIC_ORIGINS = [
  "https://lrc.red",
  "https://lyrics-api.binimum.org",
  "https://lyrics-api.boidu.dev",
  "https://unison.boidu.dev",
  "https://lyricsplus.prjktla.my.id",
  "https://lyricsplus.atomix.one",
  "https://lyricsplus.binimum.org",
  "https://lyricsplus.prjktla.workers.dev",
  "https://lyricsplus-seven.vercel.app",
  "https://lyrics-plus-backend.vercel.app",
  "https://lrclib.net",
  "https://mobileservice.kugou.com",
  "https://lyrics.kugou.com",
  "https://genius.com",
  "https://music.apple.com",
  "https://amp-api.music.apple.com"
];
var patternOf = (origin) => `${origin}/*`;

// ../extension/lib/lyricsFetch.ts
var LyricsPermissionError = class extends Error {
  code = "permission";
};
function toBase64(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 32768) binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(binary);
}
var RULES = [
  {
    id: 200,
    urlFilter: "||amp-api.music.apple.com/",
    headers: [
      { header: "Origin", operation: "set", value: "https://music.apple.com" },
      { header: "Referer", operation: "set", value: "https://music.apple.com/" }
    ]
  }
];
var rulesReady = null;
function installRules2() {
  rulesReady ??= browser.declarativeNetRequest.updateSessionRules({
    removeRuleIds: RULES.map((r) => r.id),
    addRules: RULES.map((r) => ({
      id: r.id,
      priority: 1,
      condition: { urlFilter: r.urlFilter, tabIds: [-1], resourceTypes: ["xmlhttprequest"] },
      action: { type: "modifyHeaders", requestHeaders: r.headers.map((h) => ({ ...h })) }
    }))
  }).catch((error) => {
    rulesReady = null;
    throw error;
  });
  return rulesReady;
}
async function grantedOrigins(origins) {
  const known = origins.filter((o) => LYRIC_ORIGINS.includes(o));
  const answers = await Promise.all(known.map((o) => browser.permissions.contains({ origins: [patternOf(o)] })));
  return known.filter((_, i) => answers[i]);
}
async function requestOrigins(origins) {
  const known = origins.filter((o) => LYRIC_ORIGINS.includes(o));
  if (!known.length) return;
  const url = browser.runtime.getURL(`/grant.html?origins=${encodeURIComponent(known.join(","))}`);
  await browser.tabs.create({ url });
}
async function lyricsFetch(request) {
  const url = new URL(request.url);
  if (!LYRIC_ORIGINS.includes(url.origin)) {
    throw Object.assign(new Error(`lyrics.fetch doesn't serve ${url.origin}`), { code: "forbidden" });
  }
  if (!await browser.permissions.contains({ origins: [patternOf(url.origin)] })) {
    throw new LyricsPermissionError(`BitChord needs permission to reach ${url.host} for lyrics.`);
  }
  await installRules2();
  const response = await fetch(url, {
    method: request.method ?? "GET",
    headers: request.headers ?? {},
    ...request.body !== void 0 && { body: request.body },
    credentials: "omit",
    signal: AbortSignal.timeout(15e3)
  });
  const headers = {};
  response.headers.forEach((value, key) => headers[key] = value);
  const type = response.headers.get("content-type") ?? "";
  const textual = /json|text|javascript|xml|html/.test(type) || !type;
  return {
    status: response.status,
    headers,
    url: response.url,
    bodyEncoding: textual ? "text" : "base64",
    body: textual ? await response.text() : toBase64(new Uint8Array(await response.arrayBuffer()))
  };
}

// ../extension/lib/spotify.ts
var WEB_PLAYER = "https://open.spotify.com";
var CDN = "https://open.spotifycdn.com/cdn/build/web-player/";
var PATHFINDER = "https://api-partner.spotify.com/pathfinder/v2/query";
var CLIENT_TOKEN = "https://clienttoken.spotify.com/v1/clienttoken";
var KNOWN_HASHES = {
  libraryV3: "390c78e5b951029bad359785e69b07b536a509c581cbcd0aded5e5067f187455",
  fetchPlaylist: "21ea11a6ac75a5f3e01fd365d29c18e0a4a8b7dc09f89bbb5d73910190c6acaf",
  fetchLibraryTracks: "087278b20b743578a6262c2b0b4bcd20d879c503cc359a2285baf083ef944240",
  canvas: "575138ab27cd5c1b3e54da54d0a7cc8d85485402de26340c2145f0f6bb5e7a9f",
  searchTracks: "b02683192a98dde7966b5e6655a79eeb62713eab703eda9902c932818dd52751",
  profileAttributes: "08ffb4730af3746e04a8301396f20875dbbce10c75243803091a9274eacc8ac0"
};
var OPERATIONS = Object.keys(KNOWN_HASHES);
var KNOWN_SECRET = { version: 12, codes: [107, 81, 49, 57, 67, 93, 87, 81, 69, 67, 40, 93, 48, 50, 46, 91, 94, 113, 41, 47] };
var LIKED_ID = "liked";
var LIKED_COVER = "https://misc.scdn.co/liked-songs/liked-songs-640.png";
var FOUND_TTL_MS = 12 * 60 * 6e4;
var MISSED_TTL_MS = 30 * 6e4;
var SpotifyAuthError = class extends Error {
  code = "unauthenticated";
};
var WEB_PLAYER_KEY = "spotify.webPlayer";
var webPlayerCache = null;
function unescapeJs(body) {
  return body.replace(/\\(u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|[\s\S])/g, (_, esc) => {
    if (esc[0] === "u") return String.fromCodePoint(parseInt(esc.replace(/[u{}]/g, ""), 16));
    if (esc[0] === "x") return String.fromCharCode(parseInt(esc.slice(1), 16));
    return { n: "\n", r: "\r", t: "	", b: "\b", f: "\f", v: "\v", 0: "\0" }[esc] ?? esc;
  });
}
function secretsIn(script) {
  return [...script.matchAll(/\{secret:(['"])((?:\\.|(?!\1).)*)\1,version:(\d+)\}/g)].map((m) => ({ version: Number(m[3]), codes: [...unescapeJs(m[2])].map((c) => c.charCodeAt(0)) })).sort((a, b) => b.version - a.version);
}
function queryHashIn(script, operation) {
  return script.match(new RegExp(`["']${operation}["']\\s*,\\s*["']query["']\\s*,\\s*["']([0-9a-f]{64})["']`))?.[1] ?? null;
}
async function text(url) {
  try {
    const response = await fetch(url, { credentials: "omit" });
    return response.ok ? await response.text() : null;
  } catch {
    return null;
  }
}
async function readWebPlayer() {
  const html = await text(`${WEB_PLAYER}/`) ?? "";
  let clientVersion = "";
  const config = html.match(/<script id="appServerConfig" type="text\/plain">([^<]+)<\/script>/)?.[1];
  if (config) {
    try {
      clientVersion = JSON.parse(atob(config)).clientVersion ?? "";
    } catch {
    }
  }
  const bundleUrl = html.match(/https:\/\/open\.spotifycdn\.com\/cdn\/build\/web-player\/web-player\.[0-9a-f]+\.js/)?.[0];
  const bundle = bundleUrl ? await text(bundleUrl) ?? "" : "";
  let searchChunk = "";
  const searchId = bundle.match(/(\d+):"xpui-routes-search"/)?.[1];
  if (searchId) {
    for (const [, part] of bundle.matchAll(new RegExp(`\\b${searchId}:"([0-9a-f]{8})"`, "g"))) {
      searchChunk = await text(`${CDN}xpui-routes-search.${part}.js`) ?? "";
      if (searchChunk) break;
    }
  }
  const secret = secretsIn(bundle)[0];
  const found = Object.fromEntries(OPERATIONS.map((op) => [op, queryHashIn(bundle, op) ?? queryHashIn(searchChunk, op)]));
  const complete = !!secret && !!clientVersion && OPERATIONS.every((op) => found[op]);
  if (!complete) console.warn("BitChord: Spotify web player read partially", { clientVersion: !!clientVersion, secret: secret?.version, found });
  return {
    clientVersion: clientVersion || "1.2.77.0",
    secret: secret ?? KNOWN_SECRET,
    hashes: Object.fromEntries(OPERATIONS.map((op) => [op, found[op] ?? KNOWN_HASHES[op]])),
    complete,
    at: Date.now()
  };
}
async function webPlayer(force = false) {
  if (!force) {
    webPlayerCache ??= (await browser.storage.local.get(WEB_PLAYER_KEY))[WEB_PLAYER_KEY] ?? null;
    const cached = webPlayerCache;
    if (cached && Date.now() - cached.at < (cached.complete ? FOUND_TTL_MS : MISSED_TTL_MS)) return cached;
  }
  webPlayerCache = await readWebPlayer();
  await browser.storage.local.set({ [WEB_PLAYER_KEY]: webPlayerCache });
  return webPlayerCache;
}
async function totp(codes, epochMs) {
  const key = new TextEncoder().encode(codes.map((code, i) => code ^ i % 33 + 9).join(""));
  const counter = new ArrayBuffer(8);
  new DataView(counter).setBigUint64(0, BigInt(Math.floor(epochMs / 1e3 / 30)));
  const hmac = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const hash = new Uint8Array(await crypto.subtle.sign("HMAC", hmac, counter));
  const offset = hash[hash.length - 1] & 15;
  const binary = (hash[offset] & 127) << 24 | hash[offset + 1] << 16 | hash[offset + 2] << 8 | hash[offset + 3];
  return String(binary % 1e6).padStart(6, "0");
}
var spotifyRules = null;
var access = null;
var client = null;
var retryAfter = 0;
var RETRY_MS = 6e4;
function invalidateTokens() {
  access = null;
  client = null;
}
var minting = null;
async function accessToken() {
  const cookie = await browser.cookies.get({ url: `${WEB_PLAYER}/`, name: "sp_dc" }).catch(() => null);
  if (access && access.cookie !== cookie?.value) invalidateSession();
  if (access && Date.now() < access.expiresAt - 3e4) return access;
  minting ??= mint().finally(() => minting = null);
  return minting;
}
async function withSessionCookie(value, run) {
  await browser.declarativeNetRequest.updateSessionRules({
    removeRuleIds: [TOKEN_COOKIE_RULE_ID],
    addRules: [
      {
        id: TOKEN_COOKIE_RULE_ID,
        priority: 2,
        condition: { urlFilter: "||open.spotify.com/api/token", tabIds: [-1], resourceTypes: ["xmlhttprequest"] },
        action: { type: "modifyHeaders", requestHeaders: [{ header: "Cookie", operation: "set", value: `sp_dc=${value}` }] }
      }
    ]
  });
  try {
    return await run();
  } finally {
    await browser.declarativeNetRequest.updateSessionRules({ removeRuleIds: [TOKEN_COOKIE_RULE_ID] }).catch(() => void 0);
  }
}
var TOKEN_COOKIE_RULE_ID = 303;
async function mint() {
  if (!(await prefs()).connected) throw new SpotifyAuthError("Spotify is disconnected");
  const cookie = await browser.cookies.get({ url: `${WEB_PLAYER}/`, name: "sp_dc" }).catch(() => null);
  if (!cookie?.value) throw new SpotifyAuthError("Not signed in to Spotify in this browser");
  if (Date.now() < retryAfter) throw new SpotifyAuthError("Spotify would not mint a token; trying again shortly");
  spotifyRules ??= installSpotifyFetchRule();
  await spotifyRules;
  for (const force of [false, true]) {
    const player = await webPlayer(force);
    const code = await totp(player.secret.codes, Date.now());
    const query = new URLSearchParams({
      reason: "init",
      productType: "web-player",
      totp: code,
      totpServer: code,
      totpVer: String(player.secret.version)
    });
    const { status, body } = await withSessionCookie(cookie.value, async () => {
      const response = await fetch(`${WEB_PLAYER}/api/token?${query}`, { credentials: "omit" });
      return {
        status: response.status,
        body: await response.json().catch(() => ({}))
      };
    });
    if (body.totpVerExpired && !force) continue;
    if (status === 401) throw new SpotifyAuthError("Your Spotify session has expired. Sign in again at open.spotify.com.");
    if (body.isAnonymous) throw new SpotifyAuthError("Not signed in to Spotify in this browser");
    if (body.accessToken) {
      access = {
        token: body.accessToken,
        expiresAt: body.accessTokenExpirationTimestampMs ?? Date.now() + 36e5,
        clientId: body.clientId ?? null,
        cookie: cookie.value
      };
      return access;
    }
    if (force) break;
  }
  retryAfter = Date.now() + RETRY_MS;
  throw new SpotifyAuthError("Spotify would not mint a token");
}
var deviceId = null;
async function getDeviceId() {
  if (deviceId) return deviceId;
  const stored = (await browser.storage.local.get("spotify.deviceId"))["spotify.deviceId"];
  deviceId = stored ?? crypto.randomUUID().replaceAll("-", "");
  if (!stored) await browser.storage.local.set({ "spotify.deviceId": deviceId });
  return deviceId;
}
function platformOs() {
  const ua = navigator.userAgent;
  return /Windows/.test(ua) ? "windows" : /Mac OS/.test(ua) ? "macos" : "linux";
}
async function clientToken() {
  if (client && Date.now() < client.expiresAt - 3e4) return client.token;
  const bearer = await accessToken();
  if (!bearer.clientId) return null;
  const player = await webPlayer();
  try {
    const response = await fetch(CLIENT_TOKEN, {
      method: "POST",
      // The bare type, deliberately: clienttoken 400s on a charset suffix.
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        client_data: {
          client_version: player.clientVersion,
          client_id: bearer.clientId,
          js_sdk_data: {
            device_brand: "unknown",
            device_model: "unknown",
            os: platformOs(),
            os_version: "unknown",
            device_id: await getDeviceId(),
            device_type: "computer"
          }
        }
      })
    });
    const body = await response.json();
    if (body.response_type !== "RESPONSE_GRANTED_TOKEN_RESPONSE" || !body.granted_token?.token) return null;
    client = { token: body.granted_token.token, expiresAt: Date.now() + (body.granted_token.expires_after_seconds ?? 3600) * 1e3 };
    return client.token;
  } catch {
    return null;
  }
}
async function gql(operation, variables, retried = false) {
  const bearer = await accessToken();
  const player = await webPlayer();
  const clientTok = await clientToken();
  const response = await fetch(PATHFINDER, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${bearer.token}`,
      Accept: "application/json",
      "Content-Type": "application/json;charset=UTF-8",
      "App-Platform": "WebPlayer",
      ...clientTok && { "Client-Token": clientTok }
    },
    body: JSON.stringify({
      variables,
      operationName: operation,
      extensions: { persistedQuery: { version: 1, sha256Hash: player.hashes[operation] } }
    })
  });
  if (response.status === 401 && !retried) {
    invalidateTokens();
    return gql(operation, variables, true);
  }
  const body = await response.json().catch(() => null);
  const errors = body?.errors?.map((e) => e.message ?? "") ?? [];
  if (errors.some((m) => /PersistedQueryNotFound/i.test(m)) && !retried) {
    await webPlayer(true);
    return gql(operation, variables, true);
  }
  if (!response.ok) throw new Error(`Spotify ${operation} failed (${response.status})`);
  if (!body) throw new Error(`Spotify ${operation} answered with something other than JSON`);
  if (errors.length && !body.data) throw new Error(errors.join("; "));
  return body;
}
var obj = (v) => v && typeof v === "object" && !Array.isArray(v) ? v : null;
var arr = (v) => Array.isArray(v) ? v : [];
var str = (v) => typeof v === "string" ? v : null;
var num = (v) => typeof v === "number" ? v : null;
var path = (v, ...keys) => keys.reduce((at, key) => obj(at)?.[key], v);
function largest(sources) {
  let best = null;
  for (const source of arr(sources)) {
    const url = str(path(source, "url"));
    const width = num(path(source, "width")) ?? 0;
    if (url && (!best || width > best.width)) best = { url, width };
  }
  return best?.url ?? null;
}
function sized(sources, min = 300) {
  const list = arr(sources).map((s) => ({ url: str(path(s, "url")), width: num(path(s, "width")) ?? 0 })).filter((s) => !!s.url).sort((a, b) => a.width - b.width);
  return (list.find((s) => s.width >= min) ?? list.at(-1))?.url ?? null;
}
function artistsOf(data) {
  return arr(path(data, "artists", "items")).map((a) => str(path(a, "profile", "name"))).filter((n) => !!n?.trim()).join(", ");
}
function trackOf(data, uri) {
  const title = str(path(data, "name"))?.trim();
  if (!title || !uri) return null;
  const album = obj(path(data, "albumOfTrack"));
  return {
    id: uri.split(":").pop(),
    title,
    artist: artistsOf(data),
    album: str(album?.name) ?? null,
    durationMs: num(path(data, "trackDuration", "totalMilliseconds")) ?? num(path(data, "duration", "totalMilliseconds")) ?? 0,
    imageUrl: sized(path(album, "coverArt", "sources"))
  };
}
function parsePlaylistPage(root) {
  const library = obj(path(root, "data", "me", "libraryV3"));
  if (!library) throw new Error("Spotify library response was empty");
  const raw = arr(library.items);
  const items = raw.flatMap((entry) => {
    const wrapper = obj(path(entry, "item"));
    if (!wrapper || !str(wrapper.__typename)?.toLowerCase().includes("playlist")) return [];
    const data = obj(wrapper.data);
    if (str(data?.__typename) !== "Playlist") return [];
    const uri = str(wrapper._uri);
    const name = str(data?.name);
    if (!uri || !name?.trim()) return [];
    return [
      {
        id: uri.split(":").pop(),
        name,
        owner: str(path(data, "ownerV2", "data", "name")),
        imageUrl: largest(path(arr(path(data, "images", "items"))[0], "sources"))
      }
    ];
  });
  return { items, total: num(library.totalCount) ?? raw.length, raw: raw.length };
}
function parseTrackPage(root) {
  const content = obj(path(root, "data", "playlistV2", "content"));
  if (!content) throw new Error("Spotify playlist response was empty");
  const raw = arr(content.items);
  const items = raw.flatMap((entry) => {
    const data = path(entry, "itemV2", "data");
    const track = trackOf(data, str(path(data, "uri")) ?? str(path(data, "_uri")));
    return track ? [track] : [];
  });
  return { items, total: num(content.totalCount) ?? raw.length, raw: raw.length };
}
function parseLikedPage(root) {
  const tracks2 = obj(path(root, "data", "me", "library", "tracks"));
  if (!tracks2) throw new Error("Spotify liked songs response was empty");
  const raw = arr(tracks2.items);
  const items = raw.flatMap((entry) => {
    const wrapper = path(entry, "track");
    const data = path(wrapper, "data");
    const track = trackOf(data, str(path(wrapper, "_uri")) ?? str(path(data, "uri")));
    return track ? [track] : [];
  });
  return { items, total: num(tracks2.totalCount) ?? raw.length, raw: raw.length };
}
function parseSearchTracks(root) {
  return arr(path(root, "data", "searchV2", "tracksV2", "items")).flatMap((entry) => {
    const data = path(entry, "item", "data");
    const track = trackOf(data, str(path(data, "uri")));
    return track ? [track] : [];
  });
}
function parseCanvas(root) {
  const url = str(path(root, "data", "trackUnion", "canvas", "url"));
  return url?.startsWith("https://") && /\.mp4(?:[?#]|$)/i.test(url) ? url : null;
}
async function playlists(offset) {
  const page = parsePlaylistPage(
    await gql("libraryV3", {
      filters: ["Playlists"],
      order: null,
      textFilter: "",
      features: ["LIKED_SONGS", "YOUR_EPISODES_V2", "PRERELEASES", "EVENTS"],
      limit: 50,
      offset,
      flatten: true,
      expandedFolders: [],
      folderUri: null,
      includeFoldersWhenFlattening: false
    })
  );
  if (offset === 0) page.items.unshift({ id: LIKED_ID, name: "Liked Songs", owner: null, imageUrl: LIKED_COVER });
  return page;
}
async function tracks(playlistId, offset) {
  if (playlistId === LIKED_ID) return parseLikedPage(await gql("fetchLibraryTracks", { offset, limit: 100 }));
  return parseTrackPage(
    await gql("fetchPlaylist", { uri: `spotify:playlist:${playlistId}`, offset, limit: 100, enableWatchFeedEntrypoint: false })
  );
}
async function playlistInfo(playlistId) {
  if (playlistId === LIKED_ID) {
    const page = parseLikedPage(await gql("fetchLibraryTracks", { offset: 0, limit: 1 }));
    return { name: "Liked Songs", owner: null, imageUrl: LIKED_COVER, total: page.total };
  }
  const root = await gql("fetchPlaylist", { uri: `spotify:playlist:${playlistId}`, offset: 0, limit: 1, enableWatchFeedEntrypoint: false });
  const playlist = obj(path(root, "data", "playlistV2"));
  return {
    name: str(playlist?.name) ?? "Playlist",
    owner: str(path(playlist, "ownerV2", "data", "name")),
    imageUrl: largest(path(arr(path(playlist, "images", "items"))[0], "sources")),
    total: num(path(playlist, "content", "totalCount")) ?? 0
  };
}
async function searchTracks(query) {
  return parseSearchTracks(
    await gql("searchTracks", {
      searchTerm: query,
      offset: 0,
      limit: 10,
      numberOfTopResults: 5,
      includeAudiobooks: false,
      includePreReleases: false,
      includeAuthors: false
    })
  );
}
async function canvas(trackId) {
  return parseCanvas(await gql("canvas", { trackUri: `spotify:track:${trackId}` }));
}
var PREFS_KEY = "spotify.prefs";
async function prefs() {
  const stored = (await browser.storage.local.get(PREFS_KEY))[PREFS_KEY];
  return { connected: stored?.connected ?? true };
}
async function setConnected(connected) {
  await browser.storage.local.set({ [PREFS_KEY]: { connected } });
  invalidateTokens();
  retryAfter = 0;
  profileCache = null;
  return authState();
}
function isSessionCookie(cookie) {
  return cookie.name === "sp_dc" && cookie.domain.endsWith("spotify.com");
}
function invalidateSession() {
  invalidateTokens();
  retryAfter = 0;
  profileCache = null;
}
var profileCache = null;
async function authState() {
  const cookie = await browser.cookies.get({ url: `${WEB_PLAYER}/`, name: "sp_dc" }).catch(() => null);
  const browserSignedIn = !!cookie?.value;
  const { connected } = await prefs();
  const base = { browserSignedIn, connected, signedIn: false, user: null, problem: null };
  if (!browserSignedIn || !connected) return base;
  try {
    if (!profileCache) {
      const profile = obj(path(await gql("profileAttributes", {}), "data", "me", "profile"));
      profileCache = {
        name: str(profile?.name) ?? str(profile?.username) ?? "Spotify",
        avatarUrl: sized(path(profile, "avatar", "sources"), 64)
      };
    }
    return { ...base, signedIn: true, user: profileCache };
  } catch (error) {
    return { ...base, problem: error instanceof Error ? error.message : String(error) };
  }
}

// ../extension/lib/ytAuth.ts
var MUSIC_ORIGIN = "https://music.youtube.com";
var SIGNING_COOKIES = ["SAPISID", "__Secure-3PAPISID", "__Secure-1PAPISID"];
var SESSION_COOKIES = /* @__PURE__ */ new Set([...SIGNING_COOKIES, "SID", "__Secure-1PSID", "__Secure-3PSID"]);
var WEB_REMIX_VERSION = "1.20251006.03.00";
var MAX_LOGINS = 10;
var ACCOUNTS_TTL_MS = 10 * 6e4;
var PREFS_KEY2 = "yt.prefs";
async function loadPrefs() {
  const stored = (await browser.storage.local.get(PREFS_KEY2))[PREFS_KEY2];
  return { connected: stored?.connected ?? true, selectedChannelId: stored?.selectedChannelId ?? null };
}
async function savePrefs(change) {
  await browser.storage.local.set({ [PREFS_KEY2]: { ...await loadPrefs(), ...change } });
}
async function signingSecret() {
  for (const name of SIGNING_COOKIES) {
    const cookie = await browser.cookies.get({ url: `${MUSIC_ORIGIN}/`, name }).catch(() => null);
    if (cookie?.value) return cookie.value;
  }
  return null;
}
async function sapisidHash(secret, origin) {
  const timestamp = Math.floor(Date.now() / 1e3);
  const digest = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(`${timestamp} ${secret} ${origin}`));
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `SAPISIDHASH ${timestamp}_${hex}`;
}
var SignedOutError = class extends Error {
  code = "unauthenticated";
};
var ruleReady = null;
async function signedFetch(url, init, identity, signAs) {
  const secret = await signingSecret();
  if (!secret) throw new SignedOutError("The browser is not signed in to YouTube.");
  ruleReady ??= installExtensionFetchRule().catch((error) => {
    ruleReady = null;
    throw error;
  });
  await ruleReady;
  const origin = signAs ?? new URL(url).origin;
  const headers = new Headers(init.headers);
  headers.set("Authorization", await sapisidHash(secret, origin));
  headers.set("X-Goog-AuthUser", identity.authUser);
  headers.set("X-Origin", origin);
  if (identity.pageId) headers.set("X-Goog-PageId", identity.pageId);
  else headers.delete("X-Goog-PageId");
  return fetch(url, { method: init.method ?? "GET", headers, body: init.body ?? null, credentials: "include" });
}
async function musicApi(endpoint, identity) {
  const response = await signedFetch(
    `${MUSIC_ORIGIN}/youtubei/v1/${endpoint}?prettyPrint=false`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Youtube-Client-Name": "67",
        "X-Youtube-Client-Version": WEB_REMIX_VERSION
      },
      body: JSON.stringify({
        context: { client: { clientName: "WEB_REMIX", clientVersion: WEB_REMIX_VERSION, hl: "en", gl: "US" }, user: {} }
      })
    },
    identity
  );
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}
function renderers(root, key, out = []) {
  if (Array.isArray(root)) for (const item of root) renderers(item, key, out);
  else if (root && typeof root === "object") {
    for (const [k, v] of Object.entries(root)) {
      if (k === key && v && typeof v === "object" && !Array.isArray(v)) out.push(v);
      else renderers(v, key, out);
    }
  }
  return out;
}
function findString(root, key) {
  if (Array.isArray(root)) {
    for (const item of root) {
      const found = findString(item, key);
      if (found) return found;
    }
  } else if (root && typeof root === "object") {
    for (const [k, v] of Object.entries(root)) {
      if (k === key && typeof v === "string" && v) return v;
      const found = findString(v, key);
      if (found) return found;
    }
  }
  return null;
}
function text2(node) {
  const n = node;
  if (n?.runs) return n.runs.map((r) => r.text ?? "").join("");
  return n?.simpleText ?? "";
}
function photo(item) {
  const thumbnails = item.accountPhoto?.thumbnails;
  return thumbnails?.at(-1)?.url ?? null;
}
function channelId(authUser, pageId) {
  return `${authUser}:${pageId ?? "own"}`;
}
function parseChannels(root, authUser) {
  const channels = [];
  for (const item of renderers(root, "accountItem")) {
    const name = text2(item.accountName);
    if (!name) continue;
    const pageId = findString(item, "pageId");
    const handle = text2(item.channelHandle) || text2(item.accountByline) || null;
    const id = channelId(authUser, pageId);
    if (channels.some((c) => c.id === id)) continue;
    channels.push({
      id,
      name,
      handle,
      avatarUrl: photo(item),
      brand: pageId !== null,
      authUser,
      pageId,
      selectedOnWeb: item.isSelected === true
    });
  }
  return channels;
}
var problem = null;
function describeEmpty(endpoint, body) {
  const services = body?.responseContext?.serviceTrackingParams ?? [];
  const loggedIn = services.flatMap((service) => service.params ?? []).find((param) => param.key === "logged_in")?.value;
  if (loggedIn === "0") return `${endpoint}: YouTube answered as if signed out (the session wasn't accepted)`;
  const keys = body && typeof body === "object" ? Object.keys(body).join(", ") : typeof body;
  return `${endpoint}: no account in the answer (${keys})`;
}
async function readLogin(authUser) {
  const identity = { authUser, pageId: null };
  let header;
  try {
    const menu = await musicApi("account/account_menu", identity);
    header = renderers(menu, "activeAccountHeaderRenderer")[0];
    if (!header) return { account: null, why: describeEmpty("account_menu", menu) };
  } catch (error) {
    return { account: null, why: `account_menu: ${error instanceof Error ? error.message : String(error)}` };
  }
  const name = text2(header.accountName) || "YouTube Music";
  const email = text2(header.email) || null;
  const handle = text2(header.channelHandle) || null;
  const avatarUrl = photo(header);
  let channels = [];
  try {
    channels = parseChannels(await musicApi("account/accounts_list", identity), authUser);
  } catch {
  }
  if (!channels.length) {
    channels = [
      { id: channelId(authUser, null), name, handle: handle ?? email, avatarUrl, brand: false, authUser, pageId: null, selectedOnWeb: true }
    ];
  }
  return { account: { authUser, name, email, avatarUrl, channels }, why: null };
}
async function webSessionIndex() {
  try {
    const response = await signedFetch(`${MUSIC_ORIGIN}/`, { headers: { Accept: "text/html" } }, { authUser: "0", pageId: null });
    const html = await response.text();
    return /"SESSION_INDEX":"?(\d+)/.exec(html)?.[1] ?? null;
  } catch {
    return null;
  }
}
async function readAccounts() {
  problem = null;
  const [results, webIndex] = await Promise.all([
    Promise.all(Array.from({ length: MAX_LOGINS }, (_, i) => readLogin(String(i)))),
    webSessionIndex()
  ]);
  const list = [];
  const seen = /* @__PURE__ */ new Set();
  for (const { account: account2 } of results) {
    if (!account2) continue;
    const key = account2.email ?? `${account2.name}|${account2.channels.map((c) => c.id.split(":")[1]).join(",")}`;
    if (seen.has(key)) continue;
    seen.add(key);
    list.push(account2);
  }
  if (!list.length) {
    problem = results[Number(webIndex ?? 0)]?.why ?? results[0]?.why ?? "no signed-in Google account found";
    console.warn(`BitChord: no YouTube account found: ${problem}`);
  }
  return { list, webIndex };
}
var cache = null;
var reading = null;
async function accounts(refresh) {
  if (!refresh && cache && Date.now() - cache.at < ACCOUNTS_TTL_MS) return cache;
  reading ??= readAccounts().then((read) => {
    cache = { ...read, at: Date.now() };
    return read;
  }).finally(() => reading = null);
  return reading;
}
function invalidateAccounts() {
  cache = null;
}
function isSessionCookie2(cookie) {
  return SESSION_COOKIES.has(cookie.name) && /(^|\.)youtube\.com$/.test(cookie.domain.replace(/^\./, ""));
}
function chooseChannel({ list, webIndex }, selectedId) {
  const all = list.flatMap((a) => a.channels);
  const web = list.find((a) => a.authUser === webIndex) ?? list[0];
  return all.find((c) => c.id === selectedId) ?? web?.channels.find((c) => c.selectedOnWeb) ?? web?.channels[0] ?? null;
}
function publicChannel({ id, name, handle, avatarUrl, brand }) {
  return { id, name, handle, avatarUrl, brand };
}
async function authState2(refresh = false) {
  const prefs2 = await loadPrefs();
  const browserSignedIn = await signingSecret() !== null;
  if (!browserSignedIn || !prefs2.connected) {
    return { browserSignedIn, connected: prefs2.connected, signedIn: false, accounts: [], active: null, problem: null };
  }
  const read = await accounts(refresh);
  const { list } = read;
  const active = chooseChannel(read, prefs2.selectedChannelId);
  return {
    browserSignedIn,
    connected: true,
    signedIn: active !== null,
    problem: active ? null : problem,
    accounts: list.map((a) => ({ ...a, channels: a.channels.map(publicChannel) })),
    active: active && { ...publicChannel(active), authUser: active.authUser }
  };
}
async function activeIdentity() {
  const prefs2 = await loadPrefs();
  if (!prefs2.connected || await signingSecret() === null) return null;
  const active = chooseChannel(await accounts(false), prefs2.selectedChannelId);
  return active && { authUser: active.authUser, pageId: active.pageId };
}
async function selectChannel(id) {
  const { list } = await accounts(false);
  if (!list.some((a) => a.channels.some((c) => c.id === id))) throw new Error(`No channel ${id} in this browser`);
  await savePrefs({ selectedChannelId: id });
  return authState2();
}
async function setConnected2(connected) {
  await savePrefs({ connected });
  return authState2(connected);
}

// ../extension/lib/ytFetch.ts
var ALLOWED = [/^https:\/\/www\.youtube\.com\/api\/jnn\//];
var ALLOWED_SIGNED = [/^https:\/\/(music|www)\.youtube\.com\/youtubei\/v1\//];
var STATS = /^https:\/\/(s|music|www)\.youtube\.com\/api\/stats\/(playback|watchtime|atr)(\?|$)/;
var MUSIC_ORIGIN2 = "https://music.youtube.com";
var IDENTITY_HEADERS = ["authorization", "cookie", "x-goog-authuser", "x-goog-pageid", "x-origin", "origin", "referer"];
var ruleReady2 = null;
function toBytes(base64) {
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
}
function toBase642(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 32768) binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(binary);
}
function forbidden(url) {
  const { origin, pathname } = new URL(url);
  return Object.assign(new Error(`yt.fetch doesn't serve ${origin}${pathname}`), { code: "forbidden" });
}
async function ytFetch(request) {
  if (request.auth) return signedYtFetch(request);
  if (!ALLOWED.some((pattern) => pattern.test(request.url))) throw forbidden(request.url);
  ruleReady2 ??= installExtensionFetchRule().catch((error) => {
    ruleReady2 = null;
    throw error;
  });
  await ruleReady2;
  const body = request.body === void 0 ? void 0 : request.bodyEncoding === "base64" ? toBytes(request.body) : request.body;
  const response = await fetch(request.url, {
    method: request.method ?? "GET",
    headers: request.headers ?? {},
    body,
    credentials: "omit"
  });
  return serialise(response);
}
async function signedYtFetch(request) {
  const stats = STATS.test(request.url) && (request.method ?? "GET") === "GET";
  if (!stats && !ALLOWED_SIGNED.some((pattern) => pattern.test(request.url))) throw forbidden(request.url);
  const identity = await activeIdentity();
  if (!identity) throw new SignedOutError("Not signed in to YouTube Music.");
  const headers = {};
  for (const [key, value] of Object.entries(request.headers ?? {})) {
    if (!IDENTITY_HEADERS.includes(key.toLowerCase())) headers[key] = value;
  }
  const body = request.body === void 0 ? void 0 : request.bodyEncoding === "base64" ? toBytes(request.body) : request.body;
  const response = await signedFetch(
    request.url,
    { method: request.method ?? "GET", headers, body },
    identity,
    // A stats ping is signed for YouTube Music, whichever host it goes to, as the web client's are.
    stats ? MUSIC_ORIGIN2 : void 0
  );
  return serialise(response);
}
async function serialise(response) {
  const headers = {};
  response.headers.forEach((value, key) => headers[key] = value);
  const type = response.headers.get("content-type") ?? "";
  const textual = /json|text|javascript|xml/.test(type);
  return {
    status: response.status,
    headers,
    url: response.url,
    bodyEncoding: textual ? "text" : "base64",
    body: textual ? await response.text() : toBase642(new Uint8Array(await response.arrayBuffer()))
  };
}

// ../extension/lib/dispatch.ts
function failure(id, error) {
  const known = error.code;
  const code = error instanceof SpotifyAuthError ? "unauthenticated" : known === "forbidden" || known === "unauthenticated" || known === "permission" ? known : error instanceof TypeError ? "network" : "internal";
  return errorResponse(id, code, error instanceof Error ? error.message : String(error));
}
// Local BitChord v2.2. Start translation only on demand, off the UI thread.
// Fixed destination for on-demand translation. No credentials, playback IDs or account data.
const bc25Requests=new Map();
async function bc25Fetch({id,target,mode,text}={}){
 if(typeof id!=="string"||!/^[a-z0-9-]{8,64}$/i.test(id)||bc25Requests.has(id)||
    !["translation","romanization"].includes(mode)||typeof text!=="string"||!text.trim()||
    text.length>3500||typeof target!=="string"||!/^[a-z]{2,3}(?:-[A-Za-z]{2,4})?$/.test(target))
    return {error:"bad request"};
 if(bc25Requests.size>=6)return {error:"limited"};
 const ctrl=new AbortController();
 bc25Requests.set(id,ctrl);
 const timer=setTimeout(()=>ctrl.abort(),12000);
 try {
   const body=new URLSearchParams({client:"dict-chrome-ex",sl:"auto",tl:target,dt:mode==="translation"?"t":"rm",q:text});
   const response=await fetch("https://translate.googleapis.com/translate_a/single",{method:"POST",body,signal:ctrl.signal,credentials:"omit",redirect:"error",headers:{Accept:"application/json"}});
   if(!response.ok){await response.body?.cancel();return {error:[403,429].includes(response.status)?"limited":"network"}}
   const data=await response.json();
   if(!Array.isArray(data?.[0])||typeof data[2]!=="string"||!data[2].trim())return {error:"invalid"};
   const index=mode==="translation"?0:3;
   const value=data[0].map(p=>typeof p?.[index]==="string"?p[index]:"").join("");
   return value.trim()&&value.length<=30000?{text:value,source:data[2]}:{error:"invalid"};
 }catch{return {error:"network"}}
 finally{clearTimeout(timer);bc25Requests.delete(id)}
}
function bc25Cancel({id}={}){bc25Requests.get(id)?.abort();return true}
let bcLocalThread=null,bcLocalIdle=null,bcLocalId=0;
const bcLocalPending=new Map();
function bcDisposeLocal(thread){
 if(thread!==bcLocalThread)return;
 bcLocalThread=null;
 clearTimeout(bcLocalIdle);
 for(const job of bcLocalPending.values()){clearTimeout(job.timer);job.reject(Error('translation unavailable'))}
 bcLocalPending.clear();
 void thread.terminate().catch(()=>{});
}
function bcTakeLocal(){
 if(bcLocalThread)return bcLocalThread;
 const file=require('node:path').join(process.resourcesPath,'bc-lyrics-v25','engine.cjs');
 const thread=bcLocalThread=new (require('node:worker_threads').Worker)(file,{execArgv:[]});
 thread.once('error',()=>bcDisposeLocal(thread));
 thread.once('exit',()=>bcDisposeLocal(thread));
 thread.on('message',({id,lines})=>{
   if(thread!==bcLocalThread)return;
   const job=bcLocalPending.get(id);
   if(!job)return;
   bcLocalPending.delete(id);clearTimeout(job.timer);
   if(Array.isArray(lines))job.resolve(lines);
   else job.reject(Error('translation failed'));
   if(!bcLocalPending.size){
     bcLocalIdle=setTimeout(()=>bcDisposeLocal(thread),60000);
     bcLocalIdle.unref();
   }
 });
 return thread;
}
function bcTranslateLocal({lang,texts,target="en"}={}){
 if(!(target==="pt"&&["en","fr","es"].includes(lang)||target==="en"&&["fr","es"].includes(lang))||!Array.isArray(texts)||!texts.length||texts.length>10||
    !texts.every(line=>typeof line==='string'&&line.trim()&&line.length<=1500)||bcLocalPending.size>=10)
   throw Error('invalid translation request');
 clearTimeout(bcLocalIdle);
 const thread=bcTakeLocal(),id=++bcLocalId;
 return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>bcDisposeLocal(thread),25000);
   bcLocalPending.set(id,{resolve,reject,timer});
   thread.postMessage({id,lang,texts,target});
 });
}
function createDispatcher(host2) {
  const { broadcast: broadcast2 } = host2;
  return async function handle(request) {
    if (request.protocol !== BRIDGE_PROTOCOL) {
      return errorResponse(
        request.id,
        "protocol",
        `The page speaks bridge protocol ${request.protocol}; this extension speaks ${BRIDGE_PROTOCOL}. Update whichever is older.`
      );
    }
    try {
      switch (request.method) {
        case "ping":
          return okResponse(request.id, {
            version: host2.version,
            protocol: BRIDGE_PROTOCOL,
            browser: host2.browser,
            capabilities: host2.capabilities
          });
        case "yt.fetch":
          return okResponse(request.id, await ytFetch(request.params));
        case "yt.authState":
          return okResponse(
            request.id,
            await authState2(request.params.refresh === true)
          );
        case "yt.selectChannel": {
          const state = await selectChannel(request.params.channelId);
          broadcast2({ event: "yt.authState", data: state });
          return okResponse(request.id, state);
        }
        case "yt.setConnected": {
          const state = await setConnected2(request.params.connected === true);
          broadcast2({ event: "yt.authState", data: state });
          return okResponse(request.id, state);
        }
        case "lyrics.translate25": return okResponse(request.id, await bc25Fetch(request.params));
        case "lyrics.cancel25": return okResponse(request.id, bc25Cancel(request.params));
        case "lyrics.translateLocal": return okResponse(request.id, await bcTranslateLocal(request.params));
        case "lyrics.fetch":
          return okResponse(request.id, await lyricsFetch(request.params));
        case "lyrics.permissions":
          return okResponse(request.id, {
            granted: await grantedOrigins(request.params.origins ?? [])
          });
        case "lyrics.requestPermissions":
          await requestOrigins(request.params.origins ?? []);
          return okResponse(request.id, {});
        case "spotify.authState": {
          if (request.params.refresh) invalidateSession();
          return okResponse(request.id, await authState());
        }
        case "spotify.setConnected": {
          const state = await setConnected(request.params.connected === true);
          broadcast2({ event: "spotify.authState", data: state });
          return okResponse(request.id, state);
        }
        case "spotify.signIn":
          await browser.tabs.create({ url: "https://accounts.spotify.com/login?continue=https%3A%2F%2Fopen.spotify.com%2F" });
          return okResponse(request.id, {});
        case "spotify.playlists": {
          const { offset } = request.params;
          return okResponse(request.id, await playlists(offset ?? 0));
        }
        case "spotify.tracks": {
          const { playlistId, offset } = request.params;
          return okResponse(request.id, await tracks(playlistId, offset ?? 0));
        }
        case "spotify.playlist":
          return okResponse(
            request.id,
            await playlistInfo(request.params.playlistId)
          );
        case "spotify.searchTracks":
          return okResponse(
            request.id,
            await searchTracks(request.params.query)
          );
        case "spotify.canvas":
          return okResponse(request.id, {
            url: await canvas(request.params.trackId)
          });
        case "discord.state":
          return okResponse(request.id, await discordState());
        case "discord.connect":
          if (!AVAILABLE) return errorResponse(request.id, "unsupported", "This build leaves Discord out.");
          await openConnectPage();
          return okResponse(request.id, {});
        case "discord.disconnect":
          return okResponse(request.id, await disconnect());
        case "discord.setEnabled":
          return okResponse(
            request.id,
            await setEnabled(request.params.enabled === true)
          );
        case "discord.presence": {
          const { track, options } = request.params;
          await setPresence(track, options);
          return okResponse(request.id, {});
        }
        default:
          return errorResponse(request.id, "unsupported", `${request.method} isn't available in this version of the extension.`);
      }
    } catch (error) {
      return failure(request.id, error);
    }
  };
}
function createCookieWatcher(broadcast2) {
  let cookieTimer;
  let spotifyCookieTimer;
  return (cookie) => {
    if (isSessionCookie(cookie)) {
      invalidateSession();
      clearTimeout(spotifyCookieTimer);
      spotifyCookieTimer = setTimeout(() => {
        authState().then((data) => broadcast2({ event: "spotify.authState", data })).catch((error) => console.warn("BitChord: reading the Spotify session failed", error));
      }, 1e3);
      return;
    }
    if (!isSessionCookie2(cookie)) return;
    invalidateAccounts();
    clearTimeout(cookieTimer);
    cookieTimer = setTimeout(() => {
      authState2(true).then((data) => broadcast2({ event: "yt.authState", data })).catch((error) => console.warn("BitChord: reading the YouTube session failed", error));
    }, 1e3);
  };
}

// src/memory.ts
var import_electron2 = require("electron");
var import_node_child_process = require("node:child_process");
var import_node_path3 = require("node:path");
function releaseMemoryWhileHidden(window2) {
  let hidden=false, trimTimer=null,lastTrim=0;
  const away = () => {
    if (hidden) return;
    hidden = true;
    window2.webContents.setBackgroundThrottling(true);
    if(Date.now()-lastTrim>180000)trimTimer=setTimeout(()=>{if(hidden&&!window2.isDestroyed()){lastTrim=Date.now();trimWorkingSets()}},45000);
  };
  const back=()=>{clearTimeout(trimTimer);hidden=false;
    window2.webContents.setBackgroundThrottling(false);
  };
  window2.once("closed",()=>clearTimeout(trimTimer));window2.on("minimize", away);
  window2.on("hide", away);
  window2.on("restore", back);
  window2.on("show", back);
}
function trimWorkingSets() {
  if (process.platform !== "win32") return;
  const pids = import_electron2.app.getAppMetrics().map(({ pid }) => pid);
  if (pids.length === 0) return;
  const script = `foreach ($id in ${pids.join(",")}) { $p = Get-Process -Id $id -ErrorAction SilentlyContinue; if ($p) { $p.MaxWorkingSet = $p.MaxWorkingSet } }`;
  const powershell = (0, import_node_path3.join)(process.env.SystemRoot ?? "C:\\Windows", "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
  (0, import_node_child_process.execFile)(powershell, ["-NoProfile", "-NonInteractive", "-Command", script], { windowsHide: true }, (error) => {
    if (error) console.warn("BitChord: trimming memory failed", error);
  });
}

// src/tray.ts
var import_electron3 = require("electron");
var import_node_path4 = require("node:path");
var DEFAULTS = { closeToTray: true };
var store = null;
function settingsStore() {
  store ??= new FileStorage((0, import_node_path4.join)(import_electron3.app.getPath("userData"), "bitchord-desktop.json"));
  return store;
}
async function desktopSettings() {
  const stored = (await settingsStore().get("settings")).settings;
  return { ...DEFAULTS, ...stored };
}
var current = { ...DEFAULTS };
var settingsNow = () => current;
function flushDesktopSettings() {
  store?.flush();
}
var tray = null;
var quitting = false;
var letGo = () => {
  quitting = true;
};
import_electron3.app.on("before-quit", letGo);
import_electron3.app.whenReady().then(() => import_electron3.powerMonitor.on("shutdown", letGo));
var onSessionEnd = letGo;
var trayImage = () => import_electron3.nativeImage.createFromPath((0, import_node_path4.join)(__dirname, "..", "build", "tray.png"));
function showWindow(window2, create) {
  if (!window2 || window2.isDestroyed()) return create();
  if (window2.isMinimized()) window2.restore();
  window2.show();
  window2.focus();
}
function buildTray(getWindow, create) {
  const icon = new import_electron3.Tray(trayImage());
  icon.setToolTip("BitChord");
  icon.setContextMenu(
    import_electron3.Menu.buildFromTemplate([
      { label: "Show BitChord", click: () => showWindow(getWindow(), create) },
      { type: "separator" },
      { label: "Quit BitChord", click: () => import_electron3.app.quit() }
    ])
  );
  icon.on("click", () => showWindow(getWindow(), create));
  return icon;
}
function syncTray(getWindow, create) {
  if (current.closeToTray && !tray) tray = buildTray(getWindow, create);
  if (!current.closeToTray && tray) {
    tray.destroy();
    tray = null;
  }
}
async function setUpTray(getWindow, create) {
  current = await desktopSettings();
  syncTray(getWindow, create);
  return async (change) => {
    current = { ...current, ...typeof change.closeToTray === "boolean" && { closeToTray: change.closeToTray } };
    await settingsStore().set({ settings: current });
    syncTray(getWindow, create);
    return current;
  };
}
function closeToTray(window2, event) {
  if (quitting || !current.closeToTray || !tray) return;
  event.preventDefault();
  window2.hide();
  void (async () => {
    const seen = (await settingsStore().get("trayHintShown")).trayHintShown === true;
    if (seen || process.platform !== "win32" || !tray) return;
    tray.displayBalloon({
      iconType: "info",
      title: "BitChord is still running",
      content: "Music keeps playing. Click the tray icon to bring BitChord back, or right-click it to quit."
    });
    await settingsStore().set({ trayHintShown: true });
  })();
}

// src/windows.ts
var import_electron4 = require("electron");
var IN_APP_HOSTS = [
  /(^|\.)google\.com$/,
  /(^|\.)youtube\.com$/,
  /(^|\.)gstatic\.com$/,
  /^accounts\.spotify\.com$/,
  /^open\.spotify\.com$/,
  /^(www\.)?spotify\.com$/,
  /^(www\.)?discord\.com$/
];
function opensInApp(url) {
  try {
    const { protocol: protocol2, hostname } = new URL(url);
    return protocol2 === "https:" && IN_APP_HOSTS.some((host2) => host2.test(hostname));
  } catch {
    return false;
  }
}
function openExternally(url) {
  try {
    const { protocol: protocol2 } = new URL(url);
    if (protocol2 === "https:" || protocol2 === "http:" || protocol2 === "mailto:") void import_electron4.shell.openExternal(url);
  } catch {
  }
}
var FINISHED = [
  {
    start: /^https:\/\/accounts\.google\.com\//,
    landed: /^https:\/\/(music|www)\.youtube\.com\//,
    cookie: { url: "https://music.youtube.com/", name: "SAPISID" }
  },
  {
    start: /^https:\/\/accounts\.spotify\.com\//,
    landed: /^https:\/\/open\.spotify\.com\//,
    cookie: { url: "https://open.spotify.com/", name: "sp_dc" }
  }
];
var windows = /* @__PURE__ */ new Map();
var electronUserAgent = import_electron4.app.userAgentFallback;
var isGoogle = (url) => {
  try {
    return /(^|\.)google\.com$/.test(new URL(url).hostname);
  } catch {
    return false;
  }
};
function openBrowserWindow(url, parent) {
  const win = new import_electron4.BrowserWindow({
    width: 520,
    height: 760,
    title: "BitChord",
    autoHideMenuBar: true,
    ...parent && !parent.isDestroyed() ? { parent } : {},
    webPreferences: {
      session: import_electron4.session.defaultSession,
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  if (electronUserAgent && isGoogle(url)) win.webContents.setUserAgent(electronUserAgent);
  const id = win.webContents.id;
  windows.set(id, win);
  win.on("closed", () => windows.delete(id));
  win.webContents.setWindowOpenHandler(({ url: next }) => {
    if (opensInApp(next)) void win.loadURL(next);
    else openExternally(next);
    return { action: "deny" };
  });
  const finish = FINISHED.find((f) => f.start.test(url));
  if (finish) {
    win.webContents.on("did-navigate", async (_event, landedOn) => {
      if (!finish.landed.test(landedOn)) return;
      const [cookie] = await import_electron4.session.defaultSession.cookies.get(finish.cookie).catch(() => []);
      if (cookie && !win.isDestroyed()) win.close();
    });
  }
  void win.loadURL(url);
  return win;
}
function browserWindows() {
  return [...windows.entries()].filter(([, win]) => !win.isDestroyed()).map(([id, win]) => ({ id, url: win.webContents.getURL() }));
}
function closeBrowserWindow(id) {
  const win = windows.get(id);
  if (win && !win.isDestroyed()) win.close();
}

// src/main.ts
var APP_SCHEME = "app";
var APP_ORIGIN = `${APP_SCHEME}://bitchord`;
var DEV_ORIGIN = "http://localhost:5173";
var DEV = process.argv.includes("--dev");
var PAGE_ORIGIN = DEV ? DEV_ORIGIN : APP_ORIGIN;
var RENDERER_DIR = (0, import_node_path5.join)(__dirname, "..", "renderer");
import_electron5.protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_SCHEME,
    privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true, codeCache: true }
  }
]);
import_electron5.app.userAgentFallback = chromeUserAgent();
if(process.platform==="win32")import_electron5.app.commandLine.appendSwitch("disable-direct-composition");
import_electron5.app.commandLine.appendSwitch("disable-backgrounding-occluded-windows");
import_electron5.app.commandLine.appendSwitch("disable-background-timer-throttling");
import_electron5.app.commandLine.appendSwitch("js-flags", "--expose-gc");
if (!import_electron5.app.requestSingleInstanceLock()) import_electron5.app.quit();
var mainWindow = null;
function serveRenderer() {
  import_electron5.protocol.handle(APP_SCHEME, (request) => {
    const { pathname } = new URL(request.url);
    let decoded;try{decoded=decodeURIComponent(pathname)}catch{return new Response("Invalid path",{status:400})} if(decoded.includes("\0"))return new Response("Invalid path",{status:400});const relative=(0,import_node_path5.normalize)(decoded).replace(/^[\\/]+/, "");
    let file = (0, import_node_path5.join)(RENDERER_DIR, relative);
    if (!file.startsWith(RENDERER_DIR + import_node_path5.sep) || !(0, import_node_fs2.existsSync)(file) || (0, import_node_fs2.statSync)(file).isDirectory()) {
      file = (0, import_node_path5.join)(RENDERER_DIR, "index.html");
    }
    return import_electron5.net.fetch((0, import_node_url.pathToFileURL)(file).toString(), { bypassCustomProtocolHandlers: true });
  });
}
var appHost = () => new URL(PAGE_ORIGIN).hostname;
function originOf(url) {
  try {
    const { protocol: protocol2, host: host2 } = new URL(url ?? "");
    return `${protocol2}//${host2}`;
  } catch {
    return null;
  }
}
var PARTY_PATH = /^\/(api\/(time|parties|presence|stats\/live)|ws\/parties)(\/|$)/;
function isPartyRequest(request) {
  if (request.own || request.initiator !== appHost()) return false;
  try {
    return PARTY_PATH.test(new URL(request.url).pathname);
  } catch {
    return false;
  }
}
var LYRIC_HOSTS = new Set(LYRIC_ORIGINS);
function isLyricRequest(request) {
  if (request.own || request.initiator !== appHost()) return false;
  try {
    return LYRIC_HOSTS.has(new URL(request.url).origin);
  } catch {
    return false;
  }
}
function deleteHeader(headers, name) {
  for (const key of Object.keys(headers)) if (key.toLowerCase() === name) delete headers[key];
}
function installHeaderRules() {
  installEngine(import_electron5.session.defaultSession, {
    isAppContents: (id) => id !== void 0 && mainWindow !== null && !mainWindow.isDestroyed() && mainWindow.webContents.id === id,
    appHost,
    // The party server accepts the browser origins it lists and native
    // clients, which send no Origin. The desktop app is the latter, as the
    // Android app is; its replies then get the CORS headers the page needs.
    extraRequestHeaders(request, headers) {
      if (isPartyRequest(request)) deleteHeader(headers, "origin");
    },
    extraResponseHeaders(request, headers) {
      if (isLyricRequest(request)) {
        deleteHeader(headers, "access-control-allow-origin");
        headers["Access-Control-Allow-Origin"] = ["*"];
        return;
      }
      if (!isPartyRequest(request) || request.resourceType === "webSocket") return;
      deleteHeader(headers, "access-control-allow-origin");
      headers["Access-Control-Allow-Origin"] = ["*"];
      headers["Access-Control-Allow-Methods"] = ["GET, POST, OPTIONS"];
      headers["Access-Control-Allow-Headers"] = ["Content-Type, Authorization"];
    }
  });
  void installRules([APP_ORIGIN, DEV_ORIGIN]);
}
var CAPABILITIES = ["yt", "yt.auth", "yt.stats", "lyrics", "spotify", ...AVAILABLE ? ["discord"] : []];
function broadcast(event) {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send("bitchord-bridge:event", event);
}
var dispatch = createDispatcher({
  version: "0.4.4",
  browser: "chromium",
  capabilities: CAPABILITIES,
  broadcast
});
function fromPage(event) {
  if (!mainWindow || event.sender !== mainWindow.webContents) return false;
  return originOf(event.senderFrame?.url) === PAGE_ORIGIN;
}
// Small desktop fallback, scoped to this userData directory.
function bcProfilePath(){
 return require('node:path').join(import_electron5.app.getPath('userData'),'bitchord-profile.json');
}
function bcReadProfile(){
 try{
   const value=JSON.parse(require('node:fs').readFileSync(bcProfilePath(),'utf8'));
   if(value?.schema===1 && value.completed===true && typeof value.nickname==='string' && value.nickname.length<=40)
     return {completed:true,nickname:value.nickname};
 }catch{}
 return null;
}
function bcSaveProfile(nickname){
 if(typeof nickname!=='string'||nickname.length>40)return false;
 const fs=require('node:fs'), file=bcProfilePath(), next=file+'.next';
 if(bcReadProfile()?.nickname===nickname)return true;
 try{
   fs.writeFileSync(next,JSON.stringify({schema:1,completed:true,nickname}),{encoding:'utf8',mode:0o600});
   fs.renameSync(next,file);
   return true;
 }catch{ return false }
}
function bcServeProfile(){
 const ipc=import_electron5.ipcMain;
 ipc.on('bitchord:profile:read',event=>{
   event.returnValue=fromPage(event)&&event.senderFrame===event.sender.mainFrame?bcReadProfile():null;
 });
 ipc.handle('bitchord:profile:save',(event,nickname)=>
   fromPage(event)&&event.senderFrame===event.sender.mainFrame&&bcSaveProfile(nickname)
 );
}
function bcSetupSnapshots(){
 const ipc=import_electron5.ipcMain,fs=require('node:fs'),path=require('node:path');
 const dir=path.join(import_electron5.app.getPath("userData"),"BitChord Backups");
 const allowed=new Set(["player","audio24","taste24","lyrics","translation25","display26","player27"].map(t=>"bitchord:"+t));
 function valid(k,x){
  if(!allowed.has(k)||typeof x!=="string"||x.length>240000)return false;
  if(k==="bitchord:translation25")return /^[a-z]{2,3}(-[A-Za-z]+)?$/.test(x);
  try{const p=JSON.parse(x);return !!p&&typeof p==="object"&&!Array.isArray(p)}catch{return false}
 }
 const ok=event=>fromPage(event)&&event.senderFrame===event.sender.mainFrame;
 const file=n=>path.join(dir,"settings-"+n+".json");
 function load(){
  for(let i=0;i<3;i++)try{
   const data=JSON.parse(fs.readFileSync(file(i),"utf8"));
   if(data.version===1&&Object.entries(data.values).every(([k,v])=>valid(k,v)))return data
  }catch{}
  return {values:{},version:1}
 }
 let previous=load();
 ipc.on('bitchord:restore27',e=>{e.returnValue=ok(e)?previous.values:null});
 ipc.handle('bitchord:save27',(e,values)=>{
  if(!ok(e)||!values||!Object.entries(values).every(([k,v])=>valid(k,v)))return false;
  const snapshot={version:1,values:{...previous.values,...values},date:Date.now()};
  if(JSON.stringify(snapshot.values)===JSON.stringify(previous.values))return true;
  try{
   fs.mkdirSync(dir,{recursive:true});
   const temp=file(0)+".tmp";fs.writeFileSync(temp,JSON.stringify(snapshot));
   if(fs.existsSync(file(1)))fs.copyFileSync(file(1),file(2));
   if(fs.existsSync(file(0)))fs.copyFileSync(file(0),file(1));
   fs.renameSync(temp,file(0));previous=snapshot;return true
  }catch{return false}
 })
}

function serveBridge(){bcServeProfile();bcSetupSnapshots();
  import_electron5.ipcMain.handle("bitchord-bridge:call", async (event, message) => {
    if (!isBridgeRequest(message)) return null;
    if (!fromPage(event)) return errorResponse(message.id, "forbidden", "Only the BitChord page may use the bridge.");
    return dispatch(message).catch((error) => errorResponse(message.id, "internal", String(error)));
  });
  const onCookie = createCookieWatcher(broadcast);
  browser.cookies.onChanged.addListener(({ cookie }) => onCookie(cookie));
  onDiscordState((data) => broadcast({ event: "discord.state", data }));
  extensionStorage().onChanged((changes) => {
    if (!Object.keys(changes).some((key) => key.startsWith("discord."))) return;
    void discordState().then((data) => broadcast({ event: "discord.state", data }));
  });
  setTabsHost({
    async open(url) {
      return openBrowserWindow(url, mainWindow).webContents.id;
    },
    list: browserWindows,
    close: closeBrowserWindow,
    async openExtensionPage(path2) {
      if (path2.startsWith("/discord.html")) {
        connectFromTab(() => {
        }).catch((error) => console.warn("BitChord: connecting Discord failed", error));
        return;
      }
      console.warn(`BitChord: no desktop page for ${EXTENSION_ORIGIN}${path2}`);
    }
  });
}
function createMainWindow() {
  mainWindow = new import_electron5.BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 760,
    minHeight: 560,
    title: "BitChord v2.7.2",
    show: false,
    backgroundColor: "#000000",
    autoHideMenuBar: true,
    icon: (0, import_node_path5.join)(__dirname, "..", "build", "icon.png"),
    webPreferences: {
      preload: (0, import_node_path5.join)(__dirname, "preload.cjs"),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      // Playback keeps going, and its timers keep their pace, while minimised.
      backgroundThrottling: false,
      autoplayPolicy: "no-user-gesture-required"
    }
  });
  mainWindow.once("ready-to-show", () => mainWindow?.show());
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (opensInApp(url)) openBrowserWindow(url, mainWindow);
    else openExternally(url);
    return { action: "deny" };
  });
  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (originOf(url) === PAGE_ORIGIN) return;
    event.preventDefault();
    if (opensInApp(url)) openBrowserWindow(url, mainWindow);
    else openExternally(url);
  });
  mainWindow.on("close", (event) => mainWindow && closeToTray(mainWindow, event));
  mainWindow.on("session-end", onSessionEnd);
  releaseMemoryWhileHidden(mainWindow);
  mainWindow.on("closed", () => {
    mainWindow = null;
    allPagesClosed();
    for (const { id } of browserWindows()) closeBrowserWindow(id);
  });
  void mainWindow.loadURL(`${PAGE_ORIGIN}/`);
  if (DEV) mainWindow.webContents.openDevTools({ mode: "detach" });
}
function showMainWindow() {
  if (!mainWindow) return createMainWindow();
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
}
import_electron5.app.on("second-instance", showMainWindow);
async function serveDesktopSettings() {
  const update = await setUpTray(() => mainWindow, createMainWindow);
  import_electron5.ipcMain.handle("bitchord-desktop:settings", (event) => fromPage(event) ? settingsNow() : null);
  import_electron5.ipcMain.handle(
    "bitchord-desktop:set-settings",
    (event, change) => fromPage(event) && change && typeof change === "object" ? update(change) : null
  );
}
import_electron5.app.whenReady().then(async () => {
  serveRenderer();
  installHeaderRules();
  serveBridge();
  await serveDesktopSettings();
  createMainWindow();
  import_electron5.app.on("activate", showMainWindow);
});
import_electron5.app.on("window-all-closed", () => {
  if (process.platform !== "darwin") import_electron5.app.quit();
});
import_electron5.app.on("before-quit", () => {
  extensionStorage().flush();
  flushDesktopSettings();
});
//# sourceMappingURL=main.cjs.map
