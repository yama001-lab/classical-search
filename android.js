// Androidアプリ（android/）との受け渡し。app.js より先に読み込む。
// アプリはブラウザでログインさせ、state の先頭に「app.」を付ける。その結果が届いたらアプリへ渡す。
(() => {
  window.canReturnToApp = true;
  const query = location.search;
  if (!(new URLSearchParams(query).get("state") || "").startsWith("app.")) return;
  // 認可コードはアプリ側で使うので、このページの app.js には処理させない
  history.replaceState({}, "", location.pathname);
  const url = "classicalsearch://callback" + query;
  // 読み込み中に移動すると表示が止まるので、リンクを出してから移動する。
  // リンクは、自動で切り替わらないブラウザのため
  addEventListener("DOMContentLoaded", () => {
    const a = document.createElement("a");
    a.href = url;
    a.textContent = "Classical Searchアプリに戻る";
    a.style.cssText = "position:fixed;inset:0;z-index:99;display:grid;place-items:center;background:Canvas;color:LinkText;font-size:1.2rem";
    document.body.append(a);
    location.href = url;
  });
})();
