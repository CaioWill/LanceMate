/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.*;

/** Reminder times without a phone: late alarms, restart, zone change, app update, quiet hours and two at once. */
final class NoticePlanTest {
    static final TimeZone BR=TimeZone.getTimeZone("America/Sao_Paulo"), PT=TimeZone.getTimeZone("Europe/Lisbon"), NY=TimeZone.getTimeZone("America/New_York");
    static final int Q1=22*60, Q2=8*60;
    static int passed;
    static void check(boolean ok,String name) { if (!ok) throw new AssertionError(name); passed++; System.out.println("PASS "+name); }
    static long at(TimeZone zone,int month,int day,int hour,int minute) {
        Calendar c=Calendar.getInstance(zone); c.clear(); c.set(2026,month-1,day,hour,minute); return c.getTimeInMillis();
    }
    static NoticePlan.Reminder daily(String id,long at) { return NoticePlan.Reminder.of(id,id.equals("review")?"review":"study",at,true,180,"T "+id,"B "+id+".",BR); }
    static NoticePlan.Reminder once(String id,String category,long at) { return NoticePlan.Reminder.of(id,category,at,false,720,"T "+id,"B "+id+".",BR); }
    static NoticePlan.Step due(long now,NoticePlan.Reminder... all) { return NoticePlan.due(Arrays.asList(all),now,Q1,Q2,BR); }
    static List<NoticePlan.Reminder> list(NoticePlan.Reminder... all) { return Arrays.asList(all); }

    public static void main(String[] args) throws Exception {
        long morning=at(BR,12,22,9,0);
        NoticePlan.Reminder study=daily("study",morning);

        // 22 December on the A35: the alarm rang 1 min 44 s late with the app on screen and nothing was posted.
        NoticePlan.Step step=due(morning+104000,study);
        check(step.show.size()==1 && step.show.get(0).id.equals("study"),"a late alarm still shows the reminder");
        check(step.keep.size()==1 && step.keep.get(0).at==at(BR,12,23,9,0) && step.next()==at(BR,12,23,9,0),"and waits for tomorrow at the same time");
        check(due(morning+104001,step.keep.get(0)).show.isEmpty(),"the same day is not shown twice");
        String source=new String(Files.readAllBytes(Paths.get("android/java/br/com/lancecerto/app/Notifier.java")),StandardCharsets.UTF_8);
        String screen=new String(Files.readAllBytes(Paths.get("android/java/br/com/lancecerto/app/MainActivity.java")),StandardCharsets.UTF_8);
        check(!source.contains("onScreen") && !screen.contains("Notifier.onScreen"),"the reminder does not depend on the app being on screen, behind or closed");
        check(due(morning-1,study).show.isEmpty() && due(morning-1,study).keep.get(0).at==morning,"nothing before the time");
        check(due(morning+181*60000L,study).show.isEmpty(),"a reminder from more than three hours ago is not shown");
        check(due(morning+181*60000L,study).keep.get(0).at==at(BR,12,23,9,0),"but the next day stays armed");

        // Quiet hours, 22:00 to 08:00.
        long night=at(BR,12,22,23,30);
        step=due(night,once("invite","invite",night));
        check(step.show.isEmpty() && step.next()==at(BR,12,23,8,0),"a notice inside the quiet hours waits for the end");
        step=due(at(BR,12,23,8,0),step.keep.get(0));
        check(step.show.size()==1 && step.keep.isEmpty() && step.next()==0,"and appears once at the end");
        step=due(at(BR,12,23,7,1),daily("study",at(BR,12,23,7,0)));
        check(step.show.isEmpty() && step.keep.get(0).at==at(BR,12,23,8,0),"a daily one also waits");
        step=due(at(BR,12,23,8,0),step.keep.get(0));
        check(step.show.size()==1 && step.keep.get(0).at==at(BR,12,24,7,0),"and keeps its own time for the next day");
        check(NoticePlan.afterQuiet(night,-1,-1,BR)==night && NoticePlan.afterQuiet(night,60,60,BR)==night,"no quiet hours");
        check(NoticePlan.afterQuiet(at(BR,12,22,13,0),12*60,14*60,BR)==at(BR,12,22,14,0),"quiet hours in the middle of the day");
        check(NoticePlan.afterQuiet(at(BR,12,22,14,0),12*60,14*60,BR)==at(BR,12,22,14,0),"the last minute is outside");

        // Two at the same time.
        List<NoticePlan.Reminder> one=NoticePlan.merge(due(morning,daily("review",morning),study).show);
        check(one.size()==1 && one.get(0).id.equals("study") && one.get(0).body.equals("B study. B review."),"study and review together are one notice");
        one=NoticePlan.merge(list(daily("review",morning),study,daily("english",morning)));
        check(one.size()==1 && one.get(0).body.contains("B english."),"a reminder from another course joins them");
        one=NoticePlan.merge(list(once("turn","match",morning),daily("review",morning),study));
        check(one.size()==2 && one.get(1).id.equals("turn"),"a game notice stays apart");

        // Restart.
        check(NoticePlan.restore(list(study),morning+30*60000L,BR).get(0).at==morning,"phone turned on half an hour later: still shown");
        check(NoticePlan.restore(list(study),morning+5*3600000L,BR).get(0).at==at(BR,12,23,9,0),"turned on five hours later: tomorrow");
        check(NoticePlan.restore(list(once("review","review",morning)),morning+13*3600000L,BR).isEmpty(),"an old single notice is dropped");
        check(NoticePlan.restore(list(once("review","review",morning)),morning-5,BR).get(0).at==morning,"a future single notice stays");

        // Time zone, clock and daylight saving.
        NoticePlan.Reminder next=NoticePlan.restore(list(study),at(BR,12,21,20,0),PT).get(0);
        check(next.at==at(PT,12,22,9,0),"in another zone it follows the local clock");
        NoticePlan.Reminder shown=due(morning,study).keep.get(0);
        next=NoticePlan.restore(list(shown),morning-4000,BR).get(0);
        check(next.at==at(BR,12,23,9,0),"a clock set back a few seconds does not repeat today");
        check(NoticePlan.nextDaily(at(NY,3,7,9,0),9,0,NY)-at(NY,3,7,9,0)==23*3600000L,"daylight saving keeps the wall clock");

        // The page replans when it opens.
        NoticePlan.Reminder tomorrow=daily("study",at(BR,12,23,9,0));
        check(NoticePlan.replace(list(study),list(tomorrow),morning+60000).get(0).at==morning,"opening the app does not cancel the alarm that is about to ring");
        check(NoticePlan.replace(list(study),list(daily("study",at(BR,12,22,19,0))),morning+60000).get(0).at==at(BR,12,22,19,0),"a new time chosen by the player wins");
        check(NoticePlan.replace(list(study),new ArrayList<>(),morning).isEmpty(),"turned off");
        List<NoticePlan.Reminder> many=new ArrayList<>();
        for (int i=0;i<40;i++) many.add(once("n"+(char)('a'+i%26)+(char)('a'+i/26),"study",morning+i));
        check(NoticePlan.replace(new ArrayList<>(),many,morning-1).size()==NoticePlan.MAX,"limited number");

        // Storage.
        NoticePlan.Reminder odd=new NoticePlan.Reminder("study","study",5,true,7,30,60,"Olá & até=já%\n","ção ñ ♞",9), back=NoticePlan.Reminder.decode(odd.encode());
        check(back.title.equals(odd.title) && back.body.equals(odd.body) && back.at==5 && back.last==9 && back.daily && back.minute==30,"saved and read back");
        check(NoticePlan.Reminder.decode("")==null && NoticePlan.Reminder.decode("a&b&c")==null && NoticePlan.Reminder.decode(odd.encode().replace("&30&","&99&"))==null,"damaged data is ignored");

        // An app update from 1.0.1 keeps the reminder; what the phone blocks is reported.
        check(source.contains("saved.contains(\"hour\")") && source.indexOf("migrate(context);")<source.indexOf("read(saved, list)",source.indexOf("static synchronized void restore")),"the 1.0.1 reminder is converted before it is armed");
        check(source.contains("IMPORTANCE_NONE") && source.contains("ACTION_CHANNEL_NOTIFICATION_SETTINGS"),"a category turned off in Android is reported with its own screen");
        String manifest=new String(Files.readAllBytes(Paths.get("android/AndroidManifest.xml")),StandardCharsets.UTF_8);
        for (String action:new String[]{"BOOT_COMPLETED","MY_PACKAGE_REPLACED","TIMEZONE_CHANGED","TIME_SET"})
            check(manifest.contains("android.intent.action."+action),"wakes on "+action);
        check(manifest.contains("UpdateCheckJob") && manifest.contains("BIND_JOB_SERVICE"),"daily update check declared");
        System.out.println(passed+" reminder checks");
    }
}
