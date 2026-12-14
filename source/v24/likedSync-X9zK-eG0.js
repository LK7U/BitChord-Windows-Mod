import { bc24 } from "./bc24.js";
import { i as e } from "./useExtension-CMzZcntw.js";
import { a as t } from "./innertube-BylVfw8K.js";
import { n } from "./trackLog-CyDXzvcu.js";
import { m as r } from "./api-B1LGVMR2.js";
import { o as i, r as a, bcDownloadEpoch } from "./store-D8PhrCn5.js";
import { n as o, t as s } from "./settings-BIG7_atS.js";
import { t as c } from "./resolver-BaRaT-wE.js";
import { t as l } from "./fetchAudio-C-cXgIIx.js";
var u = 432e5,
  d = 2e4,
  f = 209715200,
  p = 1800;
async function m(e) {
  let { page: t, more: n } = await r(`LM`),
    i = [...t.tracks];
  for (let t = e ? null : n; t;) {
    let e = await t();
    (i.push(...e.data), (t = e.next));
  }
  const seen = new Set();
  return i.filter(
    (x) =>
      x?.videoId &&
      !x.unavailable &&
      !seen.has(x.videoId) &&
      seen.add(x.videoId),
  );
}
var h = 15728640;
async function g(e) {
  let { usage: t = 0, quota: n = 1 / 0 } =
    (await navigator.storage?.estimate?.()) ?? {};
  return t + e + f < n;
}
async function _(e, t) {
  if ((e.durationSec ?? 0) > p) throw Error(`too long to download whole`);
  const generation = bcDownloadEpoch();
  let n = await l(e.videoId, t);
  t?.throwIfAborted?.();
  await i(
    {
      videoId: e.videoId,
      title: e.title,
      author: e.artists.map((e) => e.name).join(`, `),
      durationSec: e.durationSec ?? 0,
      thumbnail: e.thumbnail,
    },
    new Uint8Array(n.bytes),
    generation,
    t,
  );
}
var v = null;
let bcSyncAbort;
s.subscribe((state) => {
  if (!state.keepLiked) bcSyncAbort?.abort();
});
let bcNext = null,
  bcRunningLight = false;
function y(light = false) {
  if (v) {
    if (light || bcSyncAbort?.signal.aborted || bcRunningLight)
      bcNext = bcNext === false ? false : light;
    return v;
  }
  bcNext = null;
  bcRunningLight = light;
  v = Promise.resolve().then(async () => {
    try {
      let mode = light;
      do {
        bcRunningLight = mode;
        await b(mode);
        mode = bcNext;
        bcNext = null;
      } while (mode !== null && s.getState().keepLiked);
    } finally {
      v = null;
      bcRunningLight = false;
      bcNext = null;
    }
  });
  return v;
}
async function b(e) {
  if (!s.getState().keepLiked || !(await t().catch(() => null))?.signedIn)
    return;
  if (!s.getState().keepLiked) return;
  const controller = (bcSyncAbort = new AbortController());
  let r = o.setState;
  r({ running: !0, done: 0, total: 0, skippedSabr: 0, failed: 0, error: null });
  let i = !0;
  try {
    let t = new Set((await a()).map((e) => e.videoId)),
      o = (await m(e)).filter((e) => !t.has(e.videoId));
    r({ total: o.length });
    for (let e of o) {
      if (controller.signal.aborted || !s.getState().keepLiked) return;
      if (!(await g(15728640))) {
        (r({ error: `Not enough storage for more downloads` }), (i = !1));
        break;
      }
      try {
        controller.signal.throwIfAborted();
        await _(e, controller.signal);
      } catch (t) {
        if (controller.signal.aborted) return;
        ((i = !1),
          /SABR only/.test(String(t))
            ? r((e) => ({ skippedSabr: e.skippedSabr + 1 }))
            : (r((e) => ({ failed: e.failed + 1 })),
              t instanceof c ||
                n.w(`download failed: ${String(t)}`, e.videoId)));
      }
      r((e) => ({ done: e.done + 1 }));
    }
    if (!controller.signal.aborted && s.getState().keepLiked) {
      if (!i) s.getState().setLastCheck(0);
      else if (!e) s.getState().setLastCheck(Date.now());
    }
  } catch (e) {
    if (s.getState().keepLiked && !controller.signal.aborted)
      s.getState().setLastCheck(0);
    bc24.note("Liked songs sync failed");
    r({ error: e instanceof Error ? e.message : String(e) });
  } finally {
    bcSyncAbort = null;
    r({ running: !1 });
  }
}
var x = !1;
function S() {
  if (x) return;
  x = !0;
  let t = () => Date.now() - s.getState().lastCheck >= u;
  (setTimeout(() => t() && void y(), 3e4),
    setInterval(() => {
      t() && y();
    }, 36e5));
  let n;
  e.getQueryCache().subscribe((e) => {
    if (e.type !== `updated` || e.action.type !== `success` || !e.action.manual)
      return;
    let [t, r] = e.query.queryKey;
    t === `music` &&
      r === `like` &&
      e.action.data === `LIKE` &&
      s.getState().keepLiked &&
      (clearTimeout(n), (n = setTimeout(() => void y(!0), d)));
  });
}
export {
  h as ROOM_PER_TRACK,
  y as checkLiked,
  _ as downloadTrack,
  g as fits,
  S as startLikedSync,
};
