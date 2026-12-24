/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;

import javax.net.ssl.HttpsURLConnection;

import org.json.JSONException;
import org.json.JSONObject;

/**
 * With the app closed, asks from time to time how many invitations are waiting. It uses a code that only reads
 * quantities; the account's own access is never touched here, so nobody is signed out by it.
 */
public final class NoticeCheckJob extends JobService {
    private static final int JOB = 8, TIMEOUT = 12000, LIMIT = 4096;
    /** Set by the activity: with the app on screen the page tells by itself. */
    static volatile boolean onScreen;
    private volatile Thread worker;

    @Override
    public boolean onStartJob(JobParameters parameters) {
        Context context = getApplicationContext();
        if (onScreen || Notifier.quietNow(context)) return false;
        Thread check = new Thread(() -> {
            check(context, () -> worker == Thread.currentThread());
            if (worker == Thread.currentThread()) jobFinished(parameters, false);
        }, "lance-notice-check");
        worker = check;
        check.start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters parameters) {
        worker = null;
        return false;
    }

    private interface Current { boolean yes(); }

    private static void check(Context context, Current current) {
        String code = stored(context).getString("code", "");
        OnlinePolicy policy = NativeOnline.loadPolicy(context.getAssets());
        if (policy == null || !AccountNotice.validCode(code)) {
            arm(context, false);
            return;
        }
        String answer = ask(policy, code);
        if (answer == null || !current.yes()) return;
        synchronized (NoticeCheckJob.class) {
            SharedPreferences saved = stored(context);
            if (!code.equals(saved.getString("code", ""))) return; // signed out meanwhile
            if (answer.isEmpty() || "null".equals(answer.trim())) {
                forget(context); // cancelled on the server
                return;
            }
            try {
                JSONObject counts = new JSONObject(answer);
                for (String kind : AccountNotice.KINDS) {
                    AccountNotice.Seen now = new AccountNotice.Seen(counts.getInt(kind + "s"), counts.optString(kind + "_mark"));
                    AccountNotice.Seen before = new AccountNotice.Seen(saved.getInt(kind + ".count", 0), saved.getString(kind + ".mark", ""));
                    saved.edit().putInt(kind + ".count", now.count).putString(kind + ".mark", now.mark).commit();
                    if (AccountNotice.fresh(before, now))
                        Notifier.send(context, kind, "invite", saved.getString(kind + ".title", ""), saved.getString(kind + ".body", ""));
                }
            } catch (JSONException unexpected) {
                // Another kind of answer is not an event; the next round asks again.
            }
        }
    }

    /** The text of the answer; empty when the server does not have this any more; null to try again later. */
    private static String ask(OnlinePolicy policy, String code) {
        HttpsURLConnection connection = null;
        try {
            byte[] body = ("{\"code\":\"" + code + "\"}").getBytes(StandardCharsets.US_ASCII);
            connection = (HttpsURLConnection) new URL(policy.origin + OnlinePolicy.NOTICE_COUNTS).openConnection();
            connection.setInstanceFollowRedirects(false);
            connection.setUseCaches(false);
            connection.setConnectTimeout(TIMEOUT);
            connection.setReadTimeout(TIMEOUT);
            connection.setRequestMethod("POST");
            connection.setRequestProperty("Content-Type", "application/json");
            connection.setRequestProperty("Accept", "application/json");
            connection.setRequestProperty("Accept-Encoding", "identity");
            connection.setRequestProperty("apikey", policy.key);
            connection.setDoOutput(true);
            connection.setFixedLengthStreamingMode(body.length);
            try (OutputStream output = connection.getOutputStream()) { output.write(body); }
            int status = connection.getResponseCode();
            if (status == 404) return "";
            if (status != 200) return null;
            try (InputStream input = connection.getInputStream()) {
                return new String(NativeOnline.read(input, LIMIT), StandardCharsets.UTF_8);
            }
        } catch (IOException | RuntimeException unavailable) {
            return null;
        } finally {
            if (connection != null) connection.disconnect();
        }
    }

    // ---- What the page decides
    /** True when this account still needs a code. */
    static synchronized boolean watch(Context context, String user, String[] invite, String[] contact) {
        SharedPreferences saved = stored(context);
        if (!user.equals(saved.getString("user", ""))) saved.edit().clear().commit();
        saved.edit().putString("user", user).putBoolean("on", true).putString("invite.title", invite[0]).putString("invite.body", invite[1])
                .putString("contact.title", contact[0]).putString("contact.body", contact[1]).commit();
        boolean ready = AccountNotice.validCode(saved.getString("code", ""));
        arm(context, ready);
        return !ready;
    }

    static synchronized void code(Context context, String user, String code) {
        SharedPreferences saved = stored(context);
        if (!AccountNotice.validCode(code) || !user.equals(saved.getString("user", ""))) return;
        saved.edit().putString("code", code).commit();
        arm(context, saved.getBoolean("on", false));
    }

    static synchronized void pause(Context context) {
        if (stored(context).contains("on")) stored(context).edit().putBoolean("on", false).commit();
        arm(context, false);
    }

    /** Signed out. Returns the code, so that the page can cancel it on the server too. */
    static synchronized String forget(Context context) {
        String code = stored(context).getString("code", "");
        stored(context).edit().clear().commit();
        arm(context, false);
        return code;
    }

    /** The page showed these itself. */
    static synchronized void known(Context context, String kind, int count) {
        SharedPreferences saved = stored(context);
        if (!saved.contains("user") || !kind.equals("invite") && !kind.equals("contact")) return;
        saved.edit().putInt(kind + ".count", Math.max(0, count)).putString(kind + ".mark", "").commit();
    }

    static boolean watching(Context context) {
        SharedPreferences saved = stored(context);
        return saved.getBoolean("on", false) && AccountNotice.validCode(saved.getString("code", ""));
    }

    /** After a restart or an app update. */
    static void restore(Context context) { arm(context, watching(context)); }

    /** Android does not repeat more often than every 15 minutes, and stretches it while the phone rests. */
    private static void arm(Context context, boolean wanted) {
        JobScheduler jobs = (JobScheduler) context.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if (!wanted) {
            jobs.cancel(JOB);
            return;
        }
        if (jobs.getPendingJob(JOB) != null) return;
        jobs.schedule(new JobInfo.Builder(JOB, new ComponentName(context, NoticeCheckJob.class))
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setRequiresBatteryNotLow(true)
                .setPeriodic(JobInfo.getMinPeriodMillis()).setPersisted(true).build());
    }

    private static SharedPreferences stored(Context context) {
        return context.getSharedPreferences("lance-account-notices", Context.MODE_PRIVATE);
    }
}
