const key = "bitchord:player27",
  listeners = new Set(),
  defaults = {
    spatial: false,
    width: 35,
    phones: false,
    device: "",
    deviceName: "",
    music: false,
    upgrade: true,
    shuffle: true,
    fast: true,
    original: {},
  };
let prefs = defaults;
try {
  const x = JSON.parse(localStorage.getItem(key));
  if (x && typeof x === "object")
    prefs = { ...defaults, ...x, original: x.original || {} };
} catch {}
let state = {
    ...prefs,
    devices: [],
    route: "System default",
    rate: null,
    status: "",
  },
  decks = [],
  context = null,
  effects = null,
  routeSeq = 0;
function publish(change) {
  state = { ...state, ...change };
  listeners.forEach((f) => f());
}
function set(change) {
  prefs = { ...prefs, ...change };
  try {
    localStorage.setItem(key, JSON.stringify(prefs));
  } catch {}
  publish(change);
  effects?.();
  if ("device" in change) void route();
}
async function route() {
  const n = ++routeSeq;
  const list =
    (await navigator.mediaDevices?.enumerateDevices?.().catch(() => [])) || [];
  if (n !== routeSeq) return;
  const devices = list
    .filter(
      (d) => d.kind === "audiooutput" && d.deviceId && d.deviceId !== "default",
    )
    .map((d, i) => ({ id: d.deviceId, name: d.label || "Output " + (i + 1) }));
  const chosen = devices.find((d) => d.id === prefs.device),
    id = chosen?.id || "";
  const targets = context ? [context] : decks.map((d) => d.audio);
  let status =
    !chosen && prefs.device
      ? "Preferred device disconnected. Using the system default."
      : "";
  try {
    for (const t of targets) {
      if (n !== routeSeq) return;
      if (!t.setSinkId) {
        if (id) throw Error();
        continue;
      }
      if ((t.sinkId || "") !== id) await t.setSinkId(id);
    }
  } catch {
    if (n !== routeSeq) return;
    for (const t of targets)
      try {
        await t.setSinkId?.("");
      } catch {}
    status = "This output is unavailable. Using the system default.";
  }
  if (n === routeSeq)
    publish({
      devices,
      route:
        !status && chosen
          ? chosen.name
          : list.find(
              (d) => d.kind === "audiooutput" && d.deviceId === "default",
            )?.label || "System default",
      status,
      rate: context?.sampleRate || null,
    });
}
if (typeof navigator !== "undefined")
  navigator.mediaDevices?.addEventListener?.(
    "devicechange",
    () => void route(),
  );
function bind(d, ctx) {
  decks = d;
  if (ctx) context = ctx;
  void route();
}
function spatial(ctx, input, output) {
  const split = ctx.createChannelSplitter(2),
    merge = ctx.createChannelMerger(2),
    nodes = [];
  const stereo = ctx.createGain();
  stereo.channelCount = 2;
  stereo.channelCountMode = "explicit";
  input.connect(stereo).connect(split);
  for (let i = 0; i < 2; i++) {
    const direct = ctx.createGain(),
      side = ctx.createGain(),
      cross = ctx.createGain(),
      low = ctx.createBiquadFilter(),
      delay = ctx.createDelay(0.05);
    low.type = "lowpass";
    low.frequency.value = 900;
    delay.delayTime.value = 0.00036;
    split.connect(direct, i);
    direct.connect(merge, 0, i);
    split.connect(side, 1 - i);
    side.connect(merge, 0, i);
    split.connect(low, 1 - i);
    low.connect(delay).connect(cross);
    cross.connect(merge, 0, i);
    nodes.push({ direct, side, cross });
  }
  merge.connect(output);
  const update = (initial) => {
    const w = prefs.spatial
      ? Math.min(100, Math.max(0, Number(prefs.width) || 0)) / 100
      : 0;
    const feed = prefs.phones ? w * 0.19 : 0,
      wide = w * 0.28,
      scale = 1 / (1 + wide + feed);
    for (const obj of nodes)
      for (const [k, v] of Object.entries({
        direct: scale,
        side: -wide * scale,
        cross: feed * scale,
      })) {
        const p = obj[k].gain;
        if (initial) p.value = v;
        else p.setTargetAtTime(v, ctx.currentTime, 0.025);
      }
  };
  update(true);
  effects = () => update(false);
}
function artist(t) {
  return t?.artists?.[0]?.name?.trim().toLowerCase() || "";
}
function spread(arr, previous) {
  if (!prefs.shuffle) return arr;
  const out = arr.slice();
  for (let k = 0; k < out.length; k++) {
    const a = artist(previous?.track),
      e = out[k];
    if (a && e.tier !== "user" && a === artist(e.track)) {
      for (let j = k + 1; j < out.length && out[j].tier === e.tier; j++) {
        if (artist(out[j].track) !== a) {
          [out[j], out[k]] = [out[k], out[j]];
          break;
        }
      }
    }
    previous = out[k];
  }
  return out;
}
const styles = [];
function feedback(d, early) {
  if (d.genre) {
    styles.push({ genre: d.genre, early });
    if (styles.length > 8) styles.shift();
  }
}
function session(seed, d) {
  const liked = styles.filter((x) => !x.early).slice(-3);
  const recent = liked.at(-1)?.genre;
  const switchTo =
    recent &&
    liked.filter((x) => x.genre === recent).length >= 2 &&
    styles.slice(-3).filter((x) => x.early && x.genre === seed).length >= 1;
  return {
    genre: switchTo ? recent : seed,
    bonus: d.genre
      ? styles
          .slice(-5)
          .reduce(
            (sum, x) => sum + (x.genre === d.genre ? (x.early ? -3 : 2) : 0),
            0,
          )
      : 0,
  };
}
const normal = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(
      /\b(official (music )?video|official audio|video oficial|audio oficial|lyrics|visualizer|hd|4k)\b/g,
      " ",
    )
    .replace(/[^\p{L}\p{N}]/gu, "");
const matches = new Map();
function candidate(track, rows) {
  const author = normal(artist(track)),
    title = normal(track.title);
  if (!author || !title) return null;
  const found = rows.find(
    (r) =>
      r.id &&
      r.id !== track.videoId &&
      !r.unavailable &&
      normal(r.title) === title &&
      r.artists?.some((a) => normal(a.name) === author) &&
      (!r.durationSec ||
        !track.durationSec ||
        Math.abs(r.durationSec - track.durationSec) < 90),
  );
  return found
    ? { ...track, ...found, videoId: found.id, bcSource: track }
    : null;
}
function eligible(track) {
  return (
    prefs.music &&
    !prefs.original[track.videoId] &&
    !!(
      track.kind === "video" ||
      track.musicVideo ||
      track.isVideo ||
      /official (music )?video|video oficial/i.test(track.title || "")
    )
  );
}
async function song(track) {
  if (!eligible(track)) return track;
  let value = matches.get(track.videoId);
  if (!value) {
    value = (async () => {
      try {
        const [{ n: client }, { F: format }] = await Promise.all([
          import("./innertube-BylVfw8K.js"),
          import("./api-B1LGVMR2.js"),
        ]);
        const result = await (
          await client()
        ).music.search(track.title + " " + artist(track), { type: "song" });
        return candidate(track, format(result).songs);
      } catch {
        return null;
      }
    })();
    if (matches.size >= 50) matches.delete(matches.keys().next().value);
    matches.set(track.videoId, value);
  }
  const found = await Promise.race([
    value,
    new Promise((r) => setTimeout(() => r(null), 1600)),
  ]);
  return found && eligible(track) ? { ...found, bcSource: track } : track;
}
function remember(id, flag) {
  const original = { ...prefs.original };
  if (flag) original[id] = true;
  else delete original[id];
  set({ original });
}
let avg = 1.5;
function latency(seconds) {
  if (Number.isFinite(seconds)) avg = 0.65 * avg + 0.35 * Math.min(15, seconds);
}
function lead() {
  const net = globalThis.navigator?.connection;
  return Math.max(
    8,
    Math.min(35, Math.round(10 + avg * 4 + (net?.downlink < 2 ? 8 : 0))),
  );
}
export const bc27 = {
  get: () => state,
  set,
  watch: (fn) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  bind,
  route,
  spatial,
  spread,
  feedback,
  session,
  reset: () => (styles.length = 0),
  eligible,
  candidate,
  song,
  remember,
  latency,
  lead,
};
