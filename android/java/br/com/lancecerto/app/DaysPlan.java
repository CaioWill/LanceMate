/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

/**
 * What the widget of the days in a row shows on a given day, from what the page last told. The page may stay closed
 * for weeks, so each day is worked out again here: yesterday still holds, a whole day without a lesson does not.
 */
final class DaysPlan {
    /** Days in a row until now, the longest row, whether today is already in, and the last seven days, today last. */
    final int run;
    final int best;
    final boolean today;
    final boolean[] week = new boolean[7];
    /** The row broke because of yesterday: only then the scene says a day was lost. */
    boolean missed;

    enum Mood { START, OPEN, EVENING, LATE, DONE, RETURN }

    Mood mood(int hour) {
        if (today) return Mood.DONE;
        if (run == 0) return best > 0 ? Mood.RETURN : Mood.START;
        if (hour >= 22) return Mood.LATE;
        return hour >= 19 ? Mood.EVENING : Mood.OPEN;
    }

    // One non-waking alarm. Never schedule a reminder for a day already studied.
    java.time.ZonedDateTime nextChange(java.time.ZonedDateTime now) {
        if (!today) {
            for (int hour : new int[]{19, 22}) {
                java.time.ZonedDateTime change = now.toLocalDate().atTime(hour, 0).atZone(now.getZone());
                if (now.isBefore(change)) return change;
            }
        }
        return now.toLocalDate().plusDays(1).atStartOfDay(now.getZone()).plusSeconds(5);
    }

    enum Day { DONE, TODAY, LOST, EMPTY }

    /** The week of the calendar, Monday first. since: the first day with a lesson ever, or negative when the page did not say;
        a day before it was not lost. */
    static Day[] calendar(long now, long last, int mask, long since) {
        Day[] days = new Day[7];
        long monday = now - Math.floorMod(now + 3, 7L); // day 0 was a Thursday
        for (int i = 0; i < 7; i++) {
            long day = monday + i, back = last - day;
            if (last >= 0 && back >= 0 && back < 7 && (mask >> back & 1) == 1) days[i] = Day.DONE;
            else if (day == now) days[i] = Day.TODAY;
            else days[i] = day < now && since >= 0 && day > since ? Day.LOST : Day.EMPTY;
        }
        return days;
    }

    /** last: the number of the last day with a lesson (days since 1970), or a negative number when there is none.
        mask: bit 0 is that day, bit 1 the day before it, until bit 6. */
    DaysPlan(long now, long last, int run, int best, int mask) {
        boolean any = last >= 0 && run > 0;
        // A clock put back, or a flight to the west, never takes a day away.
        long gap = any ? Math.max(0, now - last) : Long.MAX_VALUE;
        this.run = gap <= 1 ? run : 0;
        this.best = Math.max(0, Math.max(best, any ? run : 0));
        this.today = gap == 0;
        this.missed = gap == 2;
        for (int back = 0; back < 7; back++) {
            long bit = back - gap;
            week[6 - back] = gap < 7 && bit >= 0 && (mask >> bit & 1) == 1;
        }
    }
}
