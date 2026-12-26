/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.webkit.JavascriptInterface;

import java.io.BufferedReader;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import java.util.function.Consumer;
import java.util.function.Supplier;

import org.json.JSONException;
import org.json.JSONObject;

/**
 * The person on the other side of a call: llama.cpp, inside the device, open only during a call.
 * It listens on 127.0.0.1, on a port and with a key that change every time, and nothing of the conversation is written
 * or leaves the device. The page asks with ask() and hears back in window.lanceCall(what,id,value).
 */
final class CallBrain {
    static final String PACK="ligacao-en-1", MODEL="lfm3-17b-q4_0.gguf";
    private static final int OPENING=60_000;
    private final File programs, home;
    private final Context context;
    private final Supplier<File> pack;
    private final Consumer<String> page;
    private final Handler main=new Handler(Looper.getMainLooper());
    private final Map<Integer,HttpURLConnection> asking=new HashMap<>();
    private Process process;
    private int port;
    private String key="";
    private boolean ready;

    CallBrain(Context context, Supplier<File> pack, Consumer<String> page) {
        programs=new File(context.getApplicationInfo().nativeLibraryDir);
        home=context.getCacheDir();
        this.context=context.getApplicationContext();
        this.pack=pack;
        this.page=page;
    }

    /** Whether this app and this device carry the program. The page still checks memory, speed and the pack. */
    @JavascriptInterface
    public boolean able() { return new File(programs,"libllama-server.so").canExecute(); }

    /** What the page needs to say "your device can do it" before any download. Sizes in MB. Nothing leaves the device. */
    @JavascriptInterface
    public String facts() throws JSONException {
        JSONObject facts=new JSONObject().put("android",android.os.Build.VERSION.SDK_INT)
            .put("arm64",Arrays.asList(android.os.Build.SUPPORTED_64_BIT_ABIS).contains("arm64-v8a"));
        try (BufferedReader lines=new BufferedReader(new java.io.FileReader("/proc/cpuinfo"))) {
            for (String line; (line=lines.readLine())!=null;) if (line.startsWith("Features")) { facts.put("dotprod",line.contains("asimddp")); break; }
        } catch (IOException hidden) { /* unknown: the measure of the page decides */ }
        android.app.ActivityManager.MemoryInfo memory=new android.app.ActivityManager.MemoryInfo();
        ((android.app.ActivityManager)context.getSystemService(Context.ACTIVITY_SERVICE)).getMemoryInfo(memory);
        facts.put("memTotal",memory.totalMem>>20).put("memLivre",memory.availMem>>20).put("espaco",context.getNoBackupFilesDir().getUsableSpace()>>20);
        android.os.BatteryManager battery=(android.os.BatteryManager)context.getSystemService(Context.BATTERY_SERVICE);
        facts.put("bateria",battery.getIntProperty(android.os.BatteryManager.BATTERY_PROPERTY_CAPACITY)).put("carregando",battery.isCharging());
        android.os.PowerManager power=(android.os.PowerManager)context.getSystemService(Context.POWER_SERVICE);
        facts.put("economia",power.isPowerSaveMode());
        if (android.os.Build.VERSION.SDK_INT>=29) facts.put("quente",power.getCurrentThermalStatus()>=android.os.PowerManager.THERMAL_STATUS_MODERATE);
        return facts.toString();
    }

    @JavascriptInterface
    public synchronized void open() {
        if (process!=null) { if (ready) tell("ready",0,"0"); return; }
        File model=pack.get(); // only a whole and checked file
        if (!able() || model==null) { tell("error",0,"\"absent\""); return; }
        try (ServerSocket free=new ServerSocket(0,1,InetAddress.getByName("127.0.0.1"))) { port=free.getLocalPort(); }
        catch (IOException busy) { tell("error",0,"\"port\""); return; }
        byte[] random=new byte[24];
        new SecureRandom().nextBytes(random);
        StringBuilder text=new StringBuilder();
        for (byte one:random) text.append(String.format("%02x",one));
        key=text.toString();
        ProcessBuilder builder=new ProcessBuilder(Arrays.asList(new File(programs,"libllama-server.so").getPath(),
            "-m",model.getPath(),"--host","127.0.0.1","--port",String.valueOf(port),
            // Without -cram 0 the memory grows with every answer. The model is read from the file as it is needed: what Android
            // can drop and read again does not have to be squeezed into the compressed memory, which made each answer take 20 s.
            "-t","3","-tb","4","-c","3072","-np","1","-ctxcp","3","-cram","0","-ub","128","-b","512","--no-webui"));
        builder.environment().put("LD_LIBRARY_PATH",programs.getPath());
        builder.environment().put("LLAMA_API_KEY",key);
        builder.environment().put("HOME",home.getPath());
        builder.directory(home).redirectErrorStream(true);
        try {
            Process mine=process=builder.start();
            ready=false;
            new Thread(() -> drain(mine),"ligacao-saida").start();
            new Thread(() -> waitFor(mine),"ligacao-abre").start();
        } catch (IOException refused) {
            process=null;
            android.util.Log.e("LanceCerto","A ligação não abriu.",refused);
            tell("error",0,"\"start\"");
        }
    }

    /** The program writes its log; it is read so that it never stops, and only the last lines of a failure are kept. */
    private void drain(Process mine) {
        StringBuilder last=new StringBuilder();
        try (BufferedReader lines=new BufferedReader(new InputStreamReader(mine.getInputStream(),StandardCharsets.UTF_8))) {
            for (String line; (line=lines.readLine())!=null;) {
                last.append(line).append('\n');
                if (last.length()>6000) last.delete(0,last.length()-3000);
            }
        } catch (IOException closed) { /* the program ended */ }
        boolean early;
        synchronized (this) { early=process==mine; if (early) { process=null; ready=false; } }
        if (early) {
            // The log has only the opening of the program: the conversation is never written by it.
            android.util.Log.e("LanceCerto","A ligação parou sozinha: "+last.substring(Math.max(0,last.length()-600)));
            tell("error",0,"\"stopped\"");
        }
    }

    private void waitFor(Process mine) {
        long end=System.currentTimeMillis()+OPENING;
        while (System.currentTimeMillis()<end) {
            synchronized (this) { if (process!=mine) return; }
            HttpURLConnection connection=null;
            try {
                connection=connect("/health");
                connection.setConnectTimeout(500);
                connection.setReadTimeout(1000);
                if (connection.getResponseCode()==200) {
                    synchronized (this) { if (process!=mine) return; ready=true; }
                    tell("ready",0,"0");
                    return;
                }
            } catch (IOException early) { /* still opening */ }
            finally { if (connection!=null) connection.disconnect(); }
            try { Thread.sleep(150); } catch (InterruptedException stopped) { return; }
        }
        close();
        tell("error",0,"\"slow\"");
    }

    private HttpURLConnection connect(String path) throws IOException {
        HttpURLConnection connection=(HttpURLConnection)new URL("http://127.0.0.1:"+port+path).openConnection(java.net.Proxy.NO_PROXY);
        connection.setRequestProperty("Authorization","Bearer "+key);
        connection.setInstanceFollowRedirects(false);
        connection.setUseCaches(false);
        return connection;
    }

    @JavascriptInterface
    public void ask(int id, String body) { new Thread(() -> answer(id,body),"ligacao-fala").start(); }

    private void answer(int id, String body) {
        HttpURLConnection connection=null;
        try {
            synchronized (this) {
                if (!ready) throw new IOException("closed");
                connection=connect("/completion");
                asking.put(id,connection);
            }
            connection.setConnectTimeout(2000);
            connection.setReadTimeout(60_000);
            connection.setRequestMethod("POST");
            connection.setDoOutput(true);
            connection.setRequestProperty("Content-Type","application/json");
            byte[] bytes=body.getBytes(StandardCharsets.UTF_8);
            connection.setFixedLengthStreamingMode(bytes.length);
            try (OutputStream out=connection.getOutputStream()) { out.write(bytes); }
            int status=connection.getResponseCode();
            if (status!=200) throw new IOException("status "+status);
            try (InputStream input=connection.getInputStream(); BufferedReader lines=new BufferedReader(new InputStreamReader(input,StandardCharsets.UTF_8))) {
                for (String line; (line=lines.readLine())!=null;) {
                    if (!line.startsWith("data: ") || line.equals("data: [DONE]")) continue;
                    String part=new JSONObject(line.substring(6)).optString("content");
                    if (!part.isEmpty()) tell("part",id,JSONObject.quote(part));
                }
            }
            tell("done",id,"0");
        } catch (IOException | JSONException | RuntimeException failed) {
            tell("failed",id,JSONObject.quote(String.valueOf(failed.getMessage())));
        } finally {
            synchronized (this) { asking.remove(id); }
            if (connection!=null) connection.disconnect();
        }
    }

    /** Stops one answer. The program notices the closed connection and stops thinking. */
    @JavascriptInterface
    public void stop(int id) {
        HttpURLConnection connection;
        synchronized (this) { connection=asking.remove(id); }
        if (connection!=null) new Thread(connection::disconnect,"ligacao-para").start();
    }

    /** Ends the program and gives the memory back. */
    @JavascriptInterface
    public void close() {
        Process old;
        synchronized (this) { old=process; process=null; ready=false; }
        if (old==null) return;
        old.destroy();
        new Thread(() -> {
            try { if (!old.waitFor(2,TimeUnit.SECONDS)) old.destroyForcibly(); }
            catch (InterruptedException stopped) { old.destroyForcibly(); }
        },"ligacao-fecha").start();
    }

    private void tell(String what, int id, String value) {
        main.post(() -> page.accept("window.lanceCall?.(\""+what+"\","+id+","+value+")"));
    }
}
