import { handleRedirect, login, logout, getToken, redirectUri } from "./auth.js";
import { buildQuery, matchesLabel, LABELS } from "./query.js";
import { search } from "./search.js";
import { completeAlbum } from "./spotify.js";
import { albumWorks, workKey, yearInfo } from "./parse.js";
import { byIsrc, recordingCredits } from "./musicbrainz.js";
import { composerJa, personKey, translate, COMPOSERS, CONDUCTORS, ENSEMBLES, SOLOISTS } from "./names.js";
import { searchComposers, worksOf } from "./openopus.js";

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const link = (type, id) => `https://open.spotify.com/${type}/${encodeURIComponent(id)}`;
const time = (ms) => { const s = Math.round(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return `${h ? h + ":" + String(m).padStart(2, "0") : m}:${String(s % 60).padStart(2, "0")}`; };
const sum = (r) => r.movements.reduce((a, m) => a + m.ms, 0);
const KIND = { album: "", single: "シングル", box: "ボックス", compilation: "コンピレーション" };
const PREFS = "classical_prefs";

const state = { recordings: [], view: "works", mode: "simple", note: "", run: 0, open: new Set(), hasWide: false, query: null };

// ---- 演奏者の表示

function people(r) {
  const c = (r.mb && r.mb.credits) || null;
  // MusicBrainzに登録があればその役割を使い、なければアーティスト名からの判定を使う
  const pick = (k) => (c && c[k].length ? c[k] : r.roles[k]);
  const conductors = pick("conductors");
  const taken = new Set(conductors.map(personKey));
  const soloists = (c && c.soloists.length ? c.soloists : r.roles.soloists.map((name) => ({ name, part: "" })))
    .filter((s) => !taken.has(personKey(s.name)) || (c && c.soloists.length));
  return { conductors, ensembles: pick("ensembles"), choirs: pick("choirs"), soloists, guess: r.roles.guess && !(c && c.conductors.length) };
}

function roleRows(r) {
  const p = people(r);
  const row = (k, v, extra = "") => (v ? `<div><dt>${k}</dt><dd>${v}${extra}</dd></div>` : "");
  const names = (l) => l.map(esc).join("、");
  const solo = p.soloists.slice(0, 8).map((s) => esc(s.name) + (s.part ? ` <span class="part">${esc(s.part)}</span>` : "")).join("、") + (p.soloists.length > 8 ? " ほか" : "");
  return row("指揮", names(p.conductors), p.guess ? ' <span class="guess" title="アーティスト名の並びから推定">推定</span>' : "") +
    row("演奏", names(p.ensembles)) + row("合唱", names(p.choirs)) +
    row(p.conductors.length || p.ensembles.length ? "ソロ" : "演奏者", solo);
}

function yearRow(r) {
  const y = yearInfo(r);
  const value = y.kind === "none" ? "" : `${esc(y.text)}`;
  if (y.kind === "rec") return `<div class="year known"><dt>録音</dt><dd title="出典: ${esc(y.source)}">${value}${r.mb && r.mb.place ? ` <span class="part">${esc(r.mb.place)}</span>` : ""}</dd></div>`;
  const pending = r.mbState === "wait" ? "確認中" : "不明";
  return `<div class="year"><dt>録音</dt><dd><span class="muted">${pending}</span>${value ? ` <span class="part" title="出典: ${esc(y.source)}">（${esc(y.label)} ${value}）</span>` : ""}</dd></div>`;
}

// ---- 演奏カード

function card(r) {
  const a = r.album;
  const open = state.open.has(r.uid);
  const badge = KIND[a.kind] ? `<span class="badge ${a.kind}" ${a.reasons.length ? `title="判定の理由: ${esc(a.reasons.join("、"))}"` : ""}>${KIND[a.kind]}</span>` : "";
  // コンピレーションしか見つからないときは、MusicBrainzで分かった元アルバム名を示す
  const mb = r.mb || {};
  const original = a.kind === "compilation" && mb.album ? `<p class="origin">元アルバム: ${esc(mb.album)}${mb.albumDate ? `（${esc(mb.albumDate.slice(0, 4))}年）` : ""}<span class="muted">　Spotifyでは未検出</span></p>` : "";
  const only = r.movements.length === 1 && !r.numbered;
  return `<article class="rec" data-uid="${r.uid}">
    <button type="button" class="cover" data-album="${esc(a.id)}" aria-label="${esc(a.name)}の収録内容">${a.image ? `<img src="${esc(a.image)}" alt="" loading="lazy" width="112" height="112">` : ""}</button>
    <div class="body">
      <dl class="roles">${roleRows(r)}${yearRow(r)}</dl>
      <p class="album-line"><button type="button" class="album-btn" data-album="${esc(a.id)}">${esc(a.name)}</button>${badge}
        <span class="muted">${[a.label, a.released.slice(0, 4) && a.released.slice(0, 4) + "年発売"].filter(Boolean).map(esc).join("・")}</span></p>
      ${original}
      <div class="actions">
        <a class="play" href="${link("track", r.movements[0].id)}" target="_blank" rel="noopener">Spotifyで開く</a>
        <button type="button" class="text-btn" data-toggle="${r.uid}" aria-expanded="${open}">${only ? time(sum(r)) : `${r.movements.length}トラック・${time(sum(r))}`}${r.alts.length ? `・他の盤 ${r.alts.length}` : ""}</button>
      </div>
      ${open ? detail(r) : ""}
    </div>
  </article>`;
}

const tracklist = (mvs) => `<ol class="tracks">${mvs.map((m) => `<li><a href="${link("track", m.id)}" target="_blank" rel="noopener"><span>${esc(m.name)}</span><time>${time(m.ms)}</time></a></li>`).join("")}</ol>`;

function detail(r) {
  return `<div class="detail">${tracklist(r.movements)}${r.alts.length ? `<h4>同じ録音が入っている他の盤</h4><ul class="alts">${r.alts.map((a) => `<li><button type="button" class="album-btn" data-album="${esc(a.id)}">${esc(a.name)}</button>${KIND[a.kind] ? ` <span class="badge ${a.kind}">${KIND[a.kind]}</span>` : ""} <span class="muted">${esc(a.released.slice(0, 4))}</span></li>`).join("")}</ul>` : ""}</div>`;
}

// ---- 絞り込みと並べ替え

function visible() {
  const label = $("#label").value, from = +$("#yf").value || 0, to = +$("#yt").value || 0;
  return state.recordings.filter((r) => {
    if (label && !matchesLabel(label, r.album)) return false;
    if (from || to) { const y = yearInfo(r).year; if (!y || (from && y < from) || (to && y > to)) return false; }
    return true;
  });
}

function sorted(list) {
  const by = $("#sort").value;
  if (by === "rank") return list;
  return [...list].sort((a, b) => { const x = yearInfo(a).year, y = yearInfo(b).year; return !x ? 1 : !y ? -1 : by === "old" ? x - y : y - x; });
}

function render() {
  const out = $("#results");
  document.querySelectorAll("[data-view]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.view === state.view));
  const all = visible();
  const comps = all.filter((r) => r.album.kind === "compilation").length;
  $("#comps-row").hidden = !comps;
  $("#comps-text").textContent = `コンピレーションも表示（${comps}件）`;
  const list = sorted($("#comps").checked ? all : all.filter((r) => r.album.kind !== "compilation"));
  if (!list.length) {
    out.innerHTML = `<div class="empty"><p>${!state.recordings.length ? "条件に合う演奏が見つかりませんでした。" : comps ? "元アルバムは見つかりませんでした。" : "この絞り込みに合う演奏はありません。"}</p>
      <p class="muted">${!state.recordings.length ? (state.mode === "detail" ? "項目を1つ減らすか、「普通の検索」で試してください。" : "語を減らすか、作品番号（Op. 67など）で試してください。") : comps ? `コンピレーションなら${comps}件あります。` : "レーベルや年の条件をゆるめてください。"}</p>
      ${comps ? '<button type="button" class="primary" data-show-comps>コンピレーションを表示</button>' : ""}</div>`;
    return;
  }
  out.innerHTML = state.view === "albums" ? albumGrid(list) : workSections(list);
  if (!state.wide) out.innerHTML += '<p class="more"><button type="button" class="text-btn" data-wide>範囲を広げて探す</button></p>';
  watch();
}

function workSections(list) {
  const groups = new Map();
  for (const r of list) { if (!groups.has(r.key)) groups.set(r.key, []); groups.get(r.key).push(r); }
  return [...groups.values()].map((g) => {
    // 見出しには、作品番号まで書かれた最も詳しい表記を使う
    const title = g.map((r) => r.work).sort((a, b) => /\d/.test(b) - /\d/.test(a) || b.length - a.length)[0];
    const c = g[0].composer, ja = c && composerJa(c);
    return `<section class="work"><header><p class="composer">${c ? esc(c) + (ja ? ` <span lang="ja">${esc(ja)}</span>` : "") : "作曲家不明"}</p><h2>${esc(title)}</h2><p class="count muted">${g.length}種類の演奏</p></header>${g.map(card).join("")}</section>`;
  }).join("");
}

function albumGrid(list) {
  const seen = new Set();
  return `<ul class="grid">${list.filter((r) => !seen.has(r.album.id) && seen.add(r.album.id)).map((r) => {
    const a = r.album, p = people(r), y = yearInfo(r);
    const who = [...p.conductors, ...p.ensembles, ...p.soloists.map((s) => s.name)].slice(0, 3).join("、") || a.artists.join("、");
    return `<li><button type="button" class="tile" data-album="${esc(a.id)}">${a.image ? `<img src="${esc(a.image)}" alt="" loading="lazy">` : '<span class="noimg"></span>'}<strong>${esc(a.name)}</strong><span>${esc(who)}</span><span class="muted">${esc([y.kind !== "none" && `${y.label} ${y.text}`, a.label].filter(Boolean).join("・"))}</span></button></li>`;
  }).join("")}</ul>`;
}

// ---- MusicBrainzで補う。画面に入ったカードから順に問い合わせる。

let observer;
const queue = [];
let working = false;
function watch() {
  if (observer) observer.disconnect();
  observer = new IntersectionObserver((es) => {
    for (const e of es) {
      if (!e.isIntersecting) continue;
      observer.unobserve(e.target);
      const r = state.recordings.find((x) => x.uid === e.target.dataset.uid);
      if (r && r.mbId && !r.asked) { r.asked = true; queue.push([state.run, r]); }
    }
    work();
  }, { rootMargin: "200px" });
  document.querySelectorAll(".rec").forEach((el) => observer.observe(el));
}

async function work() {
  if (working) return;
  working = true;
  while (queue.length) {
    const [run, r] = queue.shift();
    if (run !== state.run) continue;
    try {
      const c = await recordingCredits(r.mbId);
      if (c) r.mb = { ...r.mb, credits: c, begin: c.begin, end: c.end, place: c.place };
      if (c && c.composers.length && !r.composer) { fillComposer(r, c.composers[0]); if (run === state.run) renderSoon(); }
    } catch { /* 取れなければSpotifyの情報だけで表示する */ }
    r.mbState = "done";
    if (run === state.run) refresh(r);
  }
  working = false;
}

// 辞書にない作曲家は、名前だけでは演奏者と区別できない。MusicBrainzで分かった時点で直す。
function fillComposer(r, name) {
  r.composer = name;
  r.key = workKey(name, r.work);
  for (const k of ["soloists", "conductors"]) r.roles[k] = r.roles[k].filter((n) => personKey(n) !== personKey(name));
}

function refresh(r) {
  // 年で絞り込み・並べ替え中は順番が変わるので全体を描き直す
  if ($("#yf").value || $("#yt").value || $("#sort").value !== "rank") return renderSoon();
  const el = document.querySelector(`.rec[data-uid="${r.uid}"]`);
  if (!el) return;
  const focus = el.contains(document.activeElement) && document.activeElement.dataset;
  el.outerHTML = card(r);
  const now = document.querySelector(`.rec[data-uid="${r.uid}"]`);
  if (focus && focus.toggle) now.querySelector("[data-toggle]").focus();
}
let soon;
function renderSoon() { clearTimeout(soon); soon = setTimeout(render, 600); }

async function enrich(run) {
  const isrcs = (r) => r.movements.map((m) => m.isrc).filter(Boolean);
  let ok = true, map = new Map();
  try { map = await byIsrc(state.recordings.flatMap(isrcs)); } catch { ok = false; }
  if (run !== state.run) return;
  for (const r of state.recordings) {
    const hit = isrcs(r).map((i) => map.get(i)).find(Boolean);
    if (hit) { r.mb = { ...hit }; r.mbId = hit.id; } else r.mbState = "done";
  }
  status(ok ? state.note : state.note + "MusicBrainzに接続できないため、録音年はSpotifyの表記だけで表示しています。");
  render();
}

// ---- 検索

const status = (t) => { $("#status").textContent = t; };
const val = (id) => $("#" + id).value.trim();

async function run(wide = false) {
  // 表示中の検索方法の欄だけを使う
  const simple = state.mode === "simple";
  const q = buildQuery(simple ? { free: val("free") } : { composer: val("composer"), work: val("work"), performer: val("performer") });
  if (!q.text) { $(simple ? "#free" : "#composer").focus(); return; }
  if (simple) remember(val("free"));
  $("#recent").hidden = true;
  const id = ++state.run;
  state.wide = wide;
  $("#controls").hidden = true;
  $("#results").innerHTML = "";
  try {
    const res = await search(q, { wide, near: simple, onStep: (t) => id === state.run && status(t) });
    if (id !== state.run) return;
    state.recordings = res.recordings.map((r, i) => ({ ...r, uid: `${id}-${i}`, mbState: "wait" }));
    state.open.clear();
    $("#controls").hidden = !state.recordings.length;
    state.note = res.near ? "ぴったり合う演奏がなかったので、近い結果を表示しています。" : "";
    status(state.recordings.length ? state.note + "録音年と演奏者をMusicBrainzで確認しています…" : "");
    render();
    if (state.recordings.length) enrich(id);
  } catch (e) {
    if (id !== state.run) return;
    status("");
    if (e.message === "auth") { logout(); show("login"); $("#login-error").textContent = "ログインの期限が切れました。もう一度ログインしてください。"; return; }
    $("#results").innerHTML = `<div class="empty"><p class="error">${esc(e instanceof TypeError ? "通信できませんでした。接続を確認して、もう一度検索してください。" : e.message)}</p></div>`;
  }
}

// ---- アルバムの収録内容

async function openAlbum(id) {
  const d = $("#album");
  d.innerHTML = '<div class="sheet"><p class="muted">読み込んでいます…</p></div>';
  if (!d.open) d.showModal();
  try {
    const works = albumWorks(await completeAlbum(id));
    const a = works[0].album;
    d.innerHTML = `<div class="sheet"><button type="button" class="close" data-close aria-label="閉じる">×</button>
      <div class="album-head">${a.image ? `<img src="${esc(a.image)}" alt="" width="160" height="160">` : ""}<div>
        <h2 id="album-title">${esc(a.name)}</h2><p>${esc(a.artists.join("、"))}</p>
        <p class="muted small">${[a.label, a.released && `${a.released.slice(0, 4)}年発売`, a.pYear && `℗ ${a.pYear}年`, KIND[a.kind]].filter(Boolean).map(esc).join("・")}</p>
        <a class="play" href="${link("album", id)}" target="_blank" rel="noopener">アルバムをSpotifyで開く</a></div></div>
      ${works.map((w) => `<section><p class="composer">${esc(w.composer || "")}</p><h3>${esc(w.work)}</h3><dl class="roles">${roleRows(w)}</dl>${tracklist(w.movements)}</section>`).join("")}
      <p class="muted small">${a.copyrights.map(esc).join("<br>")}</p></div>`;
  } catch (e) {
    d.innerHTML = `<div class="sheet"><button type="button" class="close" data-close aria-label="閉じる">×</button><p class="error">${esc(e.message === "auth" ? "ログインの期限が切れました。検索し直してください。" : e.message)}</p></div>`;
  }
}

// ---- 入力候補（作品はOpen Opus。つながらなくても検索はできる）

const options = (id, values) => { $("#" + id).innerHTML = values.map((v) => `<option value="${esc(v)}">`).join(""); };
const ja = (list) => list.flatMap((n) => { const j = n.find((x) => /[぀-ヿ㐀-鿿]/.test(x)); return j ? [j] : []; });
let composerTimer, composerAsked = "";
function onComposer() {
  clearTimeout(composerTimer);
  composerTimer = setTimeout(async () => {
    const name = translate(val("composer")).text;
    if (name === composerAsked) return;
    composerAsked = name;
    options("work-list", []);
    $("#oo-status").textContent = "";
    if (name.length < 3) return;
    try {
      const found = await searchComposers(name.split(" ").pop());
      const hit = found.find((c) => c.complete.toLowerCase() === name.toLowerCase()) || found.find((c) => c.name.toLowerCase() === name.toLowerCase()) || (found.length === 1 && found[0]);
      if (!hit || name !== composerAsked) return;
      const works = await worksOf(hit.id, "all");
      if (name !== composerAsked) return;
      options("work-list", works.map((w) => w.title));
      $("#oo-status").textContent = `${hit.complete}の作品候補を${works.length}件読み込みました。`;
    } catch {
      if (name === composerAsked) { composerAsked = ""; $("#oo-status").textContent = "作品候補を読み込めませんでした。そのまま入力して検索できます。"; }
    }
  }, 350);
}

function show(view) {
  $("#login").hidden = view !== "login";
  $("#app").hidden = view !== "app";
  $("#logout-btn").hidden = view !== "app";
}

const prefs = () => { try { return JSON.parse(localStorage.getItem(PREFS)) || {}; } catch { return {}; } };

const savePrefs = (p) => { try { localStorage.setItem(PREFS, JSON.stringify({ ...prefs(), ...p })); } catch { /* 保存できなくても動作には影響しない */ } };

function setMode(mode) {
  state.mode = mode;
  document.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === mode));
  $("#simple").hidden = mode !== "simple";
  $("#detail").hidden = mode !== "detail";
  showRecent();
}

// ---- 最近の検索（普通の検索だけ。この端末にだけ保存する）

const EXAMPLES = ["運命 カラヤン", "ブラームス 交響曲第4番", "ゴルトベルク変奏曲 グールド"];
const remember = (text) => savePrefs({ recent: [text, ...(prefs().recent || []).filter((x) => x !== text)].slice(0, 8) });
function showRecent() {
  const recent = prefs().recent || [];
  const box = $("#recent");
  box.hidden = state.mode !== "simple" || state.recordings.length > 0;
  box.innerHTML = `<p class="muted small">${recent.length ? "最近の検索" : "検索の例"}</p>` + (recent.length ? recent : EXAMPLES).map((t) => `<button type="button" data-recent="${esc(t)}">${esc(t)}</button>`).join("");
}

async function init() {
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  $("#redirect").textContent = redirectUri();
  $("#login-btn").addEventListener("click", login);
  $("#logout-btn").addEventListener("click", () => { logout(); show("login"); });
  $("#label").innerHTML += LABELS.map(([n]) => `<option>${esc(n)}</option>`).join("");
  options("composer-list", ja(COMPOSERS));
  options("performer-list", [...ja(CONDUCTORS), ...ja(ENSEMBLES), ...ja(SOLOISTS)]);
  // 絞り込みの開閉は端末ごとに覚える。初回はPCなら開き、スマホなら閉じておく。
  $("#filters").open = prefs().filters ?? matchMedia("(min-width: 700px)").matches;
  $("#filters").addEventListener("toggle", () => savePrefs({ filters: $("#filters").open }));
  setMode(prefs().mode === "detail" ? "detail" : "simple");

  $("#form").addEventListener("submit", (e) => { e.preventDefault(); if (document.activeElement) document.activeElement.blur(); run(); });
  $("#composer").addEventListener("input", onComposer);
  for (const id of ["sort", "label", "comps"]) $("#" + id).addEventListener("change", render);
  for (const id of ["yf", "yt"]) $("#" + id).addEventListener("input", renderSoon);
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-view],[data-album],[data-toggle],[data-close],[data-wide],[data-show-comps],[data-mode],[data-recent]");
    if (e.target === $("#album")) return $("#album").close();
    if (!t) return;
    const d = t.dataset;
    if (d.mode) { setMode(d.mode); savePrefs({ mode: d.mode }); }
    else if (d.recent) { $("#free").value = d.recent; run(); }
    else if (d.view) { state.view = d.view; render(); }
    else if (d.album) openAlbum(d.album);
    else if (d.toggle) {
      state.open.has(d.toggle) ? state.open.delete(d.toggle) : state.open.add(d.toggle);
      const r = state.recordings.find((x) => x.uid === d.toggle);
      t.closest(".rec").outerHTML = card(r);
      document.querySelector(`[data-toggle="${d.toggle}"]`).focus();
    } else if ("close" in d) $("#album").close();
    else if ("wide" in d) run(true);
    else if ("showComps" in d) { $("#comps").checked = true; render(); }
  });

  try { await handleRedirect(); } catch (e) { $("#login-error").textContent = "ログインできませんでした: " + e.message; }
  let token = null;
  // 圏外でもログイン済みなら検索画面を出す
  try { token = await getToken(); } catch { token = "offline"; }
  show(token ? "app" : "login");
}
init();
