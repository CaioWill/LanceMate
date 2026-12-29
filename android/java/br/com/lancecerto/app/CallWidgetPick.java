/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProviderInfo;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.view.accessibility.AccessibilityNodeInfo;
import android.widget.GridLayout;
import android.widget.ImageView;
import android.widget.TextView;

/** Who is in the widget: asked when it is placed, and again when the person edits it. Nothing of the page is opened. */
public final class CallWidgetPick extends Activity {
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        int id = getIntent().getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID);
        Intent answer = new Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, id);
        setResult(RESULT_CANCELED, answer); // leaving without choosing places no widget
        AppWidgetManager manager = AppWidgetManager.getInstance(this);
        AppWidgetProviderInfo info = manager.getAppWidgetInfo(id);
        if (info == null || !ours(info.provider)) {
            finish();
            return;
        }
        Context words = Notifier.localized(this);
        setTitle(words.getString(R.string.widget_call_ask));
        setContentView(R.layout.widget_call_pick);
        ((TextView) findViewById(R.id.title)).setText(words.getString(R.string.widget_call_ask));
        ((TextView) findViewById(R.id.about)).setText(words.getString(R.string.widget_call_ai));
        GridLayout people = findViewById(R.id.people);
        int columns = getResources().getConfiguration().screenWidthDp >= 560 ? 3 : 2;
        people.setColumnCount(columns);
        String now = new ComponentName(this, CallWidget.class).equals(info.provider)
                ? CallWidget.person(this, id) : CallWidget.companion(this);
        for (String person : CallPlan.PEOPLE) {
            View card = getLayoutInflater().inflate(R.layout.widget_call_person, people, false);
            GridLayout.LayoutParams place = new GridLayout.LayoutParams(card.getLayoutParams());
            place.width = 0;
            place.columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1, 1f);
            int gap = Math.round(6 * getResources().getDisplayMetrics().density);
            place.setMargins(gap, gap, gap, gap);
            ((ImageView) card.findViewById(R.id.face)).setImageResource(CallWidget.face(person));
            ((ImageView) card.findViewById(R.id.back)).setColorFilter(getColor(CallWidget.back(person)));
            card.setClipToOutline(true);
            ((TextView) card.findViewById(R.id.name)).setText(CallWidget.name(person));
            card.setSelected(person.equals(now));
            card.setAccessibilityDelegate(new View.AccessibilityDelegate() {
                @Override
                public void onInitializeAccessibilityNodeInfo(View host, AccessibilityNodeInfo info) {
                    super.onInitializeAccessibilityNodeInfo(host, info);
                    info.setClassName("android.widget.Button");
                }
            });
            card.setOnClickListener(tapped -> {
                AppWidgetProviderInfo current = manager.getAppWidgetInfo(id);
                if (current == null || !info.provider.equals(current.provider)) {
                    finish();
                    return;
                }
                CallWidget.choose(this, person);
                setResult(RESULT_OK, answer);
                finish();
            });
            people.addView(card, place);
        }
    }

    private boolean ours(ComponentName provider) {
        return new ComponentName(this, CallWidget.class).equals(provider)
                || new ComponentName(this, DaysWidget.class).equals(provider)
                || new ComponentName(this, AdminWidget.class).equals(provider);
    }
}
