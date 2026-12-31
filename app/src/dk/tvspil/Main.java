package dk.tvspil;

import android.app.Activity;
import android.os.Bundle;
import android.os.Handler;
import android.view.WindowManager;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Viser spillene fra serveren i fuld skærm. byg.sh sætter adressen ind. Alt andet ligger på siden, så appen skal sjældent opdateres. */
public class Main extends Activity {
    static final String HOST = "@HOST@";
    static final String URL = "http://" + HOST + ":@PORT@/tv";
    private WebView web;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        web.setBackgroundColor(0xff120a35);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOST.equals(r.getUrl().getHost()); }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (!r.isForMainFrame()) return;
                v.loadData("<body style='background:%23120a35;color:white;font:40px sans-serif;display:grid;place-items:center;height:90vh;text-align:center'>Venter p&aring; spillene &hellip;</body>", "text/html", "utf-8");
                new Handler().postDelayed(() -> { if (web != null) web.loadUrl(URL); }, 5000);
            }
        });
        setContentView(web);
        web.requestFocus();
        web.loadUrl(URL);
    }
    @Override public void onBackPressed() {
        web.evaluateJavascript("window.tvTilbage ? tvTilbage() : false", r -> { if (!"true".equals(r)) finish(); });
    }
    // Forlader man appen, lukkes siden helt, så der aldrig bliver ved med at være lyd.
    @Override protected void onStop() { super.onStop(); finish(); }
    @Override protected void onDestroy() { WebView w = web; web = null; w.destroy(); super.onDestroy(); }
}
