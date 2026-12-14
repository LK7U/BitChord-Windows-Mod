import { bc27 } from "./bc27.js";
import { bc24 } from "./bc24.js";
const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      "assets/engine-Cauuy9xw.js",
      "assets/rolldown-runtime-COiEfhsA.js",
      "assets/innertube-BylVfw8K.js",
      "assets/react-Dm4kInid.js",
      "assets/useExtension-CMzZcntw.js",
      "assets/config-Dpk0RJ1Y.js",
      "assets/preload-helper-BLdHbfdN.js",
      "assets/bridge-nFBtROXQ.js",
      "assets/trackLog-CyDXzvcu.js",
      "assets/ids-CufHs5zA.js",
      "assets/store-D8PhrCn5.js",
      "assets/premiumAudio-BZU-kSPb.js",
      "assets/middleware-ZXcm-2wU.js",
      "assets/resolver-BaRaT-wE.js",
      "assets/shaka-player.compiled-pk9KkCFj.js",
      "assets/web-Dwpdzahe.js",
      "assets/automix--ik6yuRz.js",
      "assets/choices-BwkDIkWA.js",
      "assets/analyzer-BfGGdjg9.js",
      "assets/index-D4KmC3wO.js",
      "assets/queries-aLddAfim.js",
      "assets/api-B1LGVMR2.js",
      "assets/BitChord-shared-DkcDKbvR.js",
      "assets/react-dom-DZJON9t6.js",
      "assets/PrefetchLink-Cr6HagKM.js",
      "assets/PageHeader-DnSRK1A6.js",
      "assets/artwork-D4dqvi0V.js",
      "assets/TrackMenu-C6yOUa9V.js",
      "assets/builder-DwWFXvZB.js",
      "assets/createLucideIcon-B1SVKVR3.js",
      "assets/audio-lines-KWwLhhje.js",
      "assets/chevron-left-DfyBXGUS.js",
      "assets/chevron-right-Dfm4FgCW.js",
      "assets/download-C08_TNNX.js",
      "assets/loader-circle-DtcEeZgQ.js",
      "assets/mic-vocal-CzB7z05B.js",
      "assets/Menu-2i5o3cls.js",
      "assets/check-C6UOw9Tu.js",
      "assets/SleepTimerMenu-DK0NXWA6.js",
      "assets/share-C9X4RbsP.js",
      "assets/offset-DpnaBAb1.js",
      "assets/x-fZq-AAD2.js",
      "assets/meshPalette-DQoxRBHv.js",
      "assets/Dialog-Lq5cAbX8.js",
      "assets/index-C5xNSKjc.css",
      "assets/fetchAudio-C-cXgIIx.js",
      "assets/repository-DG1AwNkc.js",
      "assets/settings-CWY0EJsu.js",
      "assets/model-BLUTolV8.js",
      "assets/http-kuREVgRX.js",
      "assets/lastQueue-BxsAgZpR.js",
      "assets/history-CqIVpRTA.js",
      "assets/videoDeck-3eTIeqIr.js",
    ]),
) => i.map((i) => d[i]);
import { t as e } from "./react-Dm4kInid.js";
import { i as t, t as n } from "./useExtension-CMzZcntw.js";
import { t as r } from "./preload-helper-BLdHbfdN.js";
import { n as i } from "./trackLog-CyDXzvcu.js";
import {
  $ as a,
  it as o,
  nt as s,
  rt as c,
  tt as l,
} from "./BitChord-shared-DkcDKbvR.js";
import { r as u } from "./ids-CufHs5zA.js";
import { t as d } from "./artwork-D4dqvi0V.js";
import { n as ee } from "./builder-DwWFXvZB.js";
var te = 0,
  ne = () =>
    `${Date.now().toString(36)}-${(te++).toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
function f(e, t, n, r) {
  return { entryId: r ?? ne(), track: e, tier: t, source: n };
}
function re(e, t) {
  return t < 0 || t >= e.length
    ? []
    : e.slice(t + 1).filter((e) => e.tier === `user`);
}
function ie(e, t, n, r, i) {
  if (!n.length) return { timeline: [], startIndex: 0 };
  let a = re(e, t),
    o = n.map((e) => f(e, `context`, i)),
    s = Math.min(Math.max(r, 0), o.length - 1);
  return {
    timeline: [...o.slice(0, s), o[s], ...a, ...o.slice(s + 1)],
    startIndex: s,
  };
}
function ae(e, t, n, r) {
  return [f(n, `context`, r), ...re(e, t)];
}
function oe(e, t, n) {
  if (!e.length) return 0;
  let r = Math.min(Math.max(t + 1, 0), e.length);
  if (n) return r;
  for (let t = r; t < e.length; t++) if (e[t].tier !== `user`) return t;
  return e.length;
}
var se = (e, t) => Array.from({ length: Math.max(0, t - e) }, (t, n) => e + n);
function ce(e, t, n) {
  let r = l([...e], t, n);
  return r
    ? {
        isPureSeek: r.isPureSeek,
        order: r.order,
        newIndex: r.newIndex,
        promoteTarget: r.promoteTarget,
      }
    : null;
}
function le(e, t, n) {
  let r = ce(
    e.map((e) => e.tier),
    t,
    n,
  );
  if (!r) return null;
  if (r.isPureSeek) return { timeline: [...e], index: r.newIndex };
  let i = e[n];
  return {
    timeline: r.order.map((t) => {
      let a = e[t];
      return t !== n || !r.promoteTarget
        ? a
        : {
            ...a,
            tier: `context`,
            source: {
              title: i.source?.title || i.track.title,
              type: i.source?.type ?? `queue`,
              id: i.source?.id ?? null,
            },
          };
    }),
    index: r.newIndex,
  };
}
function ue(e, t, n) {
  if (t < 0 || t >= e.length) return { history: [], upcoming: [] };
  let r = e.map((e, t) => ({ entry: e, at: t }));
  return { history: n ? r.slice(0, t) : [], upcoming: r.slice(t + 1) };
}
var p = (e, t) => o([...e], t),
  de = (e, t) => s([...e], t);
function m(e, t = Math.random) {
  let n = [...e];
  for (let e = n.length - 1; e > 0; e--) {
    let r = Math.floor(t() * (e + 1));
    [n[e], n[r]] = [n[r], n[e]];
  }
  return n;
}
function fe(e, t) {
  return e.length <= 1 || t.some((t, n) => t !== e[n])
    ? t
    : [...t.slice(1), t[0]];
}
function pe(e, t, n) {
  if (!e.length) return [];
  let r = Math.min(Math.max(t, 0), e.length - 1),
    i = e.filter((e, t) => t !== r);
  return [
    e[r],
    ...i.filter((e) => e.tier === `user`),
    ...m(
      i.filter((e) => e.tier === `context`),
      n,
    ),
    ...m(
      i.filter((e) => e.tier === `autoplay`),
      n,
    ),
  ];
}
function me(e, t) {
  let n = (t) => se(0, e.length).filter((n) => e[n] === t),
    r = n(`context`),
    i = n(`autoplay`);
  return [...n(`user`), ...fe(r, m(r, t)), ...fe(i, m(i, t))];
}
var he = (e, t) => c([...e], [...t]),
  ge = (e, t) => a([...e], t),
  _e = [0, 3, 6, 9, 12],
  ve = `bitchord:player`,
  ye = {
    shuffle: !1,
    repeat: `off`,
    autoplay: !0,
    volume: 1,
    muted: !1,
    crossfadeSec: 0,
    automix: !1,
    automixBars: 16,
    showNerdStats: !1,
    showQueueHistory: !1,
  };
function be() {
  try {
    const input = JSON.parse(localStorage.getItem(ve) ?? "{}"),
      prefs = { ...ye };
    for (const key of Object.keys(ye))
      if (typeof input?.[key] === typeof ye[key]) prefs[key] = input[key];
    if (!["all", "one", "off"].includes(prefs.repeat)) prefs.repeat = ye.repeat;
    if (![4, 8, 16, 32].includes(prefs.automixBars))
      prefs.automixBars = ye.automixBars;
    prefs.volume = Number.isFinite(prefs.volume)
      ? Math.min(1, Math.max(0, prefs.volume))
      : ye.volume;
    prefs.muted = prefs.muted === true;
    prefs.crossfadeSec = _e.includes(prefs.crossfadeSec)
      ? prefs.crossfadeSec
      : 0;
    return prefs;
  } catch {
    return ye;
  }
}
function h(e) {
  let {
    shuffle: t,
    repeat: n,
    autoplay: r,
    volume: i,
    muted: a,
    crossfadeSec: o,
    automix: s,
    automixBars: c,
    showNerdStats: l,
    showQueueHistory: u,
  } = e;
  bc24.save(ve, {
    shuffle: t,
    repeat: n,
    autoplay: r,
    volume: i,
    muted: a,
    crossfadeSec: o,
    automix: s,
    automixBars: c,
    showNerdStats: l,
    showQueueHistory: u,
  });
}
var g = null,
  xe = null,
  _ = 0;
function v() {
  return g?.[_]?.audio ?? null;
}
function Se() {
  let e = v(),
    { mixing: t, nowPlaying: n } = I.getState();
  if (t && b && n) {
    let e = b.dj.mixPlayhead(n.videoId);
    if (e !== null) return { sec: e, paused: !1 };
  }
  return e ? { sec: e.currentTime, paused: e.paused } : null;
}
function Ce() {
  return b?.dj.mixBeat() ?? null;
}
function we() {
  return (
    (xe ??= (async () => {
      let { YouTubeEngine: e } = await r(
        async () => {
          let { YouTubeEngine: e } = await import(`./engine-Cauuy9xw.js`);
          return { YouTubeEngine: e };
        },
        __vite__mapDeps([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]),
      );
      return (
        (g = [0, 1].map((t) => {
          let n = new Audio();
          ((n.preload = `auto`), (n.crossOrigin = `anonymous`));
          let r = new e(n),
            a = { engine: r, audio: n, gain: 1 };
          return (
            (r.onFatal = (e, t) => {
              g?.[_] === a &&
                (i.e(`stopped: ${t}`, e),
                I.setState({
                  status: "error",
                  error: t,
                  loadingStartSec: Number.isFinite(a.audio.currentTime)
                    ? a.audio.currentTime
                    : 0,
                }));
            }),
            (r.onRecovered = (e) => {
              if (g?.[_] !== a) return;
              let { queue: t, index: n } = I.getState(),
                r = t[n];
              Y(e, r?.track.videoId === e.videoId ? r.track : void 0);
            }),
            Xe(a, t),
            a
          );
        })),
        bc27.bind(g),
        y(),
        g
      );
    })()),
    xe
  );
}
function y() {
  let { volume: e, muted: t } = I.getState(),
    n = t ? 0 : Math.min(1, Math.max(0, e)) * O;
  if (b) {
    let e = b.ctx.currentTime;
    (b.master.gain.setTargetAtTime(n, e, 0.015),
      (g ?? []).forEach((t, n) => {
        ((t.audio.volume = 1),
          b.decks[n].fader.gain.setTargetAtTime(t.gain, e, 0.015));
      }));
  } else for (let e of g ?? []) e.audio.volume = n * e.gain;
}
var b = null,
  Te = null,
  x = null,
  S = !1;
function Ee() {
  let e = g;
  return e
    ? ((Te ??= r(
        async () => {
          let { createAutomixGraph: e, analyzer: t } = await import(
            `./automix--ik6yuRz.js`
          );
          return { createAutomixGraph: e, analyzer: t };
        },
        __vite__mapDeps([
          16, 17, 18, 1, 6, 8, 3, 19, 4, 5, 20, 2, 7, 21, 22, 12, 23, 24, 25, 9,
          26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 10, 40, 41,
          42, 43, 44, 45, 13,
        ]),
      ).then(({ createAutomixGraph: t, analyzer: n }) => {
        let r = t(
          e.map((e) => e.audio),
          (t) => ({
            front: () => t[_],
            back: () => t[1 - _],
            current: () => {
              if (E?.inParty() || k) return null;
              let { queue: e, index: t, status: n } = I.getState(),
                r = e[t];
              return r && n === `playing` ? De(r) : null;
            },
            next: () => {
              let e = z(!0);
              return e?.kind === `index` ? De(e.queue[e.index]) : null;
            },
            loadBack: async (t) => {
              let n = e[1 - _];
              ((n.gain = 1), y());
              try {
                return (
                  (x = {
                    videoId: t,
                    track: await n.engine.load(t, { autoplay: !1 }),
                  }),
                  !0
                );
              } catch (e) {
                return (
                  (e instanceof Error && e.name === `SupersededError`) ||
                    i.w(
                      `automix couldn't load the next track: ${String(e)}`,
                      t,
                    ),
                  !1
                );
              }
            },
            handoff: Ae,
            sungSpans: ke,
            hold: (e) => {
              ((S = e),
                I.setState(
                  e ? { status: `playing`, mixing: !0 } : { mixing: !1 },
                ));
            },
            finished: () => {
              e[1 - _].engine.stop().catch(() => {});
            },
          }),
          (e) => I.setState({ automixState: e }),
        );
        b = r;
        bc24.analysis(n);
        try {
          bc27.bind(g, b.ctx);
          bc24.attach(b.ctx, b.master, b.decks);
        } catch {
          bc24.note("Sound processing unavailable");
        }
        y();
        return r;
      })),
      Te)
    : Promise.resolve(null);
}
async function bcSoundReady() {
  if (!g) return;
  try {
    const graph = await Ee();
    if (graph?.ctx.state === "suspended") await graph.ctx.resume();
  } catch {
    Te = null;
    bc24.note("Could not start the audio processor");
  }
}
bc27.watch(() => {
  if (bc27.get().spatial && g && !b) void bcSoundReady();
});
bc24.watch(() => {
  if ((bc24.get().eq || bc24.get().normalize) && !b) void bcSoundReady();
});
function De(e) {
  return { videoId: e.track.videoId, title: e.track.title, artist: w(e.track) };
}
var Oe = 8e3;
async function ke(e) {
  let { queue: t } = I.getState(),
    n = t.find((t) => t.track.videoId === e)?.track;
  if (!n) return null;
  let [
      { lookupLyrics: i },
      { endMs: a, hasKnownEnd: o, isGap: s },
      { sungSpansFromLines: c },
    ] = await Promise.all([
      r(
        () => import(`./repository-DG1AwNkc.js`).then((e) => e.r),
        __vite__mapDeps([46, 1, 6, 22, 47, 3, 48, 49, 4, 5, 7]),
      ),
      r(
        () => import(`./model-BLUTolV8.js`).then((e) => e.l),
        __vite__mapDeps([48, 1, 22]),
      ),
      r(
        () => import(`./automix--ik6yuRz.js`),
        __vite__mapDeps([
          16, 17, 18, 1, 6, 8, 3, 19, 4, 5, 20, 2, 7, 21, 22, 12, 23, 24, 25, 9,
          26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 10, 40, 41,
          42, 43, 44, 45, 13,
        ]),
      ),
    ]),
    l = await Promise.race([
      i({
        videoId: e,
        title: n.title,
        artist: w(n),
        durationMs: Math.round((n.durationSec ?? 0) * 1e3),
        album: n.album?.name ?? null,
      }).catch(() => null),
      new Promise((e) => setTimeout(() => e(null), Oe)),
    ]);
  return l?.synced
    ? c(
        l.lines.map((e) => ({
          timeMs: e.timeMs,
          endMs: o(e) ? a(e) : null,
          blank: s(e),
        })),
      )
    : null;
}
function Ae() {
  if (!g) return;
  let e = x;
  x = null;
  let t = z(!0),
    n = t?.kind === `index` ? t.queue[t.index] : void 0;
  !t || t.kind !== `index` || !n || !e || n.track.videoId !== e.videoId
    ? (i.w(
        `automix handoff found the queue moved; playing on`,
        e?.videoId ?? null,
      ),
      b?.dj.cancel())
    : ((_ = 1 - _),
      I.setState((e) => ({
        queue: t.queue,
        index: t.index,
        deck: e.deck + 1,
        status: `playing`,
      })),
      Y(e.track, n.track),
      V(),
      D());
}
function C() {
  if (I.getState().automix) bcReleaseNext();
  I.getState().automix
    ? Ee().then((e) => {
        let { automix: t, automixBars: n } = I.getState();
        e && t && (e.ctx.resume(), (e.dj.transitionBars = n), e.dj.start());
      })
    : b?.dj.stop();
}
function je() {
  return !!t.getQueryData(n)?.info.capabilities.includes(`yt`);
}
var w = (e) => e.artists.map((e) => e.name).join(`, `);
function T(e) {
  return {
    videoId: e.videoId,
    title: e.title,
    artist: w(e),
    artworkUrl: e.thumbnail,
    durationSec: e.durationSec ?? 0,
    streamInfo: null,
    stream: null,
  };
}
var E = null;
function Me(e) {
  E = e;
}
var D = () => E?.onIntent(),
  O = 1,
  k = !1,
  A = 0;
function Ne(e) {
  if (!Number.isFinite(e)) return;
  e = Math.max(0, Math.min(1, e));
  e !== O && ((O = e), y());
}
function Pe(e) {
  k = e;
}
function Fe() {
  (A++, !E?.onLockedTransport(!1) && (J(), v()?.pause(), D()));
}
var j = new Set();
function Ie(e) {
  return (j.add(e), () => j.delete(e));
}
var Le = 4500,
  Re = 0,
  M = null;
function N() {
  M && (clearTimeout(M.timer), (M = null), I.setState({ undoNotice: null }));
}
function ze(e, t) {
  N();
  let { queue: n, index: r } = I.getState(),
    i = ++Re;
  ((M = { token: i, ...e, after: n, afterIndex: r, timer: setTimeout(N, Le) }),
    I.setState({ undoNotice: { token: i, message: t } }));
}
var P = 0,
  F = null,
  I = e()((e, t) => ({
    ...be(),
    queue: [],
    index: -1,
    nowPlaying: null,
    status: `idle`,
    error: null,
    deck: 0,
    automixState: null,
    mixing: !1,
    undoNotice: null,
    playTracks(n, r, i) {
      if (!n.length) return;
      let { queue: a, index: o, shuffle: s } = t(),
        c = ie(a, o, n, r, i);
      (s
        ? ((F = Ve(c.timeline)),
          e({
            queue: ((list) => [
              list[0],
              ...bc27.spread(list.slice(1), list[0]),
            ])(pe(c.timeline, c.startIndex)),
          }),
          R(0))
        : ((F = null), e({ queue: c.timeline }), R(c.startIndex)),
        D());
    },
    playTrack(n, r) {
      let { queue: i, index: a } = t();
      ((F = null), e({ queue: ae(i, a, n, r) }), R(0), D());
    },
    async playVideo(e, n = {}) {
      t().playTrack(
        {
          videoId: e,
          title: n.title ?? ``,
          artists: n.artist ? [{ name: n.artist, id: null }] : [],
          album: null,
          durationSec: n.durationSec ?? null,
          explicit: !1,
          thumbnail: n.artworkUrl ?? null,
          index: null,
          plays: null,
        },
        { title: `Debug`, type: `other` },
      );
    },
    playNext(e, t = null) {
      (He(e, t, !0), D());
    },
    addToQueue(e, t = null) {
      (He(e, t, !1), D());
    },
    jumpTo(n) {
      let { queue: r, index: i } = t();
      if (n === i) return;
      let a = le(r, i, n);
      a && (e({ queue: a.timeline }), R(a.index), D());
    },
    removeAt(n) {
      let { queue: r, index: i } = t();
      n === i ||
        n < 0 ||
        n >= r.length ||
        (bcPrepareMove(t(), n),
        e({ queue: r.filter((e, t) => t !== n), index: n < i ? i - 1 : i }),
        G(),
        D());
    },
    removeEntries(n) {
      let { queue: r, index: i } = t(),
        a = new Set(n);
      a.delete(r[i]?.entryId ?? ``);
      let o = r.filter((e) => a.has(e.entryId));
      const rejection = bcReject(
        t(),
        r.slice(i + 1).filter((x) => a.has(x.entryId)),
      );
      o.length &&
        (e({
          queue: r.filter((e) => !a.has(e.entryId)),
          index:
            i -
            r.slice(0, Math.max(i, 0)).filter((e) => a.has(e.entryId)).length,
        }),
        G(),
        ze(
          { queue: r, index: i, rejection },
          o.length === 1
            ? `Removed ${o[0].track.title}`
            : `Removed ${o.length} songs`,
        ),
        D());
    },
    undo() {
      let n = M;
      if (!n) return;
      let { queue: r, index: i } = t();
      (N(),
        r === n.after &&
          i === n.afterIndex &&
          (bcUndoRemoval(n.rejection),
          e({ queue: n.queue, index: n.index }),
          D()));
    },
    move(n, r) {
      let { queue: i, index: a } = t();
      if (n <= a || r <= a || n >= i.length || r >= i.length || n === r) return;
      let o = [...i],
        [s] = o.splice(n, 1);
      (o.splice(r, 0, s), e({ queue: o }), D());
    },
    clearUpNext() {
      let { queue: n, index: r } = t(),
        i = new Set(
          p(
            n.map((e) => e.tier),
            r,
          ),
        );
      const rejection = bcReject(
        t(),
        n.filter((x, j) => j > r && i.has(j)),
      );
      i.size &&
        (e({ queue: n.filter((e, t) => !i.has(t)) }),
        ze({ queue: n, index: r, rejection }, `Queue cleared`),
        D());
    },
    next() {
      const s = t();
      if (!E?.inParty() && s.status === "playing")
        bc24.finish(s.queue[s.index], true);
      B(!1).then(D);
    },
    previous() {
      let { index: e, queue: n, repeat: r } = t(),
        i = v();
      if ((i?.currentTime ?? L) > 10) return t().seek(0);
      if (e > 0) R(e - 1);
      else if (r === `all` && n.length > 1) R(n.length - 1);
      else return t().seek(0);
      D();
    },
    togglePlay() {
      b?.dj.loopMixing && J();
      let e = v(),
        { nowPlaying: n, status: r, index: a } = t();
      if (!n) return;
      let o = !e || e.paused || r === `error`;
      (o && b?.ctx.resume(),
        !E?.onLockedTransport(o) &&
          (!e || r === `error`
            ? (R(a, {
                startSec:
                  r === "error"
                    ? (t().loadingStartSec ?? 0)
                    : (e?.currentTime ?? L),
              }),
              (L = 0))
            : e.paused
              ? E?.shouldDeferPlay() ||
                e.play().catch((e) => i.w(`play() refused: ${String(e)}`))
              : (A++, J(), e.pause()),
          D()));
    },
    seek(e) {
      if (!Number.isFinite(e)) return;
      let t = v();
      if (!t) {
        const state = I.getState();
        if (state.status === "paused" && state.nowPlaying) {
          L = Math.max(0, Math.min(e, state.nowPlaying.durationSec || e));
          I.setState({ loadingStartSec: L });
          D();
        }
        return;
      }
      t &&
        (J(),
        (t.currentTime = Math.max(0, Math.min(e, t.duration || e))),
        Q(),
        D());
    },
    toggleShuffle() {
      let { queue: n, index: r, shuffle: i } = t(),
        a = n.slice(0, r + 1),
        o = n.slice(r + 1);
      if (i) {
        let t = F ?? new Map(),
          n = he(
            o
              .map((e, n) => ({
                i: n,
                at: t.get(e.entryId) ?? 2 ** 53 - 1 - o.length + n,
              }))
              .sort((e, t) => e.at - t.at)
              .map((e) => e.i),
            o.map((e) => e.tier),
          );
        ((F = null), e({ shuffle: !1, queue: [...a, ...n.map((e) => o[e])] }));
      } else {
        F = Ve(n);
        let t = me(o.map((e) => e.tier));
        e({
          shuffle: !0,
          queue: [
            ...a,
            ...bc27.spread(
              t.map((e) => o[e]),
              a.at(-1),
            ),
          ],
        });
      }
      h(t());
    },
    cycleRepeat() {
      let n = { off: `all`, all: `one`, one: `off` }[t().repeat];
      (e({ repeat: n }), h(t()), n === `off` && G(!0));
    },
    setAutoplay(n) {
      if ((e({ autoplay: n }), h(t()), n)) G(!0);
      else {
        let { queue: n, index: r } = t();
        e({ queue: n.filter((e, t) => t <= r || e.tier !== `autoplay`) });
      }
    },
    setVolume(n) {
      if (!Number.isFinite(n)) return;
      (e({ volume: Math.min(1, Math.max(0, n)), muted: !1 }), y(), h(t()));
    },
    toggleMute() {
      (e({ muted: !t().muted }), y(), h(t()));
    },
    setCrossfade(n) {
      if (!_e.includes(n)) return;
      if (q && n !== t().crossfadeSec) J();
      (e({ crossfadeSec: n, automix: !1 }), h(t()), C());
    },
    setAutomix(n) {
      if (n && q) J();
      (e({ automix: n, automixState: n ? t().automixState : null }),
        h(t()),
        C());
    },
    setAutomixBars(n) {
      if (![4, 8, 16, 32].includes(n)) return;
      (e({ automixBars: n }), h(t()), b && (b.dj.transitionBars = n));
    },
    setShowNerdStats(n) {
      (e({ showNerdStats: n }), h(t()));
    },
    setShowQueueHistory(n) {
      (e({ showQueueHistory: n }), h(t()));
    },
  }));
I.subscribe((e) => {
  M && (e.queue !== M.after || e.index !== M.afterIndex) && N();
});
const bcFailures = new Set();
var L = 0;
function Be(e, t, n) {
  let r = e[t];
  r &&
    !I.getState().queue.length &&
    ((L = n),
    I.setState({
      queue: e,
      index: t,
      nowPlaying: T(r.track),
      status: `paused`,
      error: null,
    }),
    Z(I.getState().nowPlaying),
    `mediaSession` in navigator &&
      (navigator.mediaSession.playbackState = `paused`));
}
r(
  () => import(`./lastQueue-BxsAgZpR.js`).then((e) => e.keepLastQueue()),
  __vite__mapDeps([50, 6, 22, 1, 9]),
);
function Ve(e) {
  return new Map(e.map((e, t) => [e.entryId, t]));
}
function He(e, t, n) {
  if (!e.length) return;
  bcFinishMove(e);
  let { queue: r, index: i } = I.getState(),
    a = e.map((e) => f(e, `user`, t));
  if (i < 0) {
    (I.setState({ queue: a }), R(0));
    return;
  }
  let o = oe(r, i, n);
  I.setState({ queue: [...r.slice(0, o), ...a, ...r.slice(o)] });
}
async function R(e, { startSec: t = 0, auto: n = !1, autoplay: r = !0 } = {}) {
  let a = I.getState().queue[e];
  if (!a) return;
  J();
  if (!n) bcFailures.clear();
  let o = ++P,
    s = A,
    c = () => r && o === P && s === A;
  if (!u(a.track.videoId) && !je())
    I.setState({
      index: e,
      nowPlaying: {
        ...T(a.track),
        title: a.track.title || `Can’t play this here yet`,
      },
      status: `error`,
      loadingStartSec: t,
      error: `YouTube playback needs the BitChord extension.`,
    });
  else {
    (I.setState({
      index: e,
      nowPlaying: T(a.track),
      status: "loading",
      loadingStartSec: t,
      error: null,
    }),
      Z(I.getState().nowPlaying));
    try {
      let e = await we();
      if (o !== P) return;
      const prepared = bcNextDeck;
      if (
        prepared &&
        prepared.ready &&
        bc27.get().fast &&
        !bc27.eligible(a.track) &&
        !a.track.bcSource &&
        prepared.id === a.entryId &&
        prepared.deck === e[1 - _] &&
        prepared.quality === bc24.get().quality &&
        prepared.ready.videoId === a.track.videoId &&
        t === 0 &&
        c() &&
        !I.getState().automix &&
        !E?.inParty()
      ) {
        bcNextDeck = null;
        const previous = e[_];
        _ = 1 - _;
        prepared.deck.gain = 1;
        previous.gain = 0;
        y();
        queueMicrotask(() => {
          if (previous !== g?.[_]) previous.engine.stop().catch(() => {});
        });
        I.setState({ deck: (I.getState().deck || 0) + 1 });
        try {
          await prepared.deck.audio.play();
          if (o !== P) return;
          if (!c()) prepared.deck.audio.pause();
          Y(prepared.ready, a.track);
          I.setState({
            status: prepared.deck.audio.paused ? "paused" : "playing",
          });
          V();
          C();
          return;
        } catch {
          if (o !== P) return;
        }
      } else bcReleaseNext();

      let n = e[_];
      (e[1 - _].engine.stop().catch(() => {}), (n.gain = 1), y());
      if (bc24.get().eq || bc24.get().normalize || bc27.get().spatial)
        await bcSoundReady();
      if (o !== P) return;
      const began = performance.now();
      const original = a.track.bcSource || a.track;
      let chosen = a.track;
      if (!t && bc27.get().music && !E?.inParty() && !u(original.videoId))
        chosen = await bc27.song(original);
      else if (a.track.bcSource && !t) chosen = original;
      if (o !== P) return;
      let r;
      try {
        r = await n.engine.load(chosen.videoId, { startSec: t, autoplay: c });
      } catch (err) {
        if (
          o !== P ||
          chosen.videoId === original.videoId ||
          err?.name === "SupersededError"
        )
          throw err;
        chosen = original;
        r = await n.engine.load(original.videoId, { startSec: t, autoplay: c });
      }
      if (o !== P) return;
      bc27.latency((performance.now() - began) / 1000);
      if (chosen !== a.track) {
        const state = I.getState(),
          pos = state.queue.findIndex((x) => x.entryId === a.entryId);
        if (pos === state.index && pos >= 0) {
          const queue = state.queue.slice();
          a = queue[pos] = { ...queue[pos], track: chosen };
          I.setState({ queue });
        }
      }

      (Y(r, a.track),
        (c() && !n.audio.paused) || I.setState({ status: "paused" }),
        V(),
        C());
    } catch (e) {
      if (o !== P || (e instanceof Error && e.name === `SupersededError`))
        return;

      let t = e instanceof Error ? e.message : String(e);
      bcFailures.add(a.entryId);
      bc24.note("Track load failed");
      const next = z(true);
      const stop =
        !next ||
        next.kind !== "index" ||
        bcFailures.has(next.queue[next.index]?.entryId);
      if (n && stop && I.getState().repeat === "all") {
        bc24.note("Repeat stopped after unavailable tracks");
        t = "No playable track found. " + t;
      }
      (I.setState({ status: "error", error: t }),
        n &&
          c() &&
          !stop &&
          (i.w(`skipping: ${t}`, a.track.videoId),
          setTimeout(() => {
            if (c() && I.getState().status === "error") {
              const next = z(true);
              if (
                next?.kind === "index" &&
                !bcFailures.has(next.queue[next.index]?.entryId)
              )
                B(true);
            }
          }, 1500)));
    }
  }
}
function z(e) {
  let { queue: t, index: n, repeat: r } = I.getState();
  if (e && r === `one`) return { kind: `repeat-one` };
  if (n + 1 < t.length) return { kind: `index`, queue: t, index: n + 1 };
  if (r !== `off` && t.length) {
    let e = t.map((e) => e.tier),
      r = new Set(de(e, n)),
      i = t.filter((e, t) => !r.has(t) && (e.tier !== `user` || t > n));
    return i.length ? { kind: `index`, queue: i, index: 0 } : null;
  }
  return null;
}
async function B(e, t = !1) {
  let n = A,
    r = () => !t && n === A,
    i = z(e);
  if (!i && I.getState().autoplay) {
    const start = P,
      before = I.getState(),
      id = before.queue[before.index]?.entryId;
    await G(true);
    const after = I.getState();
    if (P !== start || after.queue[after.index]?.entryId !== id || n !== A)
      return;
    i = z(e);
  }
  if (!i) e && I.setState({ status: `paused` });
  else if (i.kind === `repeat-one`) {
    let e = v();
    e &&
      ((e.currentTime = 0),
      r()
        ? e.play().catch(() => {
            if (e === v() && e.paused) I.setState({ status: "paused" });
          })
        : I.setState({ status: `paused` }));
  } else
    (I.setState({ queue: i.queue }),
      await R(i.index, { auto: e, autoplay: r() }));
}
function V() {
  let { queue: e, index: t } = I.getState(),
    n = new Set(
      de(
        e.map((e) => e.tier),
        t,
      ),
    );
  (n.size &&
    I.setState({
      queue: e.filter((e, t) => !n.has(t)),
      index: t - [...n].filter((e) => e < t).length,
    }),
    r(
      async () => {
        let { trimmedHistory: e } = await import(`./history-CqIVpRTA.js`);
        return { trimmedHistory: e };
      },
      __vite__mapDeps([51, 22, 1]),
    ).then(({ trimmedHistory: e }) => {
      let { queue: t, index: n, repeat: r } = I.getState(),
        i = e(t, n, r === `all`);
      i && I.setState(i);
    }),
    G());
}
let smartStation = null,
  pendingEntry = null,
  H = null;
function bcSeed(entry) {
  return entry.tier === "autoplay"
    ? entry.source?.id?.match(/^RDAMVM(.+)$/)?.[1] || entry.track.videoId
    : entry.track.videoId;
}
function bcRemember(set, id, limit) {
  if (!id) return;
  set.delete(id);
  set.add(id);
  if (set.size > limit) set.delete(set.values().next().value);
}
function bcSession(state) {
  const current = state.queue[state.index];
  if (!current) return null;
  const seed = bcSeed(current);
  if (
    smartStation?.id !== seed ||
    (current.tier !== "autoplay" && current.entryId !== smartStation.entry)
  ) {
    const anchor =
      current.tier === "autoplay"
        ? state.queue.find((x) => x.track.videoId === seed)
        : current;
    smartStation = {
      id: seed,
      entry: anchor?.entryId ?? current.entryId,
      seed: anchor?.track || {
        ...current.track,
        title:
          current.source?.title?.replace(/ Radio$/, "") || current.track.title,
      },
      pool: [],
      reserve: [],
      cursor: 0,
      played: new Set(),
      rejected: new Set(),
      turn: 0,
      nextProbe: 0,
    };
  }
  const st = smartStation;
  if (st.lastEntry !== current.entryId) {
    const start = Math.max(0, state.index - 25);
    for (const entry of state.queue.slice(start, state.index + 1))
      bcRemember(st.played, entry.track.videoId, 512);
    st.lastEntry = current.entryId;
    st.turn++;
  }
  return st;
}
function bcSnapshot() {
  const st = smartStation,
    a = I.getState(),
    current = a.queue[a.index];
  if (
    !st ||
    !current ||
    st.id !== bcSeed(current) ||
    (current.tier !== "autoplay" && st.entry !== current.entryId)
  )
    return undefined;
  bcSession(a);
  return { seed: st.id, played: [...st.played], rejected: [...st.rejected] };
}
function bcRestore(snapshot) {
  const a = I.getState(),
    current = a.queue[a.index];
  if (!snapshot || !current || snapshot.seed !== bcSeed(current)) return;
  const st = bcSession(a);
  for (const [key, limit] of [
    ["played", 512],
    ["rejected", 256],
  ]) {
    const values = snapshot[key];
    if (!Array.isArray(values)) continue;
    const ordered = new Set();
    for (const id of values.slice(-limit))
      if (typeof id === "string" && id.length <= 256)
        bcRemember(ordered, id, limit);
    for (const id of st[key]) bcRemember(ordered, id, limit);
    st[key] = ordered;
  }
}
function bcReject(state, removed) {
  if (!removed.length || !state.autoplay || E?.inParty()) return;
  const st = bcSession(state);
  if (!st) return;
  const before = new Set(st.rejected);
  for (const item of removed) bcRemember(st.rejected, item.track.videoId, 256);
  return { station: st, before };
}
function bcUndoRemoval(change) {
  H = null;
  pendingEntry = null;
  if (change && change.station === smartStation)
    change.station.rejected = change.before;
}
let bcMove = null;
function bcPrepareMove(state, index) {
  if (index <= state.index) return;
  const item = state.queue[index],
    change = bcReject(state, [item]);
  if (!change) return;
  const token = { change, id: item.track.videoId };
  bcMove = token;
  queueMicrotask(() => {
    if (bcMove === token) bcMove = null;
  });
}
function bcFinishMove(tracks) {
  if (!bcMove) return;
  const { change, id } = bcMove;
  bcMove = null;
  if (
    change.station === smartStation &&
    tracks.some((t) => t.videoId === id) &&
    !change.before.has(id)
  )
    smartStation.rejected.delete(id);
}

function smartDistinct(list, excluded) {
  const ids = new Set(excluded);
  return list.filter((x) => {
    const id = x?.track?.videoId;
    if (!id || ids.has(id)) return false;
    ids.add(id);
    return true;
  });
}
function G(force = false) {
  const state = I.getState(),
    current = state.queue[state.index];
  if (
    !current ||
    !state.autoplay ||
    state.repeat !== "off" ||
    E?.inParty() ||
    u(current.track.videoId)
  )
    return Promise.resolve();
  const ahead = state.queue.slice(state.index + 1);
  if (ahead.length >= 5 || ahead.some((x) => x.tier !== "autoplay"))
    return Promise.resolve();
  if (H && pendingEntry === current.entryId) return H;
  const station = bcSession(state),
    seed = station.id;
  pendingEntry = current.entryId;
  const valid = () => {
    const a = I.getState();
    return (
      H === task &&
      a.autoplay &&
      a.repeat === "off" &&
      !E?.inParty() &&
      a.queue[a.index]?.entryId === current.entryId &&
      a.queue.length - a.index - 1 < 5 &&
      a.queue.slice(a.index + 1).every((x) => x.tier === "autoplay")
    );
  };
  function select(list, recycle = false) {
    const a = I.getState(),
      count = 5 - (a.queue.length - a.index - 1);
    if (count <= 0 || !list.length) return [];
    const history = a.queue.map((x) => x.track);
    const filtered = smartDistinct(list, [
      seed,
      ...station.rejected,
      ...(recycle ? [] : station.played),
      ...history.map((x) => x.videoId),
    ]);
    return filtered.length
      ? ee(
          history,
          recycle ? filtered : bc24.rank(filtered, station, a),
          count,
          station.video,
        )
      : [];
  }
  const task = Promise.resolve()
    .then(async () => {
      if (!valid()) return;
      const { fetchRadio } = await import("./api-B1LGVMR2.js").then((m) => m.n);
      if (!valid()) return;
      const deadline = Date.now() + 8000;
      async function request(id) {
        let timer;
        try {
          const ms = Math.max(0, deadline - Date.now());
          if (!ms) return null;
          return await Promise.race([
            fetchRadio(id),
            new Promise((resolve) => {
              timer = setTimeout(() => resolve(null), ms);
            }),
          ]);
        } catch (err) {
          i.w("AutoPlay: " + String(err), id);
          return null;
        } finally {
          clearTimeout(timer);
        }
      }
      if (!station.pool.length) {
        const first = await request(seed);
        if (!valid()) return;
        if (first) {
          station.pool = smartDistinct(first.candidates || [], [seed]);
          station.video = first.seedIsVideo;
        }
      }
      let picks = select(station.pool);
      if (!picks.length) picks = select(station.reserve);
      if (
        !picks.length &&
        (station.turn >= station.nextProbe || !ahead.length)
      ) {
        // Explore alternate radios only after the known unplayed choices run out.
        const neighbors = [
          ...new Set(
            station.pool
              .map((x) => x.track.videoId)
              .filter((id) => !station.rejected.has(id))
              .slice(0, 12),
          ),
        ];
        if (!neighbors.length && current.track.videoId !== seed)
          neighbors.push(current.track.videoId);
        const tries = Math.min(
          neighbors.length,
          force || !ahead.length ? 4 : 2,
        );
        for (
          let j = 0;
          j < tries && !picks.length && valid() && Date.now() < deadline;
          j++
        ) {
          const next = neighbors[station.cursor++ % neighbors.length];
          const more = await request(next);
          if (!valid()) return;
          if (!more?.candidates?.length) continue;
          station.reserve = smartDistinct(
            [...more.candidates, ...station.reserve],
            [seed],
          ).slice(0, 200);
          picks = select(station.reserve);
        }
        if (!picks.length) station.nextProbe = station.turn + 5;
      }
      if (!picks.length) {
        // Fall back to the least recently played songs without repeating the active queue.
        const available = new Map(
          [...station.pool, ...station.reserve].map((x) => [
            x.track.videoId,
            x,
          ]),
        );
        const ordered = [...station.played]
          .map((id) => available.get(id))
          .filter(Boolean);
        picks = select(ordered, true);
      }
      if (!valid() || !picks.length) return;
      const source = {
        title: station.seed.title + " Radio",
        type: "radio",
        id: "RDAMVM" + seed,
      };
      const now = I.getState();
      const queue = [
        ...now.queue,
        ...picks.map((x) => f(x, "autoplay", source)),
      ];
      // A background append is safe to undo. Manual changes and transitions still invalidate Undo.
      if (
        typeof M !== "undefined" &&
        M &&
        M.after === now.queue &&
        M.afterIndex === now.index
      )
        M.after = queue;
      I.setState({ queue });
    })
    .catch((err) => i.w("AutoPlay: " + String(err), seed))
    .finally(() => {
      if (H === task) {
        H = null;
        pendingEntry = null;
      }
    });
  H = task;
  return task;
}

var We = 15e3,
  K = 0;
function Ge() {
  let { autoplay: e, repeat: t, queue: n, index: r, status: a } = I.getState();
  if (
    !e ||
    t !== `off` ||
    r < 0 ||
    a !== `playing` ||
    E?.inParty() ||
    r + 1 < n.length ||
    H ||
    u(n[r]?.track.videoId)
  )
    return;
  let o = Date.now();
  o - K < We ||
    ((K = o),
    i.i(
      `AutoPlay is on but nothing is queued; asking for the radio again`,
      n[r]?.track.videoId ?? null,
    ),
    G(!0, !0));
}
var Ke = 40,
  q = null;
function J() {
  if (
    (b && (b.dj.mixing || x)
      ? ((x = null), b.dj.cancel(), g && g[1 - _].engine.stop().catch(() => {}))
      : b?.dj.cancel(),
    !q)
  )
    return;
  clearTimeout(q.frame);
  let e = q.pending;
  ((q = null),
    g &&
      (g[1 - _].engine.stop().catch(() => {}), (g[_].gain = 1), y(), e && P++));
}
let bcNextDeck = null;
function bcReleaseNext() {
  const item = bcNextDeck;
  bcNextDeck = null;
  if (item && item.deck !== g?.[_]) item.deck.engine.stop().catch(() => {});
}
function bcPrepareNext() {
  const st = I.getState();
  if (
    !g ||
    st.automix ||
    st.crossfadeSec ||
    q ||
    k ||
    E?.inParty() ||
    st.repeat === "one" ||
    navigator.connection?.saveData
  ) {
    bcReleaseNext();
    return;
  }
  const audio = g[_].audio,
    left = audio.duration - audio.currentTime;
  const entry = st.queue[st.index + 1];
  if (
    bcNextDeck &&
    (!bc27.get().fast ||
      entry?.entryId !== bcNextDeck.id ||
      left > 40 ||
      bcNextDeck.quality !== bc24.get().quality)
  )
    bcReleaseNext();
  if (
    !entry ||
    bcNextDeck ||
    st.status !== "playing" ||
    !Number.isFinite(left) ||
    left > bc27.lead() ||
    !bc27.get().fast ||
    left < 2 ||
    audio.paused ||
    audio.seeking
  )
    return;
  if (bc27.eligible(entry.track)) {
    void bc27.song(entry.track);
    return;
  }
  const began = performance.now();
  const deck = g[1 - _],
    ticket = (bcNextDeck = {
      deck,
      id: entry.entryId,
      quality: bc24.get().quality,
    });
  deck.gain = 0;
  y();
  deck.engine
    .load(entry.track.videoId, { autoplay: false })
    .then((result) => {
      if (ticket === bcNextDeck) {
        ticket.ready = result;
        bc27.latency((performance.now() - began) / 1000);
      }
    })
    .catch(() => {});
}

function qe() {
  bcPrepareNext();
  let e = I.getState();
  if (!g || q || e.automix || !e.crossfadeSec || e.status !== `playing` || k)
    return;
  let t = g[_],
    n = t.audio.duration - t.audio.currentTime;
  if (!Number.isFinite(n) || n > e.crossfadeSec || n < 1) return;
  let r = z(!0);
  if (!r || r.kind !== `index`) return;
  let a = g[1 - _],
    o = r.queue[r.index],
    s = ++P;
  ((q = { token: s, frame: 0, pending: !0 }),
    (a.gain = 0),
    y(),
    i.i(
      `crossfading into the next track over ${Math.round(n)}s`,
      o.track.videoId,
    ),
    a.engine
      .load(o.track.videoId, { autoplay: !0 })
      .then((e) => {
        if (!q || q.token !== s || !g) return;
        if (a.audio.paused) {
          J();
          if (t.audio.ended) B(true);
          return;
        }
        const live = z(true);
        if (
          live?.kind !== "index" ||
          live.queue[live.index]?.entryId !== o.entryId
        ) {
          J();
          if (t.audio.ended) B(true);
          return;
        }
        r = live;
        q.pending = false;
        let n = t,
          i = a;
        ((_ = 1 - _),
          I.setState((e) => ({
            queue: r.queue,
            index: r.index,
            deck: e.deck + 1,
            status: `playing`,
          })),
          Y(e, o.track),
          V());
        let c =
            Math.max(
              0.5,
              Math.min(
                Number.isFinite(n.audio.duration - n.audio.currentTime)
                  ? n.audio.duration - n.audio.currentTime
                  : 0,
                I.getState().crossfadeSec,
              ),
            ) * 1e3,
          l = performance.now(),
          u = () => {
            if (!q || q.token !== s) return;
            let e = Math.min(1, (performance.now() - l) / c);
            ((n.gain = Math.cos((e * Math.PI) / 2)),
              (i.gain = Math.sin((e * Math.PI) / 2)),
              y(),
              e < 1 && !n.audio.ended
                ? (q.frame = window.setTimeout(u, Ke))
                : ((q = null),
                  (i.gain = 1),
                  (n.gain = 1),
                  n.engine.stop().catch(() => {}),
                  y()));
          };
        u();
      })
      .catch((e) => {
        q &&
          q.token === s &&
          (i.w(
            `crossfade load failed: ${String(e)}; the next track starts when this one ends`,
            o.track.videoId,
          ),
          (q = null),
          (a.gain = 1),
          a.engine.stop().catch(() => {}),
          y(),
          t.audio.ended && B(!0));
      }));
}
let bcUpgradeTimer;
function bcScheduleUpgrade(meta) {
  clearTimeout(bcUpgradeTimer);
  if (!bc27.get().upgrade || !g || meta.stream?.mode === "file") return;
  const engine = g[_].engine,
    token = P;
  let tries = 0,
    chosen;
  const check = () => {
    const st = I.getState();
    if (
      !bc27.get().upgrade ||
      token !== P ||
      st.nowPlaying?.videoId !== meta.videoId ||
      engine !== g?.[_]?.engine ||
      bc24.get().quality !== "highest"
    )
      return;
    try {
      const current = engine.bcActual?.();
      if (chosen != null && current?.id === chosen) {
        I.setState({
          nowPlaying: {
            ...st.nowPlaying,
            stream: { ...st.nowPlaying.stream, ...current },
          },
        });
        return;
      }
      if (st.status === "playing" && !st.mixing && chosen == null)
        chosen = engine.bcHigher?.();
    } catch {}
    if (++tries < 4)
      bcUpgradeTimer = setTimeout(check, chosen != null ? 1200 : 9000);
  };
  bcUpgradeTimer = setTimeout(check, 5000);
}

function Y(e, t) {
  bcScheduleUpgrade(e);
  bcFailures.clear();
  const state = I.getState(),
    entry = state.queue[state.index];
  if (entry && entry.track.videoId === e.videoId)
    bc24.begin(entry.track, entry.entryId);
  let n = {
    videoId: e.videoId,
    title: t?.title || e.title,
    artist: (t && w(t)) || e.author.replace(/ - Topic$/, ``),
    artworkUrl: t?.thumbnail ?? e.thumbnails[0]?.url ?? null,
    durationSec: e.durationSec || t?.durationSec || 0,
    streamInfo: `${e.format} via ${e.client}`,
    stream: { ...e.stream, client: e.client },
  };
  (I.setState({ nowPlaying: n, error: null, loadingStartSec: null }),
    Z(n),
    Je());
}
function Je() {
  let e = g?.[_];
  e &&
    r(
      () =>
        import(`./videoDeck-3eTIeqIr.js`).then((t) =>
          t.followVideo(e.engine, e.audio),
        ),
      __vite__mapDeps([
        52, 1, 8, 3, 19, 4, 5, 20, 2, 6, 7, 21, 22, 12, 23, 24, 25, 9, 26, 27,
        28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 10, 40, 41, 42, 43, 44,
        14,
      ]),
    );
}
var X = new Set();
function Ye(e) {
  return (X.add(e), () => X.delete(e));
}
function Xe(e, t) {
  let n = e.audio,
    r = () => _ === t,
    i = (e) => {
      r() &&
        !S &&
        (I.getState().status !== `error` || e === `playing`) &&
        I.setState({ status: e });
    };
  (n.addEventListener(`playing`, () => i(`playing`)),
    n.addEventListener(`pause`, () => {
      if (n.ended) return;
      if (r() && q?.pending) J();
      i(`paused`);
    }),
    n.addEventListener("waiting", () => {
      if (
        r() &&
        !n.paused &&
        I.getState().status === "playing" &&
        n.currentTime > 1
      ) {
        bc24.note("Playback needed more buffer");
        e.engine.bcMoreBuffer?.();
      }
      i("buffering");
    }),
    n.addEventListener(`ended`, () => {
      if (!r() || S) return;
      const st = I.getState();
      if (!E?.inParty()) bc24.finish(st.queue[st.index], false);
      let e = k;
      (X.forEach((e) => e()),
        q?.pending && J(),
        !b?.dj.forceHandoff() && B(!0, e).then(D));
    }),
    n.addEventListener(`timeupdate`, () => {
      if (r()) {
        const st = I.getState();
        if (!E?.inParty() && st.status === "playing")
          bc24.tick(n, st.queue[st.index]);
        qe();
        Ge();
        j.forEach((e) => e());
      }
    }));
  for (let e of [`durationchange`, `ratechange`, `seeked`])
    n.addEventListener(e, () => {
      r() && Q();
    });
  (n.addEventListener(`play`, () => {
    r() &&
      `mediaSession` in navigator &&
      (navigator.mediaSession.playbackState = `playing`);
  }),
    n.addEventListener(`pause`, () => {
      r() &&
        `mediaSession` in navigator &&
        (navigator.mediaSession.playbackState = `paused`);
    }));
}
var Ze = !1;
function Z(e) {
  if (!(`mediaSession` in navigator)) return;
  let t = navigator.mediaSession;
  if (!e) {
    t.metadata = null;
    return;
  }
  if (
    ((t.metadata = new MediaMetadata({
      title: e.title,
      artist: e.artist,
      artwork: e.artworkUrl
        ? [96, 256, 512].map((t) => ({
            src: d(e.artworkUrl, t),
            sizes: `${t}x${t}`,
          }))
        : [],
    })),
    Ze)
  )
    return;
  Ze = !0;
  let n = (e, n) => {
      try {
        t.setActionHandler(e, n);
      } catch {}
    },
    r = () => I.getState(),
    i = () => b?.dj.loopMixing || v()?.paused === !1;
  (n(`play`, () => !i() && r().togglePlay()),
    n(`pause`, () => i() && r().togglePlay()),
    n(`seekto`, (e) => {
      e.seekTime !== void 0 && r().seek(e.seekTime);
    }),
    n(`seekbackward`, (e) =>
      r().seek((v()?.currentTime ?? 0) - (e.seekOffset ?? 10)),
    ),
    n(`seekforward`, (e) =>
      r().seek((v()?.currentTime ?? 0) + (e.seekOffset ?? 10)),
    ),
    n(`previoustrack`, () => r().previous()),
    n(`nexttrack`, () => r().next()));
}
function Q() {
  let e = v();
  if (!(
    !e ||
    !(`mediaSession` in navigator) ||
    !Number.isFinite(e.duration) ||
    e.duration <= 0
  ))
    try {
      navigator.mediaSession.setPositionState({
        duration: e.duration,
        playbackRate: e.playbackRate,
        position: Math.min(e.currentTime, e.duration),
      });
    } catch {}
}
var $ = { title: `Listen Together`, type: `queue` },
  Qe = {
    load(e, t, n, r, i) {
      return (
        (F = null),
        I.setState({ queue: e.map((e, n) => f(e, t[n] ?? `user`, $)) }),
        R(n, { startSec: r, autoplay: i })
      );
    },
    play() {
      let e = v();
      e?.paused &&
        e.play().catch((e) => i.w(`party play() refused: ${String(e)}`));
    },
    pause() {
      let e = v();
      e && !e.paused && (J(), e.pause());
    },
    seekTo(e) {
      let t = v();
      t && (J(), (t.currentTime = Math.max(0, e)), Q());
    },
    setUpcoming(e, t) {
      let { queue: n, index: r } = I.getState();
      r < 0 ||
        I.setState({
          queue: [
            ...n.slice(0, r + 1),
            ...e.map((e, n) => f(e, t[n] ?? `user`, $)),
          ],
        });
    },
  };
export {
  bcSnapshot,
  bcRestore,
  Ie as a,
  Fe as c,
  Pe as d,
  Ne as f,
  p as g,
  ue as h,
  Se as i,
  Be as l,
  ge as m,
  v as n,
  Ye as o,
  I as p,
  Ce as r,
  Qe as s,
  _e as t,
  Me as u,
};
