// 実行: node test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { splitTitle, workKey, catalogue, formNumber, classify, albumWorks, dedupe, unifyKeys, yearInfo, yearFromNotes } from "./parse.js";
import { buildQuery, matches, matchesLabel, LABELS } from "./query.js";
import { translate } from "./names.js";

globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const { summarize, credits } = await import("./musicbrainz.js");

const artists = (...n) => n.map((name) => ({ name }));
let seq = 0;
const track = (name, ms, who, extra = {}) => ({ id: "t" + ++seq, name, duration_ms: ms, artists: artists(...who), disc_number: 1, track_number: seq, ...extra });
const album = (id, name, items, extra = {}) => ({ id, name, album_type: "album", artists: items[0].artists, images: [], release_date: "1995-01-01", total_tracks: items.length, copyrights: [], label: "", tracks: { items, total: items.length }, ...extra });
const BPO = ["Ludwig van Beethoven", "Berliner Philharmoniker", "Herbert von Karajan"];
const fifth = (d = 0) => [
  track("Symphony No. 5 in C Minor, Op. 67: I. Allegro con brio", 436000 + d, BPO),
  track("Symphony No. 5 in C Minor, Op. 67: II. Andante con moto", 601000 + d, BPO),
  track("Symphony No. 5 in C Minor, Op. 67: III. Allegro", 294000 + d, BPO),
  track("Symphony No. 5 in C Minor, Op. 67: IV. Allegro", 537000 + d, BPO),
];

test("曲名を作品と楽章に分ける", () => {
  const t = (s) => { const { work, movement, composer } = splitTitle(s); return [composer, work, movement]; };
  assert.deepEqual(t("Symphony No. 5 in C Minor, Op. 67: I. Allegro con brio"), [null, "Symphony No. 5 in C Minor, Op. 67", "I. Allegro con brio"]);
  assert.deepEqual(t("Beethoven: Symphony No. 5 in C Minor, Op. 67 - I. Allegro"), ["Ludwig van Beethoven", "Symphony No. 5 in C Minor, Op. 67", "I. Allegro"]);
  assert.deepEqual(t("Piano Sonata in E-Flat Major, Hob. XVI:52: I. Allegro"), [null, "Piano Sonata in E-Flat Major, Hob. XVI:52", "I. Allegro"]);
  assert.deepEqual(t("Le nozze di Figaro, K. 492, Act I: \"Cinque\""), [null, "Le nozze di Figaro, K. 492", "Act I: \"Cinque\""]);
  assert.deepEqual(t("Gymnopédie No. 1"), [null, "Gymnopédie No. 1", ""]);
});

test("作品番号の表記ゆれをまとめる", () => {
  const b = "Ludwig van Beethoven";
  assert.equal(workKey(b, "Symphony No. 5 in C Minor, Op. 67"), workKey(b, "Sinfonie Nr.5 c-moll, op.67"));
  assert.notEqual(workKey(b, "Piano Sonata No. 13, Op. 27 No. 1"), workKey(b, "Piano Sonata No. 14, Op. 27 No. 2"));
  assert.equal(catalogue("Mass, K. 427"), catalogue("Mass, KV 427"));
  assert.equal(formNumber("Klavierkonzert Nr. 2"), "piano concerto 2");
  const rs = [{ composer: b, work: "Symphony No. 5 in C Minor, Op. 67" }, { composer: b, work: "Symphony No. 5" }].map((r) => ({ ...r, key: workKey(r.composer, r.work) }));
  unifyKeys(rs);
  assert.equal(rs[0].key, rs[1].key);
});

test("演奏者の役割を見分ける", () => {
  const c = classify(["Johannes Brahms", "Maurizio Pollini", "Wiener Philharmoniker", "Claudio Abbado"]);
  assert.deepEqual([c.composers, c.soloists, c.ensembles, c.conductors, c.guess], [["Johannes Brahms"], ["Maurizio Pollini"], ["Wiener Philharmoniker"], ["Claudio Abbado"], false]);
  assert.deepEqual(classify(["Daniel Barenboim"]).soloists, ["Daniel Barenboim"]);
  const unknown = classify(["Some Soloist", "Anytown Symphony Orchestra", "New Maestro"]);
  assert.deepEqual([unknown.conductors, unknown.guess], [["New Maestro"], true]);
});

test("同じ録音は1件になり、コンピレーションより元アルバムが代表になる", () => {
  const original = album("orig", "Beethoven: Symphony No. 5", fifth());
  const comp = album("comp", "100 Best Classics", [track("Symphony No. 5 in C Minor, Op. 67: I. Allegro con brio", 437000, BPO)], { album_type: "compilation" });
  const other = album("new", "Beethoven: Symphonies 5 & 7", fifth(15000));
  const recs = dedupe([comp, original, other].flatMap(albumWorks));
  assert.equal(recs.length, 2);
  assert.equal(recs[0].album.id, "orig");
  assert.deepEqual(recs[0].alts.map((a) => a.id), ["comp"]);
});

test("Spotifyがalbumと分類した名曲集もコンピレーションと判定する", () => {
  const items = [["Bach", "Air"], ["Mozart", "Requiem"], ["Chopin", "Nocturne"], ["Satie", "Gymnopédie No. 1"], ["Debussy", "Clair de lune"]].map(([c, n]) => track(n, 1000, [c, "Pianist " + c]));
  assert.equal(albumWorks(album("x", "Relaxing Classical", items))[0].album.kind, "compilation");
  assert.equal(albumWorks(album("y", "Beethoven: Symphony No. 5", fifth()))[0].album.kind, "album");
});

test("録音年と、それ以外の年を区別する", () => {
  const a = { pYear: "1963", released: "2010-01-01" };
  assert.deepEqual([yearInfo({ album: a, pYear: "1963", mb: { begin: "1962-03-09", end: "1962-03-12" } })].map((y) => [y.kind, y.text])[0], ["rec", "1962年3月"]);
  assert.equal(yearInfo({ album: a, pYear: "1963", mb: { begin: "1961-12", end: "1962-11" } }).text, "1961年12月〜1962年11月");
  assert.equal(yearInfo({ album: a, pYear: "1963", mb: { begin: "1961", end: "1962" } }).text, "1961年〜1962年");
  assert.equal(yearInfo({ album: a, pYear: "1963" }).kind, "p");
  assert.equal(yearInfo({ album: a, pYear: "" }).kind, "release");
  assert.equal(yearFromNotes(["Remastered 2003"]), "");
  assert.equal(yearFromNotes(["Live at Philharmonie, Berlin / 1977"]), "1977");
});

test("日本語の検索語を直す", () => {
  const q = (free) => buildQuery({ free }).text;
  assert.equal(q("ベートーヴェン 交響曲第5番 カラヤン"), "Beethoven Symphony No. 5 Karajan");
  assert.equal(q("バッハ ゴルトベルク変奏曲 グールド"), "Bach Goldberg Variations Gould");
  assert.equal(q("交響曲第9番 バーンスタイン"), "Symphony No. 9 Bernstein");
  assert.equal(q("第九 フルトヴェングラー"), "Beethoven Symphony No. 9 Furtwängler");
  assert.equal(q("バッハ ロ短調ミサ リヒター"), "Bach Mass in B Minor Karl Richter");
  assert.equal(translate("Brahms Op. 98").text, "Brahms Op. 98");
});

test("番号や指揮者が違う演奏を除く", () => {
  const items = [...fifth(), track("Symphony No. 7 in A Major, Op. 92: I. Poco sostenuto", 700000, BPO)];
  const recs = albumWorks(album("a", "Beethoven 5 & 7", items));
  const pick = (free, hit = false) => recs.filter((r) => matches(buildQuery({ free }), r, hit)).map((r) => catalogue(r.work));
  assert.deepEqual(pick("ベートーヴェン 交響曲第5番 カラヤン"), ["op67"]);
  assert.deepEqual(pick("Beethoven Op. 92"), ["op92"]);
  assert.deepEqual(pick("ベートーヴェン 交響曲第5番 クライバー", true), []);
  assert.deepEqual(pick("Beethoven Symphony No. 5 Berlin Philharmonic"), ["op67"]);
});

test("レーベルの判定", () => {
  const a = (label, c = []) => ({ label, copyrights: c });
  assert.ok(matchesLabel(LABELS[0][0], a("Deutsche Grammophon (DG)")));
  assert.ok(matchesLabel("デッカ", a("", ["℗ 1963 Decca Music Group Limited"])));
  assert.ok(!matchesLabel("EMI", a("Remington")));
});

test("ロシア語表記の人名を欧文に直す", () => {
  const c = credits({ relations: [{ type: "conductor", artist: { name: "Евгений Мравинский", "sort-name": "Mravinsky, Yevgeny", type: "Person" } }] });
  assert.deepEqual(c.conductors, ["Yevgeny Mravinsky"]);
});

// 2026-12-22にMusicBrainzから実際に取得した応答（ISRC DEF056730110、DEF056830036）の要点
test("MusicBrainzの応答から元アルバム・録音日・役割を読む", () => {
  const s = summarize({ id: "x", "first-release-date": "1968", releases: [
    { title: "111 Years of Deutsche Grammophon: The Collectors’ Edition", date: "2009-10-05", "release-group": { "secondary-types": ["Compilation"] } },
    { title: "Carmina Burana", date: "1995-07-14", "release-group": { "secondary-types": null } },
    { title: "Carmina Burana", date: "1968", "release-group": {} },
  ] });
  assert.deepEqual(s, { id: "x", first: "1968", album: "Carmina Burana", albumDate: "1968" });
  const c = credits({ relations: [
    { type: "balance", attributes: [], begin: null, end: null, artist: { name: "Klaus Scheibe", type: "Person" } },
    { type: "conductor", attributes: [], begin: "1968-12", end: "1969-02", artist: { name: "Herbert von Karajan", type: "Person" } },
    { type: "performing orchestra", attributes: [], begin: "1968-12", end: "1969-02", artist: { name: "Berliner Philharmoniker", type: "Orchestra" } },
    { type: "vocal", attributes: ["tenor vocals"], begin: "1968-12", end: "1969-02", artist: { name: "Jess Thomas", type: "Person" } },
    { type: "performance", attributes: ["partial"], begin: "1968-12", end: "1969-03", work: { title: "Siegfried, WWV 86C", relations: [{ type: "composer", artist: { name: "Richard Wagner" } }] } },
  ] });
  assert.deepEqual([c.conductors, c.ensembles, c.soloists, c.composers, c.begin], [["Herbert von Karajan"], ["Berliner Philharmoniker"], [{ name: "Jess Thomas", part: "テノール" }], ["Richard Wagner"], "1968-12"]);
});
