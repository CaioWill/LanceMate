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
import android.view.View;
import android.widget.RemoteViews;

import java.util.Date;

import org.json.JSONException;
import org.json.JSONObject;

/**
 * The Administration on the home screen: quantities only, of the areas this person may see. Never a name, a message or
 * an address: anything that is not a number is refused here. The page writes them when the Administration is open; with
 * the app closed they stay as they were read, so the moment of the reading is always there, and one day after the code
 * of the authenticator they go away. The widget holds no key of the account and asks the network for nothing.
 */
public final class AdminWidget extends AppWidgetProvider {
    private static final String[] NAMES = {"content", "ideas", "seals", "money"};
    private static final int[] ROWS = {R.id.row0, R.id.row1, R.id.row2, R.id.row3};
    private static final int[] VALUES = {R.id.value0, R.id.value1, R.id.value2, R.id.value3};
    private static final int[] LABELS = {R.id.label0, R.id.label1, R.id.label2, R.id.label3};
    private static final int[] ICONS = {R.id.icon0, R.id.icon1, R.id.icon2, R.id.icon3};
    private static final int[] ART = {R.drawable.widget_icon_reports, R.drawable.widget_icon_ideas,
            R.drawable.widget_icon_seals, R.drawable.widget_icon_support};
    private static final int[] WORDS = {R.string.widget_admin_content, R.string.widget_admin_ideas, R.string.widget_admin_seals, R.string.widget_admin_money};

    /** From the page: {"user":id,"confirmed":ms,"content":n,"ideas":n,"seals":n,"money":cents}. An area the person may not see
        does not come. {"user":id,"offline":true} only says that the last try did not reach the server. */
    static boolean write(Context context, String json) {
        try {
            JSONObject told = new JSONObject(json);
            String user = told.getString("user");
            if (!user.matches("[0-9a-fA-F-]{36}")) return false;
            if (told.optBoolean("offline")) {
                SharedPreferences saved = stored(context);
                if (!user.equals(saved.getString("user", ""))) return false;
                saved.edit().putBoolean("offline", true).apply();
                refresh(context);
                return true;
            }
            long now = System.currentTimeMillis(), until = AdminPlan.until(now, told.optLong("confirmed", 0));
            if (until == 0) return false;
            SharedPreferences.Editor edit = stored(context).edit().clear().putString("user", user).putLong("at", now).putLong("until", until);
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
        // Drawn again when the day of the code ends, also with the app closed: old numbers must really go away.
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
        long now = System.currentTimeMillis(), at = saved.getLong("at", 0);
        boolean fresh = AdminPlan.shows(now, at, saved.getLong("until", 0));
        // Over: the numbers do not stay on the device either.
        if (!fresh && saved.contains("at") && now >= at) saved.edit().clear().apply();
        int width = DaysWidget.width(context, options), height = DaysWidget.height(context, options);
        int available = 0;
        for (String key : NAMES) if (fresh && saved.contains(key)) available++;
        boolean grid = width >= 264 && height >= 152 && available >= 2;
        RemoteViews view = new RemoteViews(context.getPackageName(),
                grid ? R.layout.widget_admin_grid : R.layout.widget_admin);
        if (grid) view.setViewVisibility(R.id.pair1, available > 2 ? View.VISIBLE : View.GONE);
        view.setImageViewResource(R.id.adminShield, CallWidget.face(CallWidget.companion(context)));
        view.setViewVisibility(R.id.adminShield, height >= 106 ? View.VISIBLE : View.GONE);
        StringBuilder spoken = new StringBuilder(words.getString(R.string.widget_admin_name)).append(". ");
        int shown = 0;
        // Reset every slot before re-use, even if the host keeps the same view after a change of account.
        for (int i = 0; i < ROWS.length; i++) {
            view.setViewVisibility(ROWS[i], View.GONE);
            view.setTextViewText(VALUES[i], "");
            view.setTextViewText(LABELS[i], "");
        }
        for (int i = 0; fresh && i < NAMES.length; i++) {
            if (!saved.contains(NAMES[i])) continue;
            // Pack the grid. In a list the last row reserves extra width for the currency.
            int slot = grid ? shown : i;
            long number = saved.getLong(NAMES[i], 0);
            boolean money = "money".equals(NAMES[i]);
            String value = money ? AdminMoney.reais(number) : number > 999 ? "999+" : String.valueOf(number);
            String title = words.getString(WORDS[i]);
            boolean flag = i == 0 && number > 0;
            view.setViewVisibility(ROWS[slot], View.VISIBLE);
            view.setTextViewText(VALUES[slot], money && number >= 100_000_000_000_000L ? "R$ 999.999.999.999+" : value);
            view.setTextViewText(LABELS[slot], title);
            view.setImageViewResource(ICONS[slot], ART[i]);
            view.setViewVisibility(ICONS[slot], grid || width >= 223 && height >= 120 ? View.VISIBLE : View.GONE);
            view.setTextColor(VALUES[slot], context.getColor(flag ? R.color.widget_warm :
                    number == 0 ? R.color.widget_muted : R.color.widget_accent));
            if (grid) view.setInt(ROWS[slot], "setBackgroundResource", flag ? R.drawable.widget_alert
                    : money ? R.drawable.widget_badge : R.drawable.widget_tile);
            spoken.append(title).append(": ").append(value).append(". ");
            shown++;
        }
        String foot = shown == 0 ? words.getString(R.string.widget_admin_empty)
                : words.getString(saved.getBoolean("offline", false) ? R.string.widget_admin_offline : R.string.widget_admin_read,
                        DateFormat.getTimeFormat(context).format(new Date(at)));
        view.setTextViewText(R.id.title, words.getString(R.string.widget_admin_name));
        view.setTextViewText(R.id.foot, foot);
        view.setContentDescription(R.id.widget, spoken.append(foot));
        view.setOnClickPendingIntent(R.id.widget, DaysWidget.open(context, "widgetadmin"));
        return view;
    }

    /** The end of the day of the code, when it comes before the given moment. */
    static long nextChange(Context context, long otherwise) {
        long until = stored(context).getLong("until", 0);
        return until > System.currentTimeMillis() ? Math.min(until, otherwise) : otherwise;
    }

    private static SharedPreferences stored(Context context) {
        return context.getSharedPreferences("lance-widget-admin", Context.MODE_PRIVATE);
    }
}
