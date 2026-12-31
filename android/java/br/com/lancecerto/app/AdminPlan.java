/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

/** How long the numbers of the Administration may stay on the home screen: one day from the code of the authenticator.
    Reading them again does not start the day over. */
final class AdminPlan {
    static final long KEPT = 24 * 3600_000L;
    /** A page that says the code was typed a little ahead of this clock is still believed. */
    private static final long AHEAD = 60_000L;

    private AdminPlan() {}

    /** The moment the numbers must go away, or 0 when a confirmation of then is no good now. */
    static long until(long now, long confirmed) {
        return confirmed > 0 && confirmed <= now + AHEAD && now - confirmed < KEPT ? Math.min(confirmed, now) + KEPT : 0;
    }

    /** Whether what was read at that moment may be shown. A clock put back, to before the reading, hides it too. */
    static boolean shows(long now, long at, long until) {
        return at > 0 && now >= at && now < until && until - at <= KEPT;
    }
}
