// 検索の流れ: Spotifyで曲とアルバムを探す → アルバム全体を取得 → 作品ごとの演奏に分ける
// → 同じ録音をまとめる → コンピレーションしか見つからない録音は元アルバムを探す
import { searchPages, getAlbums, getIsrcs } from "./spotify.js";
import { albumWorks, dedupe, unifyKeys } from "./parse.js";
import { matches } from "./query.js";

const MAX_ALBUMS = 80;
const MAX_ORIGINAL_LOOKUPS = 8;

export async function search(q, { wide = false, near = false, onStep = () => {} } = {}) {
  onStep("Spotifyを検索しています…");
  const [tracks, albums] = await Promise.all([
    searchPages(q.text, "track", wide ? 7 : 5),
    searchPages(q.text, "album", wide ? 5 : 3),
  ]);
  const hits = new Set(tracks.map((t) => t.id));
  const order = new Map();
  [...tracks.map((t) => t.album && t.album.id), ...albums.map((a) => a.id)].forEach((id) => { if (id && !order.has(id)) order.set(id, order.size); });

  onStep("アルバムの中身を確認しています…");
  const full = await getAlbums([...order.keys()].slice(0, MAX_ALBUMS));
  let recs = full.flatMap((a) => pick(a, q, hits, tracks));
  // 普通の検索では、厳密に合うものがなければSpotifyが返した曲とアルバムをそのまま出す
  const loose = near && !recs.length;
  if (loose) recs = full.flatMap((a) => closest(a, hits, tracks));

  await attachIsrcs(recs);
  recs = recs.map((r) => ({ ...r, rank: order.get(r.album.id) ?? 999 }));
  unifyKeys(recs);
  let merged = dedupe(recs);

  const lost = merged.filter((r) => r.album.kind === "compilation" && isrcOf(r)).sort((a, b) => a.rank - b.rank).slice(0, MAX_ORIGINAL_LOOKUPS);
  if (lost.length) {
    onStep("元アルバムを探しています…");
    const found = await Promise.all(lost.map((r) => searchPages("isrc:" + isrcOf(r), "track", 1).catch((e) => { if (e.message === "auth") throw e; return []; })));
    const have = new Set(full.map((a) => a.id));
    const extraTracks = found.flat();
    const ids = [...new Set(extraTracks.map((t) => t.album && t.album.id))].filter((id) => id && !have.has(id));
    if (ids.length) {
      const extraHits = new Set(extraTracks.map((t) => t.id));
      const extra = (await getAlbums(ids)).flatMap((a) => (loose ? closest(a, extraHits, extraTracks) : pick(a, q, extraHits, extraTracks))).filter((r) => r.movements.some((m) => extraHits.has(m.id)));
      await attachIsrcs(extra);
      recs = recs.concat(extra.map((r) => ({ ...r, rank: 500 })));
      unifyKeys(recs);
      merged = dedupe(recs);
    }
  }
  // 元アルバムに差し替わっても、最初に見つかった順位を保つ
  const rankByAlbum = (id) => order.get(id) ?? 999;
  for (const r of merged) r.rank = Math.min(rankByAlbum(r.album.id), ...r.alts.map((a) => rankByAlbum(a.id)));
  merged.sort((a, b) => a.rank - b.rank);
  return { recordings: merged, albums: albumList(merged), near: loose && merged.length > 0 };
}

const isrcOf = (r) => (r.movements.find((m) => m.isrc) || {}).isrc || "";

const isHit = (r, hits) => r.movements.some((m) => hits.has(m.id));
const pick = (album, q, hits, tracks) => albumWorks(withHits(album, tracks)).filter((r) => matches(q, r, isHit(r, hits)));

// 曲が見つかっていればその作品を、アルバムだけが見つかっていれば最初の作品を代表として返す
function closest(album, hits, tracks) {
  const works = albumWorks(withHits(album, tracks));
  const found = works.filter((r) => isHit(r, hits));
  return found.length ? found : works.slice(0, 1);
}

// 大きな全集では、見つかった曲が最初の50曲に入っていないことがあるので足しておく
function withHits(album, tracks) {
  const have = new Set(album.tracks.items.map((t) => t.id));
  const missing = tracks.filter((t) => t.album && t.album.id === album.id && !have.has(t.id));
  if (!missing.length) return album;
  const items = [...album.tracks.items, ...missing].sort((a, b) => a.disc_number - b.disc_number || a.track_number - b.track_number);
  return { ...album, tracks: { ...album.tracks, items } };
}

async function attachIsrcs(recs) {
  // 録音の照合には先頭の2楽章ぶんで足りる
  const mvs = recs.flatMap((r) => r.movements.slice(0, 2));
  try {
    const map = await getIsrcs(mvs.map((m) => m.id));
    for (const m of mvs) m.isrc = map.get(m.id) || "";
  } catch (e) {
    if (e.message === "auth") throw e; // ISRCがなくても演奏時間で照合できるので続ける
  }
}

function albumList(recs) {
  const seen = new Map();
  for (const r of recs) for (const a of [r.album, ...r.alts]) if (!seen.has(a.id)) seen.set(a.id, { ...a, recording: r });
  return [...seen.values()];
}
