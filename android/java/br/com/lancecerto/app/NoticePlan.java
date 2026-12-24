/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import java.io.UnsupportedEncodingException;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.List;
import java.util.TimeZone;

/**
 * When each local reminder is due. Plain Java, without Android classes, so the rules can be tested anywhere.
 * Whether the app is on screen, in the background or closed makes no difference here.
 */
final class NoticePlan {
    static final int MAX=16;
    private static final int DAY_MINUTES=1440;

    static final class Reminder {
        final String id, category, title, body;
        final long at, last;
        final boolean daily;
        final int hour, minute, grace;

        Reminder(String id,String category,long at,boolean daily,int hour,int minute,int grace,String title,String body,long last) {
            this.id=id; this.category=category; this.at=at; this.daily=daily; this.hour=hour; this.minute=minute;
            this.grace=grace; this.title=title; this.body=body; this.last=last;
        }

        static Reminder of(String id,String category,long at,boolean daily,int grace,String title,String body,TimeZone zone) {
            Calendar time=Calendar.getInstance(zone);
            time.setTimeInMillis(at);
            return new Reminder(id,category,at,daily,time.get(Calendar.HOUR_OF_DAY),time.get(Calendar.MINUTE),grace,title,body,0);
        }

        Reminder moved(long next,long shown) { return new Reminder(id,category,next,daily,hour,minute,grace,title,body,shown); }
        Reminder with(String text) { return new Reminder(id,category,at,daily,hour,minute,grace,title,text,last); }
        boolean pending(long now) { return at<=now && now-at<=grace*60000L; }

        String encode() {
            try {
                String[] fields={id,category,Long.toString(at),Boolean.toString(daily),Integer.toString(hour),
                        Integer.toString(minute),Integer.toString(grace),title,body,Long.toString(last)};
                StringBuilder text=new StringBuilder();
                for (String field:fields) text.append(text.length()==0?"":"&").append(URLEncoder.encode(field,"UTF-8"));
                return text.toString();
            } catch (UnsupportedEncodingException impossible) { throw new IllegalStateException(impossible); }
        }

        /** Null for anything that is not a complete reminder. */
        static Reminder decode(String text) {
            try {
                String[] f=text.split("&",-1);
                if (f.length!=10) return null;
                for (int i=0;i<f.length;i++) f[i]=URLDecoder.decode(f[i],"UTF-8");
                Reminder r=new Reminder(f[0],f[1],Long.parseLong(f[2]),Boolean.parseBoolean(f[3]),Integer.parseInt(f[4]),
                        Integer.parseInt(f[5]),Integer.parseInt(f[6]),f[7],f[8],Long.parseLong(f[9]));
                return r.hour<0||r.hour>23||r.minute<0||r.minute>59||r.grace<0||r.title.isEmpty()?null:r;
            } catch (UnsupportedEncodingException | IllegalArgumentException invalid) { return null; }
        }
    }

    static final class Step {
        final List<Reminder> show=new ArrayList<>(), keep=new ArrayList<>();
        /** When to wake up again, or 0. */
        long next() {
            long next=0;
            for (Reminder reminder:keep) if (next==0 || reminder.at<next) next=reminder.at;
            return next;
        }
    }

    private NoticePlan() {}

    /** The chosen wall-clock time, next time it is still ahead, across daylight-saving and zone changes. */
    static long nextDaily(long after,int hour,int minute,TimeZone zone) {
        Calendar next=Calendar.getInstance(zone);
        next.setTimeInMillis(after);
        next.set(Calendar.HOUR_OF_DAY,hour); next.set(Calendar.MINUTE,minute);
        next.set(Calendar.SECOND,0); next.set(Calendar.MILLISECOND,0);
        if (next.getTimeInMillis()<=after) next.add(Calendar.DAY_OF_MONTH,1);
        return next.getTimeInMillis();
    }

    private static boolean sameDay(long a,long b,TimeZone zone) {
        Calendar one=Calendar.getInstance(zone), two=Calendar.getInstance(zone);
        one.setTimeInMillis(a); two.setTimeInMillis(b);
        return one.get(Calendar.YEAR)==two.get(Calendar.YEAR) && one.get(Calendar.DAY_OF_YEAR)==two.get(Calendar.DAY_OF_YEAR);
    }

    /** The end of the quiet hours when now is inside them, otherwise now. from and to are minutes of the day. */
    static long afterQuiet(long now,int from,int to,TimeZone zone) {
        if (from<0 || to<0 || from==to) return now;
        Calendar time=Calendar.getInstance(zone);
        time.setTimeInMillis(now);
        int minute=time.get(Calendar.HOUR_OF_DAY)*60+time.get(Calendar.MINUTE);
        boolean quiet=from<to?minute>=from&&minute<to:minute>=from||minute<to;
        return quiet?nextDaily(now,to/60%24,to%60,zone):now;
    }

    /** What the alarm shows now and what stays for later. Nothing disappears inside the quiet hours: it waits for the end. */
    static Step due(List<Reminder> all,long now,int from,int to,TimeZone zone) {
        Step step=new Step();
        long open=afterQuiet(now,from,to,zone);
        for (Reminder reminder:all) {
            if (reminder.at>now) { step.keep.add(reminder); continue; }
            boolean fresh=reminder.pending(now);
            if (fresh && open>now) { step.keep.add(reminder.moved(open,reminder.last)); continue; }
            if (fresh) step.show.add(reminder);
            if (reminder.daily) step.keep.add(reminder.moved(nextDaily(now,reminder.hour,reminder.minute,zone),fresh?now:reminder.last));
        }
        return step;
    }

    /** Study and review at the same time are one notice, opened by the first one. */
    static List<Reminder> merge(List<Reminder> due) {
        List<Reminder> show=new ArrayList<>(due);
        Collections.sort(show,(a,b)->rank(a)-rank(b));
        Reminder first=null;
        for (int i=0;i<show.size();i++) {
            Reminder next=show.get(i);
            if (rank(next)>1) break;
            if (first==null) { first=next; continue; }
            first=first.with(first.body+" "+next.body);
            show.set(0,first);
            show.remove(i--);
        }
        return show;
    }

    private static int rank(Reminder reminder) {
        return "study".equals(reminder.category)?0:"review".equals(reminder.category)?1:2;
    }

    /** After a restart, an app update or a change of clock or zone: late ones still count, the others go to their next time. */
    static List<Reminder> restore(List<Reminder> all,long now,TimeZone zone) {
        List<Reminder> next=new ArrayList<>();
        for (Reminder reminder:all) {
            if (reminder.pending(now) || !reminder.daily && reminder.at>now) { next.add(reminder); continue; }
            if (!reminder.daily) continue;
            long at=nextDaily(now,reminder.hour,reminder.minute,zone);
            // A clock that goes back a little must not repeat today's reminder.
            if (reminder.last>0 && sameDay(at,reminder.last,zone)) at=nextDaily(at,reminder.hour,reminder.minute,zone);
            next.add(reminder.moved(at,reminder.last));
        }
        return next;
    }

    /** The page sends its whole plan. One that is already due and only waits for the alarm is not pushed to tomorrow. */
    static List<Reminder> replace(List<Reminder> old,List<Reminder> plan,long now) {
        List<Reminder> next=new ArrayList<>();
        for (Reminder wanted:plan) {
            if (next.size()==MAX) break;
            Reminder result=wanted;
            for (Reminder before:old) if (before.id.equals(wanted.id)) {
                boolean waiting=before.daily && wanted.daily && before.pending(now)
                        && before.hour==wanted.hour && before.minute==wanted.minute;
                result=wanted.moved(waiting?before.at:wanted.at,before.last);
            }
            if (result.at>now || result.pending(now)) next.add(result);
        }
        return next;
    }

    static boolean validMinute(int minute) { return minute>=0 && minute<DAY_MINUTES; }
}
