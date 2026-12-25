/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

/** The widget of the days in a row, with the app closed for any number of days. */
public final class DaysPlanTest {
    private static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError(what);
    }

    private static String week(DaysPlan plan) {
        StringBuilder text = new StringBuilder();
        for (boolean day : plan.week) text.append(day ? '1' : '0');
        return text.toString();
    }

    public static void main(String[] args) {
        DaysPlan none = new DaysPlan(20000, -1, 0, 0, 0);
        check(none.run == 0 && none.best == 0 && !none.today && week(none).equals("0000000"), "nothing yet");
        DaysPlan same = new DaysPlan(20000, 20000, 12, 15, 0b1111111);
        check(same.run == 12 && same.best == 15 && same.today && week(same).equals("1111111"), "same day");
        DaysPlan next = new DaysPlan(20001, 20000, 12, 15, 0b1111111);
        check(next.run == 12 && !next.today && week(next).equals("1111110"), "yesterday still holds");
        DaysPlan lost = new DaysPlan(20002, 20000, 12, 12, 0b1111111);
        check(lost.run == 0 && lost.best == 12 && week(lost).equals("1111100"), "a whole day without a lesson");
        check(week(new DaysPlan(20006, 20000, 1, 1, 0b0000001)).equals("1000000"), "six days later");
        check(week(new DaysPlan(20007, 20000, 9, 9, 0b1111111)).equals("0000000"), "seven days later");
        check(new DaysPlan(90000, 20000, 9, 9, 127).run == 0, "years later");
        DaysPlan back = new DaysPlan(19999, 20000, 3, 3, 0b111);
        check(back.run == 3 && back.today && week(back).equals("0000111"), "a clock put back takes nothing away");
        check(week(new DaysPlan(20000, 20000, 2, 5, 0b1011011)).equals("1011011"), "gaps stay gaps");
        check(new DaysPlan(20000, 20000, 9, 4, 0).best == 9, "the record is never less than the row");
        System.out.println("Widget dos dias: 10 situações conferidas.");
    }
}
