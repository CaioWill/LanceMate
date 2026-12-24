// SPDX-License-Identifier: AGPL-3.0-only
package br.com.lancecerto.app;

/** The oldest Android System WebView that shows the app correctly. The same number is in app/core/device-tests.js. */
final class WebViewVersion {
    static final int MINIMUM = 111;

    private WebViewVersion() {}

    /** Main number of a version such as "138.0.7204.179", or 0 when it cannot be read. */
    static int major(String version) {
        if (version == null) return 0;
        int end = 0;
        while (end < version.length() && end < 6 && version.charAt(end) >= '0' && version.charAt(end) <= '9') end++;
        return end == 0 || end < version.length() && version.charAt(end) != '.' ? 0 : Integer.parseInt(version.substring(0, end));
    }

    /** An unknown version never blocks: only a version that was read and is old shows the notice. */
    static boolean outdated(String version) {
        int major = major(version);
        return major > 0 && major < MINIMUM;
    }
}
