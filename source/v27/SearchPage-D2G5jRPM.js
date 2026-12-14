import { bc26, clip } from "./bc26.js";
const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = ["assets/web-Dwpdzahe.js", "assets/rolldown-runtime-COiEfhsA.js"]),
) => i.map((i) => d[i]);
import { i as e } from "./rolldown-runtime-COiEfhsA.js";
import { n as t, t as n } from "./react-Dm4kInid.js";
import { i as r, y as i, a as bcUseQuery } from "./useExtension-CMzZcntw.js";
import {
  C as a,
  L as o,
  N as s,
  O as c,
  R as l,
  S as u,
  n as d,
  t as f,
  w as p,
} from "./queries-aLddAfim.js";
import { n as m } from "./innertube-BylVfw8K.js";
import { t as h } from "./preload-helper-BLdHbfdN.js";
import { at as g } from "./BitChord-shared-DkcDKbvR.js";
import { F as _, m as v } from "./api-B1LGVMR2.js";
import { t as y } from "./middleware-ZXcm-2wU.js";
import { _ as b, t as x, v as S } from "./PrefetchLink-Cr6HagKM.js";
import { p as C } from "./player-BphAfne2.js";
import {
  M as w,
  N as T,
  _ as E,
  a as D,
  f as O,
  g as k,
  h as ee,
  t as A,
  u as j,
  v as M,
} from "./TrackMenu-C6yOUa9V.js";
import { t as te } from "./createLucideIcon-B1SVKVR3.js";
import { t as ne } from "./check-C6UOw9Tu.js";
import { t as re } from "./x-fZq-AAD2.js";
import {
  W as ie,
  Z as ae,
  ft as oe,
  mt as se,
  pt as ce,
  r as N,
} from "./index-D4KmC3wO.js";
import { t as P } from "./SegmentedControl-vsRLNR9_.js";
import { i as le, n as ue, r as de } from "./States-DUGMnVy6.js";
import { t as fe } from "./useLoadMore-DoEuyHt9.js";
var F = {
  name: `arrow-up-left`,
  size: 24,
  node: [
    [`path`, { d: `M7 17V7h10`, key: `11bw93` }],
    [`path`, { d: `M17 17 7 7`, key: `2786uv` }],
  ],
};
F.node;
var pe = te(F),
  I = e(t(), 1),
  L = n()(
    y(
      (e) => ({
        items: [],
        record: (t) =>
          e((e) => ({
            items: [t, ...e.items.filter((e) => e.id !== t.id)].slice(0, 20),
          })),
        remove: (t) => e((e) => ({ items: e.items.filter((e) => e.id !== t) })),
        clear: () => e({ items: [] }),
      }),
      { name: `bitchord:search-history`, version: 1 },
    ),
  ),
  R = i(),
  z = (e) => e.kind === `song` || e.kind === `video`,
  me = {
    song: `Song`,
    video: `Video`,
    album: `Album`,
    playlist: `Playlist`,
    "spotify-playlist": `Spotify Playlist`,
    artist: `Artist`,
    episode: `Episode`,
    podcast: `Podcast`,
    unknown: ``,
  },
  B = (e) =>
    e.subtitle || e.artists.map((e) => e.name).join(`, `) || me[e.kind],
  V = `group/row relative mx-[calc(var(--body-gutter)-10px)] grid min-h-16 grid-cols-[52px_minmax(0,1fr)_auto] items-center gap-x-4 rounded-row px-2.5 py-1.5 hover:bg-quinary data-active:bg-quinary`,
  he = `after:pointer-events-none after:absolute after:right-2.5 after:bottom-0 after:left-[78px] after:h-px after:scale-y-50 after:bg-outline after:content-[''] last:after:hidden`,
  H = `col-span-2 grid grid-cols-subgrid items-center text-left outline-none before:absolute before:inset-0 before:rounded-row focus-visible:bg-none focus-visible:before:bg-key/14`,
  U = `relative z-1 grid size-10 place-items-center rounded-full text-on-surface-variant hover:bg-quinary hover:text-primary focus-visible:opacity-100 [&_svg]:size-[18px]`,
  ge = `${U} opacity-0 group-hover/row:opacity-100 group-data-active/row:opacity-100 data-open:opacity-100`;
function _e({ item: e }) {
  let [t, n] = (0, I.useState)(!1);
  return (0, R.jsx)(`button`, {
    type: `button`,
    className: ge,
    "aria-label": `Add ${e.title} to queue`,
    title: `Add to Queue (Shift+Enter)`,
    "data-open": t || void 0,
    onMouseDown: (e) => e.preventDefault(),
    onClick: (t) => {
      (t.stopPropagation(), C.getState().addToQueue([M(e)]), n(!0));
    },
    children: t ? (0, R.jsx)(ne, { strokeWidth: 2.4 }) : (0, R.jsx)(T, {}),
  });
}
function W({ item: e, onMenuOpenChange: t }) {
  return (0, R.jsxs)(R.Fragment, {
    children: [
      (0, R.jsx)(_e, { item: e }),
      (0, R.jsx)(A, { track: M(e), onOpenChange: t, className: U }),
    ],
  });
}
function G({ item: e }) {
  return (0, R.jsxs)(R.Fragment, {
    children: [
      (0, R.jsx)(ae, {
        src: e.thumbnail,
        displayWidth: 52,
        radius: e.kind === `artist` ? `50%` : `var(--radius-row)`,
      }),
      (0, R.jsxs)(`span`, {
        className: `flex min-w-0 flex-col gap-0.5`,
        children: [
          (0, R.jsxs)(`span`, {
            className: `flex min-w-0 items-center type-body text-primary`,
            children: [
              e.explicit &&
                (0, R.jsx)(`span`, {
                  className: `flex-none [&>svg]:ms-0 [&>svg]:me-1`,
                  children: (0, R.jsx)(D, {}),
                }),
              (0, R.jsx)(`span`, { className: `truncate`, children: e.title }),
            ],
          }),
          (0, R.jsx)(`span`, {
            className: `truncate type-callout text-on-surface-variant`,
            children: B(e),
          }),
        ],
      }),
    ],
  });
}
function K({
  item: e,
  href: t,
  onPick: n,
  trailing: r,
  active: i,
  option: a,
  divided: o,
}) {
  return (0, R.jsxs)(`li`, {
    className: o ? `${V} ${he}` : V,
    "data-active": i || void 0,
    ...a,
    onClick: a ? n : void 0,
    onContextMenu: O(e),
    children: [
      a
        ? (0, R.jsx)(`span`, {
            className: `col-span-2 grid cursor-default grid-cols-subgrid items-center`,
            children: (0, R.jsx)(G, { item: e }),
          })
        : t
          ? (0, R.jsx)(x, {
              to: t,
              className: H,
              onClick: n,
              children: (0, R.jsx)(G, { item: e }),
            })
          : (0, R.jsx)(`button`, {
              type: `button`,
              className: H,
              onClick: n,
              children: (0, R.jsx)(G, { item: e }),
            }),
      (0, R.jsx)(`span`, { className: `flex items-center`, children: r }),
    ],
  });
}
var ve = 3,
  ye = 300;
function be({
  initial: e,
  onSearch: t,
  placeholder: n,
  live: r = !1,
  controls: i,
  children: o,
}) {
  let [c, l] = (0, I.useState)(e),
    [u, d] = (0, I.useState)(!1),
    [f, p] = (0, I.useState)(-1),
    m = (0, I.useRef)(null),
    h = (0, I.useId)(),
    g = s(),
    _ = !r && u && c.trim().length > 0,
    v = a(_ ? c : ``),
    y = L((e) => e.record);
  ((0, I.useEffect)(() => {
    (l(e), d(!1));
  }, [e]),
    (0, I.useEffect)(() => {
      e || m.current?.focus();
    }, []));
  let b = (0, I.useRef)(t);
  ((b.current = t),
    (0, I.useEffect)(() => {
      let e = () => {
        (l(``), d(!1), p(-1), b.current(``), m.current?.focus());
      };
      return (
        window.addEventListener(N, e),
        () => window.removeEventListener(N, e)
      );
    }, []),
    (0, I.useEffect)(() => {
      if (!r || !u) return;
      let e = setTimeout(() => b.current(c.trim()), ye);
      return () => clearTimeout(e);
    }, [r, u, c]));
  let x = _
      ? [
          ...(v.data?.queries ?? [])
            .slice(0, ve)
            .map((e) => ({ kind: `query`, text: e.text })),
          ...(v.data?.items ?? []).map((e) => ({ kind: `item`, item: e })),
        ]
      : [],
    S = x.length > 0,
    w = () => {
      (d(!1), p(-1), m.current?.blur());
    },
    T = (e) => {
      if (!e) return c.trim() ? (w(), t(c.trim())) : void 0;
      if ((w(), e.kind === `query`)) return (l(e.text), t(e.text));
      y(e.item);
      let n = j(e.item);
      n
        ? g(n)
        : k(e.item, void 0, { title: c.trim(), type: `search`, id: c.trim() });
    },
    E = (e) => {
      (l(e), p(-1), m.current?.focus());
    },
    D = () => {
      (l(``), d(!1), p(-1), t(``), m.current?.focus());
    };
  return (0, R.jsxs)(R.Fragment, {
    children: [
      (0, R.jsxs)(`div`, {
        className: `sticky top-0 z-[calc(var(--z-default)+5)] flex flex-col gap-1 bg-page px-(--body-gutter) pt-1 pb-1.5`,
        children: [
          (0, R.jsxs)(`form`, {
            role: `search`,
            className: `me-(--top-bar-trailing-width,0px) flex h-11 items-center gap-1 rounded-search bg-surface-variant ps-2 pe-3`,
            onSubmit: (e) => {
              (e.preventDefault(), T(x[f]));
            },
            children: [
              (0, R.jsx)(`button`, {
                type: `submit`,
                className: `grid size-8 flex-none place-items-center rounded-full text-on-surface-variant enabled:hover:bg-quinary`,
                "aria-label": `Search`,
                disabled: !c.trim(),
                children: (0, R.jsx)(ce, { size: 20, strokeWidth: 2.2 }),
              }),
              (0, R.jsx)(`input`, {
                ref: m,
                className: `h-full min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 type-body text-primary caret-primary outline-none placeholder:text-on-surface-variant placeholder:opacity-100 [&::-webkit-search-cancel-button]:hidden`,
                type: `search`,
                value: c,
                placeholder: n,
                "aria-label": `Search`,
                role: `combobox`,
                "aria-expanded": x.length > 0,
                "aria-controls": h,
                "aria-activedescendant": f >= 0 ? `${h}-${f}` : void 0,
                autoComplete: `off`,
                spellCheck: !1,
                onChange: (e) => {
                  let t = e.target.value;
                  (l(t), p(-1), t.trim() ? d(!0) : D());
                },
                onKeyDown: (t) => {
                  if (t.key === `ArrowDown`)
                    (t.preventDefault(),
                      p((e) => Math.min(e + 1, x.length - 1)));
                  else if (t.key === `ArrowUp`)
                    (t.preventDefault(), p((e) => Math.max(e - 1, -1)));
                  else if (t.key === `Escape` && u)
                    (t.preventDefault(), l(e), w());
                  else if (t.key === `Enter` && t.shiftKey) {
                    let e = x[f];
                    if (e?.kind !== `item` || !z(e.item)) return;
                    (t.preventDefault(), C.getState().addToQueue([M(e.item)]));
                  }
                },
              }),
              c &&
                (0, R.jsx)(`button`, {
                  type: `button`,
                  className: `grid size-7 flex-none place-items-center rounded-full text-on-surface-variant hover:bg-quinary`,
                  "aria-label": `Clear search`,
                  onClick: D,
                  children: (0, R.jsx)(re, { size: 18, strokeWidth: 2.2 }),
                }),
            ],
          }),
          i?.({ empty: !c, suggesting: S }),
        ],
      }),
      S
        ? (0, R.jsx)(`ul`, {
            id: h,
            role: `listbox`,
            "aria-label": `Suggestions`,
            className: `pt-2 pb-10`,
            children: x.map((e, t) => {
              let n = {
                id: `${h}-${t}`,
                role: `option`,
                "aria-selected": t === f,
                onMouseDown: (e) => e.preventDefault(),
                onMouseEnter: () => p(t),
              };
              if (e.kind === `query`) {
                let r = x[t + 1]?.kind === `item`;
                return (0, R.jsxs)(
                  I.Fragment,
                  {
                    children: [
                      (0, R.jsxs)(`li`, {
                        ...n,
                        "data-active": t === f || void 0,
                        className: `mx-[calc(var(--body-gutter)-10px)] grid cursor-default grid-cols-[22px_minmax(0,1fr)_40px] items-center gap-x-4 rounded-row py-1.5 ps-2.5 pe-1 data-active:bg-quinary`,
                        onClick: () => T(e),
                        children: [
                          (0, R.jsx)(ce, {
                            size: 22,
                            strokeWidth: 2,
                            className: `text-on-surface-variant`,
                            "aria-hidden": `true`,
                          }),
                          (0, R.jsx)(`span`, {
                            className: `truncate type-title-3-emphasized text-primary`,
                            children: e.text,
                          }),
                          (0, R.jsx)(`button`, {
                            type: `button`,
                            tabIndex: -1,
                            className: U,
                            "aria-label": `Edit “${e.text}”`,
                            title: `Fill in the search field`,
                            onClick: (t) => {
                              (t.stopPropagation(), E(e.text));
                            },
                            children: (0, R.jsx)(pe, {}),
                          }),
                        ],
                      }),
                      r &&
                        (0, R.jsx)(`li`, {
                          role: `presentation`,
                          className: `mx-(--body-gutter) my-2 h-px scale-y-50 bg-outline/40`,
                        }),
                    ],
                  },
                  `q-${e.text}`,
                );
              }
              let { item: r } = e;
              return (0, R.jsx)(
                K,
                {
                  item: r,
                  onPick: () => T(e),
                  active: t === f,
                  option: n,
                  trailing: z(r) && (0, R.jsx)(W, { item: r }),
                },
                `i-${r.id}`,
              );
            }),
          })
        : o,
    ],
  });
}
var q = {
  top: [],
  songs: [],
  artists: [],
  albums: [],
  playlists: [],
  videos: [],
};
function xe(e) {
  return e.has_continuation
    ? async () => {
        try {
          let t = await e.getContinuation();
          return {
            data: _({ contents: t.contents ? [t.contents] : [] }),
            next: xe(t),
          };
        } catch (e) {
          if (/did not have any content|no continuation/i.test(String(e)))
            return { data: q, next: null };
          throw e;
        }
      }
    : null;
}
function bcClean(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}
function bcNear(a, b) {
  if (a === b) return 1;
  const len = Math.max(a.length, b.length);
  if (
    Math.min(a.length, b.length) < 3 ||
    len > 48 ||
    Math.abs(a.length - b.length) > 2
  )
    return 0;
  const max = len >= 7 ? 2 : 1;
  if (Math.abs(a.length - b.length) > max) return 0;
  if (max === 1) {
    let i = 0;
    while (i < Math.min(a.length, b.length) && a[i] === b[i]) i++;
    const match =
      a.length === b.length
        ? a.slice(i + 1) === b.slice(i + 1) ||
          (a[i] === b[i + 1] &&
            a[i + 1] === b[i] &&
            a.slice(i + 2) === b.slice(i + 2))
        : a.slice(i + Number(a.length > b.length)) ===
          b.slice(i + Number(b.length > a.length));
    return match ? (len < 4 ? 0.68 : 0.82) : 0;
  }
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i),
    prev2 = null;
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let min = i;
    for (let j = 1; j <= b.length; j++) {
      const swap =
        i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]
          ? prev2[j - 2] + 1
          : Infinity;
      row[j] = Math.min(
        row[j - 1] + 1,
        prev[j] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
        swap,
      );
      min = Math.min(min, row[j]);
    }
    if (min > max) return 0;
    prev2 = prev;
    prev = row;
  }
  return prev[b.length] <= max
    ? prev[b.length] === 1
      ? len < 4
        ? 0.68
        : 0.82
      : 0.69
    : 0;
}
const bcVariants = [
  /\b(remix|refix|bootleg|mashup)\b/,
  /\b(live|ao vivo|concert)\b/,
  /\b(cover|tribute|originally performed|rendition)\b/,
  /\b(karaoke|backing track)\b/,
  /\b(instrumental|no vocals)\b/,
  /\b(sped up|speed up|nightcore|acelerad[ao]|speed version)\b/,
  /\b(slowed|slow version|slowed down|reverb)\b/,
  /\b(acoustic|acustic[ao]|unplugged)\b/,
  /\b(8d|bass boosted|extended mix|radio edit|tiktok version)\b/,
];
function bcVersionScore(q, title, artist, item, baseScore) {
  const official =
    /\b(official (music )?(video|audio|visualizer)|video oficial|audio oficial)\b/;
  const bare = (s) =>
    s
      .replace(official, " ")
      .replace(/\b(lyrics|lyric video|visualizer|hd|4k|explicit)\b/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  const stripped = bare(title),
    query = bare(q);
  let bias = 0;
  if (
    query &&
    stripped &&
    (stripped === query ||
      query === stripped + " " + artist ||
      query === artist + " " + stripped)
  ) {
    if (title !== stripped && query !== title) bias += 13;
    if (item.kind === "song") bias += 4;
  }
  if (
    official.test(title) ||
    item.isOfficial === true ||
    item.verified === true
  )
    bias += 5;
  if (title !== q)
    for (const re of bcVariants) {
      const want = re.test(q),
        has = re.test(title);
      if (has) bias += want ? 21 : -29;
      else if (want) bias -= 11;
    }
  if (
    /\b(cover band|karaoke|tribute band|tribute to|covers)\b/.test(artist) &&
    !/\b(cover|covers|tribute|karaoke)\b/.test(q)
  )
    bias -= 28;
  if (item.unavailable) bias -= 60;
  const compact = query.replaceAll(" ", ""),
    short = stripped.replaceAll(" ", ""),
    name = artist.replaceAll(" ", "");
  if (
    short &&
    compact.length >= 5 &&
    stripped !== query &&
    (compact === short ||
      (name && (compact === name + short || compact === short + name)))
  )
    bias += Math.max(0, 98 - bias - (baseScore || 0));
  return bias;
}
function bcScore(input, item) {
  const q = bcClean(input),
    title = bcClean(item.title);
  if (!q || !title) return 0;
  const song = item.kind === "song",
    media = song || item.kind === "video";
  const artist = media
    ? bcClean(
        item.artists?.map((a) => a?.name).join(" ") ||
          String(item.subtitle || "")
            .replace(/^(song|video|música)\s*[•·]\s*/i, "")
            .split(/[•·]/)[0],
      )
    : "";
  const words = q.split(" ").slice(0, 24),
    tokens = title.split(" ").slice(0, 40),
    names = artist ? artist.split(" ").slice(0, 22) : [];
  const match = (a, b) =>
    a.reduce((sum, w) => sum + Math.max(0, ...b.map((v) => bcNear(w, v))), 0) /
    a.length;
  const cover = match(words, tokens.concat(names)),
    precision = match(tokens, words);
  let score = 65 * cover + 21 * precision + (song ? 6 : 0);
  if (q === title) score += item.kind === "artist" ? 40 : 26;
  if (artist && (q === artist + " " + title || q === title + " " + artist))
    score += 40;
  if (item.bcLyric && q !== title) score = Math.max(96, score + 42);
  if (
    media &&
    (q === title ||
      (artist && (q === title + " " + artist || q === artist + " " + title)))
  )
    score += 80;
  if (media && q.length >= 4 && title.startsWith(q) && title !== q) score += 14;
  if (media) score += bcVersionScore(q, title, artist, item, score);
  return score;
}
function bcUnique(items) {
  const map = new Map();
  for (const item of items) {
    if (!item?.id) continue;
    const prev = map.get(item.id);
    if (!prev || (!prev.artists?.length && item.artists?.length))
      map.set(item.id, item);
  }
  return [...map.values()];
}
function bcRank(query, data) {
  const hits = bc26.matches(query);
  if (hits.length)
    data = {
      ...data,
      songs: [
        ...data.songs.map((x) =>
          hits.some((h) => h.id === x.id && h.bcLyric)
            ? { ...x, bcLyric: true }
            : x,
        ),
        ...hits,
      ],
    };
  const scores = new Map(),
    score = (x) => {
      if (!scores.has(x)) scores.set(x, bcScore(query, x));
      return scores.get(x);
    };
  const sorted = (items) => bcUnique(items).sort((a, b) => score(b) - score(a));
  const songs = sorted(data.songs),
    videos = sorted(data.videos);
  const best = sorted([
    ...data.top,
    ...songs,
    ...data.artists,
    ...data.albums,
    ...data.playlists,
    ...videos,
  ])[0];
  const original = data.top[0],
    top =
      best &&
      (!original ||
        best.id === original.id ||
        (score(best) >= 77 && score(best) > score(original) + 5))
        ? [best]
        : data.top;
  return { ...data, songs, videos, top };
}
function bcNeedsMore(query, data) {
  if (!data || query.length < 3 || !bcClean(query)) return false;
  const exact = (x) => x.kind === "song" && bcScore(query, x) >= 96;
  return (
    !data.top.some(exact) &&
    !data.songs.some(exact) &&
    !data.artists.some((x) => bcClean(x.title) === bcClean(query))
  );
}
function bcCombined(query, base, extra) {
  if (!extra?.length) return base;
  const ranked = bcRank(query, { ...base, songs: [...base.songs, ...extra] });
  return { ...ranked, songs: ranked.songs.slice(0, 25) };
}
function useBcSupplement(input, filter, primary) {
  const query = input.trim().replace(/\s+/g, " ");
  const enabled = I.useMemo(
    () => !filter && bcNeedsMore(query, primary),
    [query, filter, primary],
  );
  const extra = bcUseQuery({
    queryKey: ["music", "extra-songs-v3", query],
    enabled,
    retry: false,
    staleTime: 3e5,
    gcTime: 3e5,
    refetchOnWindowFocus: false,
    queryFn: async ({ signal }) => {
      const client = await m();
      if (signal.aborted) return [];
      let timer;
      let cancel;
      let response;
      try {
        const stop = new Promise((resolve) => {
          cancel = () => resolve(null);
          timer = setTimeout(cancel, 4500);
          signal.addEventListener("abort", cancel, { once: true });
        });
        response = await Promise.race([
          client.music.search(query, { type: "song" }),
          stop,
        ]);
        if (!response) return [];
      } finally {
        signal.removeEventListener("abort", cancel);
        clearTimeout(timer);
      }
      return signal.aborted ? [] : _(response).songs;
    },
  });
  return I.useMemo(
    () => ({
      results:
        enabled && extra.data
          ? bcCombined(query, primary, extra.data)
          : primary,
      waiting: enabled && extra.isFetching && !extra.data,
    }),
    [query, primary, enabled, extra.data, extra.isFetching],
  );
}
async function Se(e, t) {
  e = e.trim().replace(/\s+/g, " ");
  let n = await m();
  if (!t) return { data: bcRank(e, _(await n.music.search(e))), next: null };
  let { YTMusic: r } = await h(
      async () => {
        let { YTMusic: e } = await import(`./web-Dwpdzahe.js`);
        return { YTMusic: e };
      },
      __vite__mapDeps([0, 1]),
    ),
    i = new r.Search(
      await n.actions.execute(`/search`, {
        query: e,
        params: t,
        client: `YTMUSIC`,
      }),
      n.actions,
      !0,
    );
  return { data: bcRank(e, _(i)), next: xe(i) };
}
var Ce = (e, t) =>
  l({
    queryKey: [`music`, `search-pages-v3`, e.trim(), t ?? null],
    queryFn: ({ pageParam: n }) => (n ? n() : Se(e.trim(), t)),
    initialPageParam: null,
    getNextPageParam: (e) => e.next ?? void 0,
    staleTime: 3e5,
    gcTime: 3e5,
  });
function we(e, t) {
  let { ready: n } = p();
  return o({ ...Ce(e, t), enabled: n && e.trim().length > 0 });
}
function Te(e) {
  let [t = q, ...n] = e,
    r = { ...t };
  for (let e of n)
    for (let t of [`songs`, `artists`, `albums`, `playlists`, `videos`]) {
      r[t] = bcUnique([...r[t], ...e[t]]);
    }
  return r;
}
var Ee = g(),
  J = Ee.find((e) => e.id === `LIBRARY`),
  Y = Ee.filter((e) => e !== J),
  De = [
    { value: `youtube`, label: `YouTube` },
    { value: `library`, label: `Library` },
  ],
  X = (e) => ({ title: e, type: `search`, id: e });
function Z({ children: e }) {
  return (0, R.jsx)(`p`, {
    className: `px-[calc(var(--body-gutter)+6px)] py-12 text-center type-body text-on-surface-variant`,
    children: e,
  });
}
function Oe() {
  let { items: e, remove: t, clear: n } = L();
  return e.length
    ? (0, R.jsxs)(`section`, {
        "aria-labelledby": `recent-searches`,
        className: `pb-10`,
        children: [
          (0, R.jsxs)(`div`, {
            className: `flex items-center px-(--body-gutter) py-2.5`,
            children: [
              (0, R.jsx)(`h2`, {
                id: `recent-searches`,
                className: `flex-1 type-title-1-emphasized`,
                children: `Recent searches`,
              }),
              (0, R.jsx)(`button`, {
                type: `button`,
                className: `rounded-pill px-2.5 py-1 type-title-3-emphasized text-key hover:bg-quinary`,
                onClick: n,
                children: `Clear`,
              }),
            ],
          }),
          (0, R.jsx)(`ul`, {
            children: e.map((e) =>
              (0, R.jsx)(
                K,
                {
                  item: e,
                  href: j(e),
                  onPick: () => z(e) && k(e, void 0, X(e.title)),
                  trailing: (0, R.jsx)(`button`, {
                    type: `button`,
                    className: U,
                    "aria-label": `Remove “${e.title}” from recent searches`,
                    onClick: () => t(e.id),
                    children: (0, R.jsx)(re, {}),
                  }),
                },
                e.id,
              ),
            ),
          }),
        ],
      })
    : (0, R.jsx)(Z, { children: `Search millions of songs on YouTube Music.` });
}
async function ke(e) {
  return e.kind === `album`
    ? (await r.fetchQuery(f(e.id))).tracks
    : e.kind === `artist`
      ? (await r.fetchQuery(d(e.id))).topSongs
      : (await v(e.id)).page.tracks;
}
var Q = `inline-flex h-10 items-center gap-1.5 rounded-pill border border-outline ps-4 pe-5 type-callout-medium text-primary hover:bg-quinary disabled:opacity-40 [&_svg]:size-[18px]`;
function Ae({ item: e, query: t }) {
  let n = u(),
    r = L((e) => e.record),
    [i, a] = (0, I.useState)(!1),
    [o, s] = (0, I.useState)(!1),
    c = z(e),
    l = j(e),
    d = async (n) => {
      if ((r(e), c)) return k(e, void 0, X(t));
      s(!0);
      try {
        let t = await ke(e),
          r = {
            source: {
              title: e.title,
              type:
                e.kind === `artist`
                  ? `artist`
                  : e.kind === `album`
                    ? `album`
                    : `playlist`,
              id: e.id,
            },
            fallbackArtwork: e.kind === `album` ? e.thumbnail : null,
          };
        n ? E(t, r) : ee(t, 0, r);
      } finally {
        s(!1);
      }
    },
    f = (0, R.jsxs)(R.Fragment, {
      children: [
        (0, R.jsx)(`span`, {
          className: `w-[72px] flex-none`,
          children: (0, R.jsx)(ae, {
            src: e.thumbnail,
            displayWidth: 72,
            radius: e.kind === `artist` ? `50%` : `var(--radius-sleeve)`,
          }),
        }),
        (0, R.jsxs)(`span`, {
          className: `flex min-w-0 flex-1 flex-col gap-1`,
          children: [
            (0, R.jsx)(`span`, {
              className: `line-clamp-2 type-title-large text-primary`,
              children: e.title,
            }),
            (0, R.jsx)(`span`, {
              className: `truncate type-callout text-on-surface-variant`,
              children: B(e),
            }),
          ],
        }),
      ],
    }),
    p = `flex min-w-0 flex-1 items-center gap-3.5 rounded-row text-left`;
  return (0, R.jsxs)(`section`, {
    "aria-labelledby": `top-result`,
    className: `px-(--body-gutter) pt-[18px] pb-2`,
    children: [
      (0, R.jsx)(`h2`, {
        id: `top-result`,
        className: `type-callout-medium text-primary`,
        children: `Top result`,
      }),
      (0, R.jsxs)(`div`, {
        className: `mt-2.5 flex items-center gap-2`,
        onContextMenu: O(e),
        children: [
          l
            ? (0, R.jsx)(x, {
                to: l,
                className: p,
                onClick: () => r(e),
                children: f,
              })
            : (0, R.jsx)(`button`, {
                type: `button`,
                className: p,
                onClick: () => void d(!1),
                children: f,
              }),
          c &&
            (0, R.jsx)(A, {
              track: M(e),
              className: `relative z-1 grid size-10 place-items-center rounded-full text-on-surface-variant hover:bg-quinary hover:text-primary focus-visible:opacity-100 [&_svg]:size-[18px]`,
            }),
        ],
      }),
      (0, R.jsxs)(`div`, {
        className: `mt-3 flex gap-2.5`,
        children: [
          (0, R.jsxs)(`button`, {
            type: `button`,
            className: Q,
            disabled: o,
            onClick: () => void d(!1),
            children: [(0, R.jsx)(se, {}), `Play`],
          }),
          c
            ? n &&
              (0, R.jsxs)(`button`, {
                type: `button`,
                className: Q,
                onClick: () => (r(e), a(!0)),
                children: [(0, R.jsx)(w, {}), `Playlist`],
              })
            : (0, R.jsxs)(`button`, {
                type: `button`,
                className: Q,
                disabled: o,
                onClick: () => void d(!0),
                children: [(0, R.jsx)(oe, {}), `Shuffle`],
              }),
        ],
      }),
      i && (0, R.jsx)(ie, { tracks: [M(e)], onClose: () => a(!1) }),
    ],
  });
}
function $({ title: e, items: t, query: n }) {
  let r = L((e) => e.record),
    i = (e) => {
      (r(e), z(e) && k(e, void 0, X(n)));
    };
  return (0, R.jsxs)(`section`, {
    "aria-label": e ?? void 0,
    children: [
      e &&
        (0, R.jsx)(`h2`, {
          className: `px-(--body-gutter) pt-4 pb-1.5 type-callout-medium text-primary`,
          children: e,
        }),
      (0, R.jsx)(`ul`, {
        children: t.map((e, t) =>
          (0, R.jsx)(
            K,
            {
              divided: !0,
              item: e,
              href: j(e),
              onPick: () => i(e),
              trailing: z(e) && (0, R.jsx)(W, { item: e }),
            },
            `${e.id}-${t}`,
          ),
        ),
      }),
    ],
  });
}
function je({ count: e = 8, round: t = !1 }) {
  return (0, R.jsx)(`div`, {
    "aria-busy": `true`,
    className: `pt-3`,
    children: Array.from({ length: e }, (e, n) =>
      (0, R.jsxs)(
        `div`,
        {
          className: `flex items-center gap-4 px-(--body-gutter) py-1.5`,
          "aria-hidden": `true`,
          children: [
            (0, R.jsx)(b, {
              width: 52,
              height: 52,
              radius: t ? `50%` : `var(--radius-row)`,
            }),
            (0, R.jsxs)(`div`, {
              className: `flex flex-1 flex-col gap-1`,
              children: [
                (0, R.jsx)(S, { lineHeight: 19, fontSize: 16, width: `45%` }),
                (0, R.jsx)(S, { lineHeight: 17, fontSize: 14, width: `28%` }),
              ],
            }),
          ],
        },
        n,
      ),
    ),
  });
}
function Me(e) {
  return [
    { title: `Songs`, items: e.songs },
    { title: `Artists`, items: e.artists },
    { title: `Albums`, items: e.albums },
    { title: `Playlists`, items: e.playlists },
    { title: `Videos`, items: e.videos },
  ].filter((e) => e.items.length > 0);
}
function Ne({ query: e, filter: t }) {
  let n = we(e, t.params),
    supplement = useBcSupplement(e, t.params, n.data?.pages?.[0]?.data),
    r = fe(
      n.hasNextPage && !n.isFetchingNextPage && !n.isFetchNextPageError
        ? () => void n.fetchNextPage()
        : null,
    );
  if (n.isError && !n.data)
    return (0, R.jsx)(ue, { error: n.error, onRetry: () => void n.refetch() });
  if (!n.data) return (0, R.jsx)(je, { round: t.id === `ARTISTS` });
  let i = t.params ? Te(n.data.pages.map((e) => e.data)) : supplement.results,
    a = [...i.songs, ...i.videos, ...i.artists, ...i.albums, ...i.playlists];
  if (!a.length && supplement.waiting) return (0, R.jsx)(je, {});
  if (!a.length)
    return (0, R.jsxs)(Z, { children: [`Nothing matches “`, e, `”.`] });
  if (t.params)
    return (0, R.jsxs)(`div`, {
      className: `pb-10`,
      children: [
        (0, R.jsx)($, { title: null, items: a, query: e }),
        (0, R.jsx)(`div`, { ref: r, "aria-hidden": `true` }),
        n.isFetchingNextPage &&
          (0, R.jsx)(je, { count: 3, round: t.id === `ARTISTS` }),
        n.isFetchNextPageError &&
          (0, R.jsx)(de, { onRetry: () => void n.fetchNextPage() }),
      ],
    });
  let o = i.top[0],
    [s, ...c] = Me(i),
    l = o && s?.title === `Songs`;
  return (0, R.jsxs)(`div`, {
    className: `pb-10`,
    children: [
      l
        ? (0, R.jsxs)(`div`, {
            className: `min-[1100px]:grid min-[1100px]:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] min-[1100px]:items-start`,
            children: [
              (0, R.jsx)(Ae, { item: o, query: e }),
              (0, R.jsx)($, { ...s, query: e }),
            ],
          })
        : (0, R.jsxs)(R.Fragment, {
            children: [
              o && (0, R.jsx)(Ae, { item: o, query: e }),
              s && (0, R.jsx)($, { ...s, query: e }),
            ],
          }),
      c.map((t) => (0, R.jsx)($, { ...t, query: e }, t.title)),
    ],
  });
}
function Pe() {
  let { missing: e } = p(),
    t = u(),
    [n, r] = c(),
    i = n.get(`q`) ?? ``,
    a = t && n.get(`filter`) === J.id,
    o = a ? J : (Y.find((e) => e.id === n.get(`filter`)) ?? Y[0]),
    s = (e, t = o) =>
      r(
        { ...(e && { q: e }), ...(t.params && { filter: t.id }) },
        { replace: t !== o || a || !e },
      );
  return (0, R.jsx)(be, {
    initial: i,
    onSearch: s,
    live: a,
    placeholder: a
      ? `Songs, Artists and Albums`
      : `Artists, Songs, Lyrics and More`,
    controls: ({ empty: n, suggesting: r }) =>
      e
        ? null
        : n
          ? t &&
            (0, R.jsx)(P, {
              label: `Search in`,
              className: `w-full max-w-[420px]`,
              options: De,
              value: a ? `library` : `youtube`,
              onChange: (e) => s(``, e === `library` ? J : Y[0]),
            })
          : i &&
            !a &&
            !r &&
            (0, R.jsx)(P, {
              label: `Search filter`,
              className: `w-full max-w-[640px]`,
              options: Y.map((e) => ({ value: e, label: e.label })),
              value: o,
              onChange: (e) => s(i, e),
            }),
    children: e
      ? (0, R.jsx)(le, { what: `and search YouTube Music` })
      : i
        ? (0, R.jsx)(Ne, { query: i, filter: o })
        : a
          ? (0, R.jsx)(Z, {
              children: `Search the songs, albums and playlists in your library.`,
            })
          : (0, R.jsx)(Oe, {}),
  });
}
export { Pe as default };
