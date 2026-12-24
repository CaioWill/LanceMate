// SPDX-License-Identifier: AGPL-3.0-only
package br.com.lancecerto.app;

/** What the page may send through the system sheet: a short sentence that ends with the address of the app. */
final class ShareText {
    /** The same address as in app/core/share.js; tests/share.cjs compares them. */
    static final String ADDRESS = "https://caiowill.github.io/LanceMate/";
    private static final int LIMIT = 200;

    private static final String REPORTS = "Relatos do LanceMate ";
    private static final int REPORTS_LIMIT = 100_000;

    private ShareText() {}

    /** The problem reports the student wrote, as plain text. Only with the fixed title, and never a hidden character. */
    static boolean reports(String text) {
        return text != null && text.length() <= REPORTS_LIMIT && text.startsWith(REPORTS)
            && text.chars().noneMatch(c -> Character.isISOControl(c) && c != '\n');
    }

    static boolean allowed(String text) {
        if (text == null || text.length() > LIMIT || !text.endsWith(" " + ADDRESS)) return false;
        String sentence = text.substring(0, text.length() - ADDRESS.length());
        return !sentence.contains("://") && sentence.chars().noneMatch(Character::isISOControl);
    }
}
