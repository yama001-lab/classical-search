# Classical Search

Spotifyのクラシック音楽を、楽章（トラック）ではなく**作品と演奏**のまとまりで検索する個人用PWA。ビルド不要。

## しくみ

1. 「普通の検索」（1つの欄）か「詳細検索」（項目別）の検索語（日本語可）を欧文に直してSpotifyで曲とアルバムを検索する（`names.js`、`query.js`）
2. 見つかったアルバム全体を取得し、曲名から作品・楽章・演奏者を組み立てる（`parse.js`）
3. ISRCか演奏時間が一致する録音を1件にまとめ、コンピレーションより元アルバムを代表にする。コンピレーションしかなければISRCで元アルバムを探す（`search.js`）
4. MusicBrainzで録音日・指揮者・楽団・独奏者・録音場所を補う（`musicbrainz.js`、1秒1回まで・端末にキャッシュ）

Spotifyには作曲家・作品・指揮者・録音年の専用項目がない。録音年が確認できないときは「不明」とし、初出・℗・発売の年は別の名前で表示する。

## 使い方

- 設定: `config.js` の `CLIENT_ID`
- Spotify Dashboard の Redirect URI に、公開URL（例: `https://yama001-lab.github.io/classical-search/`）を登録
- ローカル確認: `python3 -m http.server 5173 --bind 127.0.0.1` → `http://127.0.0.1:5173/`（このURLもRedirect URIに登録）
- テスト: `node --test test.mjs`
- ファイルを増やしたら `sw.js` の `FILES` に足し、`CACHE` の番号を上げる
