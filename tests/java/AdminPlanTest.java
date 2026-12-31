/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

/** The day of the widget of the Administration, with a clock that is set by the test. */
public final class AdminPlanTest {
    private static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError(what);
    }

    public static void main(String[] args) {
        long code = 1_800_000_000_000L, hour = 3600_000L, until = AdminPlan.until(code, code);
        check(until == code + 24 * hour, "one day from the code");
        check(AdminPlan.until(code + 23 * hour, code) == until, "a later reading does not renew it");
        check(AdminPlan.until(code + 24 * hour, code) == 0 && AdminPlan.until(code + 30 * 24 * hour, code) == 0, "over");
        check(AdminPlan.until(code, 0) == 0 && AdminPlan.until(code, -5) == 0, "no code");
        check(AdminPlan.until(code, code + hour) == 0, "a code from the future");
        check(AdminPlan.until(code, code + 30_000) == code + 24 * hour, "half a minute of difference is the same moment");
        check(AdminPlan.shows(code + 1, code, until) && AdminPlan.shows(until - 1, code, until), "within the day");
        check(!AdminPlan.shows(until, code, until) && !AdminPlan.shows(until + 72 * hour, code, until), "after the day, with or without network or a restart");
        check(!AdminPlan.shows(code - hour, code, until), "the clock put back");
        check(!AdminPlan.shows(code, 0, until) && !AdminPlan.shows(code, code, 0), "nothing saved");
        check(!AdminPlan.shows(code + hour, code, code + 7 * 24 * hour), "what an older version saved for a week is not shown");
        System.out.println("Widget da Administração: um dia a partir do código, sem renovar.");
    }
}
