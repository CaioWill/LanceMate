/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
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
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.PublicKey;
import java.security.cert.CertificateFactory;
import java.text.DateFormat;
import java.util.Arrays;
import java.util.Date;
import java.util.UUID;
import java.util.function.IntConsumer;

import javax.net.ssl.HttpsURLConnection;

import org.json.JSONException;
import org.json.JSONObject;

final class AndroidUpdates {
    private static final long DAY = 86400000L;
    private static final long RETRY_DELAY = 3600000L;
    private static final int MAX_RELEASE_INFO = 256*1024;
    private final MainActivity activity;
    private final SharedPreferences prefs;
    private final String repository;
    private AlertDialog dialog;
    private Transfer transfer;
    private Transfer automaticCheck;
    private File ready;
    private UpdateManifest readyRelease;

    AndroidUpdates(MainActivity activity) {
        this.activity = activity;
        prefs = activity.getSharedPreferences("lance-updates", Activity.MODE_PRIVATE);
        repository = readRepository(activity);
        File[] old = activity.getCacheDir().listFiles((dir,name) ->
                name.matches("(?:verified|lance-download)-[A-Za-z0-9-]+\\.apk"));
        if (old == null) return;
        long cutoff = System.currentTimeMillis()-DAY;
        for (File file : old) if (file.lastModified() < cutoff) file.delete();
    }

    private static String readRepository(Activity activity) {
        try (InputStream config=activity.getAssets().open("update-repository")) {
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

    String status() {
        String channel=selectedChannel();
        if (repository==null) return text(R.string.update_channel_unconfigured);
        String state=prefs.getString("status-"+channel,"");
        String seen=prefs.getString("seen-"+channel,"");
        String label=text(R.string.channel_stable);
        if ("available".equals(state)) {
            try { if (prefs.getLong("highest-"+channel,0)<=code(installed())) return label+" · "+text(R.string.update_last_current); }
            catch (PackageManager.NameNotFoundException ignored) { return label+" · "+text(R.string.version_unknown); }
            return label+" · "+text(R.string.update_last_available,seen);
        }
        if ("suspended".equals(state)) return label+" · "+text(R.string.update_suspended);
        if ("unavailable".equals(state)) return label+" · "+text(R.string.update_check_failure);
        if ("current".equals(state)) return label+" · "+text(R.string.update_last_current);
        return label+" · "+text(R.string.update_not_checked);
    }

    private void recordStatus(String channel, String state) {
        prefs.edit().putString("status-"+channel,state).apply();
        activity.refreshUpdateStatus();
    }

    void open() {
        cancelAutomaticCheck();
        if (activity.isFinishing() || activity.isDestroyed() || transfer != null
                || dialog != null && dialog.isShowing()) return;
        if (ready != null && !allowedRelease(readyRelease)) discardReady();
        if (ready != null && ready.isFile()) {
            showInstall();
            return;
        }
        final PackageInfo app;
        try { app = installed(); }
        catch (PackageManager.NameNotFoundException missing) { show(text(R.string.version_unknown)); return; }
        String version=app.versionName;
        if (repository == null) {
            show(text(R.string.repository_missing,version));
            return;
        }
        String channel=selectedChannel();
        long reminder=prefs.getLong("later-at-"+channel,0);
        if (reminder>0 && System.currentTimeMillis()-reminder>=DAY
                && prefs.getLong("later-code-"+channel,0)>code(app)) {
            dialog=new AlertDialog.Builder(activity).setTitle(text(R.string.update_deferred))
                    .setMessage(text(R.string.deferred_reminder))
                    .setPositiveButton(text(R.string.check_updates),(box,which)->{
                        prefs.edit().remove("later-at-"+channel).apply();
                        check(channel,false);
                    })
                    .setNegativeButton(text(R.string.postpone_day),(box,which)->prefs.edit()
                            .putLong("later-at-"+channel,System.currentTimeMillis()).apply())
                    .setNeutralButton(text(R.string.view_channels),(box,which)->chooseChannel(version)).show();
            return;
        }
        chooseChannel(version);
    }

    private void chooseChannel(String version) {
        selectedChannel();
        dialog = new AlertDialog.Builder(activity).setTitle(text(R.string.updates_title,version))
                .setMessage(text(R.string.update_source))
                .setPositiveButton(text(R.string.check_updates),(box,which)->check("stable",false))
                .setNeutralButton(text(R.string.history),(box,which)->history(version))
                .setNegativeButton(text(R.string.close),null).show();
    }

    private void history(String version) {
        StringBuilder history=new StringBuilder(text(R.string.version_installed,version));
        long checked=prefs.getLong("checked-stable",0);
        if (checked != 0) {
            history.append("\n\n").append(text(R.string.channel_stable)).append(" · ")
                    .append(DateFormat.getDateTimeInstance(DateFormat.DEFAULT,DateFormat.DEFAULT,activity.nativeLocale()).format(new Date(checked)))
                    .append('\n').append(text(R.string.verified_version,prefs.getString("seen-stable","")));
        }
        String requested=prefs.getString("requested","");
        if (!requested.isEmpty()) history.append("\n\n").append(text(R.string.installer_last_version,requested));
        show(history.toString());
    }

    void checkAutomatically() {
        if (repository==null || activity.isFinishing() || activity.isDestroyed()
                || transfer!=null || dialog!=null && dialog.isShowing()) return;
        String channel=selectedChannel();
        long now=System.currentTimeMillis();
        if (!elapsed(now,prefs.getLong("checked-"+channel,0),DAY)
                || !elapsed(now,prefs.getLong("attempted-"+channel,0),RETRY_DELAY)) return;
        prefs.edit().putLong("attempted-"+channel,now).apply();
        check(channel,true);
    }

    private static boolean elapsed(long now, long last, long interval) {
        return now<last || now-last>=interval;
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
            task=begin(false);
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
                        if (!automatic) show(text(manifest.versionCode<code(current)?R.string.update_wait_stable:R.string.update_current));
                        return;
                    }
                    recordStatus(channel,"available");
                    if (!automatic) offer(manifest,current.versionName);
                    else activity.announceUpdate(manifest.versionCode);
                });
            } catch (AccessDenied denied) {
                finish(task,()->{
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
                    if (!automatic) showRetry(text(R.string.update_check_failure),channel);
                });
            }
        },"lance-update-check").start();
    }

    private UpdateManifest trusted(String channel, Transfer task, PackageInfo current)
            throws IOException, GeneralSecurityException {
        if (!UpdateChannelPolicy.allowed(channel)) throw new AccessDenied();
        PublicKey key=CertificateFactory.getInstance("X.509")
                .generateCertificate(new ByteArrayInputStream(signer(current))).getPublicKey();
        // GitHub only says which release is the latest. The signed manifest decides what may be installed.
        String tag=latestTag(task);
        byte[] envelope=readRemote(UpdateManifest.assetUrl(repository,tag,UpdateManifest.FILE),task);
        UpdateManifest m=UpdateManifest.verify(envelope,key,repository,channel,activity.getPackageName());
        if (!m.tag().equals(tag)) throw new GeneralSecurityException("Manifesto de outra versão.");
        synchronized (this) {
            task.check();
            long now=System.currentTimeMillis()/1000;
            if (m.expires>0 && m.expires<=now) throw new ExpiredRelease();
            m.enforce(now,prefs.getLong("highest-"+channel,0),prefs.getLong("serial-"+channel,0),
                    prefs.getString("payload-"+channel,""),prefs.getLong("revoked-"+channel,0),
                    prefs.getString("artifact-"+channel,""),prefs.getLong("policy-now-"+channel,0));
            SharedPreferences.Editor edit=prefs.edit().putLong("highest-"+channel,m.versionCode)
                    .putLong("serial-"+channel,m.sequence).putString("payload-"+channel,m.payloadHash)
                    .putString("artifact-"+channel,m.artifactIdentity()).putLong("policy-now-"+channel,now)
                    .putString("seen-"+channel,m.name).putLong("checked-"+channel,System.currentTimeMillis());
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
        if (!latest.sameArtifact(release) || latest.versionCode<=code(current))
            throw new GeneralSecurityException("Artefato não autorizado.");
        return latest;
    }

    private void discardReady() {
        if (ready!=null) ready.delete();
        ready=null; readyRelease=null;
    }

    private boolean deferred(UpdateManifest release) {
        return release.versionCode==prefs.getLong("later-code-"+release.channel,0)
                && !elapsed(System.currentTimeMillis(),prefs.getLong("later-at-"+release.channel,0),DAY);
    }

    private void offer(UpdateManifest release, String currentVersion) {
        if (!requireRelease(release)) return;
        String channel=release.channel;
        String info=release.notes+"\n\n"+text(R.string.release_size,release.size/1000000.0)+"\n"+text(R.string.update_build,release.commit)
                +(deferred(release)?" · "+text(R.string.deferred_manual):"");
        dialog=new AlertDialog.Builder(activity).setTitle(text(R.string.release_title,release.name)).setMessage(info)
                .setPositiveButton(text(R.string.download_verify),(box,which)->download(release))
                .setNeutralButton(text(R.string.view_channels),(box,which)->chooseChannel(currentVersion))
                .setNegativeButton(text(R.string.later),(box,which)->prefs.edit()
                        .putLong("later-code-"+channel,release.versionCode)
                        .putLong("later-at-"+channel,System.currentTimeMillis()).apply()).show();
    }

    private void download(UpdateManifest release) {
        if (!requireRelease(release)) return;
        activity.withUpdateSafe(()->startDownload(release),()->show(text(R.string.update_busy)));
    }

    private void startDownload(UpdateManifest release) {
        if (!requireRelease(release)) return;
        if (transfer!=null) return;
        if (!UpdateTransfer.hasSpace(activity.getCacheDir().getUsableSpace(),release.size)) {
            show(text(R.string.update_space)); return;
        }
        Transfer task=begin(true);
        new Thread(()->{
            File draft=null, accepted=null;
            try {
                UpdateManifest authorized=revalidate(release,task);
                draft=File.createTempFile("lance-download-",".apk",activity.getCacheDir());
                MessageDigest digest=MessageDigest.getInstance("SHA-256");
                URL url=UpdateManifest.assetUrl(repository,release.tag(),release.apk);
                HttpsURLConnection connection=connect(url,task);
                try (InputStream source=connection.getInputStream(); OutputStream output=Files.newOutputStream(draft.toPath())) {
                    long reported=connection.getContentLengthLong();
                    if (reported>=0 && reported!=release.size) throw new IOException("Tamanho não corresponde.");
                    copy(source,output,release.size,true,task,digest);
                } finally { connection.disconnect(); }

                // Authenticate the exact bytes before asking Android to parse the archive.
                String sha256=UpdateManifest.hex(digest.digest());
                if (!release.hash.equals(sha256) || release.size!=draft.length()) {
                    throw new GeneralSecurityException("Integridade do APK inválida.");
                }
                PackageInfo archive=activity.getPackageManager().getPackageArchiveInfo(draft.getPath(),signingFlags());
                PackageInfo current=installed();
                if (archive == null || !release.matchesApk(archive.packageName,code(archive),archive.versionName,
                        draft.length(),sha256) || !Arrays.equals(signer(archive),signer(current))
                        || code(archive)<=code(current)) {
                    throw new GeneralSecurityException("APK incompatível.");
                }
                accepted=new File(activity.getCacheDir(),"verified-"+UUID.randomUUID()+".apk");
                Files.move(draft.toPath(),accepted.toPath());
                File verified=accepted;
                finish(task,()->{
                    discardReady();
                    ready=verified;
                    readyRelease=authorized;
                    showInstall();
                },verified);
                accepted=null;
            } catch (SuspendedRelease suspended) {
                finish(task,()->{discardReady();recordStatus(release.channel,"suspended");show(text(R.string.update_suspended));});
            } catch (AccessDenied denied) {
                finish(task,()->{recordStatus(release.channel,"unavailable");showRetry(text(R.string.update_access_denied),release.channel);});
            } catch (IOException | GeneralSecurityException | PackageManager.NameNotFoundException | RuntimeException failure) {
                finish(task,()->{recordStatus(release.channel,"unavailable"); showRetry(text(R.string.download_failure),release.channel);});
            } finally {
                if (draft!=null) draft.delete();
                if (accepted!=null) accepted.delete();
            }
        },"lance-update-apk").start();
    }

    private void showInstall() {
        if (!requireRelease(readyRelease)) return;
        dialog=new AlertDialog.Builder(activity).setTitle(text(R.string.apk_verified,readyRelease.name))
                .setMessage(text(R.string.installer_confirm))
                .setPositiveButton(text(R.string.open_installer),(box,which)->install())
                .setNegativeButton(text(R.string.not_now),null)
                .setNeutralButton(text(R.string.update_discard),(box,which)->{discardReady();activity.getWindow().getDecorView().post(this::open);}).show();
    }

    private void install() {
        activity.withUpdateSafe(()->validateInstall(),()->show(text(R.string.update_busy)));
    }

    private void validateInstall() {
        if (transfer!=null || ready==null || !ready.isFile()) { show(text(R.string.apk_removed)); return; }
        final File file=ready; final UpdateManifest release=readyRelease;
        if (!requireRelease(release)) return;
        Transfer task=begin(false);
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
            dialog=new AlertDialog.Builder(activity).setTitle(text(R.string.install_permission))
                    .setMessage(text(R.string.install_permission_help))
                    .setPositiveButton(text(R.string.open_settings),(box,which)->{
                        try { activity.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                                Uri.fromParts("package",activity.getPackageName(),null))); }
                        catch (RuntimeException unavailable) { show(text(R.string.install_settings_missing)); }
                    }).setNegativeButton(text(R.string.cancel),null).show();
            return;
        }
        Uri uri=new Uri.Builder().scheme("content")
                .authority(activity.getPackageName()+UpdateFileProvider.AUTHORITY_SUFFIX)
                .appendPath(ready.getName()).build();
        Intent request=new Intent(Intent.ACTION_VIEW).setDataAndType(uri,UpdateFileProvider.APK_TYPE)
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        request.setClipData(ClipData.newRawUri("Lance Certo",uri));
        try {
            activity.startActivity(request);
            prefs.edit().putString("requested",readyRelease.name).apply();
        } catch (RuntimeException unavailable) {
            show(text(R.string.installer_missing));
        }
    }

    private String text(int resource,Object... args) {
        return activity.nativeText(resource,args);
    }

    private void show(String text) {
        dialog=new AlertDialog.Builder(activity).setTitle(text(R.string.updates)).setMessage(text)
                .setPositiveButton(text(R.string.close),null).show();
    }

    private void showRetry(String message,String channel) {
        dialog=new AlertDialog.Builder(activity).setTitle(text(R.string.updates)).setMessage(message)
                .setPositiveButton(text(R.string.check_updates),(box,which)->activity.withUpdateSafe(()->{
                    if (UpdateChannelPolicy.allowed(channel) && channel.equals(selectedChannel()) && transfer==null) check(channel,false);
                },()->show(text(R.string.update_busy))))
                .setNegativeButton(text(R.string.close),null).show();
    }

    private Transfer begin(boolean downloading) {
        Transfer task=new Transfer(); transfer=task;
        AlertDialog.Builder builder=new AlertDialog.Builder(activity).setTitle(text(R.string.updates))
                .setNegativeButton(text(R.string.cancel),(box,which)->cancel(task))
                .setOnCancelListener(box->cancel(task));
        if (downloading) {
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
            task.progress=percent->activity.runOnUiThread(()->{
                if (transfer!=task||activity.isFinishing()||activity.isDestroyed()) return;
                progress.setProgress(percent);
                status.setText(percent==100?text(R.string.download_checking):text(R.string.download_progress,percent));
            });
        } else {
            builder.setMessage(text(R.string.checking_github));
        }
        dialog=builder.show();
        return task;
    }

    private void cancel(Transfer task) {
        if (task==null || transfer!=task) return;
        transfer=null;
        task.cancelled=true;
        HttpsURLConnection connection=task.connection;
        if (connection!=null) new Thread(connection::disconnect,"lance-update-cancel").start();
    }

    void pause() {
        cancel(transfer); automaticCheck=null;
        if (dialog!=null) dialog.dismiss();
    }

    void close() {
        cancel(transfer);
        if (dialog!=null) dialog.dismiss();
    }

    private void finish(Transfer task, Runnable finished) { finish(task,finished,null); }

    private void finish(Transfer task, Runnable finished, File onCancel) {
        activity.runOnUiThread(()->{
            if (transfer!=task || activity.isFinishing() || activity.isDestroyed()) {
                if (onCancel!=null) onCancel.delete();
                return;
            }
            transfer=null;
            if (task==automaticCheck) automaticCheck=null;
            else dialog.dismiss();
            finished.run();
        });
    }

    private static int signingFlags() {
        return Build.VERSION.SDK_INT>=28?PackageManager.GET_SIGNING_CERTIFICATES:PackageManager.GET_SIGNATURES;
    }

    private PackageInfo installed() throws PackageManager.NameNotFoundException {
        return activity.getPackageManager().getPackageInfo(activity.getPackageName(),signingFlags());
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

    private static void prepare(HttpsURLConnection connection) {
        connection.setInstanceFollowRedirects(false);
        connection.setUseCaches(false);
        connection.setConnectTimeout(12000);
        connection.setReadTimeout(15000);
        connection.setRequestProperty("Accept-Encoding","identity");
        // The default agent names the phone model; GitHub does not need it.
        connection.setRequestProperty("User-Agent","LanceMate");
    }

    private static byte[] readRemote(URL url, Transfer task) throws IOException {
        HttpsURLConnection connection=connect(url,task);
        try (InputStream input=connection.getInputStream(); ByteArrayOutputStream output=new ByteArrayOutputStream()) {
            copy(input,output,UpdateManifest.MAX_MANIFEST,false,task,null);
            return output.toByteArray();
        } finally { connection.disconnect(); }
    }

    private static HttpsURLConnection connect(URL url, Transfer task) throws IOException {
        for (int redirects=0; redirects<4; redirects++) {
            task.check();
            if (!UpdateManifest.allowedDownload(url)) throw new IOException("Origem de download inválida.");
            HttpsURLConnection connection=(HttpsURLConnection)url.openConnection();
            task.connection=connection;
            prepare(connection);
            boolean keep=false;
            try {
                task.check();
                int status=connection.getResponseCode();
                if (status==200) { keep=true; return connection; }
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

    private static final class MissingRelease extends IOException {
        private static final long serialVersionUID=1L;
    }

    private static final class Transfer implements UpdateTransfer.Progress {
        volatile boolean cancelled;
        volatile HttpsURLConnection connection;
        IntConsumer progress;
        private int lastProgress;
        private final long ended=SystemClock.elapsedRealtime()+240000;
        @Override public void check() throws IOException {
            if (cancelled || SystemClock.elapsedRealtime()>ended) throw new IOException("Consulta interrompida.");
        }
        @Override public void report(long bytes,long total) {
            if (progress==null||total<=0) return;
            int percent=(int)(100*bytes/total);
            if (percent-lastProgress>=5||percent==100&&lastProgress<100) {
                lastProgress=percent;
                progress.accept(percent);
            }
        }
    }
}
