package io.github.yama001lab.classicalsearch

import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.addCallback
import androidx.browser.customtabs.CustomTabsClient
import androidx.browser.customtabs.CustomTabsIntent
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat

/** 公開中のサイトを表示する。検索の機能や画面はサイト側にあり、サイトを更新すればアプリにも反映される */
class MainActivity : ComponentActivity() {
    private val links = Links(BuildConfig.SITE)
    private lateinit var web: WebView
    private lateinit var offline: View

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        web = createWebView()
        offline = createOfflineView()
        val root = FrameLayout(this).apply {
            addView(web, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT))
            addView(offline, FrameLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT, Gravity.CENTER))
        }
        // 画面の端まで描画されるので、ステータスバーやキーボードの分だけ内側に寄せる
        ViewCompat.setOnApplyWindowInsetsListener(root) { v, insets ->
            val i = insets.getInsets(
                WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout() or WindowInsetsCompat.Type.ime()
            )
            v.setPadding(i.left, i.top, i.right, i.bottom)
            WindowInsetsCompat.CONSUMED
        }
        setContentView(root)
        onBackPressedDispatcher.addCallback(this) { goBack() }

        // 履歴から開き直したときは、使用済みのログイン結果を読み込まない
        val reopened = savedInstanceState != null || intent.flags and Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY != 0
        web.loadUrl(callbackUrl(intent).takeUnless { reopened } ?: BuildConfig.SITE)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        callbackUrl(intent)?.let(web::loadUrl)
    }

    override fun onDestroy() {
        web.destroy()
        super.onDestroy()
    }

    private fun callbackUrl(intent: Intent) = intent.dataString?.let(links::callbackToSite)

    @SuppressLint("SetJavaScriptEnabled")
    private fun createWebView() = WebView(this).apply {
        setBackgroundColor(Color.TRANSPARENT)
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.allowFileAccess = false
        settings.allowContentAccess = false
        webViewClient = Client()
    }

    private fun createOfflineView() = LinearLayout(this).apply {
        orientation = LinearLayout.VERTICAL
        gravity = Gravity.CENTER
        val pad = (24 * resources.displayMetrics.density).toInt()
        setPadding(pad, pad, pad, pad)
        visibility = View.GONE
        addView(TextView(context).apply { setText(R.string.offline); textSize = 16f; gravity = Gravity.CENTER })
        addView(
            Button(context).apply {
                setText(R.string.retry)
                setOnClickListener {
                    showOffline(false)
                    web.loadUrl(BuildConfig.SITE)
                }
            },
            LinearLayout.LayoutParams(WRAP_CONTENT, WRAP_CONTENT).apply { topMargin = pad },
        )
    }

    private fun showOffline(show: Boolean) {
        offline.visibility = if (show) View.VISIBLE else View.GONE
        web.visibility = if (show) View.INVISIBLE else View.VISIBLE
    }

    private fun goBack() {
        if (!links.isSite(web.url)) {
            // ログイン画面からは、途中のページをたどらず検索画面に戻る
            if (offline.visibility == View.VISIBLE) moveTaskToBack(true) else web.loadUrl(BuildConfig.SITE)
            return
        }
        web.evaluateJavascript(CLOSE_DIALOG) { closed -> if (closed != "true") moveTaskToBack(true) }
    }

    /**
     * ログインはブラウザで行う。ブラウザに残っているSpotifyやGoogleのログインを使えるため。
     * サイトがアプリへの戻り方に未対応の間は、アプリ内でログインする。
     */
    private fun login(url: String) {
        web.evaluateJavascript("window.canReturnToApp === true") { supported ->
            if (supported != "true" || !openLoginTab(links.markForApp(url))) web.loadUrl(url)
        }
    }

    private fun openLoginTab(url: String): Boolean {
        val browser = CustomTabsClient.getPackageName(this, null) ?: return false
        val tab = CustomTabsIntent.Builder().setShareState(CustomTabsIntent.SHARE_STATE_OFF).build()
        tab.intent.setPackage(browser)
        return try {
            tab.launchUrl(this, Uri.parse(url))
            true
        } catch (_: ActivityNotFoundException) {
            false
        }
    }

    private fun openExternal(url: String) {
        try {
            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)).addCategory(Intent.CATEGORY_BROWSABLE))
        } catch (_: ActivityNotFoundException) {
            Toast.makeText(this, R.string.no_app, Toast.LENGTH_SHORT).show()
        }
    }

    private inner class Client : WebViewClient() {
        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
            if (!request.isForMainFrame) return false
            val url = request.url.toString()
            when (links.destination(url, view.url)) {
                Destination.IN_APP -> return false
                Destination.LOGIN -> login(url)
                Destination.EXTERNAL -> openExternal(url)
                Destination.BLOCKED -> Unit
            }
            return true
        }

        override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
            if (request.isForMainFrame) showOffline(true)
        }

        override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
            // メモリ不足などで表示側のプロセスが落ちたら、画面を作り直す
            recreate()
            return true
        }
    }

    private companion object {
        const val CLOSE_DIALOG =
            "(() => { const d = document.querySelector('dialog[open]'); if (!d) return false; d.close(); return true; })()"
    }
}
