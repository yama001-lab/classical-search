// Spotify の PKCE 認可（クライアントシークレット不要）
import { CLIENT_ID, SCOPES } from "./config.js";

const TOKEN_KEY = "spotify_token";
const VERIFIER_KEY = "spotify_verifier";
const STATE_KEY = "spotify_state";

export const redirectUri = () => location.origin + location.pathname.replace(/index\.html$/, "");

const b64url = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function challenge(verifier) {
  return b64url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
}

export async function login() {
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(48)));
  const state = b64url(crypto.getRandomValues(new Uint8Array(16)));
  localStorage.setItem(VERIFIER_KEY, verifier);
  localStorage.setItem(STATE_KEY, state);
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: "code",
    redirect_uri: redirectUri(),
    code_challenge_method: "S256",
    code_challenge: await challenge(verifier),
    state,
    scope: SCOPES.join(" "),
  });
  location.href = "https://accounts.spotify.com/authorize?" + params;
}

async function tokenRequest(body) {
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: CLIENT_ID, ...body }),
  });
  if (!res.ok) {
    const e = new Error("token " + res.status);
    e.status = res.status;
    throw e;
  }
  const t = await res.json();
  const saved = {
    access_token: t.access_token,
    refresh_token: t.refresh_token || JSON.parse(localStorage.getItem(TOKEN_KEY) || "{}").refresh_token,
    expires_at: Date.now() + (t.expires_in - 60) * 1000,
  };
  localStorage.setItem(TOKEN_KEY, JSON.stringify(saved));
  return saved;
}

// ログイン後に戻ってきたとき ?code=... を処理する
export async function handleRedirect() {
  const q = new URLSearchParams(location.search);
  if (!q.has("code") && !q.has("error")) return;
  const verifier = localStorage.getItem(VERIFIER_KEY);
  const state = localStorage.getItem(STATE_KEY);
  const code = q.get("code");
  history.replaceState({}, "", redirectUri());
  localStorage.removeItem(STATE_KEY);
  if (q.has("error")) throw new Error(q.get("error"));
  if (!state || q.get("state") !== state) throw new Error("ログインの確認情報が一致しません。もう一度お試しください。");
  await tokenRequest({
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri(),
    code_verifier: verifier,
  });
  localStorage.removeItem(VERIFIER_KEY);
}

// 更新用トークンは使うたびに替わるので、同時に呼ばれても更新は1回だけにする
let refreshing = null;

export async function getToken() {
  const raw = localStorage.getItem(TOKEN_KEY);
  if (!raw) return null;
  const t = JSON.parse(raw);
  if (Date.now() < t.expires_at) return t.access_token;
  if (!t.refresh_token) return null;
  refreshing ||= tokenRequest({ grant_type: "refresh_token", refresh_token: t.refresh_token })
    .then((n) => n.access_token)
    .catch((e) => {
      // 通信が切れただけならログイン状態を残す
      if (e.status !== 400 && e.status !== 401) throw new Error("Spotifyに接続できません。通信状態を確認してください。");
      localStorage.removeItem(TOKEN_KEY);
      return null;
    })
    .finally(() => { refreshing = null; });
  return refreshing;
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
}
