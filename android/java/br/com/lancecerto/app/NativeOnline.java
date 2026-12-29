/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.content.res.AssetManager;
import android.os.Handler;
import android.os.Looper;
import android.webkit.JavascriptInterface;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.RejectedExecutionException;

import javax.net.ssl.HttpsURLConnection;

final class NativeOnline {
    interface Result { void ready(int id,int status,int bytes); }
    private final OnlinePolicy policy;
    private final Result display;
    private final Handler ui=new Handler(Looper.getMainLooper());
    private final ExecutorService network=Executors.newFixedThreadPool(3,work->new Thread(work,"lance-supabase"));
    private final Map<Integer,Request> requests=new HashMap<>();
    private boolean closed;

    private static final class Request {
        final int id;
        final String path,token;
        final ByteArrayOutputStream upload=new ByteArrayOutputStream();
        boolean sent;
        Runnable expiration;
        byte[] response;
        volatile boolean cancelled;
        volatile HttpsURLConnection connection;

        Request(int id,String path,String token) {
            this.id=id;this.path=path;this.token=token;
        }
    }

    NativeOnline(OnlinePolicy policy,Result display) { this.policy=policy;this.display=display; }

    static OnlinePolicy loadPolicy(AssetManager assets) {
        try (InputStream input=assets.open("raw/online.json")) {
            JSONObject config=new JSONObject(new String(read(input,4096),StandardCharsets.UTF_8));
            return new OnlinePolicy(config.optString("url"),config.optString("publishableKey"),
                    Boolean.TRUE.equals(config.opt("allowSignUp")),Boolean.TRUE.equals(config.opt("realtime")),
                    Boolean.TRUE.equals(config.opt("googleOAuth")),Boolean.TRUE.equals(config.opt("emailRecovery")));
        } catch (IOException | JSONException | IllegalArgumentException unavailable) {
            return null;
        }
    }

    @JavascriptInterface public synchronized boolean begin(int id,String path,String token) {
        if (closed || id<1 || requests.size()>=3 || requests.containsKey(id) || !policy.permits(path,token)) return false;
        Request task=new Request(id,path,token);
        requests.put(id,task);
        task.expiration=()->expire(task);
        ui.postDelayed(task.expiration,OnlinePolicy.timeout(path)+2000L);
        return true;
    }

    @JavascriptInterface public synchronized boolean append(int id,String encoded) {
        Request task=requests.get(id);
        if (task==null||task.sent||encoded==null||encoded.length()>OnlinePolicy.CHUNK/3*4) return false;
        final byte[] chunk;
        try { chunk=Base64.getDecoder().decode(encoded); }
        catch (IllegalArgumentException invalid) { return false; }
        if (task.upload.size()+chunk.length>OnlinePolicy.requestLimit(task.path)) return false;
        task.upload.write(chunk,0,chunk.length);
        return true;
    }

    @JavascriptInterface public synchronized boolean commit(int id) {
        Request task=requests.get(id);
        if (task==null||task.sent||task.upload.size()==0) return false;
        task.sent=true;
        byte[] content=task.upload.toByteArray();
        task.upload.reset();
        if (!validAccountBody(policy,task.path,content)) {
            Arrays.fill(content,(byte)0);
            return false;
        }
        try {
            network.execute(()->exchange(task,content));
            return true;
        } catch (RejectedExecutionException stopped) {
            return false;
        }
    }

    @JavascriptInterface public synchronized String readChunk(int id,int offset) {
        Request task=requests.get(id);
        if (task==null||task.response==null||offset<0||offset>=task.response.length) return "";
        return Base64.getEncoder().encodeToString(Arrays.copyOfRange(task.response,offset,
                Math.min(offset+OnlinePolicy.CHUNK,task.response.length)));
    }

    @JavascriptInterface public void cancel(int id) {
        Request task;
        synchronized (this) { task=requests.remove(id); }
        if (task!=null) {
            ui.removeCallbacks(task.expiration);
            disconnect(task);
        }
    }

    private void expire(Request task) {
        synchronized (this) {
            if (requests.get(task.id)!=task) return;
            requests.remove(task.id);
        }
        disconnect(task);
        display.ready(task.id,0,0);
    }

    void close() {
        Request[] pending;
        synchronized (this) {
            closed=true;
            pending=requests.values().toArray(new Request[0]);
            requests.clear();
        }
        for (Request task : pending) disconnect(task);
        network.shutdownNow();
        ui.removeCallbacksAndMessages(null);
    }

    private static void disconnect(Request task) {
        task.cancelled=true;
        HttpsURLConnection connection=task.connection;
        if (connection!=null) new Thread(connection::disconnect,"lance-supabase-cancel").start();
    }

    private void exchange(Request task,byte[] body) {
        int status=0;
        byte[] response=new byte[0];
        HttpsURLConnection connection=null;
        try {
            if (task.cancelled) return;
            connection=(HttpsURLConnection)new URL(policy.origin+task.path).openConnection();
            task.connection=connection;
            if (task.cancelled) return;
            connection.setInstanceFollowRedirects(false);
            connection.setUseCaches(false);
            connection.setConnectTimeout(12000);
            connection.setReadTimeout(OnlinePolicy.timeout(task.path));
            boolean readOnly=OnlinePolicy.readOnly(task.path);
            connection.setRequestMethod(OnlinePolicy.method(task.path));
            connection.setRequestProperty("Origin",OnlinePolicy.NATIVE_ORIGIN);
            connection.setRequestProperty("Content-Type",OnlinePolicy.sendsFile(task.path)?"application/octet-stream":"application/json");
            connection.setRequestProperty("Accept",OnlinePolicy.bringsFile(task.path)?"application/octet-stream, application/json":"application/json");
            connection.setRequestProperty("Accept-Encoding","identity");
            connection.setRequestProperty("apikey",policy.key);
            if (!task.token.isEmpty()) connection.setRequestProperty("Authorization","Bearer "+task.token);
            if (!readOnly) {
                connection.setDoOutput(true);
                connection.setFixedLengthStreamingMode(body.length);
                try (OutputStream output=connection.getOutputStream()) { output.write(body); }
            }
            status=connection.getResponseCode();
            if (status>=300&&status<400) throw new IOException("Redirecionamento recusado.");
            String type=connection.getContentType();
            String plain=type==null?"":type.toLowerCase(java.util.Locale.ROOT).split(";",2)[0].trim();
            if (plain.matches("application/(json|[a-z0-9.+-]+\\+json)") || status==200&&OnlinePolicy.bringsFile(task.path)&&plain.equals("application/octet-stream")) {
                try (InputStream input=status>=400?connection.getErrorStream():connection.getInputStream()) {
                    if (input!=null) response=read(input,OnlinePolicy.responseLimit(task.path));
                }
            }
        } catch (IOException | RuntimeException unavailable) {
            status=0;
        } finally {
            if (connection!=null) connection.disconnect();
            task.connection=null;
            Arrays.fill(body,(byte)0);
        }
        final int code=status;
        final byte[] result=response;
        synchronized (this) {
            if (requests.get(task.id)!=task) return;
            task.response=result;
        }
        ui.post(()->{
            synchronized (this) { if (requests.get(task.id)!=task) return; }
            display.ready(task.id,code,result.length);
        });
    }

    /** Password, code and sign-up requests carry exactly their own fields. Each kind of code needs its own permission. */
    static boolean validAccountBody(OnlinePolicy policy,String path,byte[] body) {
        boolean password=OnlinePolicy.CHANGE_PASSWORD.equals(path),signup=OnlinePolicy.SIGNUP.equals(path),
                resend=OnlinePolicy.RESEND.equals(path),recover=OnlinePolicy.RECOVER.equals(path);
        if (!password&&!signup&&!resend&&!recover&&!OnlinePolicy.VERIFY.equals(path)) return true;
        try {
            JSONObject payload=new JSONObject(new String(body,StandardCharsets.UTF_8));
            if (password) return payload.length()==1 && newPassword(payload.opt("password"));
            Object email=payload.opt("email");
            if (!(email instanceof String)||((String)email).length()>254||
                    !((String)email).matches("[^\\s@]+@[^\\s@]+")) return false;
            if (recover) return payload.length()==1;
            if (signup) return payload.length()==2 && newPassword(payload.opt("password"));
            if (resend) return payload.length()==2 && "signup".equals(payload.opt("type"));
            Object token=payload.opt("token");
            return payload.length()==3 && token instanceof String && ((String)token).matches("[0-9]{6,10}")
                    && (policy.emailRecovery&&"recovery".equals(payload.opt("type"))
                        || policy.allowSignup&&"signup".equals(payload.opt("type")));
        } catch (JSONException invalid) {
            return false;
        }
    }

    private static boolean newPassword(Object value) {
        return value instanceof String && ((String)value).length()>=8
                && ((String)value).getBytes(StandardCharsets.UTF_8).length<=72;
    }

    static byte[] read(InputStream source,int limit) throws IOException {
        ByteArrayOutputStream result=new ByteArrayOutputStream();
        byte[] chunk=new byte[8192];
        for (int count;(count=source.read(chunk))!=-1;) {
            if (count>limit-result.size()) throw new IOException("Resposta excede o limite.");
            result.write(chunk,0,count);
        }
        return result.toByteArray();
    }
}
