import { n as e } from "./rolldown-runtime-COiEfhsA.js";
import { t } from "./react-Dm4kInid.js";
import { n } from "./trackLog-CyDXzvcu.js";
import {
  B as r,
  G as i,
  I as a,
  R as o,
  W as s,
  i as c,
  j as l,
} from "./BitChord-shared-DkcDKbvR.js";
import { a as u, r as d, t as f } from "./ids-CufHs5zA.js";
import { p } from "./player-BphAfne2.js";
import { Et as m, vt as h } from "./index-D4KmC3wO.js";
var g = () => ({
    title: null,
    artist: null,
    album: null,
    albumArtist: null,
    track: null,
    year: null,
    durationSec: null,
    picture: null,
  }),
  _ = 33554432;
async function v(e, t, n) {
  let r = Math.min(e.size, t + Math.min(n, _));
  return t >= r
    ? new Uint8Array()
    : new Uint8Array(await e.slice(t, r).arrayBuffer());
}
var y = new TextDecoder(`latin1`),
  b = new TextDecoder(`utf-8`),
  x = new TextDecoder(`utf-16le`),
  S = new TextDecoder(`utf-16be`),
  C = (e, t, n) => y.decode(e.subarray(t, t + n)),
  w = (e, t) => ((e[t] << 8) | e[t + 1]) >>> 0,
  T = (e, t) => ((e[t] << 16) | (e[t + 1] << 8) | e[t + 2]) >>> 0,
  E = (e, t) =>
    ((e[t] << 24) | (e[t + 1] << 16) | (e[t + 2] << 8) | e[t + 3]) >>> 0,
  D = (e, t) =>
    ((e[t + 3] << 24) | (e[t + 2] << 16) | (e[t + 1] << 8) | e[t]) >>> 0,
  O = (e, t) => E(e, t) * 2 ** 32 + E(e, t + 4),
  ee = (e, t) => D(e, t + 4) * 2 ** 32 + D(e, t),
  k = (e, t) =>
    ((e[t] & 127) << 21) |
    ((e[t + 1] & 127) << 14) |
    ((e[t + 2] & 127) << 7) |
    (e[t + 3] & 127);
function A(e) {
  let t = e.map((e) => e.trim()).filter(Boolean);
  return t.length ? t.join(`, `) : null;
}
function j(e) {
  return Number.isFinite(e) && e > 0 ? e : null;
}
async function te(e, t) {
  try {
    let n = await v(e, 0, 12);
    if (C(n, 0, 3) === `ID3`) return await ce(e, n);
    if (C(n, 0, 4) === `fLaC`) return await P(e, 0);
    if (C(n, 0, 4) === `OggS`) return await ge(e);
    if (C(n, 4, 4) === `ftyp`) return await be(e);
    if (C(n, 0, 4) === `RIFF` && C(n, 8, 4) === `WAVE`) return await xe(e);
    if (/\.mp3$/i.test(t)) return { ...g(), durationSec: await de(e, 0) };
  } catch {}
  return g();
}
var ne = {
  TIT2: `title`,
  TT2: `title`,
  TPE1: `artist`,
  TP1: `artist`,
  TALB: `album`,
  TAL: `album`,
  TPE2: `albumArtist`,
  TP2: `albumArtist`,
  TRCK: `track`,
  TRK: `track`,
  TYER: `year`,
  TYE: `year`,
  TDRC: `year`,
};
function re(e) {
  let t = new Uint8Array(e.length),
    n = 0;
  for (let r = 0; r < e.length; r++)
    ((t[n++] = e[r]), e[r] === 255 && e[r + 1] === 0 && r++);
  return t.subarray(0, n);
}
function ie(e, t) {
  return e === 1
    ? t[0] === 254 && t[1] === 255
      ? S.decode(t.subarray(2))
      : t[0] === 255 && t[1] === 254
        ? x.decode(t.subarray(2))
        : x.decode(t)
    : e === 2
      ? S.decode(t)
      : (e === 3 ? b : y).decode(t);
}
function ae(e, t, n) {
  let r = e === 1 || e === 2;
  for (let e = n; e < t.length; e += r ? 2 : 1)
    if (t[e] === 0 && (!r || t[e + 1] === 0)) return [e, e + (r ? 2 : 1)];
  return [t.length, t.length];
}
function oe(e, t) {
  let n = e[0],
    r = 1,
    i;
  if (t)
    ((i = C(e, 1, 3).toUpperCase() === `PNG` ? `image/png` : `image/jpeg`),
      (r = 4));
  else {
    let t = e.indexOf(0, 1);
    if (t < 0) return null;
    ((i = C(e, 1, t - 1).toLowerCase() || `image/jpeg`),
      i.includes(`/`) || (i = `image/${i === `jpg` ? `jpeg` : i}`),
      (r = t + 1));
  }
  let a = e[r],
    [, o] = ae(n, e, r + 1);
  return o < e.length
    ? { type: a, picture: { mime: i, data: e.slice(o) } }
    : null;
}
function se(e) {
  let t = g(),
    n = e[3],
    r = e[5],
    i = e.subarray(10, 10 + k(e, 6));
  n < 4 && r & 128 && (i = re(i));
  let a = 0;
  r & 64 && (a = n === 3 ? 4 + E(i, 0) : k(i, 0));
  let o = n === 2,
    s = o ? 6 : 10,
    c = null;
  for (; a + s <= i.length;) {
    let e = C(i, a, o ? 3 : 4);
    if (!/^[A-Z0-9]{3,4}$/.test(e)) break;
    let r = o ? T(i, a + 3) : n === 4 ? k(i, a + 4) : E(i, a + 4),
      l = o ? 0 : w(i, a + 8),
      u = i.subarray(a + s, a + s + r);
    if (((a += s + r), n === 4)) {
      if (l & 12) continue;
      (l & 1 && (u = u.subarray(4)), l & 2 && (u = re(u)));
    } else if (n === 3 && l & 192) continue;
    if (!u.length) continue;
    if (e === `APIC` || e === `PIC`) {
      let e = oe(u, o);
      e && (!c || (e.type === 3 && c.type !== 3)) && (c = e);
      continue;
    }
    let d = ne[e];
    if (!d || t[d] !== null) continue;
    let f = A(ie(u[0], u.subarray(1)).split(`\0`));
    t[d] = d === `year` && f ? f.slice(0, 4) : f;
  }
  return ((t.picture = c?.picture ?? null), t);
}
async function ce(e, t) {
  let n = 10 + k(t, 6) + (t[5] & 16 ? 10 : 0),
    r = se(await v(e, 0, n));
  if (C(await v(e, n, 4), 0, 4) === `fLaC`) {
    let t = await P(e, n);
    return {
      ...t,
      ...Object.fromEntries(Object.entries(r).filter(([, e]) => e !== null)),
      durationSec: t.durationSec,
    };
  }
  return ((r.durationSec = await de(e, n)), r);
}
var le = {
    "1-1": [
      0, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448,
    ],
    "1-2": [0, 32, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 384],
    "1-3": [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],
    "2-1": [0, 32, 48, 56, 64, 80, 96, 112, 128, 144, 160, 176, 192, 224, 256],
    "2-2": [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
    "2-3": [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
  },
  ue = [44100, 48e3, 32e3];
async function de(e, t) {
  let n = await v(e, t, 65536);
  for (let r = 0; r + 4 <= n.length; r++) {
    if (n[r] !== 255 || (n[r + 1] & 224) != 224) continue;
    let i = (n[r + 1] >> 3) & 3,
      a = (n[r + 1] >> 1) & 3,
      o = n[r + 2] >> 4,
      s = (n[r + 2] >> 2) & 3;
    if (i === 1 || a === 0 || o === 0 || o === 15 || s === 3) continue;
    let c = 4 - a,
      l = i === 3,
      u = ue[s] / (l ? 1 : i === 2 ? 2 : 4),
      d = c === 1 ? 384 : c === 3 && !l ? 576 : 1152,
      f = n[r + 3] >> 6 == 3,
      p = l ? (f ? 17 : 32) : f ? 9 : 17,
      m = r + 4 + p,
      h = C(n, m, 4);
    if ((h === `Xing` || h === `Info`) && E(n, m + 4) & 1)
      return j((E(n, m + 8) * d) / u);
    if (C(n, r + 36, 4) === `VBRI`) return j((E(n, r + 36 + 14) * d) / u);
    let g = le[`${l ? 1 : 2}-${c}`][o];
    return j(((e.size - t - r) * 8) / (g * 1e3));
  }
  return null;
}
var fe = {
  TITLE: `title`,
  ARTIST: `artist`,
  ALBUM: `album`,
  ALBUMARTIST: `albumArtist`,
  "ALBUM ARTIST": `albumArtist`,
  TRACKNUMBER: `track`,
  DATE: `year`,
  YEAR: `year`,
};
function M(e) {
  let t = E(e, 0),
    n = E(e, 4),
    r = C(e, 8, n) || `image/jpeg`,
    i = 8 + n;
  ((i += 4 + E(e, i)), (i += 16));
  let a = E(e, i);
  return (
    (i += 4),
    i + a <= e.length && a > 0
      ? { type: t, picture: { mime: r, data: e.slice(i, i + a) } }
      : null
  );
}
function pe(e) {
  let t = atob(e.replace(/\s/g, ``)),
    n = new Uint8Array(t.length);
  for (let e = 0; e < t.length; e++) n[e] = t.charCodeAt(e);
  return n;
}
function N(e, t = g()) {
  let n = new Map(),
    r = 4 + D(e, 0),
    i = D(e, r);
  r += 4;
  let a = null;
  for (let t = 0; t < i && r + 4 <= e.length; t++) {
    let t = D(e, r),
      i = e.subarray(r + 4, r + 4 + t);
    r += 4 + t;
    let o = i.indexOf(61);
    if (o < 0) continue;
    let s = C(i, 0, o).toUpperCase();
    if (s === `METADATA_BLOCK_PICTURE`) {
      try {
        let e = M(pe(y.decode(i.subarray(o + 1))));
        e && (!a || (e.type === 3 && a.type !== 3)) && (a = e);
      } catch {}
      continue;
    }
    let c = fe[s];
    c && n.set(c, [...(n.get(c) ?? []), b.decode(i.subarray(o + 1))]);
  }
  for (let [e, r] of n) {
    let n = A(r);
    t[e] = e === `year` && n ? n.slice(0, 4) : n;
  }
  return (a && !t.picture && (t.picture = a.picture), t);
}
async function P(e, t) {
  let n = g(),
    r = t + 4,
    i = null;
  for (let t = 0; t < 128; t++) {
    let t = await v(e, r, 4);
    if (t.length < 4) break;
    let a = t[0] & 128,
      o = t[0] & 127,
      s = T(t, 1);
    if (o === 0 || o === 4 || o === 6) {
      let t = await v(e, r + 4, s);
      if (o === 0) {
        let e = (t[10] << 12) | (t[11] << 4) | (t[12] >> 4),
          r = (t[13] & 15) * 2 ** 32 + E(t, 14);
        e && (n.durationSec = j(r / e));
      } else if (o === 4) N(t, n);
      else {
        let e = M(t);
        e && (!i || (e.type === 3 && i.type !== 3)) && (i = e);
      }
    }
    if (((r += 4 + s), a)) break;
  }
  return (i && (n.picture = i.picture), n);
}
async function me(e, t) {
  let n = [],
    r = [],
    i = 0,
    a = 0;
  for (; n.length < t && a < _;) {
    let o = await v(e, i, 27);
    if (o.length < 27 || C(o, 0, 4) !== `OggS`) break;
    let s = o[26],
      c = await v(e, i + 27, s),
      l = c.reduce((e, t) => e + t, 0),
      u = await v(e, i + 27 + s, l);
    ((i += 27 + s + l), (a += l));
    let d = 0;
    for (let e of c)
      if ((r.push(u.subarray(d, d + e)), (d += e), e < 255)) {
        let e = r.reduce((e, t) => e + t.length, 0),
          i = new Uint8Array(e),
          a = 0;
        for (let e of r) (i.set(e, a), (a += e.length));
        if ((n.push(i), (r = []), n.length >= t)) break;
      }
  }
  return n;
}
async function he(e) {
  let t = Math.max(0, e.size - 65536),
    n = await v(e, t, e.size - t);
  for (let e = n.length - 27; e >= 0; e--)
    if (n[e] === 79 && C(n, e, 4) === `OggS`) return ee(n, e + 6);
  return null;
}
async function ge(e) {
  let [t, n] = await me(e, 2);
  if (!t) return g();
  let r = C(t, 0, 8) === `OpusHead`,
    i = t[0] === 1 && C(t, 1, 6) === `vorbis`,
    a = g();
  n &&
    (r && C(n, 0, 8) === `OpusTags`
      ? N(n.subarray(8), a)
      : i && n[0] === 3 && C(n, 1, 6) === `vorbis` && N(n.subarray(7), a));
  let o = await he(e);
  return (
    o !== null &&
      (r
        ? (a.durationSec = j((o - (t[10] | (t[11] << 8))) / 48e3))
        : i && (a.durationSec = j(o / D(t, 12)))),
    a
  );
}
function F(e, t, n) {
  let r = [],
    i = t;
  for (; i + 8 <= n;) {
    let t = E(e, i),
      a = 8;
    if (
      (t === 1 ? ((t = O(e, i + 8)), (a = 16)) : t === 0 && (t = n - i),
      t < a || i + t > n)
    )
      break;
    (r.push({ type: C(e, i + 4, 4), start: i + a, end: i + t }), (i += t));
  }
  return r;
}
var I = (e, t, n, r = 0) =>
    t && F(e, t.start + r, t.end).find((e) => e.type === n),
  _e = {
    "©nam": `title`,
    "©ART": `artist`,
    "©alb": `album`,
    aART: `albumArtist`,
    "©day": `year`,
  };
async function ve(e) {
  let t = 0;
  for (let n = 0; n < 64 && t + 8 <= e.size; n++) {
    let n = await v(e, t, 16),
      r = E(n, 0);
    if ((r === 1 ? (r = O(n, 8)) : r === 0 && (r = e.size - t), r < 8))
      return null;
    if (C(n, 4, 4) === `moov`) return r <= _ ? v(e, t, r) : null;
    t += r;
  }
  return null;
}
function ye(e) {
  let t = g(),
    n = { type: `moov`, start: 8, end: e.length },
    r = I(e, n, `mvhd`);
  if (r) {
    let n = e[r.start] === 1,
      i = E(e, r.start + (n ? 20 : 12)),
      a = n ? O(e, r.start + 24) : E(e, r.start + 16);
    i && (t.durationSec = j(a / i));
  }
  let i = I(e, I(e, n, `udta`), `meta`);
  if (!i) return t;
  let a = I(e, i, `ilst`, C(e, i.start + 4, 4) === `hdlr` ? 0 : 4);
  if (!a) return t;
  for (let n of F(e, a.start, a.end)) {
    let r = I(e, n, `data`);
    if (!r || r.end - r.start < 8) continue;
    let i = E(e, r.start) & 16777215,
      a = e.subarray(r.start + 8, r.end);
    if (n.type === `trkn` && a.length >= 4) {
      let e = w(a, 2),
        n = a.length >= 6 ? w(a, 4) : 0;
      e && (t.track = n ? `${e}/${n}` : String(e));
    } else if (n.type === `covr` && !t.picture && a.length)
      t.picture = {
        mime: i === 14 ? `image/png` : `image/jpeg`,
        data: a.slice(),
      };
    else {
      let e = _e[n.type];
      if (e && i === 1) {
        let n = b.decode(a).trim() || null;
        t[e] = e === `year` && n ? n.slice(0, 4) : n;
      }
    }
  }
  return t;
}
async function be(e) {
  let t = await ve(e);
  return t ? ye(t) : g();
}
async function xe(e) {
  let t = await v(e, 0, 65536),
    n = 12,
    r = 0;
  for (; n + 8 <= t.length;) {
    let i = C(t, n, 4),
      a = D(t, n + 4);
    if ((i === `fmt ` && (r = D(t, n + 16)), i === `data`))
      return {
        ...g(),
        durationSec: r ? j(Math.min(a, e.size - n - 8) / r) : null,
      };
    n += 8 + a + (a & 1);
  }
  return g();
}
var Se = /\.(mp3|m4a|mp4|aac|flac|ogg|oga|opus|wav)$/i,
  Ce = {
    mp3: `audio/mpeg`,
    m4a: `audio/mp4`,
    mp4: `audio/mp4`,
    aac: `audio/aac`,
    flac: `audio/flac`,
    ogg: `audio/ogg`,
    oga: `audio/ogg`,
    opus: `audio/ogg`,
    wav: `audio/wav`,
  },
  we = (e) => Ce[e.slice(e.lastIndexOf(`.`) + 1).toLowerCase()] ?? `audio/mpeg`;
async function* L(e, t = `/${e.name}`) {
  for await (let n of e.values()) {
    if (n.name.startsWith(`.`)) continue;
    let e = `${t}/${n.name}`;
    n.kind === `directory`
      ? yield* L(n, e)
      : Se.test(n.name) && (yield { path: e, entry: n });
  }
}
async function Te(e, t) {
  let n = t.split(`/`).slice(2),
    r = e;
  for (let e of n.slice(0, -1)) r = await r.getDirectoryHandle(e);
  return r.getFileHandle(n[n.length - 1]);
}
function Ee(e) {
  let t = 2166136261,
    n = (n, r) => {
      for (let i = n; i < r; i++) t = Math.imul(t ^ e[i], 16777619);
    };
  return (
    n(0, Math.min(4096, e.length)),
    n(Math.max(0, e.length - 4096), e.length),
    `${e.length.toString(36)}-${(t >>> 0).toString(36)}`
  );
}
var De = 600;
async function Oe({ mime: e, data: t }) {
  let n = new Blob([t], { type: e });
  if (
    t.length < 153600 ||
    typeof OffscreenCanvas > `u` ||
    typeof createImageBitmap > `u`
  )
    return n;
  try {
    let e = await createImageBitmap(n),
      t = Math.min(1, De / Math.max(e.width, e.height)),
      r = Math.round(e.width * t),
      i = Math.round(e.height * t),
      a = new OffscreenCanvas(r, i);
    (a.getContext(`2d`).drawImage(e, 0, 0, r, i), e.close());
    let o = await a.convertToBlob({ type: `image/jpeg`, quality: 0.86 });
    return o.size < n.size ? o : n;
  } catch {
    return n;
  }
}
var ke = 4;
async function Ae(e, t) {
  let {
      previous: n,
      knownArt: r,
      read: i = te,
      shrink: a = Oe,
      onProgress: o,
      signal: s,
    } = t,
    c = [];
  for await (let t of L(e)) (s?.throwIfAborted(), c.push(t));
  let l = Array(c.length),
    u = new Map(),
    d = 0,
    f = 0,
    p = 0;
  return (
    await Promise.all(
      Array.from({ length: Math.min(ke, c.length) }, async () => {
        for (; f < c.length;) {
          s?.throwIfAborted();
          let e = f++,
            { path: t, entry: m } = c[e],
            h = await m.getFile(),
            g = n.get(t);
          if (g && g.size === h.size && g.lastModified === h.lastModified)
            l[e] = g;
          else {
            d++;
            let { picture: n, ...o } = await i(h, m.name),
              s = null;
            (n &&
              ((s = Ee(n.data)),
              !r.has(s) && !u.has(s) && u.set(s, await a(n))),
              (l[e] = {
                ...o,
                path: t,
                name: m.name,
                size: h.size,
                lastModified: h.lastModified,
                art: s,
              }));
          }
          o?.(++p);
        }
      }),
    ),
    { files: l, art: u, read: d }
  );
}
var R = null;
function z() {
  return (
    (R ??= m(`bitchord-local`, 1, {
      upgrade(e) {
        (e.createObjectStore(`files`, { keyPath: `path` }),
          e.createObjectStore(`art`),
          e.createObjectStore(`folder`));
      },
    })),
    R
  );
}
async function je() {
  return (await (await z()).get(`folder`, `root`)) ?? null;
}
async function Me() {
  let e = await z(),
    [t, n, r] = await Promise.all([
      e.getAll(`files`),
      e.getAllKeys(`art`),
      e.getAll(`art`),
    ]);
  return { files: t, art: new Map(n.map((e, t) => [e, r[t]])) };
}
let bcFolderRevision = 0;
async function B(e) {
  bcFolderRevision++;
  clearTimeout(Ue);
  let t = (await z()).transaction([`folder`, `files`, `art`], `readwrite`);
  (await Promise.all([
    e
      ? t.objectStore(`folder`).put(e, `root`)
      : t.objectStore(`folder`).clear(),
    t.objectStore(`files`).clear(),
    t.objectStore(`art`).clear(),
  ]),
    await t.done);
}
async function Ne({ files: e, art: t }, valid) {
  const db = await z();
  if (!valid()) return;
  let n = db.transaction([`files`, `art`], `readwrite`),
    r = n.objectStore(`files`),
    i = n.objectStore(`art`),
    a = new Set(e.map((e) => e.art).filter((e) => e !== null)),
    o = (await i.getAllKeys()).filter((e) => !a.has(e));
  (await Promise.all([
    r.clear().then(() => Promise.all(e.map((e) => r.put(e)))),
    ...[...t].filter(([e]) => a.has(e)).map(([e, t]) => i.put(t, e)),
    ...o.map((e) => i.delete(e)),
  ]),
    await n.done);
}
var Pe = e({
    allowAccess: () => qe,
    chooseFolder: () => Ke,
    forgetFolder: () => $,
    localCopy: () => Je,
    localView: () => Le,
    refreshQueueArtwork: () => Be,
    rescan: () => Y,
    startLocalLibrary: () => Q,
    trackOf: () => W,
    useLocalLibrary: () => V,
    useLocalView: () => Re,
  }),
  V = t()(() => ({
    folder: null,
    access: null,
    files: [],
    loaded: !1,
    scanning: null,
    error: null,
  })),
  H = null,
  U = new Map(),
  Fe = `Unknown Artist`;
function W(e, t = e.art ? (U.get(e.art) ?? null) : null) {
  let n = r(e.artist) ?? Fe,
    c = r(e.album);
  return {
    videoId: u(e.path),
    title: s(e.title, e.name),
    artists: [{ name: n, id: o(f, n) }],
    album: c ? { name: c, id: a(f, c) } : null,
    durationSec: e.durationSec ? Math.round(e.durationSec) : null,
    explicit: !1,
    thumbnail: t,
    index: i(e.track) ?? null,
    plays: null,
  };
}
var Ie = (e, t) =>
    new c(
      t.title,
      t.artists[0].name,
      t.album?.name ?? null,
      e.path,
      t.index,
      t.thumbnail,
    ),
  G = null;
function Le(e, t) {
  if (G?.files === e && G.filter === t) return G.view;
  let n = (
    t ? e.filter((e) => l((e.durationSec ?? 0) * 1e3, e.name, e.path)) : e
  ).map((e) => ({ file: e, track: W(e) }));
  n.sort((e, t) =>
    e.track.title.localeCompare(t.track.title, void 0, { sensitivity: `base` }),
  );
  let r = {
    files: n.map((e) => e.file),
    tracks: n.map((e) => e.track),
    rows: n.map((e) => Ie(e.file, e.track)),
  };
  return ((G = { files: e, filter: t, view: r }), r);
}
function Re() {
  return Le(
    V((e) => e.files),
    h((e) => e.filterNonMusic),
  );
}
var ze = () => new Map(V.getState().files.map((e) => [u(e.path), e]));
function Be() {
  let { queue: e, nowPlaying: t } = p.getState();
  if (!e.some((e) => d(e.track.videoId))) return;
  let n = ze(),
    r = (e) => {
      let t = n.get(e);
      return t ? W(t).thumbnail : null;
    };
  p.setState({
    queue: e.map((e) =>
      d(e.track.videoId)
        ? { ...e, track: { ...e.track, thumbnail: r(e.track.videoId) } }
        : e,
    ),
    nowPlaying: t && d(t.videoId) ? { ...t, artworkUrl: r(t.videoId) } : t,
  });
}
function Ve(e) {
  for (let [t, n] of e) U.has(t) || U.set(t, URL.createObjectURL(n));
}
function K() {
  for (let e of U.values()) URL.revokeObjectURL(e);
  U.clear();
}
var q = null,
  J = !1;
function Y() {
  return q
    ? ((J = !0), q)
    : ((q = (async () => {
        do ((J = !1), await He());
        while (J);
      })().finally(() => {
        q = null;
      })),
      q);
}
async function He() {
  if (!H || V.getState().access !== `granted`) return;
  let e = performance.now(),
    { files: t } = V.getState();
  const folder = H,
    version = bcFolderRevision,
    valid = () => folder === H && version === bcFolderRevision;
  V.setState({ scanning: 0, error: null });
  try {
    let r = await Ae(folder, {
      previous: new Map(t.map((e) => [e.path, e])),
      knownArt: new Set(U.keys()),
      onProgress: (e) => V.setState({ scanning: e }),
    });
    if (!valid()) return;
    await Ne(r, valid);
    if (!valid()) return;
    const arts = new Set(r.files.map((f) => f.art));
    for (const [id, url] of U) {
      if (!arts.has(id)) {
        URL.revokeObjectURL(url);
        U.delete(id);
      }
    }
    (Ve(r.art),
      V.setState({ files: r.files }),
      n.i(
        `local music: ${r.files.length} files, ${r.read} read, in ${Math.round(performance.now() - e)} ms`,
      ));
  } catch (e) {
    if (valid())
      V.setState({ error: e instanceof Error ? e.message : String(e) });
  } finally {
    V.setState({ scanning: null });
  }
}
var X = null,
  Ue;
async function We() {
  (X?.disconnect(), (X = null));
  let e = window.FileSystemObserver;
  if (!e || !H) return;
  const observed = H,
    version = bcFolderRevision;
  let t = new e(() => {
    if (observed !== H || version !== bcFolderRevision) return;
    (clearTimeout(Ue), (Ue = setTimeout(() => void Y(), 2e3)));
  });
  try {
    await t.observe(observed, { recursive: true });
    if (observed !== H || version !== bcFolderRevision) t.disconnect();
    else X = t;
  } catch {}
}
async function Z() {
  (V.setState({ access: `granted` }), await We(), await Y());
}
var Ge = null;
function Q() {
  return (
    (Ge ??= (async () => {
      try {
        let [e, t] = await Promise.all([je(), Me()]);
        if (
          ((H = e),
          Ve(t.art),
          V.setState({ folder: H?.name ?? null, files: t.files, loaded: !0 }),
          h.getState().setFolder(H?.name ?? null),
          Be(),
          !H)
        )
          return;
        let n = await H.queryPermission({ mode: `read` });
        n === `granted` ? Z() : V.setState({ access: n });
      } catch (e) {
        V.setState({
          loaded: !0,
          error: e instanceof Error ? e.message : String(e),
        });
      }
    })()),
    Ge
  );
}
async function Ke() {
  let e = window.showDirectoryPicker;
  if (!e) return;
  let t;
  try {
    t = await e({ id: `bitchord-local-music`, mode: `read` });
  } catch (e) {
    (e instanceof DOMException && e.name === `AbortError`) ||
      V.setState({ error: e instanceof Error ? e.message : String(e) });
    return;
  }
  (await Q(),
    await B(t),
    K(),
    (H = t),
    V.setState({ folder: t.name, files: [], error: null }),
    h.getState().setFolder(t.name),
    await Z());
}
async function qe() {
  if (!H) return;
  const handle = H;
  let e = await handle
    .requestPermission({ mode: "read" })
    .catch(() => "prompt");
  if (H !== handle) return;
  e === `granted` ? await Z() : V.setState({ access: e });
}
async function $() {
  (X?.disconnect(),
    (X = null),
    await B(null),
    K(),
    (H = null),
    V.setState({ folder: null, access: null, files: [], error: null }),
    h.getState().setFolder(null));
}
async function Je(e) {
  await Q();
  let t = ze().get(e);
  if (!t || !H)
    throw Error(`This song isn’t in your Local Music folder any more.`);
  if ((await H.queryPermission({ mode: `read` })) !== `granted`) {
    if (
      (await H.requestPermission({ mode: `read` }).catch(() => `prompt`)) !==
      `granted`
    )
      throw Error(
        `Allow access to ${H.name} in Library › Local music to play this.`,
      );
    Z();
  }
  let n = await (await Te(H, t.path)).getFile(),
    r = W(t);
  return {
    track: {
      videoId: e,
      title: r.title,
      author: r.artists[0].name,
      durationSec: r.durationSec ?? 0,
      thumbnail: r.thumbnail,
      mimeType: we(t.name),
      sizeBytes: n.size,
      savedAt: t.lastModified,
    },
    blob: n,
  };
}
export { Y as a, Re as c, Pe as i, Ke as n, Q as o, $ as r, V as s, qe as t };
