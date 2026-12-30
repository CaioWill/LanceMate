/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.app.Activity;
import android.view.MotionEvent;
import android.app.AlertDialog;
import android.content.Context;
import android.content.Intent;
import android.content.ActivityNotFoundException;
import android.content.SharedPreferences;
import android.content.res.AssetManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.Insets;
import android.content.pm.PackageInfo;
import android.Manifest;
import android.content.pm.PackageManager;
import android.webkit.PermissionRequest;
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
import android.webkit.JsResult;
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
import java.io.File;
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

public class MainActivity extends Activity {
    private static final String APP_HOST = "appassets.androidplatform.net";
    private static final String APP_PATH = "/assets/index.html";
    private static final String SUPPORT_URL = "https://livepix.gg/lancemate";
    private static final String SPONSORS_URL = "https://github.com/sponsors/CaioWill";
    private static final String TEAM_URL = "https://github.com/CaioWill/LanceMate/issues";
    private static final String APP_URL = "https://" + APP_HOST + APP_PATH;
    private static final String ENGLISH_PATH = "/assets/raw/english.html";
    private static final String ENGLISH_URL = "https://" + APP_HOST + ENGLISH_PATH;

    private static final int PICK_FILE = 41;
    private static final int SAVE_FILE = 42;
    private static final int MICROPHONE = 43;
    private static final int FILE_LIMIT = 4 * 1024 * 1024;
    private static final int BASE64_FILE_LIMIT = 4 * ((FILE_LIMIT + 2) / 3);
    private static final long ENGINE_IDLE_DELAY = 30000L;
    private static final Map<String,String> NO_STORE = Collections.singletonMap("Cache-Control","no-store");
    private static final Map<String,String> ASSET_HEADERS = assetHeaders(null);
    private ValueCallback<Uri[]> filePicker;
    private byte[] pendingSave;
    private PermissionRequest pendingMicrophone;
    private boolean savingDocument;
    private SharedPreferences languagePrefs;
    private String languageTag;
    private Context languageContext;
    private WebView web;
    private AndroidUpdates updates;
    private NativeOnline online;
    private NativeLan lan;
    private NativeLanHost lanHost;
    private EnglishVoice voice;
    private AppPacks packs;
    private CallBrain brain;
    private static long screenFell; // when Android last ended the page, for a new activity to know
    private boolean reload;
    private CallSpeaker speaker;
    private SoundFocus focus;
    private TutorVoice tutorVoice;
    private volatile String edges = "";   // read by the page when it opens
    private boolean englishOpen;   // the English course is on the screen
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
        FaultLog.watch(this);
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
        PackageInfo engine=WebView.getCurrentWebViewPackage();
        if (engine!=null && WebViewVersion.outdated(engine.versionName)) showOldWebView(root,engine.packageName);
        else loadAppDocument(web);
    }

    /** An old Android System WebView shows broken screens. Say it plainly and offer the update; opening anyway stays possible. */
    private void showOldWebView(FrameLayout root,String engine) {
        LinearLayout notice=new LinearLayout(this);
        notice.setClickable(true);
        notice.setOrientation(LinearLayout.VERTICAL);
        notice.setGravity(Gravity.CENTER);
        notice.setBackgroundColor(getColor(R.color.lancemate_window_background));
        int padding=Math.round(24*getResources().getDisplayMetrics().density);
        notice.setPadding(padding,padding,padding,padding);
        TextView message=new TextView(this);
        message.setText(nativeText(R.string.webview_old));
        message.setTextSize(18);
        message.setTextColor(Color.parseColor(isDarkMode()?"#EDF0E7":"#1D302B"));
        message.setGravity(Gravity.CENTER);
        message.setPadding(0,0,0,padding);
        notice.addView(message);
        Button update=new Button(this);
        update.setText(nativeText(R.string.webview_update));
        update.setOnClickListener(button->{
            try {
                startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("market://details?id="+engine)));
            } catch (ActivityNotFoundException noStore) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://play.google.com/store/apps/details?id="+engine)));
                } catch (ActivityNotFoundException noBrowser) {
                    notifyUser(nativeText(R.string.webview_store_missing));
                }
            }
        });
        notice.addView(update);
        Button open=new Button(this);
        open.setText(nativeText(R.string.webview_open));
        open.setOnClickListener(button->{
            root.removeView(notice);
            loadAppDocument(web);
        });
        notice.addView(open);
        root.addView(notice,new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,FrameLayout.LayoutParams.MATCH_PARENT));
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
        if (reload) lifecycleHandler.post(this::reopen);
        if (tutorVoice!=null) tutorVoice.away(false);
    }

    @Override
    protected void onStop() {
        // A call never goes on behind another app: the program closes and the memory comes back.
        if (brain!=null) brain.close();
        if (speaker!=null) speaker.end();
        if (focus!=null) focus.quiet();
        if (tutorVoice!=null) tutorVoice.away(true);
        LauncherIcon.apply(this);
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
        resumed=NoticeCheckJob.onScreen=true;
        getWindow().getDecorView().postDelayed(checkForUpdates,2000);
        if (updates!=null) updates.resume();
    }

    @Override
    protected void onPause() {
        getWindow().getDecorView().removeCallbacks(checkForUpdates);
        resumed=NoticeCheckJob.onScreen=false;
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
        if (requestCode==MICROPHONE) {
            answerMicrophone(checkSelfPermission(Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED);
            return;
        }
        WebView view=web;
        if (requestCode!=Notifier.PERMISSION_REQUEST || view==null || !APP_URL.equals(view.getUrl())) return;
        boolean granted=results.length==1 && results[0]==android.content.pm.PackageManager.PERMISSION_GRANTED;
        view.evaluateJavascript("window.lanceNotifyPermission?.('"+(granted?"granted":"denied")+"')",null);
    }

    boolean onScreen() { return resumed; }

    /** The update window is drawn by the page. No answer, or a page that is not there, is a no. */
    void askPage(String question, java.util.function.Consumer<Boolean> answer) {
        WebView view=web;
        if (view==null || !APP_URL.equals(view.getUrl()) || startupRecoveryDelayed || view.getVisibility()!=View.VISIBLE) { answer.accept(false); return; }
        view.evaluateJavascript(question,value->answer.accept("true".equals(value)));
    }

    void tellPage(String line) {
        WebView view=web;
        if (view!=null && APP_URL.equals(view.getUrl())) view.evaluateJavascript(line,null);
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
        // Before Android 15 the system leaves a black strip beside the camera unless the window asks for it.
        android.view.WindowManager.LayoutParams window = getWindow().getAttributes();
        window.layoutInDisplayCutoutMode = android.view.WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS;
        getWindow().setAttributes(window);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            Insets safe = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout());
            // Beside the page only the bars take room. The camera hides a small spot, not the whole height:
            // the page draws up to the edge and is told where the spot is.
            Insets bars = insets.getInsets(WindowInsets.Type.systemBars());
            // No inglês, o botão Conferir sobe com o teclado. O xadrez continua igual.
            int keyboard = englishOpen
                    ? insets.getInsets(WindowInsets.Type.ime()).bottom : 0;
            view.setPadding(bars.left, safe.top, bars.right, Math.max(safe.bottom, keyboard));
            tellEdges(insets, safe, bars);
            applySystemBarAppearance(view, isDarkMode());
            return WindowInsets.CONSUMED;
        });
        // The listener also applies the appearance if the controller is not ready yet.
        root.requestApplyInsets();
    }

    /** What the camera takes from each side of the page, and where it is, in the units of the page. */
    private void tellEdges(WindowInsets insets, Insets safe, Insets bars) {
        float unit = getResources().getDisplayMetrics().density;
        StringBuilder spots = new StringBuilder();
        android.view.DisplayCutout cutout = insets.getDisplayCutout();
        if (cutout != null) for (android.graphics.Rect spot : cutout.getBoundingRects()) {
            if (spot.isEmpty()) continue;
            if (spots.length() > 0) spots.append(',');
            spots.append(String.format(java.util.Locale.ROOT, "[%.1f,%.1f,%.1f,%.1f]", (spot.left - bars.left) / unit,
                    (spot.top - safe.top) / unit, (spot.right - bars.left) / unit, (spot.bottom - safe.top) / unit));
        }
        String next = String.format(java.util.Locale.ROOT, "{\"left\":%.1f,\"right\":%.1f,\"spots\":[%s]}",
                Math.max(0, safe.left - bars.left) / unit, Math.max(0, safe.right - bars.right) / unit, spots);
        if (next.equals(edges)) return;
        edges = next;
        WebView view = web;
        if (view != null) view.evaluateJavascript("window.lanceEdges?.(" + next + ")", null);
    }

    /** With the device lying down and a board on the screen, the status bar gives its height to the board.
     *  A swipe from the edge still shows it. The camera and the gesture bar stay respected by the insets. */
    private void showStatusBar(boolean show) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) return; // The call below only exists from Android 11 on.
        WindowInsetsController bars=getWindow().getInsetsController();
        if (bars==null) return;
        if (show) {
            bars.show(WindowInsets.Type.statusBars());
        } else {
            bars.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            bars.hide(WindowInsets.Type.statusBars());
        }
    }

    /** English opens inside the same page, so the page says when it is on the screen. */
    private void setEnglishOpen(boolean open) {
        if (englishOpen==open) return;
        englishOpen=open;
        if (web!=null && web.getParent() instanceof FrameLayout) ((FrameLayout)web.getParent()).requestApplyInsets();
    }

    private void resetBoardWindow() {
        showStatusBar(true);
        setEnglishOpen(false);
        web.setKeepScreenOn(false);
        if (web.getParent() instanceof FrameLayout)
            ((FrameLayout)web.getParent()).setBackgroundColor(getColor(R.color.lancemate_window_background));
    }

    private boolean isDarkMode() {
        return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)
                == Configuration.UI_MODE_NIGHT_YES;
    }

    @Override
    public void onConfigurationChanged(Configuration configuration) {
        super.onConfigurationChanged(configuration);
        getTheme().applyStyle(R.style.LanceMateBase,true);
        // Preserve the same WebView and game on rotation, theme, text size, screen density, language
        // and keyboard changes. The WebView reads the system text size only once, when it is created.
        if (web!=null) web.getSettings().setTextZoom(Math.round(configuration.fontScale*100));
        // A system language change replaces the resources behind the interface language chosen in the app.
        if (languagePrefs!=null) setNativeLanguage(languagePrefs.getString("language","pt-BR"));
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
        if (Notifier.tapped(intent) && web!=null && (APP_URL.equals(web.getUrl()) || ENGLISH_URL.equals(web.getUrl())))
            web.evaluateJavascript("window.lanceNoticeOpen?.()",null);
        if (!Intent.ACTION_VIEW.equals(intent.getAction()) || web==null || googleFlow==null
                || SystemClock.elapsedRealtime()>googleExpiresAt || !APP_URL.equals(web.getUrl())) return;
        String code=GoogleOAuthPolicy.returnedCode(intent.getDataString(),googleFlow);
        String refusal=code==null?GoogleOAuthPolicy.refusal(intent.getDataString(),googleFlow):"";
        if (refusal==null) return;
        String flow=googleFlow;
        googleFlow=null;
        web.evaluateJavascript("window.lanceGoogleResult?.("+JSONObject.quote(flow)+","+JSONObject.quote(code==null?"":code)+","+JSONObject.quote(refusal)+")",null);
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
        WebView view = new InkView(this);
        view.setBackgroundColor(Color.TRANSPARENT);
        WebSettings settings = view.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        // Two fingers never enlarge the page: the size of the text is in the settings.
        settings.setSupportZoom(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        // HTTP requests are intercepted, while CSP limits the document's WebSocket.
        // Native relays handle online actions and broadcasts.
        settings.setBlockNetworkLoads(false);

        view.addJavascriptInterface(new LocalFiles(), "LanceFiles");
        view.addJavascriptInterface(new Notifier(this), "LanceNotify");
        if (focus==null) focus=new SoundFocus(this);
        if (voice!=null) voice.close();
        voice=new EnglishVoice(this,focus,script->{
            if (web==view && !isFinishing() && !isDestroyed()) view.evaluateJavascript(script,null);
        });
        view.addJavascriptInterface(voice,"LanceVoice");
        if (packs!=null) packs.close();
        packs=new AppPacks(this,script->{
            if (web==view && !isFinishing() && !isDestroyed()) view.evaluateJavascript(script,null);
        });
        view.addJavascriptInterface(packs,"LancePacks");
        brain=new CallBrain(this,()->packs.file(CallBrain.PACK,CallBrain.MODEL),script->{
            if (web==view && !isFinishing() && !isDestroyed()) view.evaluateJavascript(script,null);
        });
        view.addJavascriptInterface(brain,"LanceCall");
        CallWidget.offer(this,brain.able());
        if (speaker!=null) speaker.end();
        speaker=new CallSpeaker(this,focus,script->{
            if (web==view && !isFinishing() && !isDestroyed()) view.evaluateJavascript(script,null);
        });
        view.addJavascriptInterface(speaker,"LanceSpeaker");
        if (tutorVoice!=null) tutorVoice.close();
        tutorVoice=new TutorVoice(this,()->packs.whole(TutorVoice.PACK,"voice.bin"),script->{
            if (web==view && !isFinishing() && !isDestroyed()) view.evaluateJavascript(script,null);
        });
        view.addJavascriptInterface(tutorVoice,"LanceTutorVoice");
        lan=new NativeLan(this,(id,status,text)->view.post(()->{
            if (web==view && !isFinishing() && !isDestroyed()) {
                view.evaluateJavascript("window.lanceLanReady?.("+id+","+status+","+org.json.JSONObject.quote(text)+")",null);
            }
        }));
        view.addJavascriptInterface(lan,"LanceLan");
        if (lanHost!=null) lanHost.close();
        lanHost=new NativeLanHost((id,token,body)->view.post(()->{
            if (web==view && !isFinishing() && !isDestroyed()) {
                view.evaluateJavascript("window.lanceLanAsk?.("+id+","+org.json.JSONObject.quote(token)+","+org.json.JSONObject.quote(body)+")",null);
            }
        }));
        view.addJavascriptInterface(lanHost,"LanceLanHost");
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
                String[] accepted = params.getAcceptTypes();
                boolean picture = accepted != null && accepted.length == 1 && "image/png".equals(accepted[0]);
                intent.setType(picture ? "image/png" : "*/*");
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

            /** Speaking practice: audio only, for this app's own page, after the person touches the microphone. */
            @Override
            public void onPermissionRequest(PermissionRequest request) {
                String[] wanted = request.getResources();
                boolean audio = wanted.length == 1 && PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(wanted[0]);
                Uri from = request.getOrigin();
                if (!audio || from == null || !isAppOrigin(from) || web == null || !englishOpen) {
                    request.deny();
                    return;
                }
                answerMicrophone(false);
                pendingMicrophone = request;
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) answerMicrophone(true);
                else requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, MICROPHONE);
            }

            @Override
            public void onPermissionRequestCanceled(PermissionRequest request) {
                if (pendingMicrophone == request) pendingMicrophone = null;
            }

            /** The system window shows the address of the page, in the phone's language. This one shows only the question. */
            @Override
            public boolean onJsConfirm(WebView webView, String url, String question, JsResult answer) {
                if (isFinishing() || isDestroyed()) return false;
                new AlertDialog.Builder(MainActivity.this).setMessage(question)
                        .setPositiveButton(nativeText(R.string.update_continue), (box, which) -> answer.confirm())
                        .setNegativeButton(nativeText(R.string.cancel), (box, which) -> answer.cancel())
                        .setOnCancelListener(box -> answer.cancel()).show();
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
                    return readBroadcast(BroadcastPolicy.address(path.substring("/assets/live".length()), uri.getEncodedQuery()));
                }
                if (path != null && path.startsWith("/assets/pacotes/")) {
                    return readPack(path.substring("/assets/pacotes/".length()));
                }
                if (path != null && path.startsWith("/assets/voz-tutor/")) {
                    return readTutorVoice(path.substring("/assets/voz-tutor/".length()));
                }
                if (path != null && path.startsWith("/assets/partidas/")) {
                    return readPublicGames(path.substring("/assets/partidas".length()));
                }
                return readAppAsset(path,APP_PATH.equals(path)?documentHeaders:ASSET_HEADERS);
            }

            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap icon) {
                // Changing course: the new page starts without what the last one asked for (lying board, screen always on).
                if (view==web) resetBoardWindow();
                if (view==web && updates!=null) updates.pageGone();
            }

            @Override
            public void onPageCommitVisible(WebView view, String url) {
                if (view==web && (APP_URL.equals(url) || ENGLISH_URL.equals(url))) {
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

    private void reopen() {
        reload = false;
        if (!isFinishing() && !isDestroyed()) recreate();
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
        if (lan != null) { lan.close(); lan = null; }
        if (lanHost != null) { lanHost.close(); lanHost = null; }
        if (root == null || isFinishing() || isDestroyed()) return;
        android.util.Log.w("LanceCerto", "Renderizador WebView encerrado, crash=" + detail.didCrash());
        FaultLog.screen(this,detail.didCrash());
        // Whoever was talking has nobody on the other side now, and the program of the call holds a gigabyte: often what Android lacked.
        if (brain != null) brain.close();
        if (speaker != null) speaker.end();
        // It comes back alone. Only when it falls again at once does it wait for a tap, or it could go round for ever.
        long now = SystemClock.elapsedRealtime();
        boolean again = screenFell > 0 && now - screenFell < 60_000L;
        screenFell = now;
        if (!again) {
            // Out of sight it waits for the person: a page opened back there would take the memory again.
            if (stopped) reload = true;
            else root.post(this::reopen);
            return;
        }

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
        return isAppOrigin(uri) && (APP_PATH.equals(uri.getEncodedPath()) || ENGLISH_PATH.equals(uri.getEncodedPath()));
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
        if (path == null || !path.matches("/assets/(index\\.html|(?:core|runtime|raw|collections)/[A-Za-z0-9][A-Za-z0-9._-]*"
                + "|raw/voices/[a-z]+\\.(?:mp3|ogg)|raw/achievement-art/[a-z][a-z-]*\\.svg|raw/seasonal-brand/(?:christmas|halloween|newyear|chess|junina)-(?:light|dark)\\.svg|raw/recognition-rewards/(?:avatars/(?:cavalo|dama|torre)|frames/(?:aurora|bronze|folha))\\.svg)")) {
            return emptyResponse(404,"Not Found");
        }
        String mime = typeForPath(path);
        if (mime == null) return emptyResponse(404,"Not Found");
        try {
            String charset = mime.equals("application/wasm") || mime.equals("application/octet-stream")
                    || mime.equals("font/woff2") || mime.equals("audio/mpeg") ? null : "UTF-8";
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
        if (path == null) return broadcastError(404);
        boolean streaming = path.startsWith("/api/stream/");
        HttpsURLConnection connection = null;
        try {
            connection = (HttpsURLConnection) new URL("https://lichess.org" + path).openConnection();
            connection.setInstanceFollowRedirects(false);
            connection.setRequestMethod("GET");
            connection.setConnectTimeout(8000);
            connection.setReadTimeout(streaming ? 90000 : 12000);
            connection.setRequestProperty("User-Agent","LanceMate-Android");
            int status = connection.getResponseCode();
            if (status != 200) return broadcastError(status == 429 || status == 400 ? status : 502);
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

    private static WebResourceResponse readPublicGames(String path) {
        String address = OnlinePolicy.publicGames(path);
        if (address == null) return broadcastError(403);
        HttpsURLConnection connection = null;
        try {
            connection = (HttpsURLConnection) new URL(address).openConnection();
            connection.setInstanceFollowRedirects(false);
            connection.setRequestMethod("GET");
            connection.setConnectTimeout(8000);
            connection.setReadTimeout(20000);
            connection.setRequestProperty("User-Agent","LanceMate-Android");
            if (path.startsWith("/lichess/")) connection.setRequestProperty("Accept","application/x-chess-pgn");
            int status = connection.getResponseCode();
            if (status != 200) return broadcastError(status == 404 || status == 429 ? status : 502);
            try (InputStream input = connection.getInputStream();
                    ByteArrayOutputStream bytes = new ByteArrayOutputStream()) {
                byte[] buffer = new byte[16384];
                int count;
                while ((count = input.read(buffer)) != -1) {
                    if (bytes.size() + count > 16 * 1024 * 1024) return broadcastError(502);
                    bytes.write(buffer,0,count);
                }
                return new WebResourceResponse("text/plain","UTF-8",200,"OK",
                        NO_STORE,new ByteArrayInputStream(bytes.toByteArray()));
            }
        } catch (IOException error) {
            return broadcastError(503);
        } finally {
            if (connection != null) connection.disconnect();
        }
    }

    /** A pack already on the device, checked when it arrived. */
    private WebResourceResponse readPack(String path) {
        String[] parts=path.split("/");
        File file=parts.length==2 && packs!=null ? packs.file(parts[0],parts[1]) : null;
        if (file==null) return emptyResponse(404,"Not Found");
        try {
            return new WebResourceResponse("application/octet-stream",null,200,"OK",NO_STORE,new java.io.FileInputStream(file));
        } catch (IOException gone) { return emptyResponse(404,"Not Found"); }
    }

    private WebResourceResponse readTutorVoice(String number) {
        byte[] sound=null;
        try { if (tutorVoice!=null) sound=tutorVoice.take(Integer.parseInt(number)); } catch (NumberFormatException unknown) { /* 404 */ }
        if (sound==null) return emptyResponse(404,"Not Found");
        return new WebResourceResponse("application/octet-stream",null,200,"OK",NO_STORE,new java.io.ByteArrayInputStream(sound));
    }

    private void answerMicrophone(boolean granted) {
        PermissionRequest request = pendingMicrophone;
        pendingMicrophone = null;
        if (request == null) return;
        if (granted) request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
        else request.deny();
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
        if (path.matches("/assets/raw/voices/[a-z]+\\.mp3")) return "audio/mpeg";
        if (path.matches("/assets/raw/voices/[a-z]+\\.ogg")) return "audio/ogg";
        if (path.equals("/assets/raw/google-signin-mark.png")) return "image/png";
        if (path.equals("/assets/raw/lancemate-monogram.svg")
                || path.matches("/assets/raw/(?:atelier|geometrico)-[wb][kqrbnp]\\.svg")
                || path.matches("/assets/raw/achievement-art/[a-z][a-z-]*\\.svg")
                || path.matches("/assets/raw/seasonal-brand/(?:christmas|halloween|newyear|chess|junina)-(?:light|dark)\\.svg")
                || path.matches("/assets/raw/recognition-rewards/(?:avatars/(?:cavalo|dama|torre)|frames/(?:aurora|bronze|folha))\\.svg")) return "image/svg+xml";
        return null;
    }

    private final class LocalFiles {
        /** The page asks for the screen to stay on during a clock or a game, and gives it back. */
        @JavascriptInterface
        public void boardFlat(boolean on,String background) {
            runOnUiThread(() -> {
                showStatusBar(!on);
                if (web==null||!(web.getParent() instanceof FrameLayout)) return;
                // The strips beside the camera and the gesture bar follow the colour chosen in the app.
                java.util.regex.Matcher rgb=java.util.regex.Pattern.compile("rgb\\((\\d{1,3}), (\\d{1,3}), (\\d{1,3})\\)").matcher(background==null?"":background);
                int color=on&&rgb.matches()?Color.rgb(Integer.parseInt(rgb.group(1)),Integer.parseInt(rgb.group(2)),Integer.parseInt(rgb.group(3))):getColor(R.color.lancemate_window_background);
                ((FrameLayout)web.getParent()).setBackgroundColor(color);
            });
        }

        /** The room the camera takes beside the page. Empty before the first measure. */
        @JavascriptInterface
        public String edges() { return edges; }
        /** The look on the screen, for the icon of the launcher: "christmas-light", or empty for the standard one. */
        @JavascriptInterface
        public void brand(String look) { LauncherIcon.want(MainActivity.this, look); }

        @JavascriptInterface
        public void englishOpen(boolean on) {
            runOnUiThread(() -> { if (web != null && !isFinishing()) setEnglishOpen(on); });
        }

        @JavascriptInterface
        public void keepScreenOn(boolean on) {
            runOnUiThread(() -> { if (web != null && !isFinishing()) web.setKeepScreenOn(on); });
        }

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

        /** The touch on an update window. AndroidUpdates still makes every check before anything is installed. */
        @JavascriptInterface
        public void answerUpdate(int window, String reply) {
            runOnUiThread(()->{ if (updates!=null) updates.answer(window,"yes".equals(reply)); });
        }

        @JavascriptInterface
        public void requestUpdateStatus() {
            runOnUiThread(()->{
                if (isFinishing() || isDestroyed() || web==null || !APP_URL.equals(web.getUrl())) return;
                if (updates==null) updates=new AndroidUpdates(MainActivity.this);
                refreshUpdateStatus();
            });
        }

        /** When the app closed by a fault, froze or lost its screen. */
        @JavascriptInterface
        public String exits() { return FaultLog.read(MainActivity.this); }

        /** Read-only facts for the test report: never the serial, the account or an address. */
        @JavascriptInterface
        public String deviceState() {
            org.json.JSONObject state = new org.json.JSONObject();
            try {
                android.content.pm.PackageInfo app = getPackageManager().getPackageInfo(getPackageName(), 0);
                state.put("version", app.versionName);
                state.put("build", app.versionCode);
                state.put("model", android.os.Build.MANUFACTURER + " " + android.os.Build.MODEL);
                state.put("android", android.os.Build.VERSION.RELEASE);
                android.app.ActivityManager.MemoryInfo memory = new android.app.ActivityManager.MemoryInfo();
                ((android.app.ActivityManager) getSystemService(ACTIVITY_SERVICE)).getMemoryInfo(memory);
                state.put("lowMemory", memory.lowMemory);
                android.os.BatteryManager battery = (android.os.BatteryManager) getSystemService(BATTERY_SERVICE);
                state.put("battery", battery.getIntProperty(android.os.BatteryManager.BATTERY_PROPERTY_CAPACITY));
                state.put("charging", battery.isCharging());
                if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.Q) {
                    state.put("hot", ((android.os.PowerManager) getSystemService(POWER_SERVICE)).getCurrentThermalStatus()
                            >= android.os.PowerManager.THERMAL_STATUS_SEVERE);
                }
            } catch (android.content.pm.PackageManager.NameNotFoundException | org.json.JSONException unavailable) {
                return "{}";
            }
            return state.toString();
        }

        /** Opens the system sheet to send the app address. Only the official address, with a short sentence before it. */
        @JavascriptInterface
        public boolean share(String text) {
            return ShareText.allowed(text) && send(text);
        }

        /** Opens the page to support the project in the browser of the device. The addresses are written here and the page of the app cannot change them. */
        @JavascriptInterface
        public boolean openSupport() {
            return openOutside(SUPPORT_URL);
        }

        /** The same, by card, through GitHub Sponsors. */
        @JavascriptInterface
        public boolean openSponsors() {
            return openOutside(SPONSORS_URL);
        }

        /** The public page to talk to the team. */
        @JavascriptInterface
        public boolean openTeam() {
            return openOutside(TEAM_URL);
        }

        /** The site of the app, the same address of the QR code. */
        @JavascriptInterface
        public boolean openSite() {
            return openOutside(ShareText.ADDRESS);
        }

        /** A search on YouTube or Spotify, for the study with series and songs. The address is written in OutsideSearch. */
        @JavascriptInterface
        public boolean openSearch(String place, String text) {
            String address = OutsideSearch.address(place, text);
            return address != null && openOutside(address);
        }

        private boolean openOutside(String address) {
            Intent page = new Intent(Intent.ACTION_VIEW, android.net.Uri.parse(address)).addCategory(Intent.CATEGORY_BROWSABLE);
            try {
                startActivity(page);
                return true;
            } catch (RuntimeException unavailable) {
                return false;
            }
        }

        /** Opens the system sheet with the problem reports, only when the student taps to share them. */
        @JavascriptInterface
        public boolean shareReports(String text) {
            return ShareText.reports(text) && send(text);
        }

        private boolean send(String text) {
            runOnUiThread(() -> {
                if (isFinishing() || isDestroyed()) return;
                Intent send = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text);
                try {
                    startActivity(Intent.createChooser(send, null));
                } catch (android.content.ActivityNotFoundException missing) {
                    // The code and the copy button stay on the screen.
                }
            });
            return true;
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
        Notifier.renamed(this);
    }

    Locale nativeLocale() {
        return Locale.forLanguageTag(languageTag);
    }

    String nativeText(int resource,Object... args) {
        return args.length==0?languageContext.getText(resource).toString():languageContext.getString(resource,args);
    }

    private static boolean isExportFormat(String format) {
        return "json".equals(format) || "json.gz".equals(format) || "pgn".equals(format) || "study.json".equals(format)
                || "report.txt".equals(format);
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
        boolean report = "report.txt".equals(format);
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType(report ? "text/plain" : compressed ? "application/gzip" : (backup || study) ? "application/json" : "application/x-chess-pgn");
        intent.putExtra(Intent.EXTRA_TITLE, report ? "LanceMate_Relatorio.txt" : compressed ? "Lance_Certo_Backup.json.gz" :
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
        if (request != SAVE_FILE) return;
        if (pendingSave == null) {
            // Android closed the app while the person chose the place: the file was created there, empty. Never leave it looking saved.
            if (result == RESULT_OK && data != null) Toast.makeText(this,nativeText(R.string.file_save_lost),Toast.LENGTH_LONG).show();
            return;
        }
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
        if (lan != null) { lan.close(); lan = null; }
        if (lanHost != null) { lanHost.close(); lanHost = null; }
        if (voice != null) { voice.close(); voice = null; }
        if (speaker != null) { speaker.end(); speaker = null; }
        if (focus != null) { focus.quiet(); focus = null; }
        if (tutorVoice != null) { tutorVoice.close(); tutorVoice = null; }
        if (packs != null) { packs.close(); packs = null; }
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
            web.removeJavascriptInterface("LanceLan");
            web.removeJavascriptInterface("LanceLanHost");
            web.removeJavascriptInterface("LanceGoogle");
            FrameLayout parent = (FrameLayout) web.getParent();
            if (parent != null) parent.removeView(web);
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
    // Somente a geometria da pauta. Não há acesso aos exemplos nem ao sistema de arquivos.
    public static final class Area {
        volatile android.graphics.RectF box=new android.graphics.RectF();
        volatile android.graphics.RectF penBox=new android.graphics.RectF();
        @JavascriptInterface public void penArea(float l,float t,float r,float b) {
            penBox=new android.graphics.RectF(l,t,r,b);
        }
        @JavascriptInterface public void area(float l,float t,float r,float b) {
            box=new android.graphics.RectF(l,t,r,b);
        }
    }
    static final class InkView extends WebView {
        private final Area area=new Area();
        private int writing=-1,penTap=-1;
        private static final int SIDE=MotionEvent.BUTTON_STYLUS_PRIMARY
            |MotionEvent.BUTTON_STYLUS_SECONDARY|MotionEvent.BUTTON_SECONDARY;
        InkView(Activity context){
            super(context);
            addJavascriptInterface(area,"LabPad");
        }
        private static boolean pen(MotionEvent e,int i){
            int t=e.getToolType(i);
            return t==MotionEvent.TOOL_TYPE_STYLUS||t==MotionEvent.TOOL_TYPE_ERASER;
        }
        private boolean inside(MotionEvent e,int i){
            float w=getWidth();
            return w>0&&area.box.contains(e.getX(i)/w,e.getY(i)/w);
        }
        private void endInk(String action){
            writing=-1;
            evaluateJavascript("window.labStylus?.('"+action+"',false,[])",null);
        }
        private void forward(MotionEvent e,int i,String phase){
            float w=Math.max(1,getWidth());
            boolean erase=(e.getButtonState()&SIDE)!=0||e.getToolType(i)==MotionEvent.TOOL_TYPE_ERASER;
            if(e.getActionMasked()==MotionEvent.ACTION_BUTTON_PRESS&&(e.getActionButton()&SIDE)!=0)erase=true;
            if(e.getActionMasked()==MotionEvent.ACTION_BUTTON_RELEASE)erase=false;
            StringBuilder js=new StringBuilder("window.labStylus?.('").append(phase).append("',").append(erase).append(",[");
            int n=e.getHistorySize();
            for(int j=0;j<=n;j++){
                float x=j==n?e.getX(i):e.getHistoricalX(i,j);
                float y=j==n?e.getY(i):e.getHistoricalY(i,j);
                float p=j==n?e.getPressure(i):e.getHistoricalPressure(i,j);
                long ms=j==n?e.getEventTime():e.getHistoricalEventTime(j);
                if(j>0)js.append(',');
                js.append('[').append(x/w).append(',').append(y/w).append(',').append(p).append(',').append(ms).append(']');
            }
            evaluateJavascript(js.append("])").toString(),null);
        }
        @Override public boolean dispatchTouchEvent(MotionEvent e){
            int a=e.getActionMasked(),i=e.getActionIndex();
            // Reconhecer o toque no ícone antes que o navegador agrupe os toques da S Pen.
            float w=Math.max(1,getWidth());
            if(a==MotionEvent.ACTION_DOWN){
                penTap=-1;
                if(pen(e,i)&&area.penBox.contains(e.getX(i)/w,e.getY(i)/w)){
                    if(writing>=0)endInk("cancel");
                    penTap=e.getPointerId(i);
                    return true;
                }
            }
            if(penTap>=0){
                if(a==MotionEvent.ACTION_CANCEL)penTap=-1;
                else if((a==MotionEvent.ACTION_UP||a==MotionEvent.ACTION_POINTER_UP)&&e.getPointerId(i)==penTap){
                    penTap=-1;
                    if(area.penBox.contains(e.getX(i)/w,e.getY(i)/w))
                        evaluateJavascript("window.labPenTap?.()",null);
                }
                return true;
            }
            if(writing>=0&&a==MotionEvent.ACTION_DOWN)endInk("cancel");
            if(writing<0){
                if((a!=MotionEvent.ACTION_DOWN&&a!=MotionEvent.ACTION_POINTER_DOWN)||!pen(e,i)||!inside(e,i))
                    return super.dispatchTouchEvent(e);
                if(a==MotionEvent.ACTION_POINTER_DOWN){
                    MotionEvent cancel=MotionEvent.obtain(e);
                    cancel.setAction(MotionEvent.ACTION_CANCEL);
                    super.dispatchTouchEvent(cancel);cancel.recycle();
                }
                writing=e.getPointerId(i);
                forward(e,i,"start");
                return true;
            }
            int index=e.findPointerIndex(writing);
            if(a==MotionEvent.ACTION_CANCEL||index<0)endInk("cancel");
            else if(a==MotionEvent.ACTION_UP||(a==MotionEvent.ACTION_POINTER_UP&&index==i))endInk("end");
            else if(a==MotionEvent.ACTION_MOVE)forward(e,index,"move");
            return true;
        }
        @Override public boolean dispatchGenericMotionEvent(MotionEvent e){
            if(!area.box.isEmpty()&&e.getPointerCount()>0&&pen(e,0)){
                int a=e.getActionMasked();
                if(a==MotionEvent.ACTION_HOVER_EXIT&&writing<0)endInk("exit");
                if(inside(e,0)&&(a==MotionEvent.ACTION_HOVER_ENTER||a==MotionEvent.ACTION_HOVER_MOVE||
                        a==MotionEvent.ACTION_BUTTON_PRESS||a==MotionEvent.ACTION_BUTTON_RELEASE)){
                    forward(e,0,"hover");
                    return true;
                }
                if(a==MotionEvent.ACTION_HOVER_MOVE&&writing<0)endInk("exit");
            }
            return super.dispatchGenericMotionEvent(e);
        }
        @Override public void onWindowFocusChanged(boolean focus){
            if(!focus&&writing>=0)endInk("cancel");
            super.onWindowFocusChanged(focus);
        }
    }
}
