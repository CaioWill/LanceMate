/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import java.util.Arrays;
import java.util.List;

/** The call widget without Android: who can be in it, and what fits in each size. All sizes in dp. */
final class CallPlan {
    /** The six people of the call, in the order of the screen of the call (call-people.js). */
    static final List<String> PEOPLE = Arrays.asList("maya", "kai", "zoe", "finn", "clari", "diego");
    static final String TAP = "widgetcall";

    /** Lying: the drawing on the left, from top to bottom, and the words beside it. Standing: the words under the drawing. */
    final boolean wide;
    /** The button under the words, beside them, or nowhere: touching anywhere does the same. */
    final boolean under, beside;
    final boolean line;
    /** How much of its size the name keeps, to be read whole in the narrow ones. */
    final float shrink;

    /**
     * name, line, go: how long each text is, with the letters of the phone; go already with the sides of the button.
     * The drawing is square and is never cut or stretched: lying, what is left for the words is the width without the height.
     */
    CallPlan(int width, int height, float letter, float name, float line, float go) {
        float rest = width - (height + 6) - 20, tall = 23 * letter, button = Math.max(40, 19 * letter + 16) + 8, small = 18 * letter + 2;
        wide = rest >= go || height < 100 && rest * letter >= name * (height < 70 ? .45f : .6f); // in the low ones the name may get smaller
        under = wide ? rest >= go && height - 16 >= tall + button : width - 20 >= go && height - tall - 16 - button >= 90;
        beside = wide && !under && rest >= name + 10 + go;
        this.line = wide && !beside && rest >= line && height - 16 >= tall + small + (under ? button : 0);
        shrink = wide ? Math.min(1, (rest - (beside ? 10 + go : 0)) / name)
                : Math.min(1, Math.min((width - 16) / name, Math.max(18, height * .3f) / tall)); // the drawing keeps most of a small one
    }

    /** Milliseconds between two turns: a blink in two of every three, a smile in one of every six, on the mouth only. */
    static int blinks(String person) {
        return new int[]{5300, 5700, 5050, 6350, 6100, 5500}[PEOPLE.indexOf(known(person))];
    }

    static int smiles(String person) {
        return new int[]{3400, 3700, 3150, 3900, 3000, 3560}[PEOPLE.indexOf(known(person))];
    }

    /** Before 1.4.0 each widget had its own person: the oldest widget on the screen says who goes on with everybody. */
    static String first(java.util.Map<String, ?> widgets) {
        int lowest = Integer.MAX_VALUE;
        String person = "clari";
        for (java.util.Map.Entry<String, ?> entry : widgets.entrySet()) {
            if (!PEOPLE.contains(entry.getValue())) continue;
            try {
                int key = Integer.parseInt(entry.getKey());
                if (key > 0 && key < lowest) {
                    lowest = key;
                    person = (String) entry.getValue();
                }
            } catch (NumberFormatException ignored) { /* not a widget id */ }
        }
        return person;
    }

    static String known(String person) {
        return PEOPLE.contains(person) ? person : PEOPLE.get(0);
    }
}
