/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * Posts the scheduled reminders, with the app open or closed, and arms them again after
 * a restart, an app update or a change of clock or time zone.
 */
public final class NotifyReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent.getAction();
        if (action == null) {
            Notifier.fire(context);
        } else if (Intent.ACTION_BOOT_COMPLETED.equals(action) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)
                || Intent.ACTION_TIMEZONE_CHANGED.equals(action) || Intent.ACTION_TIME_CHANGED.equals(action)) {
            if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)) Notifier.updated(context);
            LauncherIcon.apply(context); // one entry on, always, also after an update or a restart in the middle
            Notifier.restore(context);
            DaysWidget.refresh(context);
            PuzzleWidget.refresh(context);
            AdminWidget.refresh(context);
            CallWidget.refresh(context);
        }
    }
}
