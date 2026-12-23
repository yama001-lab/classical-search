// Spotifyのアルバムと曲名から、作曲家・作品・楽章・演奏者・録音の情報を組み立てる。
import { fold, findComposer, isConductor, isSoloist, ensembleKind, personKey, COMPOSERS } from "./names.js";

const ROMAN = "(?:[IVX]+[a-z]?|\\d+[a-z]?)";
const MOVEMENT_START = new RegExp(`^(?:${ROMAN}\\s*[.):]|No\\.\\s*\\d+|Nr\\.\\s*\\d+)`, "i");

// ---- 曲名の末尾に付く録音・編集の注記

const NOTE = /(live|remaster|record|mono\b|stereo|version|edit\b|mix\b|bonus|excerpt)/i;

function cutNotes(title) {
  const notes = [];
  let s = title;
  for (;;) {
    const m = s.match(/^(.*\S)\s*[([]([^()[\]]*)[)\]]\s*$/) || s.match(/^(.*\S)\s+[-–—]\s+([^-–—:]*)$/);
    if (!m || !NOTE.test(m[2])) break;
    notes.unshift(m[2].trim());
    s = m[1].trim();
  }
  return { title: s, notes };
}

const YEAR = /\b(19[0-9]{2}|20[0-9]{2})\b/g;
// 「Live at …, 1977」「Recorded 1962」のように録音年と分かる注記だけを使う（Remastered 2003 は使わない）
export function yearFromNotes(notes) {
  for (const n of notes) {
    if (/remaster|edit|mix|version/i.test(n) || !/live|record/i.test(n)) continue;
    const ys = n.match(YEAR);
    if (ys) return ys[ys.length - 1];
  }
  return "";
}

// ---- 作品と楽章

const surnames = new Map(COMPOSERS.flatMap((ns) => ns.map((n) => [fold(n), ns[0]])));

export function splitTitle(raw) {
  const cut = cutNotes(raw.trim());
  let s = cut.title;
  let composer = null;
  const prefix = s.match(/^([^:]{2,40}):\s+(.+)$/);
  if (prefix && surnames.has(fold(prefix[1]))) {
    composer = surnames.get(fold(prefix[1]));
    s = prefix[2];
  }

  let at = -1, len = 0;
  // Hob. XVI:52 や TWV 51:G2 の「:」は区切りではない
  for (const m of s.matchAll(/\s*:\s*/g)) {
    if (/\b(hob\.?\s*[ivxlc]+[a-z]*|twv\s*\d+)$/i.test(s.slice(0, m.index))) continue;
    at = m.index; len = m[0].length;
    break;
  }
  for (const m of s.matchAll(/\s+[-–—/]\s+/g)) {
    if (at >= 0 && m.index > at) break;
    const right = s.slice(m.index + m[0].length);
    if (MOVEMENT_START.test(right) || /^(act|akt|atto|part|teil|scene)\b/i.test(right) || (at < 0 && catalogue(s.slice(0, m.index)))) {
      at = m.index; len = m[0].length;
      break;
    }
  }
  let work = at > 0 ? s.slice(0, at).trim() : s;
  let movement = at > 0 ? s.slice(at + len).trim() : "";
  // オペラの「, Act 1」などは作品名ではなく楽章側に置く
  const act = work.match(/^(.*?)\s*[,/]\s*((?:act|akt|atto|acte|part|pt\.|teil|scene|erster|zweiter|dritter|1st act|2nd act)\b.*)$/i);
  if (act) { work = act[1]; movement = act[2] + (movement ? ": " + movement : ""); }
  return { composer, work: work.replace(/[,\s]+$/, ""), movement, notes: cut.notes };
}

// 作品番号。作曲家ごとの目録番号を Op. より優先する。
const CATS = [
  ["bwv", /\bbwv\.?\s*(?:anh\.?\s*)?(\d+[a-z]?)/], ["k", /\bkv?\.?\s*(?:anh\.?\s*)?(\d+[a-z]?)/], ["d", /\bd\.?\s*(\d+[a-z]?)/],
  ["hwv", /\bhwv\.?\s*(\d+[a-z]?)/], ["rv", /\brv\.?\s*(\d+[a-z]?)/], ["hob", /\bhob\.?\s*([ivxlc]+[a-z]*\s*[:.]\s*\d+)/],
  ["wwv", /\bwwv\.?\s*(\d+[a-z]?)/], ["twv", /\btwv\.?\s*(\d+\s*:\s*[a-z]?\d+)/], ["woo", /\bwoo\.?\s*(\d+)/],
  ["op", /\bop(?:us)?\.?\s*(?:posth\.?\s*)?(\d+[a-z]?)(?:\s*,?\s*(?:no|nr)\.?\s*(\d+)|\s*\/\s*(\d+))?/],
  ["sz", /\bsz\.?\s*(\d+)/], ["trv", /\btrv\.?\s*(\d+)/], ["s", /\bs\.\s*(\d+[a-z]?)/], ["l", /\bl\.\s*(\d+)/], ["m", /\bm\.\s*(\d+)/],
];
export function catalogue(title) {
  const f = fold(title);
  for (const [name, re] of CATS) {
    const m = f.match(re);
    if (m) return `${name}${m[1].replace(/\s/g, "")}${m[2] || m[3] ? "-" + (m[2] || m[3]) : ""}`;
  }
  return "";
}

const FORMS = [
  [/\b(symphon(y|ie)|sinfoni[ae]|symphonia)\b/, "symphony"],
  [/\b(klavierkonzert|piano concerto|concerto for piano|concerto pour piano|konzert fur klavier)\b/, "piano concerto"],
  [/\b(violinkonzert|violin concerto|concerto for violin|konzert fur violine)\b/, "violin concerto"],
  [/\b(cellokonzert|cello concerto|concerto for cello)\b/, "cello concerto"],
  [/\b(klaviersonate|piano sonata|sonata for piano)\b/, "piano sonata"],
  [/\b(violin sonata|violinsonate|sonata for violin)\b/, "violin sonata"],
  [/\b(string quartet|streichquartett|quatuor a cordes)\b/, "string quartet"],
  [/\b(piano trio|klaviertrio)\b/, "piano trio"],
];
// 「交響曲第5番」のような形式と番号
export function formNumber(title) {
  const f = fold(title);
  const form = FORMS.find(([re]) => re.test(f));
  if (!form) return "";
  const m = f.replace(/\bop(us)?\.?\s*\d+.*$/, "").match(/(?:no|nr|n°|#)\.?\s*(\d+)/) || f.match(/^[a-z ]+?\s(\d+)\b/);
  return m ? `${form[1]} ${m[1]}` : "";
}

const plainKey = (work) =>
  fold(work).replace(/\s+in\s+[a-h](\s|-)?(flat|sharp)?\s*(major|minor)?\b.*$/, "").replace(/[^a-z0-9぀-鿿]+/g, " ").trim();

export const workKey = (composer, work) => `${fold(composer || "?")}|${catalogue(work) || formNumber(work) || plainKey(work)}`;

// 作品番号のない「Symphony No. 5」を、番号つきの同じ作品へまとめる
export function unifyKeys(recordings) {
  const byForm = new Map();
  for (const r of recordings) {
    const fn = formNumber(r.work);
    if (!fn || !catalogue(r.work)) continue;
    const k = `${fold(r.composer || "?")}|${fn}`;
    byForm.set(k, byForm.has(k) && byForm.get(k) !== r.key ? null : r.key);
  }
  for (const r of recordings) r.key = byForm.get(r.key) || r.key;
}

// ---- 演奏者の役割

// アーティスト名だけからの判定。辞書に載っていない指揮者は guess=true（推定）になる。
export function classify(names) {
  const out = { composers: [], conductors: [], ensembles: [], choirs: [], soloists: [], guess: false };
  const people = [];
  names.forEach((name, i) => {
    if (/^various artists$|^ヴァリアス/i.test(name)) return;
    const kind = ensembleKind(name);
    if (kind === "choir") out.choirs.push(name);
    else if (kind === "ensemble") out.ensembles.push({ name, i });
    // 作曲家が自作を指揮することもあるため、辞書の指揮者は作曲家より優先しない
    else if (findComposer(name)) out.composers.push(findComposer(name));
    else people.push({ name, i });
  });
  const orchestra = out.ensembles.find((e) => !/quartet|quartett|quatuor|quintet|trio/i.test(e.name));
  if (orchestra) {
    const known = people.filter((p) => isConductor(p.name));
    // 弾き振りもする人（バレンボイムなど）は、専業の指揮者がいればそちらを優先する
    let chosen = known.find((p) => !isSoloist(p.name)) || known[0];
    if (!chosen) {
      const rest = people.filter((p) => !isSoloist(p.name));
      chosen = rest.find((p) => p.i > orchestra.i) || (people.length === 1 ? rest[0] : null);
      if (chosen) out.guess = true;
    }
    if (chosen) { out.conductors.push(chosen.name); people.splice(people.indexOf(chosen), 1); }
  }
  out.soloists = people.map((p) => p.name);
  out.ensembles = out.ensembles.map((e) => e.name);
  return out;
}

// ---- アルバムの種類

const COMPILATION_TITLE = /\b(best of|the best|very best|essentials?|greatest|most (beautiful|relaxing|famous)|masterpieces|masterworks|hits|relax(ing|ation)?|sleep(ing)?|study(ing)?|focus|calm|meditation|dinner|baby|babies|favou?rites|ultimate|playlist|classics for|moods?|chill|discover|top \d+|\d{2,3} (best|classical|greatest|must|masterp)|classical music for|for (reading|studying|sleep|work|concentration))\b|ベスト|名曲|癒|睡眠|入門|傑作選|作業用|勉強|クラシック\s*\d+/i;

export function albumKind(album, works) {
  let score = 0;
  const reasons = [];
  const add = (n, why) => { score += n; reasons.push(why); };
  if (album.album_type === "compilation") add(3, "Spotifyの分類");
  if ((album.artists || []).some((a) => /various artists|ヴァリアス/i.test(a.name))) add(3, "複数アーティスト名義");
  if (COMPILATION_TITLE.test(album.name)) add(2, "アルバム名");
  if ((album.copyrights || []).some((c) => /this compilation/i.test(c.text))) add(1, "編集盤の著作権表記");
  const composers = new Set(works.map((w) => w.composer).filter(Boolean));
  if (composers.size >= 5) add(2, `作曲家${composers.size}人`);
  const leads = new Set(works.map((w) => personKey(w.roles.conductors[0] || w.roles.ensembles[0] || w.roles.soloists[0] || "")).filter(Boolean));
  if (leads.size >= 4) add(2, `演奏者${leads.size}組`);
  // 「II. だけ」のような抜粋が並ぶのは名曲集の特徴
  const excerpts = works.filter((w) => w.movements.length === 1 && /^(I{2,3}|IV|V|VI|[2-9])[a-z]?\s*[.):]/.test(w.movements[0].name)).length;
  if (excerpts >= 3) add(2, `抜粋${excerpts}曲`);
  if (score >= 3) return { kind: "compilation", reasons };
  const discs = Math.max(1, ...((album.tracks && album.tracks.items) || []).map((t) => t.disc_number || 1));
  if (discs >= 4 || album.total_tracks > 70) return { kind: "box", reasons: [`${album.total_tracks}曲`] };
  if (album.album_type === "single") return { kind: "single", reasons: [] };
  return { kind: "album", reasons: [] };
}
export const KIND_RANK = { album: 0, single: 1, box: 2, compilation: 3 };

const COPY_YEAR = /(?:℗|\(p\)|©|\(c\))?\s*\b(19\d{2}|20\d{2})\b/gi;
// ℗（原盤の発行年）だけを見る。編集盤の℗は編集した年なので使わない。
export function pYear(album) {
  const ys = (album.copyrights || []).filter((c) => c.type === "P" && !/compilation/i.test(c.text))
    .flatMap((c) => [...c.text.matchAll(COPY_YEAR)].map((m) => m[1]));
  return ys.length ? ys.sort()[0] : "";
}

// ---- アルバム → 作品ごとの演奏

export function albumWorks(album) {
  const albumArtists = (album.artists || []).map((a) => a.name);
  const albumComposer = albumArtists.map(findComposer).find(Boolean) ||
    surnames.get(fold((album.name.match(/^([^:]{2,40}):/) || [])[1] || "")) || null;
  const works = [];
  let last = null;
  for (const t of (album.tracks && album.tracks.items) || []) {
    if (!t) continue;
    const parts = splitTitle(t.name);
    const names = (t.artists || []).map((a) => a.name);
    const roles = classify(names);
    const composer = parts.composer || roles.composers[0] || albumComposer;
    const key = workKey(composer, parts.work);
    const mv = { id: t.id, name: parts.movement || parts.work, ms: t.duration_ms || 0, disc: t.disc_number || 1, no: t.track_number };
    // 同じ作品でも、間に別の曲が入れば別の演奏とみなす（全集に新旧の録音が入る場合）
    if (last && last.key === key && last.numbered === !!parts.movement) {
      last.movements.push(mv);
      merge(last.roles, roles);
    } else {
      last = { key, composer, work: parts.work, numbered: !!parts.movement, movements: [mv], roles, notedYear: "" };
      works.push(last);
    }
    last.notedYear ||= yearFromNotes(parts.notes);
  }
  // 曲のアーティストに演奏者がいなければ、アルバム名義の人を使う
  const fallback = classify(albumArtists);
  for (const w of works) {
    if (!w.roles.conductors.length && !w.roles.ensembles.length && !w.roles.soloists.length && !w.roles.choirs.length) w.roles = { ...fallback };
  }
  const { kind, reasons } = albumKind(album, works);
  const img = album.images || [];
  const info = {
    id: album.id, name: album.name, kind, reasons, artists: albumArtists, label: album.label || "",
    copyrights: (album.copyrights || []).map((c) => c.text), released: album.release_date || "", pYear: kind === "compilation" ? "" : pYear(album),
    image: (img[1] || img[0] || {}).url || "", total: album.total_tracks || 0,
  };
  return works.map((w) => ({ ...w, album: info }));
}

function merge(a, b) {
  for (const k of ["conductors", "ensembles", "choirs", "soloists"]) {
    for (const n of b[k]) if (!["conductors", "ensembles", "choirs", "soloists"].some((x) => a[x].some((m) => personKey(m) === personKey(n)))) a[k].push(n);
  }
  a.guess ||= b.guess;
}

// ---- 同じ録音をまとめ、元アルバムを代表にする

const performers = (r) => new Set([...r.roles.conductors, ...r.roles.ensembles, ...r.roles.soloists].map(personKey));

export function sameRecording(a, b) {
  if (a.key !== b.key || a.album.id === b.album.id) return false;
  if (a.movements.some((m) => m.isrc && b.movements.some((n) => n.isrc === m.isrc))) return true;
  const pa = performers(a), pb = performers(b);
  if (pa.size && pb.size && ![...pa].some((x) => pb.has(x))) return false;
  // 演奏時間が楽章ごとに一致すれば同じ録音（リマスターでは数秒ずれる）
  const [few, many] = a.movements.length <= b.movements.length ? [a, b] : [b, a];
  const limit = few.movements.length === 1 ? 1500 : 3500;
  const used = new Set();
  return few.movements.every((m) => {
    const i = many.movements.findIndex((n, j) => !used.has(j) && Math.abs(n.ms - m.ms) <= limit);
    if (i < 0) return false;
    used.add(i);
    return true;
  });
}

const better = (a, b) =>
  KIND_RANK[a.album.kind] - KIND_RANK[b.album.kind] ||
  b.movements.length - a.movements.length ||
  (a.album.pYear || a.album.released || "9").localeCompare(b.album.pYear || b.album.released || "9") ||
  a.album.released.localeCompare(b.album.released);

export function dedupe(recordings) {
  const groups = [];
  for (const r of recordings) {
    const g = groups.find((x) => x.some((y) => sameRecording(y, r)));
    if (g) g.push(r);
    else groups.push([r]);
  }
  return groups.map((g) => {
    g.sort(better);
    const [best, ...rest] = g;
    const seen = new Set([best.album.id]);
    // ℗年は、同じ録音を収めた盤のうち最も古いものを採る
    const p = g.map((x) => x.album.pYear).filter(Boolean).sort()[0] || "";
    return { ...best, pYear: p, notedYear: best.notedYear || (g.find((x) => x.notedYear) || {}).notedYear || "",
      alts: rest.filter((x) => !seen.has(x.album.id) && seen.add(x.album.id)).map((x) => x.album) };
  });
}

// ---- 年の表示。録音年と、それ以外の年を混同しない。

const ym = (d) => { const [y, m] = d.split("-"); return m ? `${y}年${+m}月` : `${y}年`; };
export function yearInfo(r) {
  const mb = r.mb || {};
  if (mb.begin || mb.end) {
    const a = mb.begin || mb.end, b = mb.end || mb.begin;
    const text = a.slice(0, 7) === b.slice(0, 7) ? ym(a) : a.slice(0, 4) === b.slice(0, 4) ? `${ym(a)}〜${+b.split("-")[1] ? +b.split("-")[1] + "月" : ym(b)}` : `${ym(a)}〜${ym(b)}`;
    return { kind: "rec", label: "録音", text, year: +a.slice(0, 4), source: "MusicBrainz" };
  }
  if (r.notedYear) return { kind: "rec", label: "録音", text: `${r.notedYear}年`, year: +r.notedYear, source: "曲名の表記" };
  const first = mb.first ? mb.first.slice(0, 4) : "";
  if (first && (!r.pYear || first <= r.pYear)) return { kind: "first", label: "登録上の初出", text: `${first}年`, year: +first, source: "MusicBrainz" };
  if (r.pYear) return { kind: "p", label: "℗", text: `${r.pYear}年`, year: +r.pYear, source: "Spotifyの原盤表記" };
  const rel = r.album.released.slice(0, 4);
  return rel ? { kind: "release", label: "この盤の発売", text: `${rel}年`, year: +rel, source: "Spotify" } : { kind: "none", label: "", text: "", year: 0, source: "" };
}
