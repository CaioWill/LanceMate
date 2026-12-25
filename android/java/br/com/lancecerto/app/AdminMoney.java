/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

/** Money of the month on the widget: whole reais are enough there, and never more than what came in. */
final class AdminMoney {
    private AdminMoney() {}

    static String reais(long cents) {
        String whole = String.valueOf(Math.max(0, cents) / 100);
        StringBuilder text = new StringBuilder();
        for (int i = 0; i < whole.length(); i++) {
            if (i > 0 && (whole.length() - i) % 3 == 0) text.append('.');
            text.append(whole.charAt(i));
        }
        return "R$ " + text;
    }
}
