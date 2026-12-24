// SPDX-License-Identifier: AGPL-3.0-only
package br.com.lancecerto.app;

public final class WebViewVersionTest {
    private static int checks;
    private static void check(boolean value, String name) {
        if (!value) throw new AssertionError(name);
        checks++;
    }
    public static void main(String[] args) {
        check(WebViewVersion.major("138.0.7204.179") == 138, "normal version");
        check(WebViewVersion.major("111") == 111, "only the main number");
        for (String odd : new String[]{null, "", "dev", "-1.0", "12a.3", "99999999999.1"}) check(WebViewVersion.major(odd) == 0, "unreadable " + odd);
        check(WebViewVersion.outdated("58.0.3029.125") && WebViewVersion.outdated("110.0.5481.153"), "old");
        check(!WebViewVersion.outdated("111.0.5563.116") && !WebViewVersion.outdated("143.0.1"), "current");
        check(!WebViewVersion.outdated(null) && !WebViewVersion.outdated("x"), "unknown never blocks");
        System.out.println("PASS " + checks + " WebView version checks");
    }
}
