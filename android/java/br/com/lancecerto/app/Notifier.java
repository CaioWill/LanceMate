/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.Manifest;
import android.app.Activity;
import android.app.ActivityManager;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ActivityNotFoundException;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.provider.Settings;
import android.view.accessibility.AccessibilityManager;
import android.webkit.JavascriptInterface;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TimeZone;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Local notifications for the app's own notices. No push service: NoticeCheckJob asks the server for quantities.
 * The page sends its plan (reminders and quiet hours); the alarm follows it with the app open or closed.
 */
final class Notifier {
    static final int PERMISSION_REQUEST = 41;
    static final String NOTICE_EXTRA = "br.com.lancecerto.notice";
    private static final int UPDATE_JOB = 7;
    private static final long DAY = 86400000L;
    /** "plan." comes from the page and is replaced as a whole; "held." waits for the end of the quiet hours. */
    private static final String[] LISTS = {"plan.", "held."};
    private static volatile String pendingNotice;
    private static final List<String> CATEGORIES =
            Arrays.asList("study", "match", "invite", "tournament", "follow", "review", "update");

    private final Activity activity;

    Notifier(Activity activity) {
        this.activity = activity;
        channels(activity);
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

    /** What keeps a notice from being seen, so that Settings can say it in plain words. */
    @JavascriptInterface
    public String state() {
        NotificationManager manager = manager(activity);
        JSONObject state = new JSONObject();
        try {
            JSONArray blocked = new JSONArray();
            for (String category : CATEGORIES) {
                NotificationChannel channel = manager.getNotificationChannel(category);
                if (channel != null && channel.getImportance() == NotificationManager.IMPORTANCE_NONE) blocked.put(category);
            }
            int filter = manager.getCurrentInterruptionFilter();
            state.put("blocked", blocked);
            state.put("dnd", filter != NotificationManager.INTERRUPTION_FILTER_ALL
                    && filter != NotificationManager.INTERRUPTION_FILTER_UNKNOWN);
            // A notice inside the app waits for an answer when a screen reader is on.
            AccessibilityManager reader = activity.getSystemService(AccessibilityManager.class);
            state.put("reader", reader != null && reader.isTouchExplorationEnabled());
            state.put("restricted", Build.VERSION.SDK_INT >= Build.VERSION_CODES.P
                    && ((ActivityManager) activity.getSystemService(Context.ACTIVITY_SERVICE)).isBackgroundRestricted());
        } catch (JSONException impossible) {
            return "{}";
        }
        return state.toString();
    }

    /** Opens the Android screen that solves what state() reported. */
    @JavascriptInterface
    public void openSettings(String what) {
        String name = activity.getPackageName();
        Intent details = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", name, null));
        Intent wanted = "dnd".equals(what) ? new Intent("android.settings.ZEN_MODE_SETTINGS")
                : "restricted".equals(what) ? details
                : CATEGORIES.contains(what) ? new Intent(Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS)
                        .putExtra(Settings.EXTRA_APP_PACKAGE, name).putExtra(Settings.EXTRA_CHANNEL_ID, what)
                : new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, name);
        Intent fallback = "dnd".equals(what) ? new Intent(Settings.ACTION_SOUND_SETTINGS) : details;
        activity.runOnUiThread(() -> {
            if (activity.isFinishing() || activity.isDestroyed()) return;
            for (Intent screen : new Intent[]{wanted, fallback}) {
                try {
                    activity.startActivity(screen);
                    return;
                } catch (ActivityNotFoundException | SecurityException missing) {
                    // Not every phone has the exact screen; the fallback always exists.
                }
            }
        });
    }

    /** Shows a notice, or keeps it until the quiet hours end. */
    @JavascriptInterface
    public void post(String id, String category, String title, String body) {
        send(activity, id, category, clip(title, 100), clip(body, 300));
    }

    static synchronized void send(Context context, String id, String category, String title, String body) {
        if (!valid(id) || !CATEGORIES.contains(category) || title.isEmpty()) return;
        SharedPreferences saved = stored(context);
        TimeZone zone = TimeZone.getDefault();
        long now = System.currentTimeMillis(), open = NoticePlan.afterQuiet(now, from(saved), to(saved), zone);
        if (open <= now) {
            show(context, id, category, title, body);
            return;
        }
        saved.edit().putString("held." + id,
                NoticePlan.Reminder.of(id, category, open, false, 720, title, body, zone).encode()).commit();
        arm(context);
    }

    /** A real notice in five seconds: time to leave the app. The player asked for it, so quiet hours do not hold it. */
    @JavascriptInterface
    public void test(String title, String body) {
        Context context = activity.getApplicationContext();
        String heading = clip(title, 100), text = clip(body, 300);
        new Handler(Looper.getMainLooper()).postDelayed(() -> show(context, "test", "study", heading, text), 5000);
    }

    /**
     * The whole plan of the page: {quiet:[from,to] in minutes or null, update:boolean,
     * reminders:[{id,category,at,daily,grace,title,body}]}. Any part of the app can add a reminder to it.
     */
    @JavascriptInterface
    public void plan(String json) {
        List<NoticePlan.Reminder> wanted = new ArrayList<>();
        int from = -1, to = -1;
        boolean update;
        try {
            JSONObject plan = new JSONObject(json);
            JSONArray quiet = plan.optJSONArray("quiet"), list = plan.getJSONArray("reminders");
            if (quiet != null && NoticePlan.validMinute(quiet.getInt(0)) && NoticePlan.validMinute(quiet.getInt(1))) {
                from = quiet.getInt(0);
                to = quiet.getInt(1);
            }
            update = plan.optBoolean("update");
            for (int i = 0; i < list.length(); i++) {
                JSONObject item = list.getJSONObject(i);
                String id = item.getString("id"), category = item.getString("category"), title = clip(item.getString("title"), 100);
                if (!valid(id) || !CATEGORIES.contains(category) || title.isEmpty()) continue;
                wanted.add(NoticePlan.Reminder.of(id, category, item.getLong("at"), item.optBoolean("daily"),
                        Math.max(0, Math.min(1440, item.optInt("grace", 180))), title, clip(item.optString("body"), 300),
                        TimeZone.getDefault()));
            }
        } catch (JSONException invalid) {
            return;
        }
        synchronized (Notifier.class) {
            migrate(activity);
            SharedPreferences saved = stored(activity);
            SharedPreferences.Editor edit = saved.edit().putInt("quiet-from", from).putInt("quiet-to", to).putBoolean("update", update);
            write(edit, saved, "plan.", NoticePlan.replace(read(saved, "plan."), wanted, System.currentTimeMillis()));
            edit.commit();
            arm(activity);
        }
        watchUpdates(activity, update);
    }

    /** When the alarm last showed this reminder, or 0, so that the page does not say the same thing again. */
    @JavascriptInterface
    public double shown(String id) {
        return valid(id) ? stored(activity).getLong("shown." + id, 0) : 0;
    }

    /**
     * Invitations with the app closed: {user, invite:[title,body], contact:[title,body]}, or anything else to pause.
     * Answers "code" while this account still needs the code that only reads quantities.
     */
    @JavascriptInterface
    public String accountNotices(String json) {
        try {
            JSONObject wanted = new JSONObject(json);
            String user = wanted.getString("user");
            if (AccountNotice.validUser(user))
                return NoticeCheckJob.watch(activity, user, words(wanted, "invite"), words(wanted, "contact")) ? "code" : "on";
        } catch (JSONException pause) {
            // Falls through: nothing is watched.
        }
        NoticeCheckJob.pause(activity);
        return "off";
    }

    private static String[] words(JSONObject wanted, String kind) throws JSONException {
        JSONArray text = wanted.getJSONArray(kind);
        return new String[]{clip(text.getString(0), 100), clip(text.getString(1), 300)};
    }

    @JavascriptInterface
    public void accountCode(String user, String code) {
        if (AccountNotice.validUser(user)) NoticeCheckJob.code(activity, user, code);
    }

    @JavascriptInterface
    public String accountForget() {
        return NoticeCheckJob.forget(activity);
    }

    @JavascriptInterface
    public void accountKnown(String kind, int count) {
        if (kind != null) NoticeCheckJob.known(activity, kind, count);
    }

    @JavascriptInterface
    public boolean accountWatching() {
        return NoticeCheckJob.watching(activity);
    }

    static boolean quietNow(Context context) {
        SharedPreferences saved = stored(context);
        long now = System.currentTimeMillis();
        return NoticePlan.afterQuiet(now, from(saved), to(saved), TimeZone.getDefault()) > now;
    }

    private static boolean valid(String id) {
        return id != null && id.matches("[a-z]{1,16}(\\.[A-Za-z0-9]{8})?"); // the second part is one game of a followed player
    }

    private static int from(SharedPreferences saved) {
        return saved.getInt("quiet-from", -1);
    }

    private static int to(SharedPreferences saved) {
        return saved.getInt("quiet-to", -1);
    }

    private static List<NoticePlan.Reminder> read(SharedPreferences saved, String prefix) {
        List<NoticePlan.Reminder> list = new ArrayList<>();
        for (Map.Entry<String, ?> entry : saved.getAll().entrySet()) {
            if (!entry.getKey().startsWith(prefix) || !(entry.getValue() instanceof String)) continue;
            NoticePlan.Reminder reminder = NoticePlan.Reminder.decode((String) entry.getValue());
            if (reminder != null) list.add(reminder);
        }
        return list;
    }

    private static void write(SharedPreferences.Editor edit, SharedPreferences saved, String prefix, List<NoticePlan.Reminder> list) {
        for (String key : saved.getAll().keySet()) if (key.startsWith(prefix)) edit.remove(key);
        for (NoticePlan.Reminder reminder : list) edit.putString(prefix + reminder.id, reminder.encode());
    }

    /** The reminder saved by versions up to 1.0.1 keeps its time and text. */
    private static void migrate(Context context) {
        SharedPreferences saved = stored(context);
        if (!saved.contains("hour")) return;
        SharedPreferences.Editor edit = saved.edit();
        for (String key : new String[]{"hour", "minute", "grace", "title", "body"}) edit.remove(key);
        String title = saved.getString("title", "");
        if (!title.isEmpty() && !saved.contains("plan.study")) {
            int hour = saved.getInt("hour", 0), minute = saved.getInt("minute", 0);
            edit.putString("plan.study", new NoticePlan.Reminder("study", "study",
                    NoticePlan.nextDaily(System.currentTimeMillis(), hour, minute, TimeZone.getDefault()),
                    true, hour, minute, 180, title, saved.getString("body", ""), 0).encode());
        }
        edit.commit();
    }

    /**
     * Two alarms for the earliest reminder. The first has a short window, because an inexact one may slip by most of a day.
     * With power saving on, Android holds that one until power saving ends, which may be never: the second is let through.
     * Whichever comes first shows the reminder and arms both again.
     */
    private static void arm(Context context) {
        SharedPreferences saved = stored(context);
        long at = 0;
        for (String list : LISTS) for (NoticePlan.Reminder reminder : read(saved, list))
            if (at == 0 || reminder.at < at) at = reminder.at;
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        PendingIntent alarm = PendingIntent.getBroadcast(context, 1, new Intent(context, NotifyReceiver.class),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        PendingIntent saving = PendingIntent.getBroadcast(context, 4, new Intent(context, NotifyReceiver.class),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        if (at == 0) {
            alarms.cancel(alarm);
            alarms.cancel(saving);
            return;
        }
        alarms.setWindow(AlarmManager.RTC_WAKEUP, at, 10 * 60 * 1000L, alarm);
        alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, saving);
    }

    /** After a restart, an app update or a change of clock or time zone. */
    static synchronized void restore(Context context) {
        migrate(context);
        SharedPreferences saved = stored(context);
        SharedPreferences.Editor edit = saved.edit();
        for (String list : LISTS)
            write(edit, saved, list, NoticePlan.restore(read(saved, list), System.currentTimeMillis(), TimeZone.getDefault()));
        edit.commit();
        arm(context);
        watchUpdates(context, saved.getBoolean("update", false));
        NoticeCheckJob.restore(context);
    }

    /** The alarm. It always posts to the Android bar, also with the app on screen. */
    static synchronized void fire(Context context) {
        migrate(context);
        SharedPreferences saved = stored(context);
        SharedPreferences.Editor edit = saved.edit();
        long now = System.currentTimeMillis();
        List<NoticePlan.Reminder> show = new ArrayList<>();
        for (String list : LISTS) {
            NoticePlan.Step step = NoticePlan.due(read(saved, list), now, from(saved), to(saved), TimeZone.getDefault());
            write(edit, saved, list, step.keep);
            show.addAll(step.show);
        }
        for (NoticePlan.Reminder reminder : show) edit.putLong("shown." + reminder.id, now);
        edit.commit();
        for (NoticePlan.Reminder reminder : NoticePlan.merge(show))
            show(context, reminder.id, reminder.category, reminder.title, reminder.body);
        arm(context);
    }

    /** Looks for a new version once a day, only with a network, while the player wants that notice. */
    private static void watchUpdates(Context context, boolean wanted) {
        JobScheduler jobs = (JobScheduler) context.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if (!wanted || !AndroidUpdates.configured(context)) {
            jobs.cancel(UPDATE_JOB);
            return;
        }
        if (jobs.getPendingJob(UPDATE_JOB) != null) return;
        jobs.schedule(new JobInfo.Builder(UPDATE_JOB, new ComponentName(context, UpdateCheckJob.class))
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPeriodic(DAY).setPersisted(true).build());
    }

    static void updateFound(Context context, String version) {
        if (!stored(context).getBoolean("update", false)) return;
        Context words = localized(context);
        send(context, "update", "update", words.getString(R.string.update_new), words.getString(R.string.notice_update_body, version));
    }

    /** What the clock alone cannot tell: whether the network sets the hour, how long the phone has been on, and which start this is. */
    @JavascriptInterface
    public String studyClock() {
        android.content.ContentResolver system = activity.getContentResolver();
        return "{\"auto\":" + (Settings.Global.getInt(system, Settings.Global.AUTO_TIME, 0) == 1)
                + ",\"on\":" + SystemClock.elapsedRealtime()
                + ",\"boot\":" + Settings.Global.getInt(system, Settings.Global.BOOT_COUNT, 0) + "}";
    }

    @JavascriptInterface
    public boolean widgetDays(String json) {
        return json != null && json.length() < 1000 && DaysWidget.write(activity, json);
    }

    @JavascriptInterface
    public String widgetPuzzleWanted() {
        return PuzzleWidget.wanted(activity);
    }

    @JavascriptInterface
    public boolean widgetPuzzle(String json) {
        return json != null && json.length() < 600000 && PuzzleWidget.write(activity, json);
    }

    @JavascriptInterface
    public boolean widgetAdmin(String json) {
        return json != null && json.length() < 1000 && AdminWidget.write(activity, json);
    }

    @JavascriptInterface
    public void widgetAdminFor(String user) {
        AdminWidget.keepFor(activity, user);
    }

    /** Removes a posted or waiting notice, for example when its account signs out. */
    @JavascriptInterface
    public void dismiss(String id) {
        if (!valid(id)) return;
        manager(activity).cancel(id.hashCode());
        synchronized (Notifier.class) {
            if (!stored(activity).contains("held." + id)) return;
            stored(activity).edit().remove("held." + id).commit();
            arm(activity);
        }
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
        channels(context);
        PendingIntent open = PendingIntent.getActivity(context, id.hashCode(),
                new Intent(context, HomeActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP)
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

    /**
     * Created when the app opens, so that they can be adjusted before the first notice. For a channel that
     * already exists Android only takes the new name and keeps every choice of the player.
     */
    private static void channels(Context context) {
        Context words = localized(context);
        List<NotificationChannel> channels = new ArrayList<>();
        for (String category : CATEGORIES)
            channels.add(new NotificationChannel(category, words.getString(channelName(category)),
                    "study".equals(category) || "match".equals(category)
                            ? NotificationManager.IMPORTANCE_HIGH : NotificationManager.IMPORTANCE_DEFAULT));
        manager(context).createNotificationChannels(channels);
    }

    /** The language chosen in the app, which can differ from the phone's. */
    static Context localized(Context context) {
        String language = context.getSharedPreferences("lance-interface", Context.MODE_PRIVATE).getString("language", "pt-BR");
        Configuration local = new Configuration();
        local.setLocale(Locale.forLanguageTag(language));
        return context.createConfigurationContext(local);
    }

    /** The language changed: the channel names follow. */
    static void renamed(Context context) {
        channels(context);
        DaysWidget.refresh(context);
        AdminWidget.refresh(context);
        PuzzleWidget.refresh(context);
        CallWidget.refresh(context);
    }

    /** The new version is installed: its notice has nothing left to say. */
    static void updated(Context context) {
        manager(context).cancel("update".hashCode());
        stored(context).edit().remove("held.update").commit();
    }

    private static int channelName(String category) {
        switch (category) {
            case "invite": return R.string.notice_invite;
            case "match": return R.string.notice_match;
            case "tournament": return R.string.notice_tournament;
            case "follow": return R.string.notice_follow;
            case "study": return R.string.notice_study;
            case "review": return R.string.notice_review;
            default: return R.string.notice_update;
        }
    }

    private static NotificationManager manager(Context context) {
        return (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
    }

    private static SharedPreferences stored(Context context) {
        return context.getSharedPreferences("lance-reminder", Context.MODE_PRIVATE);
    }

    private static String clip(String text, int limit) {
        if (text == null) return "";
        return text.length() > limit ? text.substring(0, limit) : text;
    }
}
