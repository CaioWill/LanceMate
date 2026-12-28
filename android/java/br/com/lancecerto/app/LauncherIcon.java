/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.content.ComponentName;
import android.content.Context;
import android.content.pm.PackageManager;
import android.content.pm.PackageManager.ComponentEnabledSetting;
import android.os.Build;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * The icon of the launcher follows the look of the app. The page says which look it is; the icon changes when the app leaves the
 * screen, when nobody is touching it.
 * One entry is always on: on older Androids the new one goes on before the others go off.
 */
final class LauncherIcon {
    static final String STANDARD = "";
    static final List<String> LOOKS = Arrays.asList(STANDARD,"chess_dark","chess_light","christmas_dark","christmas_light","halloween_dark","halloween_light",
            "junina_dark","junina_light","newyear_dark","newyear_light");
    private static final String SAVED = "launcher", LOOK = "look";
    private LauncherIcon() {}

    static String entry(String look) { return look.isEmpty() ? "br.com.lancecerto.app.MainActivity" : "br.com.lancecerto.app.icon." + look; }

    /** "christmas-light", as the page names its drawings; anything unknown is the standard one. */
    static String look(String told) {
        String look = told == null ? STANDARD : told.replace('-', '_');
        return LOOKS.contains(look) ? look : STANDARD;
    }

    static void want(Context context, String told) {
        context.getSharedPreferences(SAVED, Context.MODE_PRIVATE).edit().putString(LOOK, look(told)).apply();
    }

    static void apply(Context context) {
        String look = look(context.getSharedPreferences(SAVED, Context.MODE_PRIVATE).getString(LOOK, STANDARD));
        PackageManager packages = context.getPackageManager();
        List<ComponentEnabledSetting> together = new ArrayList<>();
        try {
            // From Android 13 on, all in one go: the launcher sees one icon that became another, never two and never none.
            if (Build.VERSION.SDK_INT >= 33) {
                for (String each : LOOKS) if (differs(context, packages, each, each.equals(look))) together.add(new ComponentEnabledSetting(
                        new ComponentName(context, entry(each)), state(each.equals(look)), PackageManager.DONT_KILL_APP));
                if (!together.isEmpty()) packages.setComponentEnabledSettings(together);
                return;
            }
            set(context, packages, look, true);
            for (String other : LOOKS) if (!other.equals(look)) set(context, packages, other, false);
        } catch (RuntimeException refused) { /* Some launcher or profile said no: the icon that was there stays. */ }
    }

    private static int state(boolean on) {
        return on ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED : PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
    }

    private static boolean differs(Context context, PackageManager packages, String look, boolean on) {
        int now = packages.getComponentEnabledSetting(new ComponentName(context, entry(look)));
        return on != (now == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT ? look.isEmpty() : now == PackageManager.COMPONENT_ENABLED_STATE_ENABLED);
    }

    private static void set(Context context, PackageManager packages, String look, boolean on) {
        if (differs(context, packages, look, on)) packages.setComponentEnabledSetting(new ComponentName(context, entry(look)), state(on), PackageManager.DONT_KILL_APP);
    }
}
