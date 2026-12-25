/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

/** The call widget: what fits in each size, and never a person who does not exist. */
public final class CallPlanTest {
    private static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError(what);
    }

    /** The longest name and the longest button of the three languages. */
    private static CallPlan plan(int width, int height, float letter) {
        return new CallPlan(width, height, letter, 54 * letter, 126 * letter, 50 * letter + 34);
    }

    private static String look(int width, int height, float letter) {
        CallPlan plan = plan(width, height, letter);
        return (plan.wide ? "lying" : "standing") + (plan.line ? " line" : "") + (plan.under ? " under" : "") + (plan.beside ? " beside" : "") + (plan.shrink < 1 ? " smaller" : "");
    }

    private static void is(int width, int height, float letter, String wanted) {
        String got = look(width, height, letter);
        check(got.equals(wanted), width + "x" + height + " letter " + letter + ": " + got);
    }

    public static void main(String[] args) {
        is(150, 150, 1, "standing"); // small: drawing and name
        is(310, 150, 1, "lying line under"); // medium
        is(310, 150, 1.5f, "lying under"); // the line that does not fit goes away whole
        is(310, 150, 2, "lying under"); // the largest letters keep the button
        is(310, 60, 1, "lying beside");
        is(130, 60, 1, "lying smaller"); // one row, narrow: the name is still whole
        is(110, 80, 1, "standing"); // no room beside the drawing
        is(200, 140, 1, "standing");
        is(310, 310, 1, "standing under");
        is(330, 260, 1, "standing under");
        for (int width = 110; width < 900; width += 7) for (int height = 50; height < 900; height += 7) for (float letter : new float[]{.85f, 1, 1.3f, 2}) {
            CallPlan plan = plan(width, height, letter);
            check(!(plan.under && plan.beside), "one button");
            check(plan.wide || !plan.line && !plan.beside, "standing has no line");
            check(plan.shrink > 0 && plan.shrink <= 1, "name");
        }
        check(CallPlan.known("clari").equals("clari") && CallPlan.known("noor").equals("maya") && CallPlan.known("").equals("maya") && CallPlan.known(null).equals("maya"), "people");
        System.out.println("Call widget: sizes and people");
    }
}
