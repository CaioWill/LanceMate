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

    /** last: the number of the last day with a lesson (days since 1970), or a negative number when there is none.
        mask: bit 0 is that day, bit 1 the day before it, until bit 6. */
    DaysPlan(long now, long last, int run, int best, int mask) {
        boolean any = last >= 0 && run > 0;
        // A clock put back, or a flight to the west, never takes a day away.
        long gap = any ? Math.max(0, now - last) : Long.MAX_VALUE;
        this.run = gap <= 1 ? run : 0;
        this.best = Math.max(0, Math.max(best, any ? run : 0));
        this.today = gap == 0;
        for (int back = 0; back < 7; back++) {
            long bit = back - gap;
            week[6 - back] = gap < 7 && bit >= 0 && (mask >> bit & 1) == 1;
        }
    }
}
