// 入力欄の内容をSpotifyの検索語に直し、結果が条件に合うかを判定する。
import { translate, extractNames, variants, fold } from "./names.js";
import { formNumber, catalogue } from "./parse.js";

export const LABELS = [
  ["ドイツ・グラモフォン (DG)", ["deutsche grammophon", "archiv produktion"]],
  ["デッカ", ["decca", "l'oiseau-lyre"]],
  ["フィリップス", ["philips"]],
  ["EMI", ["emi"]],
  ["ワーナー", ["warner", "erato", "teldec"]],
  ["ソニー / CBS", ["sony", "cbs", "columbia masterworks"]],
  ["RCA", ["rca"]],
  ["マーキュリー", ["mercury"]],
  ["ハルモニア・ムンディ", ["harmonia mundi"]],
  ["ハイペリオン", ["hyperion"]],
  ["シャンドス", ["chandos"]],
  ["ナクソス", ["naxos"]],
  ["BIS", ["bis"]],
  ["ECM", ["ecm"]],
  ["スプラフォン", ["supraphon"]],
];

export function matchesLabel(name, album) {
  const words = (LABELS.find(([n]) => n === name) || [name, [name.toLowerCase()]])[1];
  const text = [album.label, ...album.copyrights].join(" ").toLowerCase();
  return words.some((w) => new RegExp(`(^|[^a-z])${w}([^a-z]|$)`).test(text));
}

// f: { free, composer, work, performer }
export function buildQuery(f) {
  const free = translate(f.free), work = translate(f.work);
  const inFree = extractNames(free.text), inPerformer = extractNames(translate(f.performer).text);
  const composer = translate(f.composer).text || inFree.composer || work.composer || free.composer;
  // 演奏者欄では、辞書にない名前も1人の演奏者として扱う（作曲家本人が演奏している場合も含む）
  const performers = [...inPerformer.performers, ...inFree.performers];
  const other = [inPerformer.composer, inPerformer.rest].filter(Boolean).join(" ");
  if (other) performers.push(other);
  const q = { composer, work: work.text, performers, free: inFree.rest };
  return { ...q, text: [composer, q.work, q.free, ...performers].filter(Boolean).join(" ").slice(0, 200) };
}

const STOP = new Set(["in", "the", "a", "an", "of", "for", "and", "no", "nr", "op", "major", "minor", "flat", "sharp", "von", "van", "de", "der", "die", "das", "le", "la"]);
const words = (s) => fold(s).split(/[^a-z0-9぀-鿿]+/).filter((w) => w && !STOP.has(w));

// 結果の演奏が検索条件に合っているか。hit はSpotifyが曲として直接返したもの。
export function matches(q, r, hit) {
  const names = [...r.roles.conductors, ...r.roles.ensembles, ...r.roles.choirs, ...r.roles.soloists, ...r.album.artists].map(fold).join(" | ");
  const title = fold([r.work, ...r.movements.map((m) => m.name)].join(" "));
  const all = `${fold(r.composer)} ${title} ${names} ${fold(r.album.name)}`;

  // 番号違い（第5番で探して第7番）は、同じアルバムに入っていても出さない
  const asked = `${q.work} ${q.free}`;
  const form = formNumber(asked), cat = catalogue(asked);
  if (cat && catalogue(r.work) && !sameCat(cat, catalogue(r.work))) return false;
  if (!cat && form && formNumber(r.work) !== form) return false;

  // 「Carlos Kleiber」と名まで入力されたら、姓だけの一致（Erich Kleiber）は認めない
  const named = (name, text) => variants(name).some((v) => (v.includes(" ") || !name.includes(" ")) && text.includes(v)) || words(name).every((w) => text.includes(w));
  if (q.composer && !named(q.composer, r.composer ? fold(r.composer) : all)) return false;
  if (!q.performers.every((p) => named(p, names))) return false;
  if (hit) return true;
  if (q.work && !words(q.work).every((w) => title.includes(w)) && !form && !cat) return false;
  const free = words(q.free);
  return !free.length || free.filter((w) => all.includes(w)).length / free.length >= (form || cat ? 0.6 : 0.75);
}
const sameCat = (a, b) => a === b || a.startsWith(b + "-") || b.startsWith(a + "-");
