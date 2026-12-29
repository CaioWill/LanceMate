/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

final class BroadcastPolicyTest {
    public static void main(String[] args) {
        for (String good : new String[]{"/api/broadcast/top", "/api/broadcast/AbCd1234", "/api/broadcast/-/-/AbCd1234", "/api/broadcast/round/AbCd1234.pgn", "/api/stream/broadcast/round/AbCd1234.pgn"}) {
            require(good.equals(BroadcastPolicy.address(good, null)) && good.equals(BroadcastPolicy.address(good, "")));
            if (!good.endsWith("/top")) require(BroadcastPolicy.address(good, "page=2") == null);
        }
        for (String bad : new String[]{null, "", "/api/account", "/api/broadcast/AbCd123", "/api/broadcast/-/-/../account", "/api/broadcast/round/AbCd1234", "//evil.example/api/broadcast/top", "/api/broadcast/top/../../account", "@evil.example/api/broadcast/top"}) {
            require(BroadcastPolicy.address(bad, null) == null);
        }
        require("/api/broadcast/top?page=12".equals(BroadcastPolicy.address("/api/broadcast/top", "page=12")));
        for (String bad : new String[]{"page=0", "page=100", "page=2&x=1", "page=-1", "html=1", "page=2\r\nHost: x"}) require(BroadcastPolicy.address("/api/broadcast/top", bad) == null);
        require("/api/broadcast/search?q=S%C3%A3o%20Paulo&page=1".equals(BroadcastPolicy.address("/api/broadcast/search", "q=S%C3%A3o%20Paulo&page=1")));
        for (String bad : new String[]{null, "", "q=&page=1", "q=a", "q=a b&page=1", "q=a&page=1&token=x", "q=a%2&page=1", "q=a#x&page=1", "q=a+b&page=1"}) require(BroadcastPolicy.address("/api/broadcast/search", bad) == null);
        StringBuilder large = new StringBuilder("q=");
        while (large.length() < 800) large.append("a");
        require(BroadcastPolicy.address("/api/broadcast/search", large + "&page=1") == null);
        for (String good : new String[]{"q=carlsen", "q=magnus%20carlsen", "q=1503014"}) require(("/api/fide/player?" + good).equals(BroadcastPolicy.address("/api/fide/player", good)));
        for (String bad : new String[]{null, "", "q=", "q=a b", "q=Carlsen", "q=a%20", "q=a%26x", "q=a&token=x", "q=a%20%20b", "q=a%20b%20c%20d%20e%20f%20g", "page=1"}) require(BroadcastPolicy.address("/api/fide/player", bad) == null);
        for (String bad : new String[]{"/api/fide/player/1503014", "/api/fide/player/../account"}) require(BroadcastPolicy.address(bad, null) == null && BroadcastPolicy.address(bad, "q=carlsen") == null);
        System.out.println("Transmissões: só os endereços públicos do Lichess que o app usa.");
    }
    private static void require(boolean condition) { if (!condition) throw new AssertionError(); }
}
