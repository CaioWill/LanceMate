/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Rect;
import android.os.Bundle;
import android.util.Base64;
import android.view.View;
import android.widget.RemoteViews;

import java.time.LocalDate;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * The puzzle of the day, with the board and the pieces of the player. The page leaves two weeks of positions and the
 * twelve pieces as pictures; here they are only put together, once a day, without a page and without the network.
 */
public final class PuzzleWidget extends AppWidgetProvider {
    private static final int SIDE = 45;

    /** Empty while no widget is on the home screen: then the page prepares nothing. Otherwise the last day ready and the look. */
    static String wanted(Context context) {
        if (ids(context).length == 0) return "";
        SharedPreferences saved = stored(context);
        return (saved.getLong("from", 0) + count(saved)) + " " + saved.getString("look", "");
    }

    /** {"from":day,"look":text,"light":"#rrggbb","dark":"#rrggbb","boards":["fen side",…],"pieces":{"K":png,…}}; pieces only when they changed. */
    static boolean write(Context context, String json) {
        try {
            JSONObject told = new JSONObject(json);
            JSONArray boards = told.getJSONArray("boards");
            if (boards.length() < 1 || boards.length() > 31 || told.getLong("from") < 0) return false;
            for (int i = 0; i < boards.length(); i++) if (BoardPlan.read(boards.getString(i)) == null) return false;
            String light = told.getString("light"), dark = told.getString("dark");
            if (!light.matches("#[0-9a-fA-F]{6}") || !dark.matches("#[0-9a-fA-F]{6}")) return false;
            SharedPreferences.Editor edit = stored(context).edit();
            JSONObject pieces = told.optJSONObject("pieces");
            if (pieces != null) for (int i = 0; i < BoardPlan.PIECES.length(); i++) {
                String name = BoardPlan.PIECES.substring(i, i + 1), picture = pieces.getString(name);
                if (piece(picture) == null) return false;
                edit.putString("piece." + (int) name.charAt(0), picture);
            }
            edit.putLong("from", told.getLong("from")).putString("boards", boards.toString()).putString("look", told.getString("look"))
                    .putString("light", light).putString("dark", dark).commit();
            refresh(context);
            return true;
        } catch (JSONException | IllegalArgumentException wrong) {
            return false;
        }
    }

    static void refresh(Context context) {
        int[] ids = ids(context);
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        for (int id : ids) manager.updateAppWidget(id, draw(context, manager.getAppWidgetOptions(id)));
        DaysWidget.midnight(context, PuzzleWidget.class, ids.length > 0);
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
        if (DaysWidget.MIDNIGHT.equals(intent.getAction())) refresh(context);
        else super.onReceive(context, intent);
    }

    @Override
    public void onDisabled(Context context) {
        DaysWidget.midnight(context, PuzzleWidget.class, false);
        stored(context).edit().clear().apply();
    }

    private static RemoteViews draw(Context context, Bundle options) {
        Context words = Notifier.localized(context);
        RemoteViews view = new RemoteViews(context.getPackageName(), R.layout.widget_puzzle);
        SharedPreferences saved = stored(context);
        BoardPlan plan = null;
        try {
            long day = LocalDate.now().toEpochDay() - saved.getLong("from", 0);
            JSONArray boards = new JSONArray(saved.getString("boards", "[]"));
            if (day >= 0 && day < boards.length()) plan = BoardPlan.read(boards.getString((int) day));
        } catch (JSONException impossible) {
            // Without a position the widget only invites the person to open the app.
        }
        Bitmap board = plan == null ? null : picture(saved, plan);
        String line = words.getString(board == null ? R.string.widget_puzzle_empty : plan.black ? R.string.widget_puzzle_black : R.string.widget_puzzle_white);
        view.setViewVisibility(R.id.board, board == null ? View.GONE : View.VISIBLE);
        if (board != null) view.setImageViewBitmap(R.id.board, board);
        // With a board, every bit of height goes to it: the line below says what it is and who plays.
        view.setViewVisibility(R.id.title, board == null ? View.VISIBLE : View.GONE);
        view.setTextViewText(R.id.title, words.getString(R.string.widget_puzzle_name));
        // "Puzzle of the day · White to move": in a small one, only who plays.
        int width = options == null ? 0 : options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0);
        view.setTextViewText(board == null ? R.id.state : R.id.caption, board != null && width > 0 && width < 180 ? line.substring(line.indexOf('·') + 1).trim() : line);
        view.setViewVisibility(R.id.state, board == null ? View.VISIBLE : View.GONE);
        view.setViewVisibility(R.id.caption, board == null ? View.GONE : View.VISIBLE);
        view.setContentDescription(R.id.widget, board == null ? words.getString(R.string.widget_puzzle_name) + ". " + line : line);
        view.setOnClickPendingIntent(R.id.widget, DaysWidget.open(context, "widgetpuzzle"));
        return view;
    }

    private static Bitmap picture(SharedPreferences saved, BoardPlan plan) {
        Bitmap board = Bitmap.createBitmap(SIDE * 8, SIDE * 8, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(board);
        Paint square = new Paint(), smooth = new Paint(Paint.FILTER_BITMAP_FLAG | Paint.ANTI_ALIAS_FLAG);
        int light = android.graphics.Color.parseColor(saved.getString("light", "#F1F0E2")), dark = android.graphics.Color.parseColor(saved.getString("dark", "#6F9272"));
        Bitmap[] pieces = new Bitmap[128];
        for (int i = 0; i < 64; i++) {
            int x = i % 8 * SIDE, y = i / 8 * SIDE;
            square.setColor((i % 8 + i / 8) % 2 == 0 ? light : dark);
            canvas.drawRect(x, y, x + SIDE, y + SIDE, square);
            char name = plan.squares[i];
            if (name == ' ') continue;
            if (pieces[name] == null) pieces[name] = piece(saved.getString("piece." + (int) name, ""));
            if (pieces[name] == null) return null;
            canvas.drawBitmap(pieces[name], null, new Rect(x + 1, y + 1, x + SIDE - 1, y + SIDE - 1), smooth);
        }
        return board;
    }

    /** One piece: a small picture, or null. */
    private static Bitmap piece(String encoded) {
        if (encoded == null || encoded.isEmpty() || encoded.length() > 40000) return null;
        byte[] bytes = Base64.decode(encoded, Base64.DEFAULT);
        BitmapFactory.Options size = new BitmapFactory.Options();
        size.inJustDecodeBounds = true;
        BitmapFactory.decodeByteArray(bytes, 0, bytes.length, size);
        return size.outWidth < 1 || size.outWidth > 128 || size.outHeight < 1 || size.outHeight > 128 ? null : BitmapFactory.decodeByteArray(bytes, 0, bytes.length);
    }

    private static int count(SharedPreferences saved) {
        try {
            return new JSONArray(saved.getString("boards", "[]")).length();
        } catch (JSONException broken) {
            return 0;
        }
    }

    private static int[] ids(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        return manager == null ? new int[0] : manager.getAppWidgetIds(new ComponentName(context, PuzzleWidget.class));
    }

    private static SharedPreferences stored(Context context) {
        return context.getSharedPreferences("lance-widget-puzzle", Context.MODE_PRIVATE);
    }
}
