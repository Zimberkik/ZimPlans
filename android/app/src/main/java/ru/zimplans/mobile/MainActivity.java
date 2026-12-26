package ru.zimplans.mobile;

import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(ZimNativePlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        // WebView прозрачный: под ним видна нативная заставка, пока страница не отрисована —
        // так между заставкой и приложением нет чёрного экрана.
        Bridge bridge = getBridge();
        if (bridge != null && bridge.getWebView() != null) {
            bridge.getWebView().setBackgroundColor(android.graphics.Color.TRANSPARENT);
            excludeBottomFromGestures(bridge.getWebView());
        }

        // Скрываем верхнюю системную панель (время, батарея, уведомления).
        hideStatusBar();

        // Системный «назад» (кнопка и свайп от края) = шаг назад внутри приложения.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                Bridge b = getBridge();
                WebView wv = b != null ? b.getWebView() : null;
                if (wv == null) {
                    finish();
                    return;
                }
                wv.evaluateJavascript(
                        "(function(){try{return (window.zimBack&&window.zimBack())?1:0}catch(e){return 0}})()",
                        value -> {
                            if (value == null || !value.contains("1")) {
                                if (!isFinishing()) finish();
                            }
                        });
            }
        });
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideStatusBar();
    }

    /**
     * Нижняя полоса (меню разделов) исключена из системных жестов.
     * Без этого свайп от правого/левого края внизу срабатывает как «назад»
     * и перетаскивание карточки к крайнему пункту меню срывается.
     */
    private void excludeBottomFromGestures(WebView wv) {
        if (android.os.Build.VERSION.SDK_INT < 29) return;
        wv.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) -> {
            try {
                int h = (int) (110 * getResources().getDisplayMetrics().density);
                int w = wv.getWidth();
                int hh = wv.getHeight();
                if (w <= 0 || hh <= 0) return;
                android.graphics.Rect rect = new android.graphics.Rect(0, Math.max(0, hh - h), w, hh);
                wv.setSystemGestureExclusionRects(java.util.Collections.singletonList(rect));
            } catch (Throwable ignored) { }
        });
    }

    private void hideStatusBar() {
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        if (c == null) return;
        // свайп сверху временно показывает панель, потом она снова прячется
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(WindowInsetsCompat.Type.statusBars());
    }
}
