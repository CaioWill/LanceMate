/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import java.util.Arrays;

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
        DaysPlan seven = new DaysPlan(20001, 20000, 7, 7, 127);
        check(seven.run == 7 && seven.mood(18) == DaysPlan.Mood.OPEN, "still seven");
        check(seven.mood(19) == DaysPlan.Mood.EVENING && seven.mood(21) == DaysPlan.Mood.EVENING, "evening");
        check(seven.mood(22) == DaysPlan.Mood.LATE && seven.mood(23) == DaysPlan.Mood.LATE, "late");
        check(none.mood(23) == DaysPlan.Mood.START && lost.mood(23) == DaysPlan.Mood.RETURN, "no pressure without a streak");
        check(same.mood(23) == DaysPlan.Mood.DONE, "no warning after a lesson");
        for (String zone : new String[]{"America/Bahia", "Europe/Paris", "Pacific/Auckland"}) {
            java.time.ZonedDateTime t = java.time.LocalDate.of(2026, 3, 29).atStartOfDay(java.time.ZoneId.of(zone));
            java.time.ZonedDateTime first = t.withHour(19), last = t.withHour(22), reset = t.plusDays(1).plusSeconds(5);
            check(seven.nextChange(first.minusSeconds(1)).equals(first), zone + " first");
            check(seven.nextChange(first).equals(last), zone + " last");
            check(seven.nextChange(last).equals(reset), zone + " midnight");
            check(seven.nextChange(reset.minusSeconds(6)).equals(reset), zone + " last second");
            check(same.nextChange(t).equals(reset), zone + " no evening after a lesson");
            check(lost.nextChange(t).equals(first), zone + " the scene gets dark with or without a row");
        }
        // The calendar week, Monday first: 2026-12-31 is a Thursday.
        long thursday = java.time.LocalDate.of(2026, 12, 31).toEpochDay();
        for (int shift = 0; shift < 7; shift++) {
            long now = thursday + shift;
            int place = java.time.LocalDate.ofEpochDay(now).getDayOfWeek().getValue() - 1;
            DaysPlan.Day[] days = DaysPlan.calendar(now, -1, 0, -1);
            check(days[place] == DaysPlan.Day.TODAY, "today in its own column " + place);
            for (int i = 0; i < 7; i++) check(i == place || days[i] == DaysPlan.Day.EMPTY, "never studied, nothing lost " + i);
        }
        // Studied Monday and Wednesday of that week, the first lesson ever on the Monday.
        DaysPlan.Day[] days = DaysPlan.calendar(thursday, thursday - 1, 0b101, thursday - 3);
        check(Arrays.equals(days, new DaysPlan.Day[]{DaysPlan.Day.DONE, DaysPlan.Day.LOST, DaysPlan.Day.DONE, DaysPlan.Day.TODAY,
                DaysPlan.Day.EMPTY, DaysPlan.Day.EMPTY, DaysPlan.Day.EMPTY}), Arrays.toString(days));
        days = DaysPlan.calendar(thursday, thursday, 1, thursday);
        check(days[0] == DaysPlan.Day.EMPTY && days[3] == DaysPlan.Day.DONE, "days before the first lesson were not lost");
        check(DaysPlan.calendar(thursday, thursday - 9, 127, thursday - 40)[0] == DaysPlan.Day.LOST, "an old record fills nothing");
        // A row of 0, 1, 9, 10 and 365 days, each the day after, two days after and much later.
        for (int row : new int[]{0, 1, 9, 10, 365}) {
            long last = row == 0 ? -1 : thursday;
            DaysPlan day1 = new DaysPlan(thursday + 1, last, row, row, 127), day2 = new DaysPlan(thursday + 2, last, row, row, 127);
            check(day1.run == row && !day1.missed, "holds " + row);
            check(day2.run == 0 && day2.missed == (row > 0), "lost yesterday " + row);
            check(!new DaysPlan(thursday + 3, last, row, row, 127).missed, "lost long ago " + row);
        }
        System.out.println("Widget dos dias: sequência, noite, virada e fuso conferidos.");
    }
}
