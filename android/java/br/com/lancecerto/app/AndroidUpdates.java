/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.SystemClock;
import android.provider.Settings;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.io.FilterInputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.PublicKey;
import java.security.cert.CertificateFactory;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import java.util.function.IntConsumer;

import javax.net.ssl.HttpsURLConnection;

import org.json.JSONException;
import org.json.JSONObject;

final class AndroidUpdates {
    private static final long READY_FRESH = 600000L;
    private static final long QUIET_RETRY = 5000L;
    private static final long PAGE_ANSWER = 2500L;
    private static final int MAX_RELEASE_INFO = 256*1024;
    private final MainActivity activity;
    private final Context context;
    private final SharedPreferences prefs;
    private final String repository;
    private AlertDialog dialog;
    private Window window;
    private int windows;
    private Transfer transfer;
    private Transfer automaticCheck;
    private File ready;
    private UpdateManifest readyRelease;
    private long readyAt;
    private UpdateManifest offered;
    private long refused;
    private int waits;
    private boolean installWanted;
    private final Runnable retryOffer=()->{ if (offered!=null || installWanted) checkAutomatically(); };
    private boolean permissionAsked;

    AndroidUpdates(MainActivity activity) {
        this(activity,activity);
        File[] old = activity.getCacheDir().listFiles((dir,name) ->
                name.matches("(?:verified|lance-download)-[A-Za-z0-9-]+\\.apk(?:\\.parte)?"));
        if (old == null) return;
        // Half a download waits longer: "not now" is worth a day, and it goes on from where it stopped.
        long now = System.currentTimeMillis();
        for (File file : old) if (file.lastModified() < now-UpdateTiming.DAY*(file.getName().endsWith(".parte")?7:1)) file.delete();
    }

    private AndroidUpdates(Context context, MainActivity activity) {
        this.context = context;
        this.activity = activity;
        prefs = context.getSharedPreferences("lance-updates", Activity.MODE_PRIVATE);
        repository = readRepository(context);
    }

    static boolean configured(Context context) { return readRepository(context)!=null; }

    /** The daily check with the app closed. Same signed source; null when there is nothing new to tell. */
    static String newVersion(Context context) {
        AndroidUpdates updates=new AndroidUpdates(context,null);
        if (updates.repository==null) return null;
        String channel=updates.selectedChannel();
        try {
            PackageInfo current=updates.installed();
            UpdateManifest release=updates.trusted(channel,new Transfer(),current);
            boolean available=release.active() && release.versionCode>code(current);
            updates.prefs.edit().putString("status-"+channel,available?"available":release.active()?"current":"suspended").apply();
            if (!available || release.versionCode==updates.prefs.getLong("told-"+channel,0)) return null;
            updates.prefs.edit().putLong("told-"+channel,release.versionCode).apply();
            return release.name;
        } catch (IOException | GeneralSecurityException | IllegalArgumentException | PackageManager.NameNotFoundException unavailable) {
            return null;
        }
    }

    private static String readRepository(Context context) {
        try (InputStream config=context.getAssets().open("update-repository")) {
            ByteArrayOutputStream bytes=new ByteArrayOutputStream();
            copy(config,bytes,150,false,null,null);
            String configured=new String(bytes.toByteArray(),StandardCharsets.US_ASCII).trim();
            return UpdateManifest.validRepository(configured)?configured:null;
        } catch (IOException unavailable) { return null; }
    }

    // Stable is the only channel. A saved preference never enables another one.
    private String selectedChannel() {
        String saved=prefs.getString("channel","stable");
        if (!UpdateChannelPolicy.allowed(saved)) {
            prefs.edit().putString("channel","stable").apply();
        }
        return UpdateChannelPolicy.selected(saved);
    }

    private boolean allowedRelease(UpdateManifest release) {
        return release!=null && UpdateChannelPolicy.allowed(release.channel);
    }

    private boolean requireRelease(UpdateManifest release) {
        if (allowedRelease(release)) return true;
        discardReady();
        show(text(R.string.update_recheck_failed));
        return false;
    }

    /** One short line for Settings. */
    String status() {
        if (repository==null) return text(R.string.update_channel_unconfigured);
        String channel=selectedChannel(), state=prefs.getString("status-"+channel,"");
        final PackageInfo app;
        try { app=installed(); }
        catch (PackageManager.NameNotFoundException missing) { return text(R.string.version_unknown); }
        String version=text(R.string.version_installed,app.versionName);
        if ("available".equals(state) && prefs.getLong("highest-"+channel,0)>code(app))
            return version+" "+text(R.string.update_last_available,prefs.getString("seen-"+channel,""));
        if ("available".equals(state) || "current".equals(state)) return version+" "+text(R.string.update_current);
        if ("suspended".equals(state)) return version+" "+text(R.string.update_suspended);
        return version;
    }

    private void recordStatus(String channel, String state) {
        prefs.edit().putString("status-"+channel,state).apply();
        activity.refreshUpdateStatus();
    }

    /** The Settings button: checks right away and says what it found. */
    void open() {
        if (activity.isFinishing() || activity.isDestroyed()) return;
        cancelAutomaticCheck();
        if (transfer != null || showing()) return;
        if (ready != null && !allowedRelease(readyRelease)) discardReady();
        if (repository == null) { show(text(R.string.update_channel_unconfigured)); return; }
        if (ready != null && ready.isFile()) { offerReady(); return; }
        check(selectedChannel(),false);
    }

    /** Runs when the app opens or returns: continues what was started or looks for a new version. */
    void checkAutomatically() {
        if (repository==null || activity.isFinishing() || activity.isDestroyed()
                || transfer!=null || showing()) return;
        if (installWanted && ready!=null) { activity.withUpdateSafe(this::offerReady,this::retryLater); return; }
        String channel=selectedChannel();
        // What a search already found and Android already checked appears at once, even without a network.
        if (offered==null) {
            UpdateManifest known=known(channel);
            if (known!=null && !deferred(known)) offered=known;
        }
        if (offered!=null) { offerNow(offered); return; }
        if (!UpdateTiming.due(System.currentTimeMillis(),prefs.getLong("checked-"+channel,0),refused)) return;
        check(channel,true);
    }

    /** The last release found, checked again here: signature, validity, order and version. Null when there is nothing new. */
    private UpdateManifest known(String channel) {
        String saved=prefs.getString("envelope-"+channel,"");
        if (saved.isEmpty()) return null;
        try {
            PackageInfo current=installed();
            UpdateManifest m=UpdateManifest.verify(UpdateManifest.kept(saved),key(current),repository,channel,context.getPackageName());
            enforce(m,channel,System.currentTimeMillis()/1000);
            return m.active() && m.versionCode>code(current)?m:null;
        } catch (GeneralSecurityException | IllegalArgumentException | PackageManager.NameNotFoundException old) {
            return null;
        }
    }

    private void enforce(UpdateManifest m, String channel, long now) throws GeneralSecurityException {
        if (m.expires>0 && m.expires<=now) throw new ExpiredRelease();
        m.enforce(now,prefs.getLong("highest-"+channel,0),prefs.getLong("serial-"+channel,0),
                prefs.getString("payload-"+channel,""),prefs.getLong("revoked-"+channel,0),
                prefs.getString("artifact-"+channel,""),prefs.getLong("policy-now-"+channel,0));
    }

    private static PublicKey key(PackageInfo current) throws GeneralSecurityException {
        return CertificateFactory.getInstance("X.509")
                .generateCertificate(new ByteArrayInputStream(signer(current))).getPublicKey();
    }

    private void retryLater() {
        View screen=activity.getWindow().getDecorView();
        screen.removeCallbacks(retryOffer);
        screen.postDelayed(retryOffer,QUIET_RETRY);
    }

    /** Back from the Android permission screen: goes straight on to the installer. */
    void resume() {
        if (!permissionAsked) return;
        permissionAsked=false;
        if (ready!=null && activity.getPackageManager().canRequestPackageInstalls()) install();
        else installWanted=false;
    }

    void cancelAutomaticCheck() {
        cancel(automaticCheck);
        automaticCheck=null;
    }

    private void check(String channel, boolean automatic) {
        if (!UpdateChannelPolicy.allowed(channel)) return;
        final Transfer task;
        if (automatic) {
            task=new Transfer();
            automaticCheck=transfer=task;
        } else {
            task=begin(null);
        }
        new Thread(()->{
            try {
                PackageInfo current=installed();
                UpdateManifest manifest=trusted(channel,task,current);
                finish(task,()->{
                    if (!manifest.active()) {
                        discardReady();
                        recordStatus(channel,"suspended");
                        if (!automatic) show(text(R.string.update_suspended));
                        return;
                    }
                    if (manifest.versionCode <= code(current)) {
                        recordStatus(channel,"current");
                        if (!automatic) showCurrent();
                        return;
                    }
                    recordStatus(channel,"available");
                    if (!automatic) { offer(manifest); return; }
                    if (deferred(manifest)) return;
                    offered=manifest;
                    offerNow(manifest);
                });
            } catch (AccessDenied denied) {
                finish(task,()->{
                    refused=System.currentTimeMillis();
                    recordStatus(channel,"unavailable");
                    if (!automatic) showRetry(text(R.string.update_access_denied),channel);
                });
            } catch (ExpiredRelease expired) {
                finish(task,()->{
                    recordStatus(channel,"unavailable");
                    if (!automatic) showRetry(text(R.string.update_expired),channel);
                });
            } catch (MissingRelease missing) {
                finish(task,()->{
                    recordStatus(channel,"unavailable");
                    if (!automatic) showRetry(text(R.string.update_missing),channel);
                });
            } catch (GeneralSecurityException | IllegalArgumentException invalid) {
                finish(task,()->{
                    recordStatus(channel,"unavailable");
                    if (!automatic) showRetry(text(R.string.update_auth_failure),channel);
                });
            } catch (IOException | PackageManager.NameNotFoundException unavailable) {
                finish(task,()->{
                    recordStatus(channel,"unavailable");
                    if (!automatic) showRetry("network",text(R.string.update_check_failure),()->check(channel,false),channel);
                });
            }
        },"lance-update-check").start();
    }

    private UpdateManifest trusted(String channel, Transfer task, PackageInfo current)
            throws IOException, GeneralSecurityException {
        if (!UpdateChannelPolicy.allowed(channel)) throw new AccessDenied();
        PublicKey key=key(current);
        // GitHub only says which release is the latest. The signed manifest decides what may be installed.
        String tag=latestTag(task);
        byte[] envelope=readRemote(UpdateManifest.assetUrl(repository,tag,UpdateManifest.FILE),task);
        UpdateManifest m=UpdateManifest.verify(envelope,key,repository,channel,context.getPackageName());
        if (!m.tag().equals(tag)) throw new GeneralSecurityException("Manifesto de outra versão.");
        synchronized (AndroidUpdates.class) {
            task.check();
            long now=System.currentTimeMillis()/1000;
            enforce(m,channel,now);
            SharedPreferences.Editor edit=prefs.edit().putLong("highest-"+channel,m.versionCode)
                    .putLong("serial-"+channel,m.sequence).putString("payload-"+channel,m.payloadHash)
                    .putString("artifact-"+channel,m.artifactIdentity()).putLong("policy-now-"+channel,now)
                    .putString("envelope-"+channel,UpdateManifest.keep(envelope)).putString("seen-"+channel,m.name).putLong("checked-"+channel,System.currentTimeMillis());
            if (!m.active()) edit.putLong("revoked-"+channel,m.versionCode);
            if (!edit.commit()) throw new IOException("Não foi possível persistir a política.");
        }
        return m;
    }

    private UpdateManifest revalidate(UpdateManifest release, Transfer task)
            throws IOException, GeneralSecurityException, PackageManager.NameNotFoundException {
        if (!allowedRelease(release) || !release.channel.equals(selectedChannel())) throw new GeneralSecurityException("Canal alterado.");
        PackageInfo current=installed();
        UpdateManifest latest=trusted(release.channel,task,current);
        if (!latest.active()) throw new SuspendedRelease();
        if (latest.versionCode>release.versionCode && latest.versionCode>code(current)) throw new NewerRelease(latest);
        if (!latest.sameArtifact(release) || latest.versionCode<=code(current))
            throw new GeneralSecurityException("Artefato não autorizado.");
        return latest;
    }

    private void discardReady() {
        if (ready!=null) ready.delete();
        ready=null; readyRelease=null; installWanted=false;
    }

    private boolean deferred(UpdateManifest release) {
        return UpdateTiming.deferred(release.versionCode,System.currentTimeMillis(),
                prefs.getLong("later-code-"+release.channel,0),prefs.getLong("later-at-"+release.channel,0));
    }

    /** The notice waits for a quiet moment: never over a game or another open window. */
    private void offerNow(UpdateManifest release) {
        activity.withUpdateSafe(()->{
            if (transfer==null && offered==release && !showing()) offer(release);
        },()->{
            // Once, and not for the page that is only still opening.
            if (++waits==3) activity.announceUpdate(release.versionCode);
            retryLater();
        });
    }

    private void offer(UpdateManifest release) {
        if (!requireRelease(release)) return;
        if (ready!=null && ready.isFile() && readyRelease!=null && readyRelease.sameArtifact(release)) { offerReady(); return; }
        String mine="";
        try { mine=installed().versionName; } catch (PackageManager.NameNotFoundException missing) { /* the text stays without it */ }
        present(state("offer").with("version",release.name).with("installed",mine)
                        .with("mb",Math.max(1,Math.round(release.size/1000000.0))).with("notes",release.notes),
                ()->download(release),()->postpone(release),
                ()->dialog=new AlertDialog.Builder(activity).setTitle(text(R.string.update_new))
                .setMessage(text(R.string.update_summary,release.name,release.size/1000000.0))
                .setPositiveButton(text(R.string.update_now),(box,which)->download(release))
                .setNegativeButton(text(R.string.not_now),(box,which)->postpone(release))
                .setNeutralButton(text(R.string.update_more),(box,which)->details(release))
                .setOnCancelListener(box->postpone(release)).show());
    }

    /** The file is here and was checked. Android asks once more before it changes anything. */
    private void offerReady() {
        final UpdateManifest release=readyRelease;
        if (!requireRelease(release)) return;
        Runnable later=()->{ installWanted=false; postpone(release); };
        present(state("ready").with("version",release.name),this::install,later,
                ()->dialog=new AlertDialog.Builder(activity).setTitle(text(R.string.update_ready))
                .setMessage(text(R.string.update_ready_help))
                .setPositiveButton(text(R.string.update_install),(box,which)->install())
                .setNegativeButton(text(R.string.not_now),(box,which)->later.run())
                .setOnCancelListener(box->later.run()).show());
    }

    private void details(UpdateManifest release) {
        dialog=new AlertDialog.Builder(activity).setTitle(text(R.string.release_title,release.name))
                .setMessage(release.notes)
                .setPositiveButton(text(R.string.update_now),(box,which)->download(release))
                .setNegativeButton(text(R.string.view_channels),(box,which)->offer(release))
                .setOnCancelListener(box->offer(release)).show();
    }

    private void postpone(UpdateManifest release) {
        offered=null;
        prefs.edit().putLong("later-code-"+release.channel,release.versionCode)
                .putLong("later-at-"+release.channel,System.currentTimeMillis()).apply();
    }

    private void download(UpdateManifest release) {
        if (!requireRelease(release)) return;
        offered=null;
        activity.withUpdateSafe(()->startDownload(release),()->show(text(R.string.update_busy)));
    }

    private void startDownload(UpdateManifest release) {
        if (!requireRelease(release)) return;
        if (transfer!=null) return;
        Transfer task=begin(release);
        new Thread(()->{
            File file=null;
            try {
                UpdateManifest authorized=revalidate(release,task);
                file=fetch(release,task);
                PackageInfo archive=activity.getPackageManager().getPackageArchiveInfo(file.getPath(),signingFlags());
                PackageInfo current=installed();
                if (archive == null || !release.matchesApk(archive.packageName,code(archive),archive.versionName,
                        file.length(),release.hash) || !Arrays.equals(signer(archive),signer(current))
                        || code(archive)<=code(current)) {
                    throw new GeneralSecurityException("APK incompatível.");
                }
                File verified=file;
                finish(task,()->{
                    if (!verified.equals(ready)) discardReady();
                    ready=verified;
                    readyRelease=authorized;
                    readyAt=SystemClock.elapsedRealtime();
                    installWanted=true;
                    // Behind another app, the window waits for the return.
                    if (activity.onScreen()) offerReady();
                });
            } catch (NewerRelease newer) {
                finish(task,()->{discardReady();recordStatus(release.channel,"available");offer(newer.release);});
            } catch (SuspendedRelease suspended) {
                finish(task,()->{discardReady();recordStatus(release.channel,"suspended");show(text(R.string.update_suspended));});
            } catch (AccessDenied denied) {
                finish(task,()->{recordStatus(release.channel,"unavailable");showRetry(text(R.string.update_access_denied),release.channel);});
            } catch (PackStore.NoRoom full) {
                finish(task,()->show(text(R.string.update_space)));
            } catch (IOException | GeneralSecurityException | PackageManager.NameNotFoundException | RuntimeException failure) {
                if (file!=null) file.delete(); // whole, and not what it should be
                finish(task,()->{recordStatus(release.channel,"unavailable"); showRetry("download",text(R.string.download_failure),()->download(release),release.channel);});
            }
        },"lance-update-apk").start();
    }

    /** The file of this release, whole and with the right SHA-256. It goes on from where it stopped: after the network fell,
     *  after a cancel and after the app was closed. What is already here is not downloaded again, only checked. */
    private File fetch(UpdateManifest release, Transfer task) throws IOException {
        File folder=activity.getCacheDir();
        String name="verified-"+release.hash.substring(0,36)+".apk", pack=folder.getName();
        PackStore store=new PackStore(folder.getParentFile(),
                Collections.singletonMap(pack,Collections.singletonList(new PackStore.Item(name,release.size,release.hash))),
                (same,file,from)->{
                    HttpsURLConnection connection=connect(UpdateManifest.assetUrl(repository,release.tag(),release.apk),task,from);
                    return new FilterInputStream(connection.getInputStream()) {
                        @Override public void close() throws IOException { try { super.close(); } finally { connection.disconnect(); } }
                    };
                },1000);
        store.check(pack,task);
        store.download(pack,task);
        return store.file(pack,name);
    }

    private void install() {
        activity.withUpdateSafe(()->{
            // A file checked moments ago goes straight to Android; an older one is checked again.
            if (ready!=null && ready.isFile() && SystemClock.elapsedRealtime()-readyAt<READY_FRESH) launchInstaller();
            else validateInstall();
        },()->show(text(R.string.update_busy)));
    }

    private void validateInstall() {
        if (transfer!=null || ready==null || !ready.isFile()) { show(text(R.string.apk_removed)); return; }
        final File file=ready; final UpdateManifest release=readyRelease;
        if (!requireRelease(release)) return;
        Transfer task=begin(null);
        new Thread(()->{
            try {
                UpdateManifest authorized=revalidate(release,task);
                MessageDigest digest=MessageDigest.getInstance("SHA-256");
                try (InputStream input=Files.newInputStream(file.toPath())) {
                    copy(input,new OutputStream(){@Override public void write(int b){} @Override public void write(byte[] b,int o,int n){}},
                            release.size,true,task,digest);
                }
                PackageInfo current=installed();
                PackageInfo archive=activity.getPackageManager().getPackageArchiveInfo(file.getPath(),signingFlags());
                if (archive==null || !release.matchesApk(archive.packageName,code(archive),archive.versionName,
                        file.length(),UpdateManifest.hex(digest.digest())) || !Arrays.equals(signer(archive),signer(current))
                        || code(archive)<=code(current)) throw new GeneralSecurityException("APK incompatível.");
                // Keep the native modal in place during the final WebView guard.
                activity.runOnUiThread(()->{
                    if (transfer!=task || activity.isFinishing() || activity.isDestroyed()) return;
                    activity.withUpdateSafe(()->finish(task,()->{
                        long now=System.currentTimeMillis()/1000L;
                        if (ready!=file || readyRelease!=release) return;
                        if (authorized.issued>now || authorized.expires<=now
                                || !allowedRelease(authorized) || !authorized.channel.equals(selectedChannel())) {
                            discardReady();
                            recordStatus(release.channel,"unavailable");
                            showRetry(text(R.string.update_recheck_failed),release.channel);
                            return;
                        }
                        launchInstaller();
                    }),()->finish(task,()->show(text(R.string.update_busy))));
                });
            } catch (NewerRelease newer) {
                finish(task,()->{discardReady();recordStatus(release.channel,"available");offer(newer.release);});
            } catch (SuspendedRelease suspended) {
                finish(task,()->{discardReady();recordStatus(release.channel,"suspended");show(text(R.string.update_suspended));});
            } catch (AccessDenied denied) {
                finish(task,()->{discardReady();recordStatus(release.channel,"unavailable");showRetry(text(R.string.update_access_denied),release.channel);});
            } catch (IOException | GeneralSecurityException | PackageManager.NameNotFoundException | RuntimeException failure) {
                finish(task,()->{discardReady(); recordStatus(release.channel,"unavailable");showRetry(text(R.string.update_recheck_failed),release.channel);});
            }
        },"lance-update-install-check").start();
    }

    private void launchInstaller() {
        if (!requireRelease(readyRelease)) return;
        if (ready==null || !ready.isFile()) { show(text(R.string.apk_removed)); return; }
        if (!activity.getPackageManager().canRequestPackageInstalls()) {
            Runnable settings=()->{
                try {
                    activity.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                            Uri.fromParts("package",activity.getPackageName(),null)));
                    permissionAsked=true;
                } catch (RuntimeException unavailable) { show(text(R.string.install_settings_missing)); }
            };
            Runnable no=()->{ installWanted=false; postpone(readyRelease); };
            present(state("permission"),settings,no,
                    ()->dialog=new AlertDialog.Builder(activity).setTitle(text(R.string.install_permission))
                    .setMessage(text(R.string.install_permission_help))
                    .setPositiveButton(text(R.string.update_continue),(box,which)->settings.run())
                    .setNegativeButton(text(R.string.not_now),(box,which)->no.run())
                    .setOnCancelListener(box->no.run()).show());
            return;
        }
        Uri uri=new Uri.Builder().scheme("content")
                .authority(activity.getPackageName()+UpdateFileProvider.AUTHORITY_SUFFIX)
                .appendPath(ready.getName()).build();
        Intent request=new Intent(Intent.ACTION_VIEW).setDataAndType(uri,UpdateFileProvider.APK_TYPE)
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        request.setClipData(ClipData.newRawUri("LanceMate",uri));
        installWanted=false;
        // Whoever gives up on Android's own question is not asked again today.
        postpone(readyRelease);
        try { activity.startActivity(request); } catch (RuntimeException unavailable) {
            show(text(R.string.installer_missing));
        }
    }

    private String text(int resource,Object... args) {
        return activity.nativeText(resource,args);
    }

    /** One window of the update at a time. The page draws it and sends back yes or no; Android's own is the reserve. */
    private static final class Window {
        final int id;
        final Runnable yes, no, reserve;
        Runnable patience;
        Window(int id, Runnable yes, Runnable no, Runnable reserve) { this.id=id; this.yes=yes; this.no=no; this.reserve=reserve; }
    }

    private static final class State {
        final JSONObject json=new JSONObject();
        State with(String name, Object value) {
            try { json.put(name,value); } catch (JSONException impossible) { throw new IllegalStateException(impossible); }
            return this;
        }
    }

    private static State state(String kind) { return new State().with("kind",kind); }

    private boolean showing() { return window!=null || dialog!=null && dialog.isShowing(); }

    private void closeWindow() {
        if (dialog!=null) dialog.dismiss();
        if (window==null) return;
        Window old=window; window=null;
        activity.getWindow().getDecorView().removeCallbacks(old.patience);
        activity.tellPage("window.lanceUpdateWindowClose?.("+old.id+")");
    }

    private void present(State state, Runnable yes, Runnable no, Runnable reserve) {
        if (activity.isFinishing() || activity.isDestroyed()) return;
        closeWindow();
        View screen=activity.getWindow().getDecorView();
        Window next=new Window(++windows,yes,no,reserve);
        next.patience=()->useReserve(next);
        window=next;
        screen.postDelayed(next.patience,PAGE_ANSWER);
        activity.askPage("typeof window.lanceUpdateWindow === 'function' && window.lanceUpdateWindow("+state.with("id",next.id).json+")",drawn->{
            if (window!=next) return;
            screen.removeCallbacks(next.patience);
            if (!drawn) useReserve(next);
        });
    }

    /** The page did not draw it: the same question, in Android's window. */
    private void useReserve(Window wanted) {
        if (window!=wanted || activity.isFinishing() || activity.isDestroyed()) return;
        closeWindow();
        wanted.reserve.run();
    }

    /** What was touched in the page. Only the window that is open is heard, and once. */
    void answer(int id, boolean yes) {
        if (window==null || window.id!=id || activity.isFinishing() || activity.isDestroyed()) return;
        Window answered=window; window=null;
        activity.getWindow().getDecorView().removeCallbacks(answered.patience);
        (yes?answered.yes:answered.no).run();
    }

    /** The page was loaded again and took its windows away. */
    void pageGone() {
        if (window==null) return;
        Window lost=window;
        if (transfer!=null) { useReserve(lost); return; }
        closeWindow();
        if (offered!=null || installWanted) retryLater();
    }

    private void show(String text) {
        present(state("message").with("text",text),()->{},()->{},()->showReserve(text));
    }

    private void showCurrent() {
        String mine="";
        try { mine=installed().versionName; } catch (PackageManager.NameNotFoundException missing) { /* the text stays without it */ }
        present(state("current").with("installed",mine),()->{},()->{},()->showReserve(text(R.string.update_current)));
    }

    private void showReserve(String text) {
        dialog=new AlertDialog.Builder(activity).setTitle(text(R.string.updates)).setMessage(text)
                .setPositiveButton(text(R.string.close),null).show();
    }

    private void showRetry(String message,String channel) {
        showRetry("other",message,()->check(channel,false),channel);
    }

    private void showRetry(String reason,String message,Runnable action,String channel) {
        Runnable again=()->activity.withUpdateSafe(()->{
            if (UpdateChannelPolicy.allowed(channel) && channel.equals(selectedChannel()) && transfer==null) action.run();
        },()->show(text(R.string.update_busy)));
        present(state("failed").with("reason",reason).with("text",message),again,()->{},
                ()->dialog=new AlertDialog.Builder(activity).setTitle(text(R.string.updates)).setMessage(message)
                .setPositiveButton(text(R.string.check_updates),(box,which)->again.run())
                .setNegativeButton(text(R.string.close),null).show());
    }

    /** release: what is being downloaded; null while only looking or checking. */
    private Transfer begin(UpdateManifest release) {
        Transfer task=new Transfer(); transfer=task; task.downloading=release!=null;
        // Whoever gives up the download is asked again tomorrow, or in Settings at any time.
        Runnable stop=()->{ if (transfer!=task) return; cancel(task); if (release!=null) postpone(release); };
        State state=state(release!=null?"downloading":"checking");
        if (release!=null) {
            state.with("version",release.name).with("mb",Math.max(1,Math.round(release.size/1000000.0)));
            task.progress=percent->activity.runOnUiThread(()->{
                if (transfer!=task||activity.isFinishing()||activity.isDestroyed()) return;
                task.percent=percent;
                if (window!=null) activity.tellPage("window.lanceUpdateProgress?.("+window.id+","+percent+")");
                else if (task.drawn!=null) task.drawn.run();
            });
        }
        present(state,()->{},stop,()->beginReserve(task,stop));
        return task;
    }

    private void beginReserve(Transfer task, Runnable stop) {
        if (transfer!=task) return;
        AlertDialog.Builder builder=new AlertDialog.Builder(activity).setTitle(text(task.downloading?R.string.update_downloading:R.string.updates))
                .setNegativeButton(text(R.string.cancel),(box,which)->stop.run())
                .setOnCancelListener(box->stop.run());
        if (task.downloading) {
            ProgressBar progress=new ProgressBar(activity,null,android.R.attr.progressBarStyleHorizontal);
            progress.setMax(100);
            progress.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
            TextView status=new TextView(activity);
            status.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
            status.setText(text(R.string.download_started));
            LinearLayout content=new LinearLayout(activity);
            content.setOrientation(LinearLayout.VERTICAL);
            int inset=Math.round(24*activity.getResources().getDisplayMetrics().density);
            content.setPaddingRelative(inset,inset,inset,0);
            content.addView(status);
            content.addView(progress);
            builder.setView(content);
            task.drawn=()->{
                progress.setProgress(task.percent);
                // Said aloud by a screen reader: not at every step.
                if (task.percent==100) status.setText(text(R.string.download_checking));
                else if (task.percent%5==0) status.setText(text(R.string.download_progress,task.percent));
            };
            if (task.percent>0) task.drawn.run();
        } else {
            builder.setMessage(text(R.string.checking_github));
        }
        dialog=builder.show();
    }

    private void cancel(Transfer task) {
        if (task==null || transfer!=task) return;
        transfer=null;
        task.cancelled=true;
        HttpsURLConnection connection=task.connection;
        if (connection!=null) new Thread(connection::disconnect,"lance-update-cancel").start();
    }

    void pause() {
        // A download keeps going while the player looks at something else.
        if (transfer!=null && transfer.downloading) return;
        // A question drawn by the page stays there; what was being looked for stops.
        if (window==null || transfer!=null && transfer!=automaticCheck) closeWindow();
        cancel(transfer); automaticCheck=null;
    }

    void close() {
        cancel(transfer);
        activity.getWindow().getDecorView().removeCallbacks(retryOffer);
        closeWindow();
    }

    private void finish(Transfer task, Runnable finished) {
        activity.runOnUiThread(()->{
            if (transfer!=task || activity.isFinishing() || activity.isDestroyed()) return;
            transfer=null;
            if (task==automaticCheck) automaticCheck=null;
            else closeWindow();
            finished.run();
        });
    }

    private static int signingFlags() {
        return Build.VERSION.SDK_INT>=28?PackageManager.GET_SIGNING_CERTIFICATES:PackageManager.GET_SIGNATURES;
    }

    private PackageInfo installed() throws PackageManager.NameNotFoundException {
        return context.getPackageManager().getPackageInfo(context.getPackageName(),signingFlags());
    }

    private static long code(PackageInfo pkg) {
        return Build.VERSION.SDK_INT>=28?pkg.getLongVersionCode():pkg.versionCode;
    }

    private static byte[] signer(PackageInfo pkg) throws GeneralSecurityException {
        android.content.pm.Signature[] signers=Build.VERSION.SDK_INT>=28 && pkg.signingInfo!=null
                ?pkg.signingInfo.getApkContentsSigners():pkg.signatures;
        if (signers==null || signers.length!=1) throw new GeneralSecurityException("Certificado incompatível.");
        return signers[0].toByteArray();
    }

    /** Asks the public GitHub API for the newest non-draft, non-prerelease tag. No account or token is used. */
    private String latestTag(Transfer task) throws IOException {
        URL url=UpdateManifest.latestReleaseUrl(repository);
        task.check();
        HttpsURLConnection connection=(HttpsURLConnection)url.openConnection();
        task.connection=connection;
        prepare(connection);
        connection.setRequestProperty("Accept","application/vnd.github+json");
        try {
            task.check();
            int status=connection.getResponseCode();
            if (status==401 || status==403 || status==429) throw new AccessDenied();
            if (status==404) throw new MissingRelease();
            if (status!=200) throw new IOException("Consulta indisponível.");
            ByteArrayOutputStream output=new ByteArrayOutputStream();
            try (InputStream input=connection.getInputStream()) { copy(input,output,MAX_RELEASE_INFO,false,task,null); }
            JSONObject release=new JSONObject(new String(output.toByteArray(),StandardCharsets.UTF_8));
            String tag=release.optString("tag_name","");
            if (release.optBoolean("draft",true) || release.optBoolean("prerelease",true) || !UpdateManifest.validTag(tag))
                throw new MissingRelease();
            return tag;
        } catch (JSONException invalid) {
            throw new IOException("Resposta inválida.",invalid);
        } finally { connection.disconnect(); }
    }

    static void prepare(HttpsURLConnection connection) {
        connection.setInstanceFollowRedirects(false);
        connection.setUseCaches(false);
        connection.setConnectTimeout(12000);
        connection.setReadTimeout(15000);
        connection.setRequestProperty("Accept-Encoding","identity");
        // The default agent names the phone model; GitHub does not need it.
        connection.setRequestProperty("User-Agent","LanceMate");
    }

    private static byte[] readRemote(URL url, Transfer task) throws IOException {
        HttpsURLConnection connection=connect(url,task,0);
        try (InputStream input=connection.getInputStream(); ByteArrayOutputStream output=new ByteArrayOutputStream()) {
            copy(input,output,UpdateManifest.MAX_MANIFEST,false,task,null);
            return output.toByteArray();
        } finally { connection.disconnect(); }
    }

    private static HttpsURLConnection connect(URL url, Transfer task, long from) throws IOException {
        for (int redirects=0; redirects<4; redirects++) {
            task.check();
            if (!UpdateManifest.allowedDownload(url)) throw new IOException("Origem de download inválida.");
            HttpsURLConnection connection=(HttpsURLConnection)url.openConnection();
            task.connection=connection;
            prepare(connection);
            if (from>0) connection.setRequestProperty("Range","bytes="+from+"-");
            boolean keep=false;
            try {
                task.check();
                int status=connection.getResponseCode();
                if (from>0 && (status==200 || status==416)) throw new PackStore.Whole();
                if (status==(from>0?206:200)) { keep=true; return connection; }
                if (status==401 || status==403 || status==429) throw new AccessDenied();
                if (status==404) throw new MissingRelease();
                String location=connection.getHeaderField("Location");
                if ((status!=301 && status!=302 && status!=303 && status!=307 && status!=308)
                        || location==null) throw new IOException("Download indisponível.");
                URL next=new URL(url,location);
                if (!UpdateManifest.allowedRedirect(url,next)) throw new IOException("Redirecionamento inválido.");
                url=next;
            } finally { if (!keep) connection.disconnect(); }
        }
        throw new IOException("Limite de redirecionamentos.");
    }

    private static void copy(InputStream source, OutputStream destination, long limit, boolean exact,
                             Transfer transfer, MessageDigest digest) throws IOException {
        UpdateTransfer.copy(source,destination,limit,exact,transfer,digest);
    }

    private static final class AccessDenied extends IOException { private static final long serialVersionUID=1L; }
    private static final class ExpiredRelease extends GeneralSecurityException { private static final long serialVersionUID=1L; }
    private static final class SuspendedRelease extends GeneralSecurityException { private static final long serialVersionUID=1L; }

    /** Between the offer and the touch, a newer one came out. */
    private static final class NewerRelease extends GeneralSecurityException {
        private static final long serialVersionUID=1L;
        final transient UpdateManifest release;
        NewerRelease(UpdateManifest release) { this.release=release; }
    }

    private static final class MissingRelease extends IOException {
        private static final long serialVersionUID=1L;
    }

    private static final class Transfer implements UpdateTransfer.Progress {
        volatile boolean cancelled;
        volatile HttpsURLConnection connection;
        boolean downloading;
        IntConsumer progress;
        Runnable drawn;
        int percent;
        private int lastProgress;
        private final long ended=SystemClock.elapsedRealtime()+600000;
        @Override public void check() throws IOException {
            // A slow network takes as long as it needs: a download that stopped moving ends by the time limit of the connection.
            if (cancelled || !downloading && SystemClock.elapsedRealtime()>ended) throw new IOException("Consulta interrompida.");
        }
        @Override public void report(long bytes,long total) {
            if (progress==null||total<=0) return;
            int percent=(int)(100*bytes/total);
            if (percent>lastProgress) {
                lastProgress=percent;
                progress.accept(percent);
            }
        }
    }
}
