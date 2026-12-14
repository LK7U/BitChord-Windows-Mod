const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      "assets/library-CpppAHbV.js",
      "assets/rolldown-runtime-COiEfhsA.js",
      "assets/react-Dm4kInid.js",
      "assets/trackLog-CyDXzvcu.js",
      "assets/BitChord-shared-DkcDKbvR.js",
      "assets/ids-CufHs5zA.js",
      "assets/player-BphAfne2.js",
      "assets/useExtension-CMzZcntw.js",
      "assets/config-Dpk0RJ1Y.js",
      "assets/preload-helper-BLdHbfdN.js",
      "assets/artwork-D4dqvi0V.js",
      "assets/builder-DwWFXvZB.js",
      "assets/index-D4KmC3wO.js",
      "assets/queries-aLddAfim.js",
      "assets/innertube-BylVfw8K.js",
      "assets/bridge-nFBtROXQ.js",
      "assets/api-B1LGVMR2.js",
      "assets/middleware-ZXcm-2wU.js",
      "assets/react-dom-DZJON9t6.js",
      "assets/PrefetchLink-Cr6HagKM.js",
      "assets/PageHeader-DnSRK1A6.js",
      "assets/TrackMenu-C6yOUa9V.js",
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
      "assets/store-D8PhrCn5.js",
      "assets/offset-DpnaBAb1.js",
      "assets/x-fZq-AAD2.js",
      "assets/meshPalette-DQoxRBHv.js",
      "assets/Dialog-Lq5cAbX8.js",
      "assets/index-C5xNSKjc.css",
    ]),
) => i.map((i) => d[i]);
import { t as e } from "./preload-helper-BLdHbfdN.js";
import { P as t } from "./BitChord-shared-DkcDKbvR.js";
import { r as n } from "./ids-CufHs5zA.js";
import {
  i as r,
  l as i,
  p as a,
  a as bcOnTime,
  bcSnapshot,
  bcRestore,
} from "./player-BphAfne2.js";
var o = `bitchord:last-queue`;
function s(e, n, r) {
  if (n < 0 || n >= e.length) return null;
  let [i, a] = t(e.length, n);
  return { queue: e.slice(i, a), index: n - i, positionSec: Math.max(0, r) };
}
var c = new Set([`context`, `user`, `autoplay`]);
function l(raw) {
  try {
    const saved = JSON.parse(raw ?? "null");
    if (
      !Array.isArray(saved?.queue) ||
      !Number.isInteger(saved.index) ||
      saved.index < 0 ||
      saved.index >= saved.queue.length
    )
      return null;
    const queue = [],
      seen = new Set();
    let index = -1,
      next = -1;
    for (const [i, item] of saved.queue.entries()) {
      if (
        !item ||
        typeof item.entryId !== "string" ||
        !item.entryId ||
        !c.has(item.tier) ||
        typeof item.track?.videoId !== "string" ||
        !item.track.videoId ||
        seen.has(item.entryId)
      )
        continue;
      seen.add(item.entryId);
      const track = { ...item.track };
      track.artists = Array.isArray(track.artists)
        ? track.artists.filter((x) => typeof x?.name === "string")
        : [];
      if (typeof track.title !== "string") track.title = "";
      if (
        typeof track.thumbnail !== "string" ||
        track.thumbnail.startsWith("blob:")
      )
        track.thumbnail = null;
      if (i === saved.index) index = queue.length;
      if (i > saved.index && next < 0) next = queue.length;
      queue.push({ ...item, track });
    }
    if (!queue.length) return null;
    const same = index >= 0;
    if (!same) index = next >= 0 ? next : queue.length - 1;
    const pos = Number(saved.positionSec);
    return {
      queue,
      index,
      positionSec: same && Number.isFinite(pos) ? Math.max(0, pos) : 0,
      radioMemory: same ? saved.radioMemory : undefined,
    };
  } catch {
    return null;
  }
}
function u() {
  let t = null;
  try {
    t = l(localStorage.getItem(o));
  } catch {}
  (t &&
    !a.getState().queue.length &&
    (i(t.queue, t.index, t.positionSec), bcRestore(t.radioMemory)),
    t?.queue.some((e) => n(e.track.videoId)) &&
      e(
        () =>
          import(`./library-CpppAHbV.js`)
            .then((e) => e.i)
            .then((e) => e.startLocalLibrary().then(e.refreshQueueArtwork)),
        __vite__mapDeps([
          0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
          20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36,
          37, 38,
        ]),
      ));
  let savedEntry = t?.queue[t.index]?.entryId;
  let position = t?.positionSec ?? 0;
  let checkpoint = position;
  function save() {
    const state = a.getState(),
      current = state.queue[state.index];
    if (!current) {
      if (!state.queue.length) {
        try {
          localStorage.removeItem(o);
        } catch {}
        savedEntry = undefined;
        position = checkpoint = 0;
      }
      return;
    }
    // Queue replacement and audio selection can arrive in separate notifications.
    if (state.nowPlaying && state.nowPlaying.videoId !== current.track.videoId)
      return;
    const changed = savedEntry !== current.entryId;
    if (changed) {
      savedEntry = current.entryId;
      position = 0;
    }
    if (state.status === "loading" || Number.isFinite(state.loadingStartSec)) {
      position = Number.isFinite(state.loadingStartSec)
        ? Math.max(0, state.loadingStartSec)
        : 0;
    } else if (
      state.status !== "error" &&
      (!changed || state.status === "playing")
    ) {
      const sec = r()?.sec;
      if (Number.isFinite(sec)) position = Math.max(0, sec);
    }
    const data = s(state.queue, state.index, position);
    if (!data) return;
    data.radioMemory = bcSnapshot();
    data.queue = data.queue.map((entry) =>
      entry.track.thumbnail?.startsWith?.("blob:")
        ? { ...entry, track: { ...entry.track, thumbnail: null } }
        : entry,
    );
    try {
      localStorage.setItem(o, JSON.stringify(data));
      checkpoint = position;
    } catch {
      try {
        const brief = s(state.queue, state.index, position);
        brief.queue = brief.queue.map(({ track, ...entry }) => ({
          ...entry,
          track: { ...track, thumbnail: null },
        }));
        localStorage.setItem(o, JSON.stringify(brief));
        checkpoint = position;
      } catch {}
    }
  }
  a.subscribe((after, before) => {
    if (
      after.queue !== before.queue ||
      after.index !== before.index ||
      (after.status !== before.status &&
        ["loading", "playing", "paused"].includes(after.status)) ||
      after.nowPlaying?.videoId !== before.nowPlaying?.videoId ||
      after.loadingStartSec !== before.loadingStartSec
    )
      save();
  });
  bcOnTime(() => {
    const state = a.getState();
    if (
      Number.isFinite(state.loadingStartSec) ||
      (state.status !== "playing" && state.status !== "paused")
    )
      return;
    const sec = r()?.sec;
    if (
      Number.isFinite(sec) &&
      (Math.abs(sec - checkpoint) >= 10 ||
        (state.status === "paused" && Math.abs(sec - checkpoint) >= 0.5))
    )
      save();
  });
  window.addEventListener("pagehide", save);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") save();
  });
}
export { u as keepLastQueue };
