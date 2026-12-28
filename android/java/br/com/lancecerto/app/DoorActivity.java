/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.app.Activity;
import android.app.ActivityOptions;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.window.SplashScreen;

/**
 * What the icons of the launcher open. Android ends a task when the icon that opened it is switched off, so the app lives in a task
 * of its own, opened from here, and goes on where it was when the icon changes. Nothing that came in the intent goes through.
 */
public final class DoorActivity extends Activity {
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        Bundle look = null;
        if (Build.VERSION.SDK_INT >= 33) look = ActivityOptions.makeBasic().setSplashScreenStyle(SplashScreen.SPLASH_SCREEN_STYLE_ICON).toBundle();
        startActivity(new Intent(this, HomeActivity.class).setAction(Intent.ACTION_MAIN).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), look);
        finish();
    }
}
