const key = "bitchord:display26",
  listeners = new Set();
function read(k) {
  try {
    return JSON.parse(localStorage.getItem(k));
  } catch {
    return null;
  }
}
function save(k, val) {
  try {
    localStorage.setItem(k, JSON.stringify(val));
    return true;
  } catch {
    return false;
  }
}
const mirror = "bitchord:restore:";
const valid = (o) =>
  o &&
  [85, 100, 115, 130].includes(o.size) &&
  ["instant", "uniform", "staggered"].includes(o.motion) &&
  typeof o.blur === "boolean" &&
  typeof o.hide === "boolean" &&
  o.offsets &&
  typeof o.offsets === "object";
let prefs = [read(key), read(mirror + key)].find(valid) || {
  size: 100,
  blur: true,
  hide: false,
  motion: "staggered",
  offsets: {},
};
function set(change) {
  const next = { ...prefs, ...change };
  if (!valid(next)) return;
  prefs = next;
  if (save(key, next)) save(mirror + key, next);
  listeners.forEach((f) => f());
}
function offset(id) {
  const x = prefs.offsets[id];
  return Number.isFinite(x) ? Math.max(-10000, Math.min(10000, x)) : 0;
}
function shift(id, v) {
  if (!id) return;
  const offsets = { ...prefs.offsets };
  delete offsets[id];
  if (v) offsets[id] = v;
  set({ offsets: Object.fromEntries(Object.entries(offsets).slice(-500)) });
}
const norm = (t) =>
  String(t || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const catalog = "bitchord:lineIndex26";
let items = read(catalog);
if (!Array.isArray(items)) items = [];
items = items.filter(
  (x) =>
    x?.id &&
    typeof x.title === "string" &&
    Array.isArray(x.artists) &&
    Array.isArray(x.hashes),
);
function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++)
    h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function grams(t) {
  const w = norm(t).split(" ");
  return w.slice(2).map((x, i) => hash(w[i] + " " + w[i + 1] + " " + x));
}
function remember(entry, lines) {
  const track = entry?.track;
  if (!track?.videoId || !track.title || !Array.isArray(lines)) return;
  const hashes = grams(
    lines.map((x) => x.text?.map((p) => p.text).join("")).join(" "),
  ).slice(0, 800);
  if (!hashes.length) return;
  const item = {
    ordered: true,
    kind: "song",
    id: track.videoId,
    videoId: track.videoId,
    title: track.title,
    artists: track.artists || [],
    thumbnail: track.thumbnail,
    durationSec: track.durationSec,
    hashes,
  };
  items = [item, ...items.filter((x) => x.id !== item.id)].slice(0, 100);
  save(catalog, items);
}
function matches(q) {
  const terms = grams(q),
    text = norm(q);
  if (text.length < 5) return [];
  return items
    .flatMap(({ hashes, ...x }) => {
      const lyric =
        terms.length > 0 &&
        (x.ordered || terms.length === 1) &&
        hashes.some(
          (v, i) =>
            v === terms[0] && terms.every((h, j) => hashes[i + j] === h),
        );
      const name = norm(
        x.title + " " + x.artists.map((a) => a?.name).join(" "),
      );
      return lyric || name.includes(text) ? [{ ...x, bcLyric: lyric }] : [];
    })
    .slice(0, 8);
}
function forget() {
  items = [];
  try {
    localStorage.removeItem(catalog);
  } catch {}
}
export const bc26 = {
  get: () => prefs,
  set,
  watch: (f) => {
    listeners.add(f);
    return () => listeners.delete(f);
  },
  offset,
  shift,
  matches,
  remember,
  forget,
};
export function activeLine(lines, ms) {
  const candidate = lines.findLast((x) => x.text[0].timestamp <= ms);
  const end = candidate?.text.at(-1)?.endtime;
  return Number.isFinite(end) && end <= ms ? null : candidate;
}
export async function clip(panel, info, audio, options = {}) {
  const duration = [5, 10, 15, 30].includes(options.duration)
      ? options.duration
      : 15,
    square = options.square === true;
  const type = [
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/mp4;codecs=vp9,opus",
    "video/mp4",
  ].find((t) => MediaRecorder.isTypeSupported(t));
  if (!type) throw Error("MP4 encoding is unavailable on this device.");
  if (!audio || audio.paused) throw Error("Start playback before exporting.");
  const lines = panel.lyrics?.filter((l) => l.text?.length);
  if (!lines?.length) throw Error("Open synced lyrics first.");
  const canvas = document.createElement("canvas");
  canvas.width = 720;
  canvas.height = square ? 720 : 1280;
  const ctx = canvas.getContext("2d"),
    art = new Image();
  art.crossOrigin = "anonymous";
  if (info.artworkUrl) {
    art.src = info.artworkUrl;
    await Promise.race([
      art.decode().catch(() => {}),
      new Promise((r) => setTimeout(r, 2000)),
    ]);
  }
  const t0 = audio.currentTime;
  function write(text, y, size, bold, limit = 3) {
    ctx.font = (bold ? "700 " : "500 ") + size + "px Segoe UI";
    ctx.textAlign = "center";
    let row = "",
      n = 0;
    for (const part of text.split(
      /(?<=\s)|(?=[\p{Script=Han}\p{Script=Hiragana}])/u,
    )) {
      if (row && ctx.measureText(row + part).width > 610) {
        ctx.fillText(row.trim(), 360, y, 610);
        row = "";
        y += size * 1.23;
        if (++n === limit) return y;
      }
      row += part;
    }
    ctx.fillText(row.trim(), 360, y, 610);
    return y + size * 1.23;
  }
  function draw() {
    const sec = audio.currentTime - t0,
      grad = ctx.createLinearGradient(0, 0, 720, 1280);
    grad.addColorStop(0, "#67233f");
    grad.addColorStop(1, "#111320");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 720, 1280);
    if (art.naturalWidth) {
      ctx.save();
      ctx.globalAlpha = 0.42;
      ctx.filter = "blur(55px) brightness(.6)";
      ctx.drawImage(art, -460 + sec * 4, -100, 1550, 1550);
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      const size = square ? 218 : 464,
        top = square ? 26 : 98;
      ctx.roundRect((720 - size) / 2, top, size, size, 24);
      ctx.clip();
      ctx.drawImage(art, (720 - size) / 2, top, size, size);
      ctx.restore();
    }
    ctx.fillStyle = "white";
    write(info.title, square ? 300 : 645, square ? 32 : 42, true, 1);
    ctx.fillStyle = "#ffffffba";
    write(info.artist || "", square ? 340 : 696, square ? 24 : 30, false, 1);
    const line = activeLine(lines, panel.currentTime);
    if (line) {
      ctx.fillStyle = "white";
      let y = write(
        line.text.map((p) => p.text).join(""),
        square ? 406 : 815,
        square ? 32 : 44,
        true,
        4,
      );
      const sub =
        options.subtitles === false
          ? null
          : panel.bcTranslations?.get(line)?.lead;
      if (sub) {
        ctx.fillStyle = "#ffffffcd";
        write(sub, y + 10, square ? 23 : 30, false, 3);
      }
    }
    ctx.fillStyle = "#ffffff99";
    write("BitChord", square ? 680 : 1215, 24, true, 1);
    ctx.fillRect(60, square ? 698 : 1250, 600 * Math.min(1, sec / duration), 4);
  }
  draw();
  const stream = canvas.captureStream(25);
  try {
    const sound = audio.captureStream().getAudioTracks()[0];
    if (sound) stream.addTrack(sound);
  } catch {}
  try {
    if (!stream.getAudioTracks().length)
      throw Error("Audio capture is unavailable for this track.");
    const rec = new MediaRecorder(stream, {
        mimeType: type,
        videoBitsPerSecond: 3200000,
      }),
      chunks = [];
    rec.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    const stop = new Promise((ok, fail) => {
      rec.onstop = ok;
      rec.onerror = () => fail(Error("Video encoder failed."));
    });
    rec.start(1000);
    draw();
    stream.getVideoTracks()[0]?.requestFrame?.();
    let invalid = false;
    const start = performance.now(),
      timer = setInterval(() => {
        if (
          !panel.isConnected ||
          panel.lyrics !== original ||
          Math.abs(
            audio.currentTime - t0 - (performance.now() - start) / 1000,
          ) > 2
        )
          invalid = true;
        if (
          invalid ||
          audio.paused ||
          audio.ended ||
          performance.now() - start >= duration * 1000
        ) {
          clearInterval(timer);
          if (rec.state !== "inactive") rec.stop();
        } else draw();
      }, 40),
      original = panel.lyrics;
    try {
      await stop;
    } finally {
      clearInterval(timer);
    }
    if (invalid || !chunks.length)
      throw Error("Export stopped because playback changed.");
    const file = new Blob(chunks, { type: "video/mp4" });
    const header = new TextDecoder("latin1").decode(
      await file.slice(0, 524288).arrayBuffer(),
    );
    if (
      !header.includes("ftyp") ||
      !header.includes("vide") ||
      !header.includes("soun")
    )
      throw Error(
        "No complete audio and video tracks. Start earlier in the song and try again.",
      );
    const url = URL.createObjectURL(file),
      a = document.createElement("a");
    a.href = url;
    a.download =
      "BitChord - " + info.title.replace(/[\\/:*?"<>|]/g, "_") + ".mp4";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } finally {
    stream.getTracks().forEach((t) => t.stop());
  }
}
