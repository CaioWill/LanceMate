/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

/** When the app looks for a new version by itself: every opening and every return, at most once in a few minutes. */
final class UpdateTiming {
    static final long BETWEEN = 5*60000L;
    static final long DAY = 86400000L;
    private UpdateTiming() {}

    /** A clock set back never holds anything. */
    static boolean elapsed(long now, long last, long interval) { return now<last || now-last>=interval; }

    /** found: when a search last worked. A search that failed is not written down, so the next return tries again.
     *  refused: when the source last asked to slow down (0 = it did not). */
    static boolean due(long now, long found, long refused) {
        return elapsed(now,found,BETWEEN) && (refused==0 || elapsed(now,refused,BETWEEN));
    }

    /** "Not now" is worth one day, and only for that version. */
    static boolean deferred(long version, long now, long laterVersion, long laterAt) {
        return version==laterVersion && !elapsed(now,laterAt,DAY);
    }
}
