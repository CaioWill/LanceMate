/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Paint;
import android.graphics.Rect;
import android.graphics.Typeface;
import android.os.Bundle;
import android.provider.Settings;
import android.util.DisplayMetrics;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;

/**
 * One person of the English call on the home screen. The face is a picture that comes with the app, with a blink and a soft
 * smile over it. The launcher turns them by itself while it is on the screen (ViewFlipper): no alarm, no service, and the app stays asleep. The tap only opens the screen of that person; the call starts with another tap, inside the app.
 */
public final class CallWidget extends AppWidgetProvider {
    /** Only where the call can exist. A phone that cannot call does not see it in the list of widgets. */
    static void offer(Context context, boolean able) {
        int wanted = able ? PackageManager.COMPONENT_ENABLED_STATE_DEFAULT : PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
        ComponentName widget = new ComponentName(context, CallWidget.class);
        PackageManager packages = context.getPackageManager();
        if (packages.getComponentEnabledSetting(widget) != wanted)
            packages.setComponentEnabledSetting(widget, wanted, PackageManager.DONT_KILL_APP);
    }

    static String person(Context context, int id) {
        String saved = chosen(context, id);
        return saved.isEmpty() ? companion(context) : CallPlan.known(saved);
    }

    private static final String COMPANION = "companion";

    // Preserve old individual call shortcuts until the first explicit shared selection.
    static String chosen(Context context, int id) {
        SharedPreferences prefs = stored(context);
        return prefs.getString(COMPANION, prefs.getString(String.valueOf(id), ""));
    }

    static String companion(Context context) {
        SharedPreferences prefs = stored(context);
        if (prefs.contains(COMPANION)) return CallPlan.known(prefs.getString(COMPANION, ""));
        return CallPlan.first(prefs.getAll());
    }

    static void choose(Context context, String person) {
        if (!CallPlan.PEOPLE.contains(person)) return;
        stored(context).edit().putString(COMPANION, person).apply();
        refresh(context);
        DaysWidget.refresh(context);
        AdminWidget.refresh(context);
    }

    static int mini(String person) {
        switch (person) {
            case "kai": return R.drawable.friend_kai;
            case "zoe": return R.drawable.friend_zoe;
            case "finn": return R.drawable.friend_finn;
            case "clari": return R.drawable.friend_clari;
            case "diego": return R.drawable.friend_diego;
            default: return R.drawable.friend_maya;
        }
    }

    static void refresh(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        if (manager == null) return;
        for (int id : manager.getAppWidgetIds(new ComponentName(context, CallWidget.class)))
            manager.updateAppWidget(id, draw(context, id, manager.getAppWidgetOptions(id)));
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        refresh(context);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager, int id, Bundle options) {
        manager.updateAppWidget(id, draw(context, id, options));
    }

    @Override
    public void onDeleted(Context context, int[] ids) {
        SharedPreferences.Editor edit = stored(context).edit();
        for (int id : ids) edit.remove(String.valueOf(id));
        edit.apply();
    }

    static int face(String person) {
        switch (person) {
            case "kai": return R.drawable.call_kai;
            case "zoe": return R.drawable.call_zoe;
            case "finn": return R.drawable.call_finn;
            case "clari": return R.drawable.call_clari;
            case "diego": return R.drawable.call_diego;
            default: return R.drawable.call_maya;
        }
    }

    private static int blink(String person) {
        switch (person) {
            case "kai": return R.drawable.call_kai_blink;
            case "zoe": return R.drawable.call_zoe_blink;
            case "finn": return R.drawable.call_finn_blink;
            case "clari": return R.drawable.call_clari_blink;
            case "diego": return R.drawable.call_diego_blink;
            default: return R.drawable.call_maya_blink;
        }
    }

    private static int smile(String person) {
        switch (person) {
            case "kai": return R.drawable.call_kai_smile;
            case "zoe": return R.drawable.call_zoe_smile;
            case "finn": return R.drawable.call_finn_smile;
            case "clari": return R.drawable.call_clari_smile;
            case "diego": return R.drawable.call_diego_smile;
            default: return R.drawable.call_maya_smile;
        }
    }

    /** Who asked Android for no animations gets the still picture. */
    static boolean still(Context context) {
        return !android.animation.ValueAnimator.areAnimatorsEnabled()
                || Settings.Global.getFloat(context.getContentResolver(), Settings.Global.ANIMATOR_DURATION_SCALE, 1) == 0
                || Settings.Global.getFloat(context.getContentResolver(), Settings.Global.WINDOW_ANIMATION_SCALE, 1) == 0;
    }

    /** The plain colour of the drawing, which goes on to the edges of the widget. */
    static int back(String person) {
        switch (person) {
            case "kai": return R.color.call_kai;
            case "zoe": return R.color.call_zoe;
            case "finn": return R.color.call_finn;
            case "clari": return R.color.call_clari;
            case "diego": return R.color.call_diego;
            default: return R.color.call_maya;
        }
    }

    private static Paint pen() {
        Paint pen = new Paint();
        pen.setTypeface(Typeface.DEFAULT_BOLD);
        pen.setTextSize(200); // measured small, each letter would be rounded
        return pen;
    }

    private static float wide(String text, float size) {
        return pen().measureText(text) * size / 200;
    }

    /** The empty space over the letters of a text. */
    private static float over(String text, float size) {
        Rect ink = new Rect();
        pen().getTextBounds(text, 0, text.length(), ink);
        return (ink.top - pen().ascent()) * size / 200;
    }

    /** What a size of letter really measures, in dp: the newer Androids enlarge the big letters less than the small ones. */
    private static float letters(DisplayMetrics screen, float size) {
        return TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, size, screen) / screen.density;
    }

    /** The names are the same in every language. */
    static String name(String person) {
        return Character.toUpperCase(person.charAt(0)) + person.substring(1);
    }

    private static RemoteViews draw(Context context, int id, Bundle options) {
        Context words = Notifier.localized(context);
        String person = person(context, id), name = name(person);
        String line = words.getString(R.string.widget_call_line);
        DisplayMetrics screen = context.getResources().getDisplayMetrics();
        float letter = letters(screen, 19) / 19;
        String go = words.getString(R.string.widget_call_go);
        CallPlan plan = new CallPlan(DaysWidget.width(context, options), DaysWidget.height(context, options), letter,
                wide(name, 19 * letter) + 2, wide(line, letters(screen, 13)) + 4, wide(go, letters(screen, 14)) + 34);
        RemoteViews view = new RemoteViews(context.getPackageName(),
                plan.beside ? R.layout.widget_call_row : plan.wide ? R.layout.widget_call_wide : R.layout.widget_call);
        view.setImageViewResource(R.id.face, face(person));
        int moving = still(context) ? View.GONE : View.VISIBLE;
        view.setViewVisibility(R.id.blinks, moving);
        view.setViewVisibility(R.id.smiles, moving);
        view.setImageViewResource(R.id.smile, smile(person));
        view.setImageViewResource(R.id.blink, blink(person));
        view.setImageViewResource(R.id.blink_again, blink(person));
        // Each portrait has its own launcher timing, independent of the in-call animation.
        view.setInt(R.id.blinks, "setFlipInterval", CallPlan.blinks(person));
        view.setInt(R.id.smiles, "setFlipInterval", CallPlan.smiles(person));
        view.setInt(R.id.back, "setColorFilter", context.getColor(back(person)));
        view.setTextViewText(R.id.name, name);
        view.setTextViewTextSize(R.id.name, TypedValue.COMPLEX_UNIT_DIP, 19 * letter * plan.shrink);
        view.setTextViewText(R.id.go, go);
        view.setViewVisibility(R.id.go, plan.under || plan.beside ? View.VISIBLE : View.GONE);
        if (plan.wide && !plan.beside) {
            view.setTextViewText(R.id.line, line);
            view.setViewVisibility(R.id.line, plan.line ? View.VISIBLE : View.GONE);
        }
        // The empty strips over the first letters and under the last ones are not the same, and a button has none: even them.
        float over = over(name, 19 * letter * plan.shrink);
        float below = plan.under ? 0 : pen().descent() / 200 * (plan.line ? letters(screen, 13) : 19 * letter * plan.shrink);
        int more = Math.round((over - below) * screen.density);
        if (!plan.beside) view.setViewPadding(plan.wide ? R.id.words : R.id.widget, 0, Math.max(0, plan.wide ? -more : 0), 0, Math.max(0, more));
        view.setContentDescription(R.id.widget, words.getString(R.string.widget_call_say, name));
        view.setOnClickPendingIntent(R.id.widget, DaysWidget.open(context, CallPlan.TAP + person));
        return view;
    }

    private static SharedPreferences stored(Context context) {
        return context.getSharedPreferences("lance-widget-call", Context.MODE_PRIVATE);
    }
}
