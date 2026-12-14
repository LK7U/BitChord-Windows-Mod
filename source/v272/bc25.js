// Language names and wire codes are generated from the Android picker.
const languages = [
  ["af", "Afrikaans"],
  ["sq", "Albanian"],
  ["am", "Amharic"],
  ["ar", "Arabic"],
  ["hy", "Armenian"],
  ["as", "Assamese"],
  ["ay", "Aymara"],
  ["az", "Azerbaijani"],
  ["bm", "Bambara"],
  ["eu", "Basque"],
  ["be", "Belarusian"],
  ["bn", "Bengali"],
  ["bho", "Bhojpuri"],
  ["bs", "Bosnian"],
  ["bg", "Bulgarian"],
  ["ca", "Catalan"],
  ["ceb", "Cebuano"],
  ["ny", "Chichewa"],
  ["zh-CN", "Chinese (Simplified)"],
  ["zh-TW", "Chinese (Traditional)"],
  ["co", "Corsican"],
  ["hr", "Croatian"],
  ["cs", "Czech"],
  ["da", "Danish"],
  ["dv", "Dhivehi"],
  ["doi", "Dogri"],
  ["nl", "Dutch"],
  ["en", "English"],
  ["eo", "Esperanto"],
  ["et", "Estonian"],
  ["ee", "Ewe"],
  ["tl", "Filipino"],
  ["fi", "Finnish"],
  ["fr", "French"],
  ["fy", "Frisian"],
  ["gl", "Galician"],
  ["ka", "Georgian"],
  ["de", "German"],
  ["el", "Greek"],
  ["gn", "Guarani"],
  ["gu", "Gujarati"],
  ["ht", "Haitian Creole"],
  ["ha", "Hausa"],
  ["haw", "Hawaiian"],
  ["iw", "Hebrew"],
  ["hi", "Hindi"],
  ["hmn", "Hmong"],
  ["hu", "Hungarian"],
  ["is", "Icelandic"],
  ["ig", "Igbo"],
  ["ilo", "Ilocano"],
  ["id", "Indonesian"],
  ["ga", "Irish"],
  ["it", "Italian"],
  ["ja", "Japanese"],
  ["jw", "Javanese"],
  ["kn", "Kannada"],
  ["kk", "Kazakh"],
  ["km", "Khmer"],
  ["rw", "Kinyarwanda"],
  ["gom", "Konkani"],
  ["ko", "Korean"],
  ["kri", "Krio"],
  ["ku", "Kurdish (Kurmanji)"],
  ["ckb", "Kurdish (Sorani)"],
  ["ky", "Kyrgyz"],
  ["lo", "Lao"],
  ["la", "Latin"],
  ["lv", "Latvian"],
  ["ln", "Lingala"],
  ["lt", "Lithuanian"],
  ["lg", "Luganda"],
  ["lb", "Luxembourgish"],
  ["mk", "Macedonian"],
  ["mai", "Maithili"],
  ["mg", "Malagasy"],
  ["ms", "Malay"],
  ["ml", "Malayalam"],
  ["mt", "Maltese"],
  ["mi", "Maori"],
  ["mr", "Marathi"],
  ["mni-Mtei", "Meiteilon (Manipuri)"],
  ["lus", "Mizo"],
  ["mn", "Mongolian"],
  ["my", "Myanmar (Burmese)"],
  ["ne", "Nepali"],
  ["no", "Norwegian"],
  ["or", "Odia (Oriya)"],
  ["om", "Oromo"],
  ["ps", "Pashto"],
  ["fa", "Persian"],
  ["pl", "Polish"],
  ["pt", "Portuguese"],
  ["pa", "Punjabi"],
  ["qu", "Quechua"],
  ["ro", "Romanian"],
  ["ru", "Russian"],
  ["sm", "Samoan"],
  ["sa", "Sanskrit"],
  ["gd", "Scots Gaelic"],
  ["nso", "Sepedi"],
  ["sr", "Serbian"],
  ["st", "Sesotho"],
  ["sn", "Shona"],
  ["sd", "Sindhi"],
  ["si", "Sinhala"],
  ["sk", "Slovak"],
  ["sl", "Slovenian"],
  ["so", "Somali"],
  ["es", "Spanish"],
  ["su", "Sundanese"],
  ["sw", "Swahili"],
  ["sv", "Swedish"],
  ["tg", "Tajik"],
  ["ta", "Tamil"],
  ["tt", "Tatar"],
  ["te", "Telugu"],
  ["th", "Thai"],
  ["ti", "Tigrinya"],
  ["ts", "Tsonga"],
  ["tr", "Turkish"],
  ["tk", "Turkmen"],
  ["ak", "Twi"],
  ["uk", "Ukrainian"],
  ["ur", "Urdu"],
  ["ug", "Uyghur"],
  ["uz", "Uzbek"],
  ["vi", "Vietnamese"],
  ["cy", "Welsh"],
  ["xh", "Xhosa"],
  ["yi", "Yiddish"],
  ["yo", "Yoruba"],
  ["zu", "Zulu"],
];
const names = new Map(languages),
  key = "bitchord:translation25";
const normalize = (code) => {
  const raw = String(code || "")
    .trim()
    .replaceAll("_", "-")
    .toLowerCase();
  if (raw === "zh-tw" || raw.includes("hant") || raw === "zh-hk")
    return "zh-TW";
  if (raw.startsWith("zh")) return "zh-CN";
  if (raw === "mni-mtei") return "mni-Mtei";
  let base = raw.split("-")[0];
  return { he: "iw", in: "id", fil: "tl", ji: "yi" }[base] || base;
};
const readTarget = () => {
  try {
    const primary = localStorage.getItem(key),
      backup = localStorage.getItem(key + ":backup");
    return [primary, backup].find((c) => names.has(c)) || "pt";
  } catch {
    return "pt";
  }
};
let target = readTarget();
const watchers = new Set();
function watch(fn) {
  watchers.add(fn);
  return () => watchers.delete(fn);
}
function choose(code) {
  if (!names.has(code)) return false;
  target = code;
  let saved = false;
  try {
    localStorage.setItem(key, target);
    saved = true;
    localStorage.setItem(key + ":backup", target);
  } catch {}
  for (const fn of watchers) fn();
  return saved;
}
const clean = (s) =>
  String(s ?? "")
    .replace(/[\uE000\uE001]/g, " ")
    .replace(/\s+/gu, " ")
    .trim();
const original = (parts) => clean(parts?.map((p) => p.text).join(""));
const latin = (s) => !/[^\p{Script=Latin}\P{L}]/u.test(s);
const same = (a, b) =>
  clean(a)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "") ===
  clean(b)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");
const stopped = (signal) => {
  if (signal.aborted) throw new DOMException("Cancelled", "AbortError");
};
const memory = new Map();
let pendingDB,
  revision = 0;
function db() {
  if (!pendingDB)
    pendingDB = new Promise((resolve) => {
      try {
        const req = indexedDB.open("bitchord-lyric-alternates", 1);
        req.onupgradeneeded = () =>
          req.result.createObjectStore("entries", { keyPath: "id" });
        req.onerror = req.onblocked = () => resolve(null);
        req.onsuccess = () => {
          const database = req.result;
          database.onversionchange = () => {
            database.close();
            pendingDB = null;
          };
          resolve(database);
        };
      } catch {
        resolve(null);
      }
    });
  return pendingDB;
}
function retain(id, lines) {
  memory.delete(id);
  memory.set(id, lines);
  if (memory.size > 12) memory.delete(memory.keys().next().value);
}
async function fingerprint(track, mode, lang, slots) {
  try {
    const data = JSON.stringify([
      3,
      track,
      mode,
      lang,
      slots.map((s) => [s.text, s.native]),
    ]);
    const bytes = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(data),
    );
    return Array.from(new Uint8Array(bytes), (n) =>
      n.toString(16).padStart(2, "0"),
    ).join("");
  } catch {
    return null;
  }
}
async function restore(id, slots) {
  if (!id) return;
  if (memory.has(id)) return memory.get(id);
  const database = await db();
  if (!database) return;
  return new Promise((resolve) => {
    try {
      const read = database
        .transaction("entries")
        .objectStore("entries")
        .get(id);
      read.onsuccess = () => {
        const rows = read.result?.rows;
        if (
          Array.isArray(rows) &&
          rows.length === slots.length &&
          rows.every((s) => typeof s === "string" && s.length < 16000)
        ) {
          retain(id, rows);
          resolve(rows);
        } else resolve();
      };
      read.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}
async function persist(id, rows, generation) {
  if (!id || generation !== revision) return;
  retain(id, rows);
  try {
    const size = JSON.stringify(rows).length * 2 + 200;
    if (size > 2097152) return;
    const database = await db();
    if (!database || generation !== revision) return;
    const tx = database.transaction("entries", "readwrite"),
      store = tx.objectStore("entries");
    store.put({ id, rows, size, at: Date.now() });
    const read = store.getAll();
    read.onsuccess = () => {
      let bytes = 0,
        count = 0;
      for (const e of read.result.sort((a, b) => b.at - a.at)) {
        bytes += e.size || 0;
        if (bytes > 2097152 || ++count > 120) store.delete(e.id);
      }
    };
  } catch {}
}
async function clear() {
  revision++;
  memory.clear();
  try {
    const database = await db();
    if (!database) return false;
    return await new Promise((resolve) => {
      const tx = database.transaction("entries", "readwrite");
      tx.objectStore("entries").clear();
      tx.oncomplete = () => resolve(true);
      tx.onabort = () => resolve(false);
    });
  } catch {
    return false;
  }
}
function bcEnGroup(text) {
  const t = text.toLowerCase().replace(/[’]/g, "'");
  if (/[\u3040-\u30ff]/u.test(t)) return "ja";
  if (/[\uac00-\ud7af]/u.test(t)) return "ko";
  if (/\p{Script=Han}/u.test(t)) return "zh";
  if (/\p{Script=Cyrillic}/u.test(t)) return "cyrillic";
  if (/\p{Script=Arabic}/u.test(t)) return "arabic";
  if (/(?:^|[^\p{L}])(?:vocês?|amanhã|também|tô|nós|cê)(?!\p{L})|[ãõ]/u.test(t))
    return "pt";
  if (/(?:^|[^\p{L}])(?:[jldmtsn]|qu)'(?=\p{L})/u.test(t)) return "fr";
  if (
    /(?:^|[^\p{L}])(?:je|tu es|elle|ce|plus rien|avec toi|sans|aussi|toujours|jamais|faire|yeux|fais|nuit|faut|tant|encore|veux|peux|jeune|sont|temps|coeur|sais|amour|trop|sous|monde|lui|même|cœur|aime|avec|dans|nous|vous|les|une|des|pas|est|sur|tout|pour|cette|mon|ma vie|mes|aux|mais oui|qui suis|rien|quand|aujourd'hui|comme|suis|toi|moi|chez|pourquoi|c'est|français|fille|femme|sourire|maison|être|sans toi|ma tête|jour|bonheur|chaque|seule)(?!\p{L})/u.test(
      t,
    )
  )
    return "fr";
  if (
    /(?:^|[^\p{L}])(?:i|i'm|the|he|was|she|we|you|my|it's|it|me too|how|they|when|and|with|there|where|your|what|don't|this|that|never|let|will|can|all|in the|just|from|get|love|feel|night|why|is|for|are|them|out|to|no one|day|every|time|by|of|heart|afraid|more|into|up|off|life|take|then|tell|right|so much|baby|wanna|ain\x27t|ll|please|go|still|need|too|like|eyes|now|but|won\x27t|here|think|forever|alone|on|back|know|down|tonight|oh yeah|way|our|us|were|hear|own|miss|hold|always|dream|shine|sweet|blue|falling|fire|song|rain|light|home|friends|believe|wish|hello|stay|friend|little|wait|kiss|dance|sun|world|dreams|again)(?!\p{L})/u.test(
      t,
    )
  )
    return "en";
  if (
    /(?:^|[^\p{L}])(?:quiero|pero|estoy|tú|estás|te amo mucho|voy|eres|más|también|corazón|tus|solo yo|donde|noche|mundo sin|hasta|todo lo|nunca más|siento|contigo voy|mucho|por ti|sobre el|el|en la|mi|de la|que me das|soy|como si|tengo|yo|una|mis|los|las|ella|del|hay|siempre|aqui estoy|cuando|porque no|tienes|con|por qué|sin ti|te quiero|vida mía|sueño|ojos|quieres|lluvia|cielo|español|nadie|estaba|dices|sueños|la vida|luna|mujer)(?!\p{L})|[ñ¿¡]/u.test(
      t,
    )
  )
    return "es";
  if (
    /(?:^|[^\p{L}])(?:você|eu|minha|meu|tá|isto|coração|nem|noite|seus|sempre|muito|só|tudo|a gente|quer|nós|sou|por mim|nossa|ainda|isso|aqui|está|mais|gente|agora|desde que|todos os|foi|das|aquela|não|ele|ela|até|quem|pode|essa|dessa|esse|desse|coisa|mim|tão|daqui|teu|tô|acho|olhos|amor da|casa de|pois|meus|uma|um|pra|nosso|estou|quero|viver|seu|também|hoje|amanhã|meu amor|saudade|onde|com|tenho|sem|quando|saudades|de mim|olhar|amar você|junto|gosto|lembro|tem|cantar|de novo)(?!\p{L})/u.test(
      t,
    )
  )
    return "pt";
  return "";
}

function collect(lines, mode, lang) {
  const roman = mode === "romanization",
    slots = [];
  for (const line of lines) {
    for (const [type, parts] of [
      ["lead", line.text],
      ["back", line.backgroundText],
    ]) {
      const text = original(parts);
      let native = "";
      if (roman) {
        if (type === "lead") native = clean(line.romanizedText);
        if (!native && parts?.length && parts.some((p) => p.romanizedText))
          native = clean(parts.map((p) => p.romanizedText || p.text).join(""));
        if (!latin(native)) native = "";
      } else if (type === "lead") native = clean(line.bcNative?.get(lang));
      if (!text || !/\p{L}/u.test(text) || (roman && latin(text))) continue;
      slots.push({
        line,
        type,
        text,
        native: same(text, native) ? "" : native,
      });
    }
  }
  return slots;
}
function toMap(slots, values) {
  const merged = new Map(),
    map = new Map();
  slots.forEach((slot, i) => {
    const groups = merged.get(slot.line) || {};
    const group = groups[slot.type] || { words: [], changed: false };
    const value = values[i] || slot.text;
    group.words.push(value);
    if (!same(slot.text, value)) group.changed = true;
    groups[slot.type] = group;
    merged.set(slot.line, groups);
  });
  for (const [line, parts] of merged) {
    const entry = {};
    for (const [name, group] of Object.entries(parts))
      if (group.changed) entry[name] = group.words.join(" ");
    if (Object.keys(entry).length) map.set(line, entry);
  }
  return map;
}

function packets(slots, rows) {
  const groups = new Map(),
    hints = slots.map((s) => bcEnGroup(s.text));
  let prior = hints.find(Boolean) || "";
  slots.forEach((slot, i) => {
    if (hints[i]) prior = hints[i];
    if (rows[i]) return;
    let hint = hints[i] || prior;
    if (!groups.has(hint)) groups.set(hint, new Map());
    const group = groups.get(hint);
    if (!group.has(slot.text))
      group.set(slot.text, { text: slot.text, indices: [] });
    group.get(slot.text).indices.push(i);
  });
  const packs = [];
  for (const [hint, unique] of groups) {
    let block = [],
      size = 0;
    for (const row of unique.values()) {
      if (
        (block.length >= 10 || size + row.text.length + 6 > 3500) &&
        block.length
      ) {
        packs.push({ hint, block });
        block = [];
        size = 0;
      }
      block.push(row);
      size += row.text.length + 6;
    }
    if (block.length) packs.push({ hint, block });
  }
  return packs;
}
function unpack(body, count) {
  if (typeof body !== "string") return null;
  let index = 0;
  const raw = body.replace(
    /[\uE000\uE001]([^\uE000\uE001]{0,32})[\uE000\uE001]/gu,
    (_, tag) => {
      const digits = tag.replace(/\s/g, "");
      if (/^\d+$/.test(digits) && Number(digits) !== index) return "\uE001";
      index++;
      return "\u0000";
    },
  );
  if (index !== count - 1 || /[\uE000\uE001]/u.test(raw)) return null;
  const rows = raw.split("\u0000").map(clean);
  return rows.length === count && rows.every(Boolean) ? rows : null;
}
async function remote(bridge, block, lang, mode, signal) {
  const text = block
    .map(
      (p, i) =>
        (i ? "\uE000" + String(i - 1).padStart(4, "0") + "\uE001" : "") +
        p.text,
    )
    .join("");
  if (text.length > 3500) return { error: "invalid" };
  const id = crypto.randomUUID();
  const abort = () => {
    try {
      bridge
        .call("lyrics.cancel25", { id }, { timeoutMs: 1500 })
        .catch(() => {});
    } catch {}
  };
  signal.addEventListener("abort", abort, { once: true });
  try {
    const data = await bridge.call(
      "lyrics.translate25",
      { id, target: lang, mode, text },
      { signal, timeoutMs: 4500 },
    );
    if (data?.error) return data;
    const decoded = unpack(data?.text, block.length);
    if (!decoded || !data?.source) return { error: "invalid" };
    return { lines: decoded, source: normalize(data.source) };
  } catch {
    return { error: "network" };
  } finally {
    signal.removeEventListener("abort", abort);
  }
}
async function offline(bridge, block, hint, lang, signal) {
  if (!(
    (lang === "pt" && ["en", "fr", "es"].includes(hint)) ||
    (lang === "en" && ["es", "fr"].includes(hint))
  ))
    return;
  const results = [];
  try {
    for (let i = 0; i < block.length; i += 10) {
      stopped(signal);
      const texts = block.slice(i, i + 10).map((item) => item.text);
      const values = await bridge.call(
        "lyrics.translateLocal",
        { lang: hint, target: lang, texts },
        { signal, timeoutMs: 27000 },
      );
      if (
        !Array.isArray(values) ||
        values.length !== texts.length ||
        !values.every((v) => typeof v === "string" && clean(v))
      )
        return;
      results.push(...values.map(clean));
    }
    return { lines: results, source: hint };
  } catch {}
}
async function transform(opts) {
  const ctrl = new AbortController(),
    signal = opts.signal;
  stopped(signal);
  let timer,
    partial = new Map(),
    cancel;
  const deadline = new Promise((resolve, reject) => {
    cancel = () => {
      reject(new DOMException("Cancelled", "AbortError"));
      ctrl.abort();
    };
    signal.addEventListener("abort", cancel, { once: true });
    timer = setTimeout(() => {
      resolve({ map: partial, state: partial.size ? "partial" : "error" });
      ctrl.abort();
    }, 24000);
  });
  try {
    return await Promise.race([
      deadline,
      translateAll({
        ...opts,
        signal: ctrl.signal,
        progress(map) {
          if (!ctrl.signal.aborted && map.size > partial.size) {
            partial = map;
            opts.progress?.(map);
          }
        },
      }),
    ]);
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", cancel);
    ctrl.abort();
  }
}

async function translateAll({
  progress,
  track,
  lines,
  mode,
  lang,
  signal,
  bridge,
}) {
  const generation = revision,
    roman = mode === "romanization";
  const slots = collect(lines, mode, lang).flatMap((slot) => {
    if (slot.text.length <= 1450 || slot.native) return [slot];
    const parts = [];
    let text = slot.text;
    while (text.length > 1450) {
      let end = text.lastIndexOf(" ", 1450);
      if (end < 750) end = 1450;
      if (/[\uD800-\uDBFF]/.test(text[end - 1])) end--;
      parts.push({ ...slot, text: text.slice(0, end) });
      text = text.slice(end).trimStart();
    }
    if (text) parts.push({ ...slot, text });
    return parts;
  });
  if (!slots.length)
    return { map: new Map(), state: roman ? "latin" : "error" };
  const id = await fingerprint(track, mode, lang, slots);
  stopped(signal);
  const cached = await Promise.race([
    restore(id, slots).catch(() => null),
    new Promise((r) => setTimeout(() => r(null), 400)),
  ]);
  stopped(signal);
  if (cached) {
    const map = toMap(slots, cached);
    if (map.size) return { map, state: "done" };
  }
  const rows = slots.map((s) => s.native),
    packs = packets(slots, rows);
  progress(toMap(slots, rows));
  let next = 0,
    attempts = 0,
    blocked = false,
    unreachable = false,
    confirmed = 0,
    unresolved = 0;
  const limit = Math.min(40, Math.max(10, packs.length * 3 + 3));
  async function run({ block, hint }, depth = 0) {
    stopped(signal);
    let result;
    if (!blocked && !unreachable && attempts++ < limit) {
      result = await remote(bridge, block, lang, mode, signal);
      stopped(signal);
      if (result?.error === "limited") blocked = true;
      if (result?.error === "network") unreachable = true;
      if (result?.error === "invalid" && block.length > 1 && depth < 3) {
        const half = Math.ceil(block.length / 2);
        await run({ block: block.slice(0, half), hint }, depth + 1);
        return run({ block: block.slice(half), hint }, depth + 1);
      }
    }
    if (
      !roman &&
      (!result?.lines ||
        (result.source !== lang &&
          result.lines.every((x, i) => same(x, block[i].text))))
    ) {
      const local = await offline(bridge, block, hint, lang, signal);
      stopped(signal);
      if (local) result = local;
    }
    if (!result?.lines) {
      unresolved += block.length;
      return;
    }
    const already = !roman && result.source === lang;
    for (let i = 0; i < block.length; i++) {
      const slot = block[i],
        value = result.lines[i];
      if (already) {
        if (
          block.length > 1 &&
          hint &&
          hint !== lang &&
          depth < 2 &&
          !same(value, slot.text)
        ) {
          await run({ block: [slot], hint }, depth + 1);
          continue;
        }
        confirmed++;
      }
      if (roman && (!latin(value) || same(slot.text, value))) {
        unresolved++;
        continue;
      }
      if (!already && !roman && same(slot.text, value)) {
        if (
          block.length > 1 &&
          depth < 1 &&
          attempts < 4 &&
          !unreachable &&
          !blocked
        ) {
          await run({ block: [slot], hint }, depth + 1);
          continue;
        }
        unresolved++;
        continue;
      }
      for (const idx of slot.indices) rows[idx] = already ? slot.text : value;
    }
  }
  async function worker() {
    while (next < packs.length) {
      await run(packs[next++]);
      stopped(signal);
      progress(toMap(slots, rows));
    }
  }
  await Promise.all([worker(), worker()]);
  stopped(signal);
  const map = toMap(slots, rows);
  if (!unresolved && map.size)
    await Promise.race([
      persist(id, rows, generation).catch(() => {}),
      new Promise((r) => setTimeout(r, 300)),
    ]);
  return {
    map,
    state: unresolved
      ? map.size
        ? "partial"
        : blocked
          ? "limited"
          : "error"
      : map.size
        ? "done"
        : confirmed
          ? "same"
          : "error",
  };
}
export const bc25 = {
  languages,
  normalize,
  clean,
  transform,
  choose,
  get: () => target,
  watch,
  name: (code) => names.get(code) || "Portuguese",
  clear,
};
