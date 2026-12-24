/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.content.Context;
import android.content.res.AssetManager;
import android.os.Handler;
import android.os.Looper;
import android.webkit.JavascriptInterface;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FilterInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;

import javax.net.ssl.HttpsURLConnection;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Optional packs from the releases of the project on GitHub, only those of core/packs-list.js and only when the person asks. */
final class AppPacks {
    private static final String RELEASES="https://github.com/CaioWill/LanceMate/releases/download/";
    private final AssetManager assets;
    private final Consumer<String> page;
    private final PackStore store;
    private final Handler main=new Handler(Looper.getMainLooper());
    private final Map<String,Task> tasks=new HashMap<>();

    AppPacks(Context context, Consumer<String> page) {
        assets=context.getAssets();
        this.page=page;
        store=new PackStore(new File(context.getNoBackupFilesDir(),"pacotes"),list(assets),this::open,1000);
    }

    private static Map<String,List<PackStore.Item>> list(AssetManager assets) {
        try (InputStream input=assets.open("core/packs-list.js")) {
            ByteArrayOutputStream bytes=new ByteArrayOutputStream();
            byte[] buffer=new byte[4096];
            for (int count; (count=input.read(buffer))!=-1;) bytes.write(buffer,0,count);
            String text=new String(bytes.toByteArray(),StandardCharsets.UTF_8);
            JSONObject all=new JSONObject(text.substring(text.indexOf("LancePackList=")+"LancePackList=".length()));
            Map<String,List<PackStore.Item>> packs=new HashMap<>();
            for (Iterator<String> names=all.keys(); names.hasNext();) {
                String name=names.next();
                JSONArray files=all.getJSONObject(name).getJSONArray("files");
                List<PackStore.Item> items=new ArrayList<>();
                for (int i=0; i<files.length(); i++) {
                    JSONArray file=files.getJSONArray(i);
                    items.add(new PackStore.Item(file.getString(0),file.getLong(1),file.getString(2)));
                }
                packs.put(name,items);
            }
            return packs;
        } catch (IOException | JSONException broken) {
            android.util.Log.e("LanceCerto","Lista de pacotes indisponível.",broken);
            return Collections.emptyMap();
        }
    }

    File file(String pack, String name) { return store.file(pack,name); }

    /** A file of a pack that is whole: the others are there too. */
    File whole(String pack, String name) { return store.ready(pack) ? store.file(pack,name) : null; }

    @JavascriptInterface
    public synchronized String state(String pack) throws JSONException {
        if (!store.known(pack)) return "{}";
        return new JSONObject().put("ready",store.ready(pack)).put("got",store.got(pack)).put("running",tasks.containsKey(pack)).toString();
    }

    @JavascriptInterface
    public synchronized void start(String pack) {
        if (!store.known(pack) || tasks.containsKey(pack)) return;
        Task task=new Task(pack);
        tasks.put(pack,task);
        new Thread(task,"pacote").start();
    }

    @JavascriptInterface
    public synchronized void pause(String pack) {
        Task task=tasks.remove(pack);
        if (task!=null) task.stop();
    }

    @JavascriptInterface
    public void erase(String pack) {
        if (!store.known(pack)) return;
        Task task;
        synchronized (this) { task=tasks.get(pack); }
        pause(pack);
        if (task!=null) try { task.ended.await(3,java.util.concurrent.TimeUnit.SECONDS); } catch (InterruptedException stopped) { Thread.currentThread().interrupt(); }
        store.erase(pack);
    }

    synchronized void close() { for (String pack:new ArrayList<>(tasks.keySet())) pause(pack); }

    private InputStream open(String pack, String file, long from) throws IOException {
        try {
            // Only a test build carries a pack inside; the published app never does.
            InputStream inside=assets.open("pacotes/"+pack+"/"+file,AssetManager.ACCESS_STREAMING);
            for (long left=from; left>0;) { long step=inside.skip(left); if (step<=0) throw new PackStore.Whole(); left-=step; }
            return inside;
        } catch (java.io.FileNotFoundException notInside) { /* the usual case: it comes from the network */ }
        URL url=new URL(RELEASES+pack+"/"+file);
        for (int redirects=0; redirects<4; redirects++) {
            HttpsURLConnection connection=(HttpsURLConnection)url.openConnection();
            Task task;
            synchronized (this) { task=tasks.get(pack); }
            if (task==null) throw new IOException("Pausado.");
            task.connection=connection;
            AndroidUpdates.prepare(connection);
            if (from>0) connection.setRequestProperty("Range","bytes="+from+"-");
            boolean keep=false;
            try {
                int status=connection.getResponseCode();
                if (status==404 || status==410) throw new PackStore.Absent();
                if (from>0 && (status==200 || status==416)) throw new PackStore.Whole();
                if (status==(from>0?206:200)) {
                    keep=true;
                    return new FilterInputStream(connection.getInputStream()) {
                        @Override public void close() throws IOException { try { super.close(); } finally { connection.disconnect(); } }
                    };
                }
                String location=connection.getHeaderField("Location");
                if (status<300 || status>308 || location==null) throw new IOException("Download indisponível.");
                URL next=new URL(url,location);
                if (!UpdateManifest.allowedRedirect(url,next)) throw new IOException("Redirecionamento inválido.");
                url=next;
            } finally { if (!keep) connection.disconnect(); }
        }
        throw new IOException("Limite de redirecionamentos.");
    }

    private void tell(Task task, String what, Object value) {
        main.post(() -> {
            synchronized (this) { if (task.stopped) return; }
            page.accept("window.lancePack?.("+JSONObject.quote(task.pack)+",\""+what+"\","+value+")");
        });
    }

    private final class Task implements Runnable, UpdateTransfer.Progress {
        final String pack;
        final java.util.concurrent.CountDownLatch ended=new java.util.concurrent.CountDownLatch(1);
        volatile boolean stopped;
        volatile HttpsURLConnection connection;
        private long told;

        Task(String pack) { this.pack=pack; }

        void stop() {
            stopped=true;
            HttpsURLConnection open=connection;
            // Closing a connection is network work and may not run on the main thread.
            if (open!=null) new Thread(open::disconnect,"pausa").start();
        }

        @Override public void check() throws IOException { if (stopped) throw new IOException("Pausado."); }

        @Override public void report(long bytes,long total) {
            if (bytes-told<total/200 && bytes<total) return;
            told=bytes;
            tell(this,"progress",bytes);
        }

        @Override public void run() {
            String error=null;
            try { told=store.got(pack); store.download(pack,this); }
            catch (PackStore.Absent missing) { error="absent"; }
            catch (PackStore.Damaged wrong) { error="damaged"; }
            catch (PackStore.NoRoom full) { error="room"; }
            catch (IOException | RuntimeException cut) { error="network"; }
            finally {
                synchronized (AppPacks.this) { if (tasks.get(pack)==this) tasks.remove(pack); }
                ended.countDown();
            }
            if (error==null) tell(this,"done",0); else tell(this,"error",JSONObject.quote(error));
        }
    }
}
