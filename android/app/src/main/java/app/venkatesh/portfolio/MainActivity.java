package app.venkatesh.portfolio;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

public class MainActivity extends Activity {
  private static final String START = "file:///android_asset/public/index.html";
  private WebView web;

  @Override
  protected void onCreate(Bundle state) {
    super.onCreate(state);
    getWindow().setStatusBarColor(Color.parseColor("#151a24"));
    getWindow().setNavigationBarColor(Color.parseColor("#151a24"));

    web = new WebView(this);
    web.setBackgroundColor(Color.parseColor("#151a24"));

    WebSettings settings = web.getSettings();
    settings.setJavaScriptEnabled(true);
    settings.setDomStorageEnabled(true);
    settings.setDatabaseEnabled(true);
    settings.setAllowFileAccess(true);
    settings.setAllowContentAccess(true);
    settings.setMediaPlaybackRequiresUserGesture(true);
    settings.setSupportZoom(false);
    settings.setBuiltInZoomControls(false);
    settings.setDisplayZoomControls(false);
    settings.setUseWideViewPort(true);
    settings.setLoadWithOverviewMode(false);
    settings.setCacheMode(WebSettings.LOAD_DEFAULT);
    settings.setUserAgentString(settings.getUserAgentString() + " VenkateshPortfolio/1.0.1");

    web.setWebChromeClient(new WebChromeClient());
    web.setWebViewClient(new WebViewClient() {
      @Override
      public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
        Uri uri = request.getUrl();
        String scheme = uri.getScheme();
        if ("file".equals(scheme)) return false;

        String host = uri.getHost();
        if (host != null && host.endsWith(".github.io")) return false;

        try {
          startActivity(new Intent(Intent.ACTION_VIEW, uri));
        } catch (ActivityNotFoundException error) {
          Toast.makeText(MainActivity.this, "No app can open that link.", Toast.LENGTH_SHORT).show();
        }
        return true;
      }

      @Override
      public void onPageFinished(WebView view, String url) {
        // Android WebView drops target="_blank"; make those links navigate in place
        // so shouldOverrideUrlLoading can route them.
        view.evaluateJavascript(
          "(function(){var a=document.querySelectorAll('a[target=\"_blank\"]');for(var i=0;i<a.length;i++){a[i].removeAttribute('target');}})();",
          null
        );
      }
    });

    setContentView(web);
    if (state != null) web.restoreState(state);
    else web.loadUrl(START);
  }

  @Override
  public void onBackPressed() {
    if (web != null && web.canGoBack()) web.goBack();
    else super.onBackPressed();
  }

  @Override
  protected void onSaveInstanceState(Bundle out) {
    super.onSaveInstanceState(out);
    if (web != null) web.saveState(out);
  }

  @Override
  protected void onDestroy() {
    if (web != null) {
      web.destroy();
      web = null;
    }
    super.onDestroy();
  }
}