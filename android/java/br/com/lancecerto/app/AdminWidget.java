/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.text.format.DateFormat;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;

import java.util.Date;

import org.json.JSONException;
import org.json.JSONObject;

/**
 * The Administration on the home screen: quantities only, of the areas this person may see. Never a name, a message or
 * an address: anything that is not a number is refused here. The page writes them when the Administration is open; with
 * the app closed they stay as they were read, so the moment of the reading is always there, and after a week they go away.
 */
public final class AdminWidget extends AppWidgetProvider {
    private static final long DAY = 86400000L, KEPT = 7 * DAY;
    private static final String[] NAMES = {"content", "ideas", "seals", "money"};
    private static final int[] ROWS = {R.id.row0, R.id.row1, R.id.row2, R.id.row3};
    private static final int[] VALUES = {R.id.value0, R.id.value1, R.id.value2, R.id.value3};
    private static final int[] LABELS = {R.id.label0, R.id.label1, R.id.label2, R.id.label3};
    private static final int[] WORDS = {R.string.widget_admin_content, R.string.widget_admin_ideas, R.string.widget_admin_seals, R.string.widget_admin_money};

    /** From the page: {"user":id,"content":n,"ideas":n,"seals":n,"money":cents}. An area the person may not see does not come. */
    static boolean write(Context context, String json) {
        try {
            JSONObject told = new JSONObject(json);
            String user = told.getString("user");
            if (!user.matches("[0-9a-fA-F-]{36}")) return false;
            SharedPreferences.Editor edit = stored(context).edit().clear().putString("user", user).putLong("at", System.currentTimeMillis());
            for (String name : NAMES) {
                if (!told.has(name)) continue;
                Object value = told.get(name);
                if (!(value instanceof Integer || value instanceof Long) || ((Number) value).longValue() < 0) return false;
                edit.putLong(name, ((Number) value).longValue());
            }
            edit.apply();
            refresh(context);
            return true;
        } catch (JSONException wrong) {
            return false;
        }
    }

    /** Who is signed in and may open the Administration, or nobody. The numbers of anybody else go away at once, and
        without a member of the team the widget leaves the home screen and the list of widgets. */
    static void keepFor(Context context, String user) {
        boolean team = user != null && user.matches("[0-9a-fA-F-]{36}");
        SharedPreferences saved = stored(context);
        if (saved.contains("user") && !(team && user.equals(saved.getString("user", "")))) {
            saved.edit().clear().commit();
            refresh(context);
        }
        int wanted = team ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED : PackageManager.COMPONENT_ENABLED_STATE_DEFAULT;
        ComponentName widget = new ComponentName(context, AdminWidget.class);
        PackageManager packages = context.getPackageManager();
        if (packages.getComponentEnabledSetting(widget) != wanted)
            packages.setComponentEnabledSetting(widget, wanted, PackageManager.DONT_KILL_APP);
    }

    static void refresh(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        if (manager == null) return;
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, AdminWidget.class));
        for (int id : ids) manager.updateAppWidget(id, draw(context, manager.getAppWidgetOptions(id)));
        // Drawn again every day, also with the app closed: old numbers must really go away.
        DaysWidget.midnight(context, AdminWidget.class, ids.length > 0);
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        refresh(context);
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        if (DaysWidget.MIDNIGHT.equals(intent.getAction())) refresh(context);
        else super.onReceive(context, intent);
    }

    @Override
    public void onDisabled(Context context) {
        DaysWidget.midnight(context, AdminWidget.class, false);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager, int id, Bundle options) {
        manager.updateAppWidget(id, draw(context, options));
    }

    private static RemoteViews draw(Context context, Bundle options) {
        SharedPreferences saved = stored(context);
        Context words = Notifier.localized(context);
        if (saved.contains("at") && System.currentTimeMillis() - saved.getLong("at", 0) >= KEPT) saved.edit().clear().apply();
        long now = System.currentTimeMillis(), at = saved.getLong("at", 0);
        boolean fresh = at > 0 && now - at < KEPT;
        RemoteViews view = new RemoteViews(context.getPackageName(), R.layout.widget_admin);
        StringBuilder spoken = new StringBuilder(words.getString(R.string.widget_admin_name)).append(". ");
        int shown = 0;
        for (int i = 0; i < NAMES.length; i++) {
            boolean has = fresh && saved.contains(NAMES[i]);
            view.setViewVisibility(ROWS[i], has ? View.VISIBLE : View.GONE);
            if (!has) continue;
            long number = saved.getLong(NAMES[i], 0);
            String value = "money".equals(NAMES[i]) ? AdminMoney.reais(number) : number > 999 ? "999+" : String.valueOf(number);
            view.setTextViewText(VALUES[i], value);
            view.setTextViewText(LABELS[i], words.getString(WORDS[i]));
            spoken.append(words.getString(WORDS[i])).append(": ").append(value).append(". ");
            shown++;
        }
        String foot = shown == 0 ? words.getString(R.string.widget_admin_empty)
                : words.getString(R.string.widget_admin_read, now - at < DAY && now >= at ? DateFormat.getTimeFormat(context).format(new Date(at))
                        : DateFormat.getDateFormat(words).format(new Date(at)));
        // Every line has its share of the height: large letters grow while they fit, and no number is cut.
        float letter = context.getResources().getConfiguration().fontScale, share = (DaysWidget.height(context, options) - 24) / (shown + 2) / 1.45f;
        for (int i = 0; i < NAMES.length; i++) {
            view.setTextViewTextSize(LABELS[i], TypedValue.COMPLEX_UNIT_DIP, Math.min(14 * letter, share));
            view.setTextViewTextSize(VALUES[i], TypedValue.COMPLEX_UNIT_DIP, Math.min(16 * letter, share));
        }
        view.setTextViewTextSize(R.id.title, TypedValue.COMPLEX_UNIT_DIP, Math.min(13 * letter, share));
        view.setTextViewTextSize(R.id.foot, TypedValue.COMPLEX_UNIT_DIP, Math.min(12 * letter, share));
        view.setTextViewText(R.id.title, words.getString(R.string.widget_admin_name));
        view.setTextViewText(R.id.foot, foot);
        view.setContentDescription(R.id.widget, spoken.append(foot));
        view.setOnClickPendingIntent(R.id.widget, DaysWidget.open(context, "widgetadmin"));
        return view;
    }

    private static SharedPreferences stored(Context context) {
        return context.getSharedPreferences("lance-widget-admin", Context.MODE_PRIVATE);
    }
}
