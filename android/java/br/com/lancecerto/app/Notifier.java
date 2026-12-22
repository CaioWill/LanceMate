/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.Manifest;
import android.app.Activity;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import android.webkit.JavascriptInterface;

import java.util.Arrays;
import java.util.Calendar;
import java.util.List;

/** Local notifications for the app's own notices. Nothing is sent to or received from a server. */
final class Notifier {
    static final int PERMISSION_REQUEST = 41;
    static final String NOTICE_EXTRA = "br.com.lancecerto.notice";
    /** While the app is on screen it shows its own notice, so the reminder is not posted twice. */
    static volatile boolean onScreen;
    private static volatile String pendingNotice;
    private static final List<String> CATEGORIES =
            Arrays.asList("invite", "match", "tournament", "study", "review", "update");

    private final Activity activity;

    Notifier(Activity activity) {
        this.activity = activity;
    }

    @JavascriptInterface
    public String permission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
                && activity.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED) {
            boolean asked = activity.getSharedPreferences("lance-notices", Context.MODE_PRIVATE)
                    .getBoolean("asked", false);
            return asked && !activity.shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS)
                    ? "denied" : "default";
        }
        return manager(activity).areNotificationsEnabled() ? "granted" : "denied";
    }

    @JavascriptInterface
    public void request() {
        activity.getSharedPreferences("lance-notices", Context.MODE_PRIVATE).edit().putBoolean("asked", true).apply();
        activity.runOnUiThread(() -> {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                activity.requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, PERMISSION_REQUEST);
            }
        });
    }

    @JavascriptInterface
    public void post(String id, String category, String title, String body) {
        show(activity, id, category, clip(title, 100), clip(body, 300));
    }

    /** One daily reminder. Without the exact-alarm permission Android may still delay it in deep sleep. */
    @JavascriptInterface
    public void schedule(String id, double at, int graceMinutes, String title, String body) {
        if (!"study".equals(id) || at < System.currentTimeMillis()) return;
        Calendar time = Calendar.getInstance();
        time.setTimeInMillis((long) at);
        stored(activity).edit()
                .putInt("hour", time.get(Calendar.HOUR_OF_DAY)).putInt("minute", time.get(Calendar.MINUTE))
                .putInt("grace", graceMinutes).putString("title", clip(title, 100))
                .putString("body", clip(body, 300)).apply();
        arm(activity, (long) at);
    }

    /** A repeating inexact alarm may slip by most of a day, so each day is armed with a short window. */
    private static void arm(Context context, long at) {
        ((AlarmManager) context.getSystemService(Context.ALARM_SERVICE)).setWindow(AlarmManager.RTC_WAKEUP, at,
                10 * 60 * 1000L, alarm(context, reminder(context).putExtra("at", at)));
    }

    /** The chosen wall-clock time, next time it is still ahead, across daylight-saving and zone changes. */
    private static long nextAt(long after, int hour, int minute) {
        Calendar next = Calendar.getInstance();
        next.setTimeInMillis(after);
        next.set(Calendar.HOUR_OF_DAY, hour);
        next.set(Calendar.MINUTE, minute);
        next.set(Calendar.SECOND, 0);
        next.set(Calendar.MILLISECOND, 0);
        if (next.getTimeInMillis() <= after) next.add(Calendar.DAY_OF_MONTH, 1);
        return next.getTimeInMillis();
    }

    static void restore(Context context) {
        SharedPreferences saved = stored(context);
        if (!saved.contains("hour")) return;
        arm(context, nextAt(System.currentTimeMillis(), saved.getInt("hour", 0), saved.getInt("minute", 0)));
    }

    static void fire(Context context, Intent intent) {
        SharedPreferences saved = stored(context);
        long now = System.currentTimeMillis(), at = intent.getLongExtra("at", now);
        // Alarms armed by an earlier version carry their own text and have nothing stored yet.
        if (!saved.contains("hour")) {
            String title = intent.getStringExtra("title"), body = intent.getStringExtra("body");
            if (title == null || body == null) return;
            Calendar time = Calendar.getInstance();
            time.setTimeInMillis(at);
            saved.edit().putInt("hour", time.get(Calendar.HOUR_OF_DAY)).putInt("minute", time.get(Calendar.MINUTE))
                    .putInt("grace", intent.getIntExtra("grace", 60))
                    .putString("title", title).putString("body", body).apply();
            saved = stored(context);
        }
        if (!onScreen && now - at <= saved.getInt("grace", 60) * 60000L)
            show(context, "study", "study", saved.getString("title", ""), saved.getString("body", ""));
        arm(context, nextAt(Math.max(now, at), saved.getInt("hour", 0), saved.getInt("minute", 0)));
    }

    @JavascriptInterface
    public void cancel(String id) {
        if (!"study".equals(id)) return;
        stored(activity).edit().clear().apply();
        ((AlarmManager) activity.getSystemService(Context.ALARM_SERVICE))
                .cancel(alarm(activity, reminder(activity)));
    }

    /** Removes a posted notice, for example when its account signs out. */
    @JavascriptInterface
    public void dismiss(String id) {
        if (id != null) manager(activity).cancel(id.hashCode());
    }

    /** The notice the player tapped, once; the page decides which screen it opens. */
    @JavascriptInterface
    public String takeOpen() {
        String notice = pendingNotice;
        pendingNotice = null;
        return notice == null ? "" : notice;
    }

    static boolean tapped(Intent intent) {
        String notice = intent == null ? null : intent.getStringExtra(NOTICE_EXTRA);
        if (notice == null || !notice.matches("[a-z]{1,16}")) return false;
        intent.removeExtra(NOTICE_EXTRA);
        pendingNotice = notice;
        return true;
    }

    static void show(Context context, String id, String category, String title, String body) {
        if (id == null || !CATEGORIES.contains(category) || title.isEmpty()) return;
        NotificationManager manager = manager(context);
        if (!manager.areNotificationsEnabled()) return;
        manager.createNotificationChannel(new NotificationChannel(category,
                context.getString(channelName(category)), NotificationManager.IMPORTANCE_DEFAULT));
        PendingIntent open = PendingIntent.getActivity(context, id.hashCode(),
                new Intent(context, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP)
                        .putExtra(NOTICE_EXTRA, id),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        // A locked screen that hides sensitive content shows only the title.
        Notification hidden = new Notification.Builder(context, category)
                .setSmallIcon(R.drawable.lancemate_monochrome)
                .setContentTitle(title)
                .build();
        Notification notice = new Notification.Builder(context, category)
                .setSmallIcon(R.drawable.lancemate_monochrome)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body))
                .setContentIntent(open)
                .setAutoCancel(true)
                .setOnlyAlertOnce(true)
                .setVisibility(Notification.VISIBILITY_PRIVATE)
                .setPublicVersion(hidden)
                .build();
        manager.notify(id.hashCode(), notice);
    }

    private static int channelName(String category) {
        switch (category) {
            case "invite": return R.string.notice_invite;
            case "match": return R.string.notice_match;
            case "tournament": return R.string.notice_tournament;
            case "study": return R.string.notice_study;
            case "review": return R.string.notice_review;
            default: return R.string.notice_update;
        }
    }

    private static Intent reminder(Context context) {
        return new Intent(context, NotifyReceiver.class);
    }

    private static NotificationManager manager(Context context) {
        return (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
    }

    private static PendingIntent alarm(Context context, Intent intent) {
        return PendingIntent.getBroadcast(context, 1, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static SharedPreferences stored(Context context) {
        return context.getSharedPreferences("lance-reminder", Context.MODE_PRIVATE);
    }

    private static String clip(String text, int limit) {
        if (text == null) return "";
        return text.length() > limit ? text.substring(0, limit) : text;
    }
}
