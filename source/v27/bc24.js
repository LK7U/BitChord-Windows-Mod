import { bc27 } from "./bc27.js";
// BitChord desktop 2.4. No track names or error messages are sent anywhere.
const key = "bitchord:audio24",
  mirror = "bitchord:restore:",
  logKey = "bitchord:health24",
  memory = "bitchord:taste24";
const defaults = {
  eq: false,
  bands: [0, 0, 0, 0, 0, 0, 0],
  normalize: false,
  quality: "highest",
  learn: true,
  indicator: true,
};
const presets = {
  Flat: [0, 0, 0, 0, 0, 0, 0],
  Bass: [5, 3, 1, 0, 0, -1, 0],
  Vocal: [-2, -1, 1, 3, 3, 2, 0],
  Bright: [-1, 0, 0, 0, 1, 2, 4],
  Acoustic: [3, 1.5, 0, 1.5, 2.5, 2, 1],
  Rock: [4, 2, -1, -2, 1, 3, 4],
  Jazz: [3, 1, 0, 1, 2, 2, 3],
  "Bass cut": [-6, -3, -1, 0, 0, 0, 0],
};
const frequencies = [60, 250, 500, 1000, 2000, 4000, 12000];
const listeners = new Set(),
  logListeners = new Set();
const read = (k) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const write = (k, v) => {
  try {
    localStorage.setItem(k, v);
    return true;
  } catch {
    return false;
  }
};
const parse = (s) => {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
};
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const object = (v) => v && typeof v === "object" && !Array.isArray(v);
let events = parse(read(logKey));
if (!Array.isArray(events)) events = [];
events = events
  .filter(
    (x) =>
      Number.isFinite(x?.at) &&
      typeof x.label === "string" &&
      x.label.length <= 90 &&
      Number.isInteger(x.count),
  )
  .slice(-20);
function note(label) {
  const at = Date.now(),
    prev = events.at(-1);
  if (prev?.label === label && at - prev.at < 30000)
    events = [...events.slice(0, -1), { label, at, count: prev.count + 1 }];
  else events = [...events.slice(-19), { at, label, count: 1 }];
  write(logKey, JSON.stringify(events));
  for (const fn of logListeners) fn();
}
function resetLog() {
  events = [];
  write(logKey, "[]");
  for (const fn of logListeners) fn();
}
const watch = (set, fn) => {
  set.add(fn);
  return () => set.delete(fn);
};
const validBands = (b) =>
  Array.isArray(b) &&
  [5, 7].includes(b.length) &&
  b.every((v) => Number.isFinite(v) && v >= -12 && v <= 12);
function validPrefs(p) {
  return (
    object(p) &&
    validBands(p.bands) &&
    ["highest", "balanced"].includes(p.quality) &&
    ["eq", "normalize", "learn", "indicator"].every(
      (k) => typeof p[k] === "boolean",
    )
  );
}
function recover(k, validator) {
  const raw = read(k),
    old = read(mirror + k);
  if (raw !== null && validator(parse(raw))) {
    if (raw !== old) write(mirror + k, raw);
    return parse(raw);
  }
  if (old !== null && validator(parse(old))) {
    write(k, old);
    note("Preferences recovered from the local backup");
    return parse(old);
  }
  if (raw !== null) note("Invalid preferences ignored");
  return null;
}
function save(k, v) {
  let raw = JSON.stringify(v);
  if (!write(k, raw)) {
    note("Could not save preferences on this device");
    return false;
  }
  write(mirror + k, raw);
  return true;
}
function init() {
  recover(
    "bitchord:player",
    (p) =>
      object(p) &&
      Number.isFinite(p.volume) &&
      p.volume >= 0 &&
      p.volume <= 1 &&
      ["off", "one", "all"].includes(p.repeat) &&
      typeof p.muted === "boolean" &&
      typeof p.autoplay === "boolean" &&
      [0, 3, 6, 9, 12].includes(p.crossfadeSec),
  );
  recover(
    "bitchord:lyrics",
    (p) =>
      object(p) &&
      Array.isArray(p.order) &&
      Array.isArray(p.disabled) &&
      p.order.concat(p.disabled).every((x) => typeof x === "string"),
  );
}
init();
let prefs = recover(key, validPrefs) || { ...defaults };
if (prefs.bands.length === 5) {
  const [a, b, c, d, e] = prefs.bands;
  prefs = { ...prefs, bands: [a, b, 0, c, 0, d, e] };
  save(key, prefs);
}
function set(change) {
  const next = { ...prefs, ...change };
  if (!validPrefs(next) || next.bands.length !== 7) return;
  if (next.learn !== prefs.learn && current) {
    current.last = null;
    current.seconds = 0;
    current.done = true;
  }
  prefs = next;
  save(key, next);
  for (const fn of listeners) fn();
}
function selected() {
  return (
    Object.keys(presets).find((k) =>
      presets[k].every((v, i) => prefs.bands[i] === v),
    ) || "Custom"
  );
}
let graph = null,
  source = null,
  disconnectWet = null;
const levels = new WeakMap();
function level(audio, db) {
  levels.set(audio, Number.isFinite(db) ? clamp(db, 0, 15) : 0);
  apply();
}
function attach(ctx, master, decks) {
  source = { ctx, master, decks };
  if (
    graph?.ctx === ctx ||
    (!prefs.eq && !prefs.normalize && !bc27.get().spatial)
  )
    return;
  clearTimeout(disconnectWet);
  const gain = ctx.createGain();
  const filters = frequencies.map((hz, i) => {
    const f = ctx.createBiquadFilter();
    f.type = i === 0 ? "lowshelf" : i === 6 ? "highshelf" : "peaking";
    f.frequency.value = hz;
    f.Q.value = 1.1;
    return f;
  });
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -16;
  compressor.knee.value = 9;
  compressor.ratio.value = 2.4;
  compressor.attack.value = 0.012;
  compressor.release.value = 0.32;
  // The dry route avoids compressor latency while normalization is off.
  const dry = ctx.createGain(),
    wet = ctx.createGain();
  dry.gain.value = 1;
  wet.gain.value = 0;
  const end = ctx.createWaveShaper();
  end.curve = Float32Array.from({ length: 8193 }, (_, i) => {
    const x = i / 4096 - 1;
    return Math.abs(x) <= 0.92
      ? x
      : Math.sign(x) * (0.92 + 0.08 * Math.tanh((Math.abs(x) - 0.92) / 0.08));
  });
  const last = filters.reduce((input, f) => input.connect(f), gain);
  bc27.spatial(ctx, last, end);
  end.connect(dry).connect(ctx.destination);
  end.connect(compressor).connect(wet);
  const deckLevels = decks.map((d) => {
    const trim = ctx.createGain();
    d.fader.disconnect(master);
    d.fader.connect(trim).connect(master);
    return { trim, audio: d.audio };
  });
  master.disconnect(ctx.destination);
  master.connect(gain);
  graph = { ctx, gain, filters, dry, wet, deckLevels, wetActive: false };
  apply(true);
}
function apply(immediate = false) {
  if (!graph) return;
  const { ctx, gain, filters, dry, wet, deckLevels } = graph;
  clearTimeout(disconnectWet);
  if (prefs.normalize && !graph.wetActive) {
    wet.connect(ctx.destination);
    graph.wetActive = true;
  }
  if (!prefs.normalize && graph.wetActive)
    disconnectWet = setTimeout(() => {
      if (!prefs.normalize && graph?.wet === wet) {
        wet.disconnect();
        graph.wetActive = false;
      }
    }, 240);
  const ramp = (p, value) => {
    if (immediate) p.value = value;
    else {
      p.cancelScheduledValues(ctx.currentTime);
      p.setTargetAtTime(value, ctx.currentTime, 0.025);
    }
  };
  const bands = prefs.eq ? prefs.bands : defaults.bands;
  const peak = Math.max(
    0,
    ...bands.map(
      (v, i) =>
        v +
        0.35 * Math.max(0, bands[i - 1] || 0) +
        0.35 * Math.max(0, bands[i + 1] || 0),
    ),
  );
  ramp(gain.gain, 10 ** (-(peak > 0 ? peak + 1.5 : 0) / 20));
  filters.forEach((f, i) => ramp(f.gain, bands[i]));
  for (const d of deckLevels)
    ramp(
      d.trim.gain,
      prefs.normalize ? 10 ** (-(levels.get(d.audio) || 0) / 20) : 1,
    );
  // Offset the 4.07 dB of automatic makeup measured in this Electron runtime at the fixed threshold, knee and ratio above.
  ramp(wet.gain, prefs.normalize ? 10 ** (-4.1 / 20) : 0);
  ramp(dry.gain, prefs.normalize ? 0 : 1);
}
bc27.watch(() => {
  if (source && bc27.get().spatial && graph?.ctx !== source.ctx)
    attach(source.ctx, source.master, source.decks);
});
listeners.add(() => {
  if (source && graph?.ctx !== source.ctx) {
    try {
      attach(source.ctx, source.master, source.decks);
    } catch {
      note("Sound processing unavailable");
    }
  } else apply();
});
const text = (x) =>
  String(x ?? "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const versions =
  /\b(remix|edit|cover|karaoke|live|ao vivo|sped up|slowed|reverb|instrumental|acoustic|nightcore)\b/;
const genres = [
  [
    "dance",
    /\b(house|techno|trance|edm|dance|electronic|dubstep|drum and bass|dnb|hardstyle)\b/,
  ],
  ["hip hop", /\b(rap|hip hop|drill|trap|boom bap)\b/],
  ["funk", /\b(funk|mandelao|automotivo|mtg|baile)\b/],
  ["phonk", /\bphonk\b/],
  ["sertanejo", /\b(sertanej[oa]|modao|arrocha)\b/],
  ["rock", /\b(rock|metal|punk|emo|grunge|hardcore)\b/],
  ["pop", /\b(pop|kpop|synthpop)\b/],
  ["soul", /\b(soul|r b|rnb|blues)\b/],
  ["jazz", /\bjazz\b/],
  ["samba", /\b(samba|pagode|bossa nova|mpb)\b/],
  ["latin", /\b(bachata|reggaeton|salsa|dembow)\b/],
  ["country", /\bcountry\b/],
  ["classical", /\b(classical|piano|orchestra|sonata)\b/],
  ["chill", /\b(ambient|chill|lo fi|lofi|relax)\b/],
  ["reggae", /\b(reggae|dancehall)\b/],
];
let analysis = null;
function describe(t) {
  const title = text(t.title),
    artists = (Array.isArray(t.artists) ? t.artists : [])
      .map((a) => text(a?.name || a?.id))
      .filter(Boolean);
  const tags = text(
    [
      t.genre,
      ...(Array.isArray(t.genres) ? t.genres : []),
      t.album?.name,
      title,
    ].join(" "),
  );
  const genre = genres.find(([, re]) => re.test(tags))?.[0];
  let stats;
  try {
    stats = analysis?.get?.(t.videoId);
  } catch {}
  const bpm = stats?.bpm ?? t.bpm;
  const energy = Number.isFinite(t.energy)
    ? clamp(t.energy, 0, 1)
    : Number.isFinite(stats?.energy)
      ? clamp(stats.energy, 0, 1)
      : Number.isFinite(bpm)
        ? clamp((bpm - 65) / 110, 0, 1)
        : /\b(chill|ambient|lofi|lo fi|slow|slowed|acoustic|piano|relax|ballad)\b/.test(
              tags,
            )
          ? 0.18
          : /\b(sped up|hardstyle|metal|phonk|rave|techno|drill|workout|dance)\b/.test(
                tags,
              )
            ? 0.84
            : null;
  const base = title
    .replace(
      /\b(official|audio|music video|video oficial|lyrics|visualizer|lyric video|hd|4k|remastered|remaster|explicit)\b/g,
      " ",
    )
    .replace(/\s+/g, " ")
    .trim();
  return {
    artists,
    genre,
    energy,
    version: title.match(versions)?.[1],
    record: base && artists.length ? base + "|" + artists[0] : "",
  };
}
function fingerprint(value) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++)
    h = Math.imul(h ^ value.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}
const period = () => Math.floor(new Date().getHours() / 6);
let taste = recover(
  memory,
  (x) =>
    object(x) &&
    Array.isArray(x.recent) &&
    ["genres", "songs", "artists"].every((k) => object(x[k])),
);
if (
  !object(taste) ||
  !Array.isArray(taste.recent) ||
  !object(taste.artists) ||
  !object(taste.genres) ||
  !object(taste.songs)
)
  taste = { recent: [], artists: {}, genres: {}, songs: {} };
taste.recent = taste.recent
  .filter((x) => typeof x === "string" && x.length <= 7)
  .slice(-120);
for (const [name, limit] of [
  ["songs", 200],
  ["artists", 120],
  ["genres", 64],
]) {
  taste[name] = Object.fromEntries(
    Object.entries(taste[name])
      .filter(
        ([id, v]) =>
          /^[a-z0-9]{1,7}$/.test(id) && Number.isFinite(v) && Math.abs(v) <= 4,
      )
      .slice(-limit),
  );
}
function resetTaste() {
  bc27.reset();
  current = null;
  taste = { recent: [], artists: {}, genres: {}, songs: {} };
  save(memory, taste);
}
const change = (obj, id, val, limit) => {
  if (!id) return;
  const key = fingerprint(id),
    prev = Number(obj[key]) || 0;
  delete obj[key];
  obj[key] = clamp(prev * 0.85 + val, -4, 4);
  const keys = Object.keys(obj);
  if (keys.length > limit) delete obj[keys[0]];
};
let current = null;
function begin(track, entry) {
  current = { id: track.videoId, entry, last: null, seconds: 0, done: false };
}
function tick(audio, entry) {
  if (
    !current ||
    current.entry !== entry?.entryId ||
    current.done ||
    audio.paused ||
    audio.seeking ||
    !prefs.learn
  )
    return;
  const now = audio.currentTime,
    delta = now - current.last;
  if (current.last !== null && delta > 0 && delta < 3) current.seconds += delta;
  current.last = now;
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    current.duration = audio.duration;
    if (current.seconds >= audio.duration * 0.8) finish(entry, false);
  }
}
function finish(entry, skipped) {
  if (
    !current ||
    current.done ||
    current.entry !== entry?.entryId ||
    !prefs.learn
  )
    return;
  if (!entry?.track) return;
  const t = entry.track;
  if (current.id !== t.videoId) return;
  const duration = t.durationSec;
  const early =
    skipped && current.seconds < Math.min(35, (duration || 180) * 0.27);
  const heard =
    !skipped &&
    current.seconds >=
      (duration > 0
        ? duration * 0.75
        : Math.min(30, (current.duration || 45) * 0.75));
  current.done = true;
  if (!early && !heard) return;
  const d = describe(t),
    score = early ? -1 : 1;
  bc27.feedback(d, early);
  for (const artist of d.artists.slice(0, 3))
    change(taste.artists, artist, score, 120);
  change(taste.genres, d.genre, score * 0.6, 64);
  if (d.genre) change(taste.genres, period() + d.genre, score * 0.8, 64);
  change(taste.songs, t.videoId, score, 200);
  const id = fingerprint(t.videoId);
  taste.recent = [...taste.recent.filter((x) => x !== id), id].slice(-120);
  save(memory, taste);
}
const weight = (map, id) =>
  prefs.learn && id ? clamp(Number(map[fingerprint(id)]) || 0, -4, 4) : 0;
function rank(list, station, state) {
  const seed = describe(station.seed),
    anchor = describe(state.queue[state.index].track);
  const last = state.queue.slice(-70).map((x) => describe(x.track));
  const seen = new Set(last.map((x) => x.record).filter(Boolean));
  const known = new Set(
    [seed, ...station.pool.slice(0, 10).map((x) => describe(x.track))].flatMap(
      (x) => x.artists,
    ),
  );
  const recent = state.queue
    .slice(Math.max(0, state.index - 5), state.index + 1)
    .map((e) => describe(e.track).genre)
    .filter(Boolean);
  const scored = [];
  list.forEach((x, i) => {
    const d = describe(x.track);
    if (d.record && seen.has(d.record)) return;
    if (d.record) seen.add(d.record);
    let score = 10 / (i * 0.15 + 1);
    const session = bc27.session(seed.genre || anchor.genre, d);
    const ref = prefs.learn ? session.genre : seed.genre || anchor.genre;
    if (prefs.learn) score += session.bonus;
    if (d.genre)
      score +=
        weight(taste.genres, period() + d.genre) +
        recent.filter((g) => g === d.genre).length * 0.85;
    if (d.genre && ref) score += d.genre === ref ? 12 : -11;
    if (d.artists.some((id) => known.has(id))) score += 3;
    if (d.artists.some((id) => seed.artists.includes(id))) score += 3;
    if (d.version && d.version !== seed.version) score -= 6;
    if (d.energy != null && seed.energy != null)
      score -= 7 * Math.abs(d.energy - seed.energy);
    if (prefs.learn && taste.recent.includes(fingerprint(x.track.videoId)))
      score -= 16;
    score +=
      weight(taste.genres, d.genre) +
      Math.max(
        -4,
        ...d.artists.map((id) => weight(taste.artists, id)),
        d.artists.length ? -4 : 0,
      );
    score += Math.min(0, weight(taste.songs, x.track.videoId) * 4);
    scored.push({ x, d, score });
  });
  const out = [];
  let prev = last.at(-1) || anchor;
  while (scored.length && out.length < 8) {
    let best = 0,
      high = -Infinity;
    scored.forEach(({ d, score }, i) => {
      if (d.energy != null && prev.energy != null)
        score -= 11 * Math.abs(prev.energy - d.energy);
      if (d.artists.some((a) => prev.artists.includes(a))) score -= 5;
      if (score > high) {
        best = i;
        high = score;
      }
    });
    const pick = scored.splice(best, 1)[0];
    prev = pick.d;
    out.push(pick.x);
  }
  return [...out, ...scored.sort((a, b) => b.score - a.score).map((x) => x.x)];
}
export const bc24 = {
  get: () => prefs,
  set,
  presets,
  frequencies,
  selected,
  attach,
  level,
  save,
  note,
  resetLog,
  resetTaste,
  rank,
  begin,
  tick,
  finish,
  analysis: (a) => {
    analysis = a;
  },
  events: () => events,
  watch: (f) => watch(listeners, f),
  watchLog: (f) => watch(logListeners, f),
};
