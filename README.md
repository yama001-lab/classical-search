# Classical Search

Spotifyのクラシック音楽を、楽章（トラック）ではなく**作品ごと**にまとめて検索する個人用PWA。

- 設定: `config.js` の `CLIENT_ID`
- Spotify Dashboard の Redirect URI に、公開URL（例: `https://yama001-lab.github.io/classical-search/`）を登録
- ローカル確認: `python3 -m http.server 5173 --bind 127.0.0.1` → `http://127.0.0.1:5173/`（このURLもRedirect URIに登録）
- テスト: `node test-group.mjs`

## Androidアプリ（`android/`）

公開中のサイトを表示する薄いアプリ。画面と検索はサイト側にあるので、サイトを更新すればアプリにも反映され、APKの作り直しは要らない。

- ログインはブラウザで行い、サイトの `android.js` が `classicalsearch://callback` でアプリに戻す。Redirect URIはサイトと同じものを使う。
- 曲やアルバムのリンクはSpotifyアプリで開く。
- テスト: `cd android && ./gradlew testDebugUnitTest`
- 配布用APK: `./gradlew assembleRelease -Pkeystore=/path/to/keystore.properties`。署名鍵が変わると上書きインストールできなくなるので、同じ鍵を使い続ける（鍵はリポジトリに置かない）。
- 動作確認: `python3 -m http.server 5173 --bind 127.0.0.1` を動かし、`adb reverse tcp:5173 tcp:5173` のあとデバッグ版を入れる。
