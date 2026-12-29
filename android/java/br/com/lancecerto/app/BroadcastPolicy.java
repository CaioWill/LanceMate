/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

/** What the app may ask Lichess about broadcasts: the list and its pages, the search, a tournament, a round and its live moves, and the search of players in the FIDE list. */
final class BroadcastPolicy {
    private static final String ID = "[A-Za-z0-9]{8}", PAGE = "[1-9][0-9]?";
    private BroadcastPolicy() {}

    /** The address without the origin; null for anything else. The query is only accepted where the source has one. */
    static String address(String path, String query) {
        if (path == null) return null;
        if (query == null || query.isEmpty()) {
            return path.matches("/api/broadcast/(top|" + ID + "|-/-/" + ID + "|round/" + ID + "\\.pgn)")
                    || path.matches("/api/stream/broadcast/round/" + ID + "\\.pgn") ? path : null;
        }
        if (path.equals("/api/broadcast/top") && query.matches("page=" + PAGE)) return path + "?" + query;
        // The page encodes the words, so only encoded text passes: no second parameter can hide inside them.
        if (path.equals("/api/broadcast/search") && query.length() <= 800
                && query.matches("q=([A-Za-z0-9_.!~*'()-]|%[0-9A-Fa-f]{2})+&page=" + PAGE)) return path + "?" + query;
        // The page sends plain Latin letters and numbers only: it is what this search understands.
        if (path.equals("/api/fide/player") && query.length() <= 120
                && query.matches("q=[a-z0-9]+(%20[a-z0-9]+){0,5}")) return path + "?" + query;
        return null;
    }
}
