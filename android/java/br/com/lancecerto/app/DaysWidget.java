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
import android.widget.RemoteViews;

import java.time.LocalDate;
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
    private static final int[] WEEK = {R.id.day0, R.id.day1, R.id.day2, R.id.day3, R.id.day4, R.id.day5, R.id.day6};

    /** From the page: {"last":day,"run":n,"best":n,"week":bits,"next":"text"}. Anything else is refused. */
    static boolean write(Context context, String json) {
        try {
            JSONObject told = new JSONObject(json);
            long last = told.getLong("last");
            int run = told.getInt("run"), best = told.getInt("best"), week = told.getInt("week");
            String next = told.optString("next", "");
            if (last < -1 || last > 100000 || run < 0 || run > 100000 || best < 0 || best > 100000 || week < 0 || week > 127) return false;
            stored(context).edit().putLong("last", last).putInt("run", run).putInt("best", best).putInt("week", week)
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

    /** Once a day, a little after midnight, when the phone is awake anyway, even with power saving on. */
    static void midnight(Context context, Class<?> widget, boolean wanted) {
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        PendingIntent alarm = PendingIntent.getBroadcast(context, 3, new Intent(context, widget).setAction(MIDNIGHT),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        if (!wanted) {
            alarms.cancel(alarm);
            return;
        }
        ZoneId zone = ZoneId.systemDefault();
        alarms.setAndAllowWhileIdle(AlarmManager.RTC, LocalDate.now(zone).plusDays(1).atStartOfDay(zone).toInstant().toEpochMilli() + 5000, alarm);
    }

    private static RemoteViews draw(Context context, Bundle options) {
        SharedPreferences saved = stored(context);
        DaysPlan plan = new DaysPlan(LocalDate.now().toEpochDay(), saved.getLong("last", -1), saved.getInt("run", 0),
                saved.getInt("best", 0), saved.getInt("week", 0));
        Context words = Notifier.localized(context);
        boolean wide = options != null && options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0) >= WIDE;
        RemoteViews view = new RemoteViews(context.getPackageName(), wide ? R.layout.widget_days_wide : R.layout.widget_days);
        String label = words.getResources().getQuantityString(R.plurals.widget_days_row, plan.run == 0 ? 2 : plan.run); // "0 dias", never "0 dia"
        String best = plan.best == 0 ? "" : words.getResources().getQuantityString(R.plurals.widget_days_best, plan.best, plan.best);
        String state = plan.run > 0 ? words.getString(plan.today ? R.string.widget_days_done : R.string.widget_days_open)
                : plan.best > 0 ? words.getString(R.string.widget_days_again) : words.getString(R.string.widget_days_start);
        view.setTextViewText(R.id.number, String.valueOf(plan.run));
        view.setTextViewText(R.id.label, label);
        view.setTextViewText(R.id.state, state);
        String next = saved.getString("next", "");
        // What does not fit goes away whole, the least useful first; nothing is cut in the middle. All in dp.
        float letter = context.getResources().getConfiguration().fontScale;
        int height = height(context, options), used = Math.round(wide ? 12 + 37.5f * letter : 28 + 30.5f * letter);
        boolean week = wide && used + 24 <= height;
        if (week) used += 24;
        boolean step = week && !next.isEmpty() && used + 17.5f * letter <= height;
        if (step) used += Math.round(17.5f * letter);
        view.setViewVisibility(R.id.state, used + (wide ? 12 + 17.5f * letter : 29 * letter) <= height ? View.VISIBLE : View.GONE);
        if (wide) {
            // With large letters the words need the room of the button; touching anywhere does the same.
            boolean large = letter > 1.25f && options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0) < 400;
            view.setViewVisibility(R.id.side, large ? View.GONE : View.VISIBLE);
            view.setViewVisibility(R.id.week, week ? View.VISIBLE : View.GONE);
            for (int i = 0; i < 7; i++) view.setImageViewResource(WEEK[i],
                    plan.week[i] ? R.drawable.widget_day_done : i == 6 ? R.drawable.widget_day_today : R.drawable.widget_day);
            view.setTextViewText(R.id.best, best);
            view.setViewVisibility(R.id.best, best.isEmpty() || height < 58 + 15 * letter ? View.GONE : View.VISIBLE);
            view.setTextViewText(R.id.next, next);
            view.setViewVisibility(R.id.next, step ? View.VISIBLE : View.GONE);
            view.setTextViewText(R.id.go, words.getString(R.string.widget_go));
        }
        view.setContentDescription(R.id.widget, plan.run + " " + label + ". " + state + (best.isEmpty() ? "" : " " + best) + (next.isEmpty() ? "" : " " + next));
        view.setOnClickPendingIntent(R.id.widget, open(context, "widgetgo"));
        return view;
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
                new Intent(context, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP)
                        .putExtra(Notifier.NOTICE_EXTRA, what),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static SharedPreferences stored(Context context) {
        return context.getSharedPreferences("lance-widget-days", Context.MODE_PRIVATE);
    }
}
