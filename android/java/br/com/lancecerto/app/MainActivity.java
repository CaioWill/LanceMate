/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.ActivityNotFoundException;
import android.content.SharedPreferences;
import android.content.res.AssetManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceError;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URL;
import java.util.Collections;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import javax.net.ssl.HttpsURLConnection;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

public final class MainActivity extends Activity {
    private static final String APP_HOST = "appassets.androidplatform.net";
    private static final String APP_PATH = "/assets/index.html";
    private static final String APP_URL = "https://" + APP_HOST + APP_PATH;

    private static final int PICK_FILE = 41;
    private static final int SAVE_FILE = 42;
    private static final int FILE_LIMIT = 4 * 1024 * 1024;
    private static final int BASE64_FILE_LIMIT = 4 * ((FILE_LIMIT + 2) / 3);
    private static final long ENGINE_IDLE_DELAY = 30000L;
    private static final Map<String,String> NO_STORE = Collections.singletonMap("Cache-Control","no-store");
    private static final Map<String,String> ASSET_HEADERS = assetHeaders(null);
    private ValueCallback<Uri[]> filePicker;
    private byte[] pendingSave;
    private boolean savingDocument;
    private SharedPreferences languagePrefs;
    private String languageTag;
    private Context languageContext;
    private WebView web;
    private AndroidUpdates updates;
    private NativeOnline online;
    private String googleFlow;
    private long googleExpiresAt;
    private OnBackInvokedCallback backCallback;
    private final Handler lifecycleHandler=new Handler(Looper.getMainLooper());
    private boolean stopped;
    private boolean resumed;
    private Runnable startupWatchdog;
    private boolean startupRecoveryDelayed;
    private final Runnable releaseIdleEngines=this::releaseIdleEngines;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // System launch theme is resolved before Activity creation. The base
        // theme removes the launch drawable once the real content takes over.
        setTheme(R.style.LanceMateBase);
        super.onCreate(savedInstanceState);
        if (Intent.ACTION_VIEW.equals(getIntent().getAction())) setIntent(new Intent(Intent.ACTION_MAIN));
        if (savedInstanceState==null) Notifier.tapped(getIntent());
        languagePrefs=getSharedPreferences("lance-interface",MODE_PRIVATE);
        setNativeLanguage(languagePrefs.getString("language","pt-BR"));

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(getColor(R.color.lancemate_window_background));
        web = createWebView();
        root.addView(web, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        setContentView(root);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            configureEdgeToEdge(root);
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            backCallback = this::requestBack;
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, backCallback);
        }
        loadAppDocument(web);
    }

    private void cancelStartupWatchdog() {
        if (startupWatchdog!=null) lifecycleHandler.removeCallbacks(startupWatchdog);
        startupWatchdog=null;
    }

    private void loadAppDocument(WebView view) {
        cancelStartupWatchdog();
        startupWatchdog=()->{
            if (view==web && !isFinishing() && !isDestroyed()) showStartupRecovery(view,true);
        };
        // Protect a main document that never commits. Never hold back a valid
        // frame or use this timeout as a minimum launch duration.
        lifecycleHandler.postDelayed(startupWatchdog,15000L);
        view.loadUrl(APP_URL);
    }

    private final Runnable checkForUpdates = () -> {
        if (isFinishing() || isDestroyed()) return;
        if (updates==null) updates=new AndroidUpdates(this);
        updates.checkAutomatically();
    };

    @Override
    protected void onStart() {
        super.onStart();
        stopped=false;
        lifecycleHandler.removeCallbacks(releaseIdleEngines);
    }

    @Override
    protected void onStop() {
        stopped=true;
        lifecycleHandler.postDelayed(releaseIdleEngines,ENGINE_IDLE_DELAY);
        super.onStop();
    }

    private void releaseIdleEngines() {
        WebView view=web;
        if (!stopped||view==null||isFinishing()||isDestroyed()) return;
        view.evaluateJavascript("window.lanceReleaseIdleEngines?.()",released->{
            if (stopped&&web==view&&!isFinishing()&&!isDestroyed()&&"false".equals(released)) {
                lifecycleHandler.postDelayed(releaseIdleEngines,ENGINE_IDLE_DELAY);
            }
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        resumed=true;
        Notifier.onScreen=true;
        getWindow().getDecorView().postDelayed(checkForUpdates,2000);
    }

    @Override
    protected void onPause() {
        getWindow().getDecorView().removeCallbacks(checkForUpdates);
        resumed=false;
        Notifier.onScreen=false;
        if (updates!=null) updates.pause();
        super.onPause();
    }

    private boolean updateContext(WebView view) {
        return resumed && !isFinishing() && !isDestroyed() && view!=null && view==web
                && APP_URL.equals(view.getUrl()) && !startupRecoveryDelayed
                && view.getVisibility()==View.VISIBLE && pendingSave==null && filePicker==null && !savingDocument;
    }

    void withUpdateSafe(Runnable allowed,Runnable denied) {
        if (!resumed || isFinishing() || isDestroyed()) return;
        WebView view=web;
        if (!updateContext(view)) { denied.run(); return; }
        view.evaluateJavascript("typeof window.lanceUpdateSafe === 'function' && window.lanceUpdateSafe()",value->{
            if (isFinishing() || isDestroyed() || !resumed || web!=view) return;
            if ("true".equals(value) && updateContext(view)) allowed.run();
            else denied.run();
        });
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(requestCode, permissions, results);
        WebView view=web;
        if (requestCode!=Notifier.PERMISSION_REQUEST || view==null || !APP_URL.equals(view.getUrl())) return;
        boolean granted=results.length==1 && results[0]==android.content.pm.PackageManager.PERMISSION_GRANTED;
        view.evaluateJavascript("window.lanceNotifyPermission?.('"+(granted?"granted":"denied")+"')",null);
    }

    void announceUpdate(long version) {
        WebView view=web;
        if (view!=null && APP_URL.equals(view.getUrl()) && !isFinishing() && !isDestroyed())
            view.evaluateJavascript("window.lanceUpdateAvailable?.("+version+")",null);
    }

    void refreshUpdateStatus() {
        WebView view=web;
        if (updates!=null && view!=null && APP_URL.equals(view.getUrl()) && !isFinishing() && !isDestroyed())
            view.evaluateJavascript("window.lanceUpdateStatus?.("+JSONObject.quote(updates.status())+")",null);
    }

    private void configureEdgeToEdge(FrameLayout root) {
        getWindow().setDecorFitsSystemWindows(false);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            Insets safe = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout());
            view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
            applySystemBarAppearance(view, isDarkMode());
            return WindowInsets.CONSUMED;
        });
        // The listener also applies the appearance if the controller is not ready yet.
        root.requestApplyInsets();
    }

    private boolean isDarkMode() {
        return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)
                == Configuration.UI_MODE_NIGHT_YES;
    }

    @Override
    public void onConfigurationChanged(Configuration configuration) {
        super.onConfigurationChanged(configuration);
        getTheme().applyStyle(R.style.LanceMateBase,true);
        // Preserve the same WebView and game on rotation/system theme change.
        if (web!=null && web.getParent() instanceof FrameLayout) {
            FrameLayout root=(FrameLayout)web.getParent();
            root.setBackgroundColor(getColor(R.color.lancemate_window_background));
            View recovery=root.findViewWithTag("startup-recovery");
            if (recovery instanceof LinearLayout) {
                recovery.setBackgroundColor(getColor(R.color.lancemate_window_background));
                View message=((LinearLayout)recovery).getChildAt(0);
                if(message instanceof TextView) ((TextView)message).setTextColor(Color.parseColor(isDarkMode()?"#EDF0E7":"#1D302B"));
            }
            if (Build.VERSION.SDK_INT>=Build.VERSION_CODES.R) root.requestApplyInsets();
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if (Notifier.tapped(intent) && web!=null && APP_URL.equals(web.getUrl()))
            web.evaluateJavascript("window.lanceNoticeOpen?.()",null);
        if (!Intent.ACTION_VIEW.equals(intent.getAction()) || web==null || googleFlow==null
                || SystemClock.elapsedRealtime()>googleExpiresAt || !APP_URL.equals(web.getUrl())) return;
        String code=GoogleOAuthPolicy.returnedCode(intent.getDataString(),googleFlow);
        if (code==null) return;
        String flow=googleFlow;
        googleFlow=null;
        web.evaluateJavascript("window.lanceGoogleResult?.("+JSONObject.quote(flow)+","+JSONObject.quote(code)+")",null);
    }

    private final class GoogleBrowser {
        private final WebView source;
        private final String project;

        GoogleBrowser(WebView source,String project) {
            this.source=source;
            this.project=project;
        }

        @JavascriptInterface public boolean open(String address,String flow) {
            if (!GoogleOAuthPolicy.canOpen(address,project,flow)) return false;
            runOnUiThread(()->{
                if (web!=source || isFinishing() || isDestroyed() || !APP_URL.equals(source.getUrl())) return;
                googleFlow=flow;
                googleExpiresAt=SystemClock.elapsedRealtime()+300000;
                try {
                    Intent browser=new Intent(Intent.ACTION_VIEW,Uri.parse(address)).addCategory(Intent.CATEGORY_BROWSABLE);
                    startActivity(browser);
                } catch (ActivityNotFoundException unavailable) {
                    googleFlow=null;
                    source.evaluateJavascript("window.lanceGoogleResult?.("+JSONObject.quote(flow)+",null)",null);
                }
            });
            return true;
        }

        @JavascriptInterface public void cancel(String flow) {
            if (!GoogleOAuthPolicy.validFlow(flow)) return;
            runOnUiThread(()->{ if (web==source && flow.equals(googleFlow)) googleFlow=null; });
        }
    }

    private static void applySystemBarAppearance(View view, boolean dark) {
        // The view's controller is tied to its attachment and can be null.
        WindowInsetsController controller = view.getWindowInsetsController();
        if (controller == null) return;
        int lightBars = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
        controller.setSystemBarsAppearance(dark ? 0 : lightBars, lightBars);
    }

    private WebView createWebView() {
        googleFlow=null;
        WebView view = new WebView(this);
        view.setBackgroundColor(Color.TRANSPARENT);
        WebSettings settings = view.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        // HTTP requests are intercepted, while CSP limits the document's WebSocket.
        // Native relays handle online actions, broadcasts and collections.
        settings.setBlockNetworkLoads(false);

        view.addJavascriptInterface(new LocalFiles(), "LanceFiles");
        view.addJavascriptInterface(new Notifier(this), "LanceNotify");
        OnlinePolicy policy=NativeOnline.loadPolicy(getAssets());
        Map<String,String> documentHeaders=assetHeaders(policy);
        if (policy!=null) {
            online=new NativeOnline(policy,(id,status,bytes)->{
                if (web==view && !isFinishing() && !isDestroyed()) {
                    view.evaluateJavascript("window.lanceOnlineReady?.("+id+","+status+","+bytes+")",null);
                }
            });
            view.addJavascriptInterface(online,"LanceOnline");
            view.addJavascriptInterface(new SessionVault(this),"LanceSession");
            if (policy.googleOAuth && "br.com.lancecerto.aprender".equals(getPackageName())) {
                view.addJavascriptInterface(new GoogleBrowser(view,policy.origin),"LanceGoogle");
            }
        }
        view.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView webView, ValueCallback<Uri[]> callback,
                    FileChooserParams params) {
                if (filePicker != null || pendingSave != null) return false;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("*/*");
                filePicker = callback;
                try {
                    startActivityForResult(intent, PICK_FILE);
                } catch (ActivityNotFoundException noPicker) {
                    filePicker = null;
                    callback.onReceiveValue(null);
                    notifyUser(nativeText(R.string.file_picker_missing));
                }
                return true;
            }
        });

        view.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView webView, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (!"GET".equals(request.getMethod()) || !isAppOrigin(uri)) {
                    return emptyResponse(403,"Forbidden");
                }
                String path = uri.getEncodedPath();
                if (path != null && path.startsWith("/assets/live/")) {
                    return readBroadcast(path.substring("/assets/live".length()));
                }
                if (path != null && path.startsWith("/assets/collections/")) {
                    String name=path.substring("/assets/collections/".length());
                    try {
                        return new WebResourceResponse("application/json","UTF-8",200,"OK",NO_STORE,
                                new ByteArrayInputStream(AndroidUpdates.readCollection(MainActivity.this,name)));
                    } catch (IOException unavailable) {
                        return emptyResponse(503,"Unavailable");
                    }
                }
                return readAppAsset(path,APP_PATH.equals(path)?documentHeaders:ASSET_HEADERS);
            }

            @Override
            public void onPageCommitVisible(WebView view, String url) {
                if (view==web && APP_URL.equals(url)) {
                    cancelStartupWatchdog();
                    // A delayed document may still commit successfully. Remove
                    // the timeout overlay without restarting that document.
                    if (startupRecoveryDelayed) clearStartupRecovery(view);
                }
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame() && view==web) showStartupRecovery(view,false);
            }

            @Override
            public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse response) {
                if (request.isForMainFrame() && view==web) showStartupRecovery(view,false);
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                recoverFromRendererExit(view, detail);
                return true;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView webView, WebResourceRequest request) {
                return !isAppUrl(request.getUrl());
            }
        });
        return view;
    }

    private void clearStartupRecovery(WebView view) {
        if (view!=web || !(view.getParent() instanceof FrameLayout)) return;
        FrameLayout root=(FrameLayout)view.getParent();
        View recovery=root.findViewWithTag("startup-recovery");
        if (recovery!=null) root.removeView(recovery);
        startupRecoveryDelayed=false;
        view.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_AUTO);
        view.setVisibility(View.VISIBLE);
    }

    // A timeout is a delay, not proof of failure. Leave the WebView rendering
    // behind an accessible overlay until commit or explicit retry.
    private void showStartupRecovery(WebView view,boolean delayed) {
        if (view!=web || isFinishing() || isDestroyed() || !(view.getParent() instanceof FrameLayout)) return;
        cancelStartupWatchdog();
        FrameLayout root=(FrameLayout)view.getParent();
        View existing=root.findViewWithTag("startup-recovery");
        if (existing instanceof LinearLayout) {
            if (!delayed && startupRecoveryDelayed) {
                startupRecoveryDelayed=false;
                view.setVisibility(View.GONE);
                ((TextView)((LinearLayout)existing).getChildAt(0)).setText(nativeText(R.string.startup_failed));
            }
            return;
        }
        startupRecoveryDelayed=delayed;
        view.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS);
        if (!delayed) view.setVisibility(View.GONE);
        LinearLayout recovery=new LinearLayout(this);
        recovery.setClickable(true);
        recovery.setTag("startup-recovery");
        recovery.setOrientation(LinearLayout.VERTICAL);
        recovery.setGravity(Gravity.CENTER);
        recovery.setBackgroundColor(getColor(R.color.lancemate_window_background));
        int padding=Math.round(24*getResources().getDisplayMetrics().density);
        recovery.setPadding(padding,padding,padding,padding);
        TextView message=new TextView(this);
        message.setText(nativeText(delayed?R.string.startup_delayed:R.string.startup_failed));
        message.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        message.setTextColor(Color.parseColor(isDarkMode()?"#EDF0E7":"#1D302B"));
        message.setGravity(Gravity.CENTER);
        recovery.addView(message);
        Button retry=new Button(this);
        retry.setText(nativeText(R.string.renderer_reload));
        retry.setOnClickListener(button->{
            if(view!=web)return;
            view.stopLoading();
            clearStartupRecovery(view);
            loadAppDocument(view);
        });
        recovery.addView(retry);
        root.addView(recovery,new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,FrameLayout.LayoutParams.MATCH_PARENT));
    }

    private void recoverFromRendererExit(WebView view, RenderProcessGoneDetail detail) {
        FrameLayout root = (FrameLayout) view.getParent();
        if (root != null) root.removeView(view);
        view.destroy();
        if (view != web) return;
        cancelStartupWatchdog();
        startupRecoveryDelayed=false;
        if(root!=null) {
            View startupRecovery=root.findViewWithTag("startup-recovery");
            if(startupRecovery!=null)root.removeView(startupRecovery);
        }
        web = null;
        if (online != null) { online.close(); online = null; }
        if (root == null || isFinishing() || isDestroyed()) return;
        android.util.Log.w("LanceCerto", "Renderizador WebView encerrado, crash=" + detail.didCrash());

        LinearLayout recovery = new LinearLayout(this);
        recovery.setOrientation(LinearLayout.VERTICAL);
        recovery.setGravity(Gravity.CENTER);
        int padding = Math.round(24 * getResources().getDisplayMetrics().density);
        recovery.setPadding(padding, padding, padding, padding);
        TextView message = new TextView(this);
        message.setText(nativeText(R.string.renderer_interrupted));
        message.setGravity(Gravity.CENTER);
        recovery.addView(message);
        Button retry = new Button(this);
        retry.setText(nativeText(R.string.renderer_reload));
        retry.setOnClickListener(button -> recreate());
        recovery.addView(retry);
        root.addView(recovery, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
    }

    private static boolean isAppUrl(Uri uri) {
        return isAppOrigin(uri) && APP_PATH.equals(uri.getEncodedPath());
    }

    private static boolean isAppOrigin(Uri uri) {
        return "https".equals(uri.getScheme()) && APP_HOST.equals(uri.getHost())
                && uri.getPort() == -1 && uri.getUserInfo() == null;
    }

    private static Map<String,String> assetHeaders(OnlinePolicy policy) {
        Map<String,String> headers=new HashMap<>(NO_STORE);
        headers.put("Content-Security-Policy",OnlinePolicy.contentSecurityPolicy(policy));
        return Collections.unmodifiableMap(headers);
    }

    private WebResourceResponse readAppAsset(String path,Map<String,String> headers) {
        if (path == null || !path.matches("/assets/(index\\.html|(?:core|runtime|raw)/[A-Za-z0-9][A-Za-z0-9._-]*"
                + "|raw/achievement-art/[a-z]+\\.svg|raw/seasonal-brand/(?:christmas|halloween|newyear|chess|junina)-(?:light|dark)\\.svg|raw/recognition-rewards/(?:avatars/(?:cavalo|dama|torre)|frames/(?:aurora|bronze|folha))\\.svg)")) {
            return emptyResponse(404,"Not Found");
        }
        String mime = typeForPath(path);
        if (mime == null) return emptyResponse(404,"Not Found");
        try {
            String charset = mime.equals("application/wasm") || mime.equals("application/octet-stream")
                    || mime.equals("font/woff2") ? null : "UTF-8";
            return new WebResourceResponse(mime,charset,200,"OK",headers,
                    getAssets().open(path.substring("/assets/".length()), AssetManager.ACCESS_STREAMING));
        } catch (IOException missingAsset) {
            android.util.Log.e("LanceCerto", "Recurso interno indisponível.", missingAsset);
            return emptyResponse(404,"Not Found");
        }
    }

    private static WebResourceResponse emptyResponse(int status, String reason) {
        return new WebResourceResponse("text/plain","UTF-8",status,reason,NO_STORE,
                new ByteArrayInputStream(new byte[0]));
    }

    private static WebResourceResponse readBroadcast(String path) {
        boolean streaming = path.matches("/api/stream/broadcast/round/[A-Za-z0-9]{8}\\.pgn");
        if (!streaming && !path.matches("/api/broadcast/(top|[A-Za-z0-9]{8}|round/[A-Za-z0-9]{8}\\.pgn)")) {
            return broadcastError(404);
        }
        HttpsURLConnection connection = null;
        try {
            connection = (HttpsURLConnection) new URL("https://lichess.org" + path).openConnection();
            connection.setInstanceFollowRedirects(false);
            connection.setRequestMethod("GET");
            connection.setConnectTimeout(8000);
            connection.setReadTimeout(streaming ? 90000 : 12000);
            connection.setRequestProperty("User-Agent","LanceCerto-Android/1.5");
            int status = connection.getResponseCode();
            if (status != 200) return broadcastError(status == 429 ? 429 : 502);
            if (streaming) {
                final HttpsURLConnection streamConnection = connection;
                InputStream stream = new java.io.FilterInputStream(connection.getInputStream()) {
                    @Override public void close() throws IOException {
                        try { super.close(); } finally { streamConnection.disconnect(); }
                    }
                };
                connection = null; // Ownership transfers to the WebView response stream.
                return new WebResourceResponse("application/x-chess-pgn","UTF-8",200,"OK",NO_STORE,stream);
            }
            try (InputStream input = connection.getInputStream();
                    ByteArrayOutputStream bytes = new ByteArrayOutputStream()) {
                byte[] buffer = new byte[8192];
                int count;
                while ((count = input.read(buffer)) != -1) {
                    if (bytes.size() + count > 8 * 1024 * 1024) return broadcastError(502);
                    bytes.write(buffer,0,count);
                }
                String mime = path.endsWith(".pgn") ? "text/plain" : "application/json";
                return new WebResourceResponse(mime,"UTF-8",200,"OK",
                        NO_STORE,new ByteArrayInputStream(bytes.toByteArray()));
            }
        } catch (IOException error) {
            return broadcastError(503);
        } finally {
            if (connection != null) connection.disconnect();
        }
    }

    private static WebResourceResponse broadcastError(int status) {
        return emptyResponse(status,"Unavailable");
    }

    private static String typeForPath(String path) {
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".js") || path.endsWith(".mjs")) return "text/javascript";
        if (path.endsWith(".wasm")) return "application/wasm";
        if (path.endsWith(".onnx")) return "application/octet-stream";
        if (path.endsWith(".json")) return "application/json";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".woff2")) return "font/woff2";
        if (path.equals("/assets/raw/google-signin-mark.png")) return "image/png";
        if (path.equals("/assets/raw/lancemate-monogram.svg")
                || path.matches("/assets/raw/(?:atelier|geometrico)-[wb][kqrbnp]\\.svg")
                || path.matches("/assets/raw/achievement-art/[a-z]+\\.svg")
                || path.matches("/assets/raw/seasonal-brand/(?:christmas|halloween|newyear|chess|junina)-(?:light|dark)\\.svg")
                || path.matches("/assets/raw/recognition-rewards/(?:avatars/(?:cavalo|dama|torre)|frames/(?:aurora|bronze|folha))\\.svg")) return "image/svg+xml";
        return null;
    }

    private final class LocalFiles {
        @JavascriptInterface
        public boolean initialInstallation() {
            try {
                android.content.pm.PackageInfo installed = getPackageManager().getPackageInfo(getPackageName(), 0);
                return installed.firstInstallTime>0 && installed.firstInstallTime==installed.lastUpdateTime;
            } catch (android.content.pm.PackageManager.NameNotFoundException unavailable) {
                return false;
            }
        }

        @JavascriptInterface
        public void setLanguage(String language) {
            runOnUiThread(() -> {
                if (!isFinishing()&&!isDestroyed()) setNativeLanguage(language);
            });
        }

        @JavascriptInterface
        public void openUpdates() {
            runOnUiThread(() -> {
                if (isFinishing() || isDestroyed()) return;
                if (updates == null) updates = new AndroidUpdates(MainActivity.this);
                withUpdateSafe(updates::open,()->notifyUser(nativeText(R.string.update_busy)));
            });
        }

        @JavascriptInterface
        public void requestUpdateStatus() {
            runOnUiThread(()->{
                if (isFinishing() || isDestroyed() || web==null || !APP_URL.equals(web.getUrl())) return;
                if (updates==null) updates=new AndroidUpdates(MainActivity.this);
                refreshUpdateStatus();
            });
        }

        @JavascriptInterface
        public void saveStudyDocument(String content) {
            save("study.json", content);
        }

        @JavascriptInterface
        public void save(String format, String content) {
            if (content == null || !isExportFormat(format)) return;
            boolean compressed = "json.gz".equals(format);
            if (content.length() > (compressed ? BASE64_FILE_LIMIT : FILE_LIMIT)) return;
            byte[] data;
            try {
                data = compressed ? android.util.Base64.decode(content, android.util.Base64.NO_WRAP)
                    : content.getBytes(StandardCharsets.UTF_8);
            } catch (IllegalArgumentException invalid) {
                return;
            }
            if (data.length > FILE_LIMIT || (compressed &&
                    (data.length < 18 || data[0] != 0x1f || data[1] != (byte) 0x8b || data[2] != 8))) return;
            runOnUiThread(() -> pickSaveTarget(format, data));
        }
    }

    private void setNativeLanguage(String requested) {
        String language="en".equals(requested)||"es".equals(requested)?requested:"pt-BR";
        if (language.equals(languageTag)) return;
        languageTag=language;
        Configuration local=new Configuration();
        local.setLocale(nativeLocale());
        languageContext=createConfigurationContext(local);
        if (!language.equals(languagePrefs.getString("language","pt-BR")))
            languagePrefs.edit().putString("language",language).apply();
    }

    Locale nativeLocale() {
        return Locale.forLanguageTag(languageTag);
    }

    String nativeText(int resource,Object... args) {
        return args.length==0?languageContext.getText(resource).toString():languageContext.getString(resource,args);
    }

    private static boolean isExportFormat(String format) {
        return "json".equals(format) || "json.gz".equals(format) || "pgn".equals(format) || "study.json".equals(format);
    }

    private void pickSaveTarget(String format, byte[] data) {
        if (isFinishing() || isDestroyed()) return;
        if (pendingSave != null || filePicker != null || savingDocument) {
            notifySaveResult(R.string.file_busy,true);
            return;
        }
        boolean backup = "json".equals(format);
        boolean study = "study.json".equals(format);
        boolean compressed = "json.gz".equals(format);
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType(compressed ? "application/gzip" : (backup || study) ? "application/json" : "application/x-chess-pgn");
        intent.putExtra(Intent.EXTRA_TITLE, compressed ? "Lance_Certo_Backup.json.gz" :
                backup ? "Lance_Certo_Backup.json" : study ? "LanceMate_Estudo.json" : "Lance_Certo_Partida.pgn");
        pendingSave = data;
        try {
            startActivityForResult(intent, SAVE_FILE);
        } catch (ActivityNotFoundException noPicker) {
            pendingSave = null;
            notifySaveResult(R.string.file_picker_missing,true);
        }
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request == PICK_FILE && filePicker != null) {
            ValueCallback<Uri[]> callback = filePicker;
            filePicker = null;
            Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
            callback.onReceiveValue(uri == null ? null : new Uri[]{uri});
        }
        if (request != SAVE_FILE || pendingSave == null) return;
        byte[] content = pendingSave;
        pendingSave = null;
        Uri destination = result == RESULT_OK && data != null ? data.getData() : null;
        if (destination == null) {
            notifySaveResult(R.string.file_cancelled,false);
            return;
        }
        savingDocument = true;
        new Thread(() -> {
            try (OutputStream stream = getContentResolver().openOutputStream(destination,"wt")) {
                if (stream == null) throw new IOException("Arquivo indisponível");
                stream.write(content);
            } catch (IOException | SecurityException error) {
                runOnUiThread(() -> finishDocumentSave(R.string.file_save_failure));
                return;
            }
            runOnUiThread(() -> finishDocumentSave(R.string.file_saved));
        },"lance-file-save").start();
    }

    private void finishDocumentSave(int resource) {
        savingDocument = false;
        notifySaveResult(resource,true);
    }

    private void notifySaveResult(int resource,boolean toast) {
        if (isFinishing() || isDestroyed()) return;
        String message=nativeText(resource);
        if (web != null) web.evaluateJavascript("window.lanceFileSaveStatus?.("+JSONObject.quote(message)+")",null);
        if (toast) notifyUser(message);
    }

    private void notifyUser(String message) {
        Toast.makeText(this,message,Toast.LENGTH_SHORT).show();
    }

    private void requestBack() {
        WebView board = web;
        if (board == null || startupRecoveryDelayed || board.getVisibility()!=View.VISIBLE) {
            finish();
            return;
        }
        board.evaluateJavascript(
                "typeof window.lanceNativeBack === 'function' && window.lanceNativeBack()",
                handled -> {
                    if (board == web && !"true".equals(handled) && !isFinishing()) finish();
                });
    }

    @Override
    public void onBackPressed() {
        requestBack();
    }

    @Override
    protected void onDestroy() {
        cancelStartupWatchdog();
        lifecycleHandler.removeCallbacks(releaseIdleEngines);
        if (updates != null) updates.close();
        if (online != null) { online.close(); online = null; }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && backCallback != null) {
            getOnBackInvokedDispatcher().unregisterOnBackInvokedCallback(backCallback);
            backCallback = null;
        }
        if (filePicker != null) {
            filePicker.onReceiveValue(null);
            filePicker = null;
        }
        if (web != null) {
            web.removeJavascriptInterface("LanceFiles");
            web.removeJavascriptInterface("LanceOnline");
            web.removeJavascriptInterface("LanceGoogle");
            FrameLayout parent = (FrameLayout) web.getParent();
            if (parent != null) parent.removeView(web);
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
