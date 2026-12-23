package io.github.yama001lab.classicalsearch

import java.net.URI

/** WebView内で開こうとしたURLの行き先 */
enum class Destination { IN_APP, LOGIN, EXTERNAL, BLOCKED }

/**
 * サイトとSpotifyのログイン画面だけをアプリ内に置き、曲やアルバムのリンクは外（Spotifyアプリ）へ渡す。
 * ログインの途中は他社アカウントの認証ページにも移るので、httpsのページをそのまま通す。
 */
class Links(private val site: String) {

    fun destination(url: String, current: String?): Destination = when {
        isSite(url) -> Destination.IN_APP
        host(url) == ACCOUNTS && path(url).endsWith("/authorize") && isSite(current) -> Destination.LOGIN
        scheme(url) == "spotify" -> Destination.EXTERNAL
        scheme(url) != "https" -> Destination.BLOCKED
        host(url) == "open.spotify.com" -> Destination.EXTERNAL
        current != null && !isSite(current) -> Destination.IN_APP
        else -> Destination.EXTERNAL
    }

    fun isSite(url: String?) = url != null && url.startsWith(site)

    /** stateに目印を付けた認可URL。サイト側（android.js）が目印を見てアプリに戻す */
    fun markForApp(authorizeUrl: String): String =
        if ("state=" in authorizeUrl) authorizeUrl.replace(Regex("([?&]state=)"), "$1$MARK")
        else "$authorizeUrl&state=$MARK"

    /** ブラウザから戻ってきたURL（classicalsearch://callback?...）を、サイトの戻り先URLに直す */
    fun callbackToSite(callback: String): String? {
        if (!callback.startsWith("$CALLBACK?")) return null
        val query = callback.substringAfter('?').substringBefore('#')
            .replace(Regex("(^|&)state=${Regex.escape(MARK)}"), "$1state=")
        return "$site?$query"
    }

    private fun parse(url: String) = runCatching { URI(url) }.getOrNull()
    private fun scheme(url: String) = url.substringBefore(':').lowercase()
    private fun host(url: String) = parse(url)?.host?.lowercase()
    private fun path(url: String) = parse(url)?.path.orEmpty()

    companion object {
        const val MARK = "app."
        const val CALLBACK = "classicalsearch://callback"
        private const val ACCOUNTS = "accounts.spotify.com"
    }
}
