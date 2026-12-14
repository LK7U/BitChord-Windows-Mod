import { t as e } from "./react-Dm4kInid.js";
var t = [
    {
      id: `lrc-red`,
      label: `lrc.red`,
      detail: `Apple timings by recording, syllable by syllable`,
      wordSynced: !0,
    },
    {
      id: `bini`,
      label: `BiniLyrics`,
      detail: `The same Apple timings, matched on the recording itself`,
      wordSynced: !0,
    },
    {
      id: `better-lyrics`,
      label: `BetterLyrics`,
      detail: `Apple Music timings, word by word`,
      wordSynced: !0,
    },
    {
      id: `better-lyrics-portato`,
      label: `BetterLyrics Portato`,
      detail: `QQ Music karaoke timings through BetterLyrics`,
      wordSynced: !0,
    },
    {
      id: `lyrics-plus`,
      label: `LyricsPlus`,
      detail: `Syllable by syllable, on community mirrors`,
      wordSynced: !0,
    },
    {
      id: `unison`,
      label: `Unison`,
      detail: `Contributed by listeners, so it has what nobody licensed`,
      wordSynced: !0,
    },
    {
      id: `youtube-captions`,
      label: `YouTube captions`,
      detail: `Timed captions matched to the exact playing video`,
      wordSynced: !1,
    },
    {
      id: `youtube-music`,
      label: `YouTube Music`,
      detail: `Timed lyrics from the playing video’s Lyrics tab`,
      wordSynced: !1,
    },
    {
      id: `kugou`,
      label: `KuGou`,
      detail: `Whole lines, strong outside the English catalogue`,
      wordSynced: !1,
    },
    {
      id: `lrclib`,
      label: `LRCLIB`,
      detail: `Whole lines only, and always up`,
      wordSynced: !1,
    },
    {
      id: `genius`,
      label: `Genius`,
      detail: `Plain text fallback, massive web catalogue`,
      wordSynced: !1,
    },
  ],
  n = (e) => t.find((t) => t.id === e);
function r(e) {
  let n = t.map((e) => e.id),
    r = [...new Set(e)].filter((e) => n.includes(e));
  return (
    n.forEach((e, t) => {
      if (r.includes(e)) return;
      let i = n
        .slice(0, t)
        .reverse()
        .find((e) => r.includes(e));
      r.splice(i ? r.indexOf(i) + 1 : 0, 0, e);
    }),
    r
  );
}
var i = `bitchord:lyrics`,
  a = {
    order: t.map((e) => e.id),
    disabled: [],
    preferSyllables: !1,
    cardLogo: !0,
  };
function o() {
  try {
    let e = JSON.parse(localStorage.getItem(i) ?? `{}`);
    return {
      order: r(Array.isArray(e?.order) ? e.order : a.order),
      disabled: Array.isArray(e?.disabled)
        ? [...new Set(e.disabled)].filter((id) => a.order.includes(id))
        : [],
      preferSyllables:
        typeof e?.preferSyllables === "boolean"
          ? e.preferSyllables
          : a.preferSyllables,
      cardLogo: typeof e?.cardLogo === "boolean" ? e.cardLogo : a.cardLogo,
    };
  } catch {
    return a;
  }
}
var s = e()((e, t) => {
  let n = (n) => {
    e(n);
    let { order: r, disabled: a, preferSyllables: o, cardLogo: s } = t();
    try {
      localStorage.setItem(
        i,
        JSON.stringify({
          order: r,
          disabled: a,
          preferSyllables: o,
          cardLogo: s,
        }),
      );
    } catch {
      console.warn("Could not save lyric preferences");
    }
  };
  return {
    ...o(),
    setEnabled: (e, r) =>
      n({
        disabled: r
          ? t().disabled.filter((t) => t !== e)
          : [...new Set([...t().disabled, e])],
      }),
    move: (e, r) => {
      let i = [...t().order],
        a = i.indexOf(e),
        o = a + r;
      a < 0 ||
        o < 0 ||
        o >= i.length ||
        (([i[a], i[o]] = [i[o], i[a]]), n({ order: i }));
    },
    setPreferSyllables: (e) => n({ preferSyllables: e }),
    setCardLogo: (e) => n({ cardLogo: e }),
    reset: () => n(a),
  };
});
function c() {
  let { order: e, disabled: t } = s.getState();
  return e.filter((e) => !t.includes(e));
}
export { s as n, n as r, c as t };
