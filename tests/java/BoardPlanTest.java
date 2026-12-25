/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

public final class BoardPlanTest {
    private static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError(what);
    }

    public static void main(String[] args) {
        String start = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";
        BoardPlan white = BoardPlan.read(start + " w"), black = BoardPlan.read(start + " b");
        check(!white.black && white.squares[0] == 'r' && white.squares[60] == 'K' && white.squares[30] == ' ', "white below");
        check(black.black && black.squares[0] == 'R' && black.squares[63] == 'r' && black.squares[59] == 'k', "black below");
        check(BoardPlan.read("k7/8/8/8/3P4/8/8/7K w - - 0 1").squares[35] == 'P', "a whole FEN also works");
        for (String bad : new String[]{null, "", "x", start, start + " x", "8/8/8/8/8/8/8 w", "9/8/8/8/8/8/8/8 w", "7/8/8/8/8/8/8/8 w", "8p/8/8/8/8/8/8/8 w", "zzzzzzzz/8/8/8/8/8/8/8 w", "8/8/8/8/8/8/8/8/8 w", "0k7/8/8/8/8/8/8/8 w"})
            check(BoardPlan.read(bad) == null, "refused: " + bad);
        System.out.println("Widget do problema do dia: tabuleiro dos dois lados e 12 posições recusadas.");
    }
}
