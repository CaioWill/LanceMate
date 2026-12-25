// SPDX-License-Identifier: AGPL-3.0-only
package br.com.lancecerto.app;

import java.io.UnsupportedEncodingException;
import java.net.URLEncoder;

/** A search that opens outside the app. The page sends only the place and the words; the address is written here, as in app/core/outside-search.js. */
final class OutsideSearch {
    static final String YOUTUBE = "https://www.youtube.com/results?search_query=";
    static final String SPOTIFY = "https://open.spotify.com/search/";
    private static final int LIMIT = 80;

    private OutsideSearch() {}

    /** The address of the search, or null when the place or the words are not accepted. */
    static String address(String place, String text) {
        String base = "youtube".equals(place) ? YOUTUBE : "spotify".equals(place) ? SPOTIFY : null;
        if (base == null || text == null || text.trim().isEmpty() || text.length() > LIMIT || text.chars().anyMatch(Character::isISOControl)) return null;
        try {
            return base + URLEncoder.encode(text, "UTF-8").replace("+", "%20");
        } catch (UnsupportedEncodingException impossible) {
            return null;
        }
    }
}
