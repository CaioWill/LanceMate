/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.util.TypedValue;
import android.widget.RemoteViews;

import java.time.ZonedDateTime;
import java.time.ZoneId;

import org.json.JSONException;
import org.json.JSONObject;

/**
 * The days in a row on the home screen. It only draws what the page wrote; it opens no page and uses no network.
 * It is drawn again when the page writes and once after midnight, without waking the phone.
 */
public final class DaysWidget extends AppWidgetProvider {
    static final String MIDNIGHT = "br.com.lancecerto.MIDNIGHT";
    private static final int WIDE = 260;
    private static final int SCENE_WIDE = 300, SCENE_TALL = 140; // from here on there is room for the scene, more with larger letters
    private static final long PARTY = 15 * 60_000; // how long the lesson just done is celebrated
    private static final int[] WEEK = {R.id.day0, R.id.day1, R.id.day2, R.id.day3, R.id.day4, R.id.day5, R.id.day6};

    /** From the page: {"last":day,"run":n,"best":n,"week":bits,"since":day,"next":"text"}. Anything else is refused. */
    static boolean write(Context context, String json) {
        try {
            JSONObject told = new JSONObject(json);
            long last = told.getLong("last");
            int run = told.getInt("run"), best = told.getInt("best"), week = told.getInt("week");
            String next = told.optString("next", "");
            long since = told.optLong("since", -1);
            if (last < -1 || last > 100000 || run < 0 || run > 100000 || best < 0 || best > 100000 || week < 0 || week > 127) return false;
            long today = ZonedDateTime.now().toLocalDate().toEpochDay();
            // The lesson of today has just arrived: the scene celebrates it for a while.
            if (last == today && stored(context).getLong("last", -1) != today)
                stored(context).edit().putLong("party", System.currentTimeMillis() + PARTY).apply();
            stored(context).edit().putLong("since", since < -1 || since > 100000 ? -1 : since).putLong("last", last).putInt("run", run).putInt("best", best).putInt("week", week)
                    .putString("next", next.length() > 90 ? next.substring(0, 89) + "…" : next).apply();
            refresh(context);
            return true;
        } catch (JSONException | ClassCastException wrong) {
            return false;
        }
    }

    static void refresh(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        if (manager == null) return;
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, DaysWidget.class));
        for (int id : ids) manager.updateAppWidget(id, draw(context, manager.getAppWidgetOptions(id)));
        midnight(context, DaysWidget.class, ids.length > 0);
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        refresh(context);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager, int id, Bundle options) {
        manager.updateAppWidget(id, draw(context, options));
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        if (MIDNIGHT.equals(intent.getAction())) refresh(context);
        else super.onReceive(context, intent);
    }

    @Override
    public void onDisabled(Context context) {
        midnight(context, DaysWidget.class, false);
    }

    /** Other widgets only need midnight. Days also changes its expression in the evening. */
    static void midnight(Context context, Class<?> widget, boolean wanted) {
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        PendingIntent alarm = PendingIntent.getBroadcast(context, 3, new Intent(context, widget).setAction(MIDNIGHT),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        if (!wanted) {
            alarms.cancel(alarm);
            return;
        }
        ZonedDateTime now = ZonedDateTime.now(ZoneId.systemDefault());
        ZonedDateTime next = widget == DaysWidget.class ? plan(context, now).nextChange(now)
                : now.toLocalDate().plusDays(1).atStartOfDay(now.getZone()).plusSeconds(5);
        long at = next.toInstant().toEpochMilli(), party = stored(context).getLong("party", 0);
        if (widget == DaysWidget.class && party > System.currentTimeMillis()) at = Math.min(at, party);
        if (widget == AdminWidget.class) at = AdminWidget.nextChange(context, at);
        alarms.setAndAllowWhileIdle(AlarmManager.RTC, at, alarm);
    }

    private static DaysPlan plan(Context context, ZonedDateTime now) {
        SharedPreferences saved = stored(context);
        return new DaysPlan(now.toLocalDate().toEpochDay(), saved.getLong("last", -1), saved.getInt("run", 0),
                saved.getInt("best", 0), saved.getInt("week", 0));
    }

    private static RemoteViews draw(Context context, Bundle options) {
        return drawAt(context, options, ZonedDateTime.now());
    }

    static RemoteViews drawAt(Context context, Bundle options, ZonedDateTime now) {
        SharedPreferences saved = stored(context);
        DaysPlan plan = plan(context, now);
        DaysPlan.Mood mood = plan.mood(now.getHour());
        Context words = Notifier.localized(context);
        int width = width(context, options), height = height(context, options);
        boolean wide = width >= WIDE && height >= 76;
        float font = context.getResources().getConfiguration().fontScale;
        if (width >= SCENE_WIDE * Math.max(1, font) && height >= SCENE_TALL * Math.max(1, font)) return scene(context, plan, now);
        RemoteViews view = new RemoteViews(context.getPackageName(), wide ? R.layout.widget_days_wide : R.layout.widget_days);
        String label = words.getResources().getQuantityString(R.plurals.widget_days_row, plan.run == 0 ? 2 : plan.run); // "0 dias", never "0 dia"
        String best = plan.best == 0 ? "" : words.getResources().getQuantityString(R.plurals.widget_days_best, plan.best, plan.best);
        int message, expression;
        String companion = CallWidget.companion(context);
        switch (mood) {
            case DONE: message = R.string.widget_days_done; expression = crown(companion); break;
            case OPEN: message = R.string.widget_days_open; expression = R.drawable.friend_open; break;
            case EVENING: message = R.string.widget_days_evening; expression = R.drawable.friend_evening; break;
            case LATE: message = R.string.widget_days_late; expression = R.drawable.friend_late; break;
            case RETURN: message = R.string.widget_days_again; expression = R.drawable.friend_return; break;
            default: message = R.string.widget_days_start; expression = R.drawable.friend_start;
        }
        String state = words.getString(message);
        boolean notice = mood == DaysPlan.Mood.EVENING || mood == DaysPlan.Mood.LATE;
        boolean tiny = !wide && height < 84;
        view.setTextViewText(R.id.number, String.valueOf(plan.run));
        view.setTextViewText(R.id.label, tiny && notice
                ? words.getResources().getQuantityString(R.plurals.widget_days_short, plan.run) : label);
        view.setTextViewText(R.id.state, state);
        int ink = context.getColor(notice ? R.color.widget_warm : R.color.widget_accent);
        view.setInt(R.id.widget, "setBackgroundResource", notice ? R.drawable.widget_dusk : R.drawable.widget_back);
        view.setTextColor(R.id.number, ink);
        view.setTextColor(R.id.label, notice && tiny ? ink : context.getColor(R.color.widget_text));
        view.setTextColor(R.id.state, notice ? ink : context.getColor(R.color.widget_muted));
        String next = saved.getString("next", "");
        int friend = CallWidget.mini(companion);
        boolean move = !CallWidget.still(context);
        view.setViewVisibility(R.id.leap, move ? View.VISIBLE : View.GONE);
        view.setViewVisibility(R.id.quiet, move ? View.GONE : View.VISIBLE);
        for (int id : new int[]{R.id.doll, R.id.doll2, R.id.dollStill}) view.setImageViewResource(id, friend);
        for (int id : new int[]{R.id.mood, R.id.mood2, R.id.moodStill}) view.setImageViewResource(id, expression);
        view.setViewVisibility(R.id.state, tiny ? View.GONE : View.VISIBLE);
        if (!wide) {
            // A very small tile still needs enough room for the complete unit in three languages.
            view.setViewVisibility(R.id.portrait, width < 130 ? View.GONE : View.VISIBLE);
        } else {
            boolean side = height >= 134;
            boolean week = height >= 102;
            int room = height - 18 - (side ? 43 : 0) - (week ? 22 : 0);
            float byHeight = room * .47f;
            float byWidth = (width - 28) * .68f * .46f / (.62f * String.valueOf(plan.run).length());
            view.setTextViewTextSize(R.id.number, TypedValue.COMPLEX_UNIT_DIP, Math.min(42 * font, Math.min(byHeight, byWidth)));
            view.setViewVisibility(R.id.side, side ? View.VISIBLE : View.GONE);
            view.setViewVisibility(R.id.week, week ? View.VISIBLE : View.GONE);
            for (int i = 0; i < 7; i++) view.setImageViewResource(WEEK[i],
                    plan.week[i] ? R.drawable.widget_day_done : i == 6 ? R.drawable.widget_day_today : R.drawable.widget_day);
            view.setTextViewText(R.id.best, best);
            view.setViewVisibility(R.id.best, best.isEmpty() ? View.GONE : View.VISIBLE);
            view.setTextViewText(R.id.next, next);
            view.setViewVisibility(R.id.next, next.isEmpty() ? View.GONE : View.VISIBLE);
            view.setTextViewText(R.id.go, words.getString(notice ? R.string.widget_days_act : R.string.widget_go));
        }
        view.setContentDescription(R.id.widget, plan.run + " " + label + ". " + state + (best.isEmpty() ? "" : " " + best) + (next.isEmpty() ? "" : " " + next));
        view.setOnClickPendingIntent(R.id.widget, open(context, "widgetgo"));
        return view;
    }

    private static final int[] DAYS = {R.id.scene_day0, R.id.scene_day1, R.id.scene_day2, R.id.scene_day3, R.id.scene_day4, R.id.scene_day5, R.id.scene_day6};
    private static final int[] LETTERS = {R.id.scene_name0, R.id.scene_name1, R.id.scene_name2, R.id.scene_name3, R.id.scene_name4, R.id.scene_name5, R.id.scene_name6};
    private static final int[] FRAMES = {
            R.id.frame0, R.id.frame1, R.id.frame2, R.id.frame3, R.id.frame4, R.id.frame5, R.id.frame6, R.id.frame7, R.id.frame8, R.id.frame9,
            R.id.frame10, R.id.frame11, R.id.frame12, R.id.frame13, R.id.frame14, R.id.frame15, R.id.frame16, R.id.frame17, R.id.frame18, R.id.frame19,
            R.id.frame20, R.id.frame21, R.id.frame22, R.id.frame23, R.id.frame24, R.id.frame25, R.id.frame26, R.id.frame27, R.id.frame28, R.id.frame29,
            R.id.frame30, R.id.frame31, R.id.frame32, R.id.frame33, R.id.frame34, R.id.frame35, R.id.frame36, R.id.frame37, R.id.frame38, R.id.frame39};

    /** The large widget: the scene of the chosen person, moving, with the words and the week as real text over it. */
    private static RemoteViews scene(Context context, DaysPlan plan, ZonedDateTime now) {
        SharedPreferences saved = stored(context);
        Context words = Notifier.localized(context);
        String person = CallWidget.companion(context);
        DaysPlan.Mood mood = plan.mood(now.getHour());
        int hour = now.getHour();
        boolean chess = person.equals("kai") || person.equals("clari") || person.equals("diego");
        boolean lost = mood == DaysPlan.Mood.RETURN && plan.missed;
        String picture = plan.today ? "done" : lost ? "lost" : hour >= 22 ? "night" : hour >= 19 ? "evening" : "day";
        int title;
        switch (mood) {
            case DONE: title = R.string.widget_scene_done; break;
            case OPEN: title = R.string.widget_scene_open; break;
            case EVENING: title = R.string.widget_scene_evening; break;
            case LATE: title = R.string.widget_scene_late; break;
            case RETURN: title = lost ? R.string.widget_scene_lost : R.string.widget_scene_again; break;
            default: title = R.string.widget_days_start;
        }
        String activity = saved.getString("next", "");
        if (activity.isEmpty()) activity = words.getString(mood == DaysPlan.Mood.START
                ? chess ? R.string.widget_scene_first_moves : R.string.widget_scene_first_words : practice(person));
        String label = words.getResources().getQuantityString(R.plurals.widget_days_row, plan.run == 0 ? 2 : plan.run);

        RemoteViews view = new RemoteViews(context.getPackageName(), R.layout.widget_days_scene);
        view.setTextViewText(R.id.number, String.valueOf(plan.run));
        view.setTextViewText(R.id.label, label);
        view.setTextViewText(R.id.state, words.getString(title));
        view.setTextColor(R.id.state, context.getColor(mood == DaysPlan.Mood.EVENING || mood == DaysPlan.Mood.LATE
                ? R.color.widget_scene_warm : R.color.widget_scene_text));
        view.setTextViewText(R.id.next, activity);
        view.setImageViewResource(R.id.sign, art(context, person, "sign"));
        view.setImageViewResource(R.id.still, art(context, person, picture + "_0"));

        boolean party = plan.today && saved.getLong("party", 0) > now.toInstant().toEpochMilli();
        boolean move = !CallWidget.still(context);
        view.setViewVisibility(R.id.motion, move ? View.VISIBLE : View.GONE);
        if (move) for (int i = 0; i < FRAMES.length; i++)
            view.setImageViewResource(FRAMES[i], art(context, person, party ? celebration(i) : picture + "_" + calm(i)));

        DaysPlan.Day[] week = DaysPlan.calendar(now.toLocalDate().toEpochDay(), saved.getLong("last", -1),
                saved.getInt("week", 0), saved.getLong("since", -1));
        String[] names = words.getResources().getStringArray(R.array.widget_week);
        int today = now.getDayOfWeek().getValue() - 1;
        for (int i = 0; i < 7; i++) {
            view.setImageViewResource(DAYS[i], art(context, person, week[i].name().toLowerCase(java.util.Locale.ROOT)));
            view.setTextViewText(LETTERS[i], names[i]);
            view.setTextColor(LETTERS[i], context.getColor(i == today ? R.color.widget_scene_warm : R.color.widget_scene_muted));
        }
        view.setContentDescription(R.id.widget, plan.run + " " + label + ". " + words.getString(title) + ". " + activity);
        view.setOnClickPendingIntent(R.id.widget, open(context, "widgetgo"));
        return view;
    }

    /** One turn of four seconds: eleven moments there and back, twice, and the eyes close once, in the second time. */
    static String calm(int i) {
        if (i >= 25 && i <= 27) return "b" + (i - 25);
        int step = i % 20;
        return String.valueOf(step <= 10 ? step : 20 - step);
    }

    /** After a lesson: the celebration, each moment twice, and a short rest before it starts again. */
    private static String celebration(int i) {
        return i < 32 ? "go_" + i / 2 : "done_" + (i < 36 ? i - 32 : 39 - i);
    }

    private static int art(Context context, String person, String picture) {
        return context.getResources().getIdentifier("scene_" + person + "_" + picture, "drawable", context.getPackageName());
    }

    private static int practice(String person) {
        switch (person) {
            case "finn": return R.string.widget_scene_finn;
            case "kai": return R.string.widget_scene_kai;
            case "zoe": return R.string.widget_scene_zoe;
            case "diego": return R.string.widget_scene_diego;
            case "maya": return R.string.widget_scene_maya;
            default: return R.string.widget_scene_clari;
        }
    }

    /** The crown sits on the hair, so each person has a finished-day face of their own. */
    static int crown(String person) {
        switch (person) {
            case "kai": return R.drawable.friend_done_kai;
            case "zoe": return R.drawable.friend_done_zoe;
            case "finn": return R.drawable.friend_done_finn;
            case "clari": return R.drawable.friend_done_clari;
            case "diego": return R.drawable.friend_done_diego;
            default: return R.drawable.friend_done_maya;
        }
    }

    /** The other way round: standing it is the narrowest, lying down the widest. */
    static int width(Context context, Bundle options) {
        android.content.res.Configuration now = context.getResources().getConfiguration();
        int width = options == null ? 0 : options.getInt(now.orientation == android.content.res.Configuration.ORIENTATION_LANDSCAPE
                ? AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH : AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0);
        return width == 0 ? 150 : width;
    }

    /** Standing, a phone gives the tallest height; lying down, the shortest. */
    static int height(Context context, Bundle options) {
        android.content.res.Configuration now = context.getResources().getConfiguration();
        int height = options == null ? 0 : options.getInt(now.orientation == android.content.res.Configuration.ORIENTATION_LANDSCAPE
                ? AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT : AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
        return height == 0 ? 110 : height;
    }

    /** The same road as a tapped notice: the page decides the screen, and asks first when a game is open. */
    static PendingIntent open(Context context, String what) {
        return PendingIntent.getActivity(context, what.hashCode(),
                new Intent(context, HomeActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP)
                        .putExtra(Notifier.NOTICE_EXTRA, what),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static SharedPreferences stored(Context context) {
        return context.getSharedPreferences("lance-widget-days", Context.MODE_PRIVATE);
    }
}
