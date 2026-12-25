/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

/** The position of the puzzle of the day: only the part of a FEN that can be drawn, checked square by square. */
final class BoardPlan {
    static final String PIECES = "KQRBNPkqrbnp";
    /** From the point of view of who plays: 64 squares, the top left one first; a space is an empty square. */
    final char[] squares = new char[64];
    final boolean black;

    private BoardPlan(boolean black) {
        this.black = black;
    }

    /** "board side", as in "8/8/8/8/8/8/8/K6k w". Null when it is not a whole board. */
    static BoardPlan read(String text) {
        if (text == null || text.length() > 90) return null;
        String[] parts = text.split(" ");
        if (parts.length < 2 || !(parts[1].equals("w") || parts[1].equals("b"))) return null;
        String[] rows = parts[0].split("/", -1);
        if (rows.length != 8) return null;
        BoardPlan plan = new BoardPlan(parts[1].equals("b"));
        int square = 0;
        for (String row : rows) {
            int end = square + 8;
            for (int i = 0; i < row.length(); i++) {
                char c = row.charAt(i);
                int empty = c >= '1' && c <= '8' ? c - '0' : 0;
                if (empty == 0 && PIECES.indexOf(c) < 0 || square + Math.max(1, empty) > end) return null;
                for (int k = 0; k < Math.max(1, empty); k++) plan.squares[plan.black ? 63 - square++ : square++] = empty > 0 ? ' ' : c;
            }
            if (square != end) return null;
        }
        return plan;
    }
}
