/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.app.ActivityManager;
import android.app.ApplicationExitInfo;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** What closed the app without asking: the kind, the class of the error and the line of the program. Never a message, which could carry a text of the person. */
final class FaultLog {
    private static final String OWN="br.com.lancecerto.app.";
    private static final long SAME=15000L;
    private static boolean watching;

    private FaultLog() {}

    static synchronized void watch(Context context) {
        if (watching) return;
        watching=true;
        Context app=context.getApplicationContext();
        Thread.UncaughtExceptionHandler before=Thread.getDefaultUncaughtExceptionHandler();
        Thread.setDefaultUncaughtExceptionHandler((thread,error)->{
            try { keep(app,"closed",name(error),place(error)); } catch (Throwable ignored) { /* the first error is the one that matters */ }
            if (before!=null) before.uncaughtException(thread,error);
        });
    }

    static void screen(Context context,boolean crashed) {
        keep(context,"screen",crashed?"A tela quebrou":"O Android fechou a tela por falta de memória","");
    }

    private static void keep(Context context,String kind,String name,String place) {
        prefs(context).edit().putLong("at-"+kind,System.currentTimeMillis()).putString("name-"+kind,name).putString("place-"+kind,place).commit();
    }

    private static SharedPreferences prefs(Context context) { return context.getSharedPreferences("lance-faults",Context.MODE_PRIVATE); }

    static Throwable root(Throwable error) {
        Throwable last=error;
        for (int depth=0;depth<10 && last.getCause()!=null && last.getCause()!=last;depth++) last=last.getCause();
        return last;
    }

    static String name(Throwable error) { return root(error).getClass().getName(); }

    static String place(Throwable error) {
        for (StackTraceElement step : root(error).getStackTrace())
            if (step.getClassName().startsWith(OWN)) return step.getClassName().substring(OWN.length())+"."+step.getMethodName()+":"+step.getLineNumber();
        return "";
    }

    static String read(Context context) {
        JSONArray list=new JSONArray();
        try {
            SharedPreferences kept=prefs(context);
            for (String kind : new String[]{"closed","screen"}) {
                long at=kept.getLong("at-"+kind,0);
                if (at>0) list.put(new JSONObject().put("at",at).put("kind",kind).put("name",kept.getString("name-"+kind,"")).put("place",kept.getString("place-"+kind,"")));
            }
            if (Build.VERSION.SDK_INT>=Build.VERSION_CODES.R) {
                ActivityManager manager=(ActivityManager)context.getSystemService(Context.ACTIVITY_SERVICE);
                long own=kept.getLong("at-closed",0);
                for (ApplicationExitInfo exit : manager.getHistoricalProcessExitReasons(context.getPackageName(),0,12)) {
                    int reason=exit.getReason();
                    String kind=reason==ApplicationExitInfo.REASON_ANR?"frozen":reason==ApplicationExitInfo.REASON_CRASH
                            || reason==ApplicationExitInfo.REASON_CRASH_NATIVE || reason==ApplicationExitInfo.REASON_INITIALIZATION_FAILURE?"closed":null;
                    // Already here, with the line that failed.
                    if (kind==null || reason==ApplicationExitInfo.REASON_CRASH && Math.abs(exit.getTimestamp()-own)<SAME) continue;
                    String process=exit.getProcessName(), name=context.getPackageName();
                    list.put(new JSONObject().put("at",exit.getTimestamp()).put("kind",kind)
                            .put("name",reason==ApplicationExitInfo.REASON_ANR?"O app travou":reason==ApplicationExitInfo.REASON_CRASH_NATIVE?"O app fechou no código nativo":"O app fechou")
                            .put("place",process!=null && process.startsWith(name+":")?process.substring(name.length()):""));
                }
            }
        } catch (JSONException | RuntimeException unavailable) { return "[]"; }
        return list.toString();
    }
}
