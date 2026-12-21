package cn.ashenfront.survivor;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public final class GameActivity extends Activity {
    private WebView game;
    private static final String PAUSE =
        "window.dispatchEvent(new Event('blur'))";

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        WindowManager.LayoutParams window = getWindow().getAttributes();
        window.preferredRefreshRate = 60f;
        getWindow().setAttributes(window);
        game = new WebView(this);
        game.setBackgroundColor(0xff080e19);
        game.setVerticalScrollBarEnabled(false);
        game.setHorizontalScrollBarEnabled(false);
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setLongClickable(false);
        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setUseWideViewPort(true);
        settings.setTextZoom(100);
        settings.setSupportZoom(false);
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) {
                return true;
            }
        });
        setContentView(game);
        fullscreen();
        game.loadUrl("file:///android_asset/index.html");
    }

    private void fullscreen() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION |
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_STABLE |
                View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
        }
    }

    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) fullscreen();
    }

    @Override protected void onPause() {
        game.evaluateJavascript(PAUSE, null);
        game.onPause();
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        game.onResume();
        game.evaluateJavascript("window.dispatchEvent(new Event('focus'))", null);
    }

    @Override public void onBackPressed() {
        game.evaluateJavascript(
            "(function(){var o=document.getElementById('overlay');" +
            "if(!o)return true;" +
            "if(!o.hidden){var b=o.querySelector('#close,#resume,#keep,#backHome,.memory #album');" +
            "if(!b && o.querySelector('#again'))b=o.querySelector('#return');" +
            "if(b)b.click();return false;}" +
            "if(!document.getElementById('arena').hidden){document.getElementById('pause').click();return false;}" +
            "return true;})()", new android.webkit.ValueCallback<String>() {
                @Override public void onReceiveValue(String value) {
                    if ("true".equals(value)) finish();
                }
            });
    }

    @Override protected void onDestroy() {
        if(game!=null) {
            if(game.getParent() instanceof android.view.ViewGroup) {
                ((android.view.ViewGroup)game.getParent()).removeView(game);
            }
            game.destroy();
            game=null;
        }
        super.onDestroy();
    }
}
