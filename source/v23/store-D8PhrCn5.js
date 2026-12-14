var e = `bitchord-offline`,
  t = `X-BitChord-Track`,
  n = () => typeof caches < `u`,
  r = (e) => {
    let t =
      location.protocol === `app:`
        ? `https://bitchord.invalid`
        : location.origin;
    return new URL(`/offline/${encodeURIComponent(e)}`, t).href;
  };
function i(e) {
  try {
    return JSON.parse(decodeURIComponent(e.headers.get(t) ?? ``));
  } catch {
    return null;
  }
}
function a(e) {
  return e[0] === 26 && e[1] === 69 && e[2] === 223 && e[3] === 163
    ? `audio/webm`
    : String.fromCharCode(...e.subarray(4, 8)) === `ftyp`
      ? `audio/mp4`
      : null;
}
let bcEpoch = 0;
function bcDownloadEpoch() {
  return bcEpoch;
}
async function o(n, i, generation = bcEpoch, signal) {
  let o = a(i);
  if (!o) throw Error(`not an audio file this player can read`);
  let s = { ...n, mimeType: o, sizeBytes: i.byteLength, savedAt: Date.now() };
  const cache = await caches.open(e);
  signal?.throwIfAborted?.();
  if (generation !== bcEpoch)
    throw new DOMException("Download cancelled", "AbortError");
  await cache.put(
    r(n.videoId),
    new Response(i, {
      headers: {
        "Content-Type": o,
        [t]: encodeURIComponent(JSON.stringify(s)),
      },
    }),
  );
}
async function s(t) {
  if (!n()) return null;
  let a = await (await caches.open(e)).match(r(t)),
    o = a && i(a);
  return a && o ? { track: o, blob: await a.blob() } : null;
}
async function c() {
  return n()
    ? (await (await caches.open(e)).matchAll()).map(i).filter((e) => e !== null)
    : [];
}
async function l(t) {
  n() && (await (await caches.open(e)).delete(r(t)));
}
async function u() {
  bcEpoch++;
  n() && (await caches.delete(e));
}
export { bcDownloadEpoch, l as a, u as i, n, o, c as r, s as t };
