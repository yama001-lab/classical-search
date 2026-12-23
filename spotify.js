// Spotify Web API。検索は1回10件までなので、ページを重ねて取得する。
import { getToken } from "./auth.js";

const BASE = "https://api.spotify.com/v1";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function api(path, params = {}, tries = 2) {
  const token = await getToken();
  if (!token) throw new Error("auth");
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(BASE + path + (qs ? "?" + qs : ""), { headers: { Authorization: "Bearer " + token } });
  if (res.ok) return res.json();
  if (res.status === 401) throw new Error("auth");
  if (res.status === 429) {
    const wait = +(res.headers.get("Retry-After") || 2);
    if (tries > 0 && wait <= 10) { await sleep(wait * 1000 + 200); return api(path, params, tries - 1); }
    throw new Error("Spotifyの利用回数の上限に達しました。しばらく待ってから試してください。");
  }
  const err = new Error(`Spotifyから取得できませんでした（エラー ${res.status}）`);
  err.status = res.status;
  throw err;
}

// 同時に送る数を抑えて順に実行する
async function pool(items, size, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => {
    while (next < items.length) { const i = next++; out[i] = await fn(items[i]); }
  }));
  return out;
}

export async function searchPages(q, type, pages) {
  const res = await pool(Array.from({ length: pages }, (_, i) => i * 10), 4, (offset) => api("/search", { q, type, limit: 10, offset }));
  return res.flatMap((r) => ((r[type + "s"] || {}).items || []).filter(Boolean));
}

// まとめ取得は一度廃止され、2026年12月に個人用アプリで復活した。使えないときは1件ずつ取得する。
let batchOk = true;
async function several(kind, ids, size) {
  if (batchOk) {
    try {
      const chunks = [];
      for (let i = 0; i < ids.length; i += size) chunks.push(ids.slice(i, i + size));
      const res = await pool(chunks, 3, (c) => api("/" + kind, { ids: c.join(",") }));
      return res.flatMap((r) => r[kind] || []).filter(Boolean);
    } catch (e) {
      if (![400, 403, 404, 410].includes(e.status)) throw e;
      batchOk = false;
    }
  }
  const res = await pool(ids.slice(0, 40), 4, (id) => api(`/${kind}/${id}`).catch((e) => { if (e.status) return null; throw e; }));
  return res.filter(Boolean);
}

const albumCache = new Map();
export async function getAlbums(ids) {
  const need = [...new Set(ids)].filter((id) => !albumCache.has(id));
  if (need.length) for (const a of await several("albums", need, 20)) albumCache.set(a.id, a);
  return [...new Set(ids)].map((id) => albumCache.get(id)).filter(Boolean);
}

// アルバムに最初から付いてくる曲は50件まで。残りを取得して足す。
export async function completeAlbum(id, max = 1000) {
  const [album] = await getAlbums([id]);
  if (!album) throw new Error("アルバムを取得できませんでした。");
  const t = album.tracks;
  const total = Math.min(t.total || 0, max);
  if (t.items.length < total) {
    const offsets = [];
    for (let o = t.items.length; o < total; o += 50) offsets.push(o);
    const pages = await pool(offsets, 3, (offset) => api(`/albums/${id}/tracks`, { limit: 50, offset }));
    t.items = t.items.concat(pages.flatMap((p) => p.items));
  }
  return album;
}

const isrcCache = new Map();
export async function getIsrcs(trackIds) {
  const need = [...new Set(trackIds)].filter((id) => !isrcCache.has(id));
  if (need.length) for (const t of await several("tracks", need, 50)) isrcCache.set(t.id, ((t.external_ids || {}).isrc || "").toUpperCase());
  return isrcCache;
}
