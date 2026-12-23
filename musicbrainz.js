// MusicBrainz（公開の音楽データベース）から、録音日・指揮者・楽団・独奏者・元アルバムを補う。
// 利用ルールは1秒に1回まで。順番待ちにし、結果は端末に保存して同じ問い合わせを繰り返さない。
const BASE = "https://musicbrainz.org/ws/2/";
const KEY = "mb_cache_v2";
const MAX = 1500;
const DAY = 86400000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let cache;
try { cache = new Map(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch { cache = new Map(); }
let saveTimer;
function put(k, v) {
  cache.delete(k);
  cache.set(k, { v, t: Date.now() });
  while (cache.size > MAX) cache.delete(cache.keys().next().value);
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify([...cache])); } catch { /* 容量不足なら保存しない */ } }, 500);
}
function get(k) {
  const c = cache.get(k);
  // 見つからなかったものは1か月後に調べ直す
  return c && (c.v || Date.now() - c.t < 30 * DAY) ? c : null;
}

let chain = Promise.resolve();
function request(path) {
  const run = chain.then(async () => {
    for (let i = 0; ; i++) {
      try {
        // 混雑時の503にはCORSヘッダーがなく、fetchが例外になる
        const res = await fetch(BASE + path);
        if (res.status === 503) throw new Error("busy");
        if (res.status === 404) return null;
        if (!res.ok) { const e = new Error("MusicBrainz " + res.status); e.fatal = true; throw e; }
        return await res.json();
      } catch (e) {
        if (e.fatal || i >= 2) throw e;
        await sleep(2000 * (i + 1));
      }
    }
  });
  chain = run.catch(() => {}).then(() => sleep(1100));
  return run;
}

// 検索結果1件ぶんの要点: 録音ID、初出年、元アルバムの候補
export function summarize(rec) {
  const releases = (rec.releases || []).map((r) => ({
    title: r.title, date: r.date || "",
    comp: ((r["release-group"] || {})["secondary-types"] || []).includes("Compilation"),
  }));
  const own = releases.filter((r) => !r.comp && r.date).sort((a, b) => a.date.localeCompare(b.date))[0] || releases.find((r) => !r.comp);
  return { id: rec.id, first: rec["first-release-date"] || "", album: own ? own.title : "", albumDate: own ? own.date : "" };
}

// ISRC（録音ごとの国際番号）をまとめて調べる。戻り値: Map(isrc → 要点 | null)
export async function byIsrc(isrcs) {
  const all = [...new Set(isrcs.filter((x) => /^[A-Z0-9]{12}$/.test(x)))];
  const need = all.filter((i) => !get("i:" + i));
  for (let k = 0; k < need.length; k += 20) {
    const part = need.slice(k, k + 20);
    const res = await request("recording?fmt=json&limit=100&query=" + encodeURIComponent(`isrc:(${part.join(" OR ")})`));
    const found = new Map();
    for (const rec of (res && res.recordings) || []) for (const i of rec.isrcs || []) if (!found.has(i)) found.set(i, summarize(rec));
    for (const i of part) put("i:" + i, found.get(i) || null);
  }
  return new Map(all.map((i) => [i, (get("i:" + i) || {}).v || null]));
}

const INSTRUMENTS = { piano: "ピアノ", violin: "ヴァイオリン", viola: "ヴィオラ", cello: "チェロ", "double bass": "コントラバス", flute: "フルート", oboe: "オーボエ", clarinet: "クラリネット", bassoon: "ファゴット", horn: "ホルン", "french horn": "ホルン", trumpet: "トランペット", trombone: "トロンボーン", harp: "ハープ", harpsichord: "チェンバロ", organ: "オルガン", guitar: "ギター", timpani: "ティンパニ", "soprano vocals": "ソプラノ", "mezzo-soprano vocals": "メゾソプラノ", "alto vocals": "アルト", "contralto vocals": "アルト", "countertenor vocals": "カウンターテナー", "tenor vocals": "テノール", "baritone vocals": "バリトン", "bass-baritone vocals": "バスバリトン", "bass vocals": "バス" };

// ロシア語などの表記は、並べ替え用の欧文名（Mravinsky, Yevgeny）から読める形に直す
function readable(a) {
  if (!a || !/[\u0370-\u1fff]/.test(a.name) || !a["sort-name"]) return a && a.name;
  return a.type === "Person" ? a["sort-name"].replace(/^([^,]+), (.+)$/, "$2 $1") : a["sort-name"];
}

export function credits(rec) {
  const out = { conductors: [], ensembles: [], choirs: [], soloists: [], composers: [], begin: "", end: "", work: "", place: "" };
  const push = (list, v, by = (x) => x) => { if (v && !list.some((x) => by(x) === by(v))) list.push(v); };
  const dates = {};
  for (const r of rec.relations || []) {
    const name = readable(r.artist);
    if (r.type === "conductor") push(out.conductors, name);
    else if (r.type === "performing orchestra") push(out.ensembles, name);
    else if ((r.type === "instrument" || r.type === "vocal" || r.type === "performer") && name) {
      const kind = r.artist.type;
      const attrs = (r.attributes || []).filter((a) => !["solo", "additional", "guest"].includes(a));
      if (kind === "Choir" || (attrs.includes("choir vocals"))) push(out.choirs, name);
      else if (kind === "Orchestra" || kind === "Group") push(out.ensembles, name);
      else push(out.soloists, { name, part: attrs.map((a) => INSTRUMENTS[a] || a).join("・") }, (x) => x.name);
    } else if (r.type === "performance" && r.work) {
      out.work ||= r.work.title;
      for (const w of r.work.relations || []) if (w.type === "composer" && w.artist) push(out.composers, readable(w.artist));
    } else if (r.type === "recorded at" && r.place) out.place ||= r.place.name;
    else if (r.type !== "chorus master") continue;
    // 録音日は演奏の関係に付いた日付だけを使う（リマスターやミックスの日付は使わない）
    const rank = { performance: 1, conductor: 2, "performing orchestra": 3 }[r.type] || 4;
    if (r.begin || r.end) (dates[rank] ||= [r.begin || r.end, r.end || r.begin]);
  }
  const d = dates[Object.keys(dates).sort()[0]];
  if (d) [out.begin, out.end] = d;
  return out;
}

export async function recordingCredits(id) {
  const c = get("r:" + id);
  if (c) return c.v;
  const res = await request(`recording/${id}?fmt=json&inc=artist-rels+work-rels+work-level-rels+place-rels`);
  const v = res ? credits(res) : null;
  put("r:" + id, v);
  return v;
}
