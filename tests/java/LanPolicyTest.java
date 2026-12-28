/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

final class LanPolicyTest {
    public static void main(String[] args) {
        require("192.168.0.10:8780".equals(LanPolicy.host("192.168.0.10")));
        require("10.1.2.3:8781".equals(LanPolicy.host("10.1.2.3:8781")));
        require(LanPolicy.host("172.16.0.1") != null && LanPolicy.host("172.31.255.1") != null);
        for (String bad : new String[]{null, "", "8.8.8.8", "127.0.0.1", "172.32.0.1", "172.15.0.1", "192.169.0.1", "0.0.0.0", "169.254.1.1", "192.168.0.256", "192.168.0.010",
            "192.168.0.1:80", "192.168.0.1:70000", "192.168.0.1/x", "http://192.168.0.1", "192.168.0.1:8780@evil.example", "evil.example", "192.168.0.1\r\nX: y", "::1"}) {
            require(LanPolicy.host(bad) == null);
        }
        require(LanPolicy.token("") && LanPolicy.token("0123456789abcdef0123456789abcdef0123456789abcdef"));
        require(!LanPolicy.token("eyJhbGciOi.eyJzdWIiOi.c2lnbmF0dXJl") && !LanPolicy.token("sb_publishable_test_only_0000000000000") && !LanPolicy.token(null));
        require(LanPolicy.body("") && LanPolicy.body("{\"type\":\"session\"}") && !LanPolicy.body("GET /") && !LanPolicy.body("{" + new String(new char[5000]) + "}"));
        String head = LanPolicy.head("192.168.0.10:8780", "", 0);
        require(head.startsWith("GET /lan-api HTTP/1.0\r\nHost: 192.168.0.10:8780\r\nOrigin: http://192.168.0.10:8780\r\n") && !head.contains("Authorization"));
        require(LanPolicy.head("10.0.0.2:8780", "ab", 5).startsWith("POST /lan-api ") && LanPolicy.head("10.0.0.2:8780", "ab", 5).contains("Content-Length: 5\r\n"));
        require(LanPolicy.status("HTTP/1.1 409 Conflict\r\nContent-Type: application/json") == 409);
        require(LanPolicy.status("HTTP/1.1 200 OK\r\nContent-Type: text/html") == 0 && LanPolicy.status("SSH-2.0-x") == 0);
        System.out.println("Rede local: só endereço da casa, só o caminho do jogo, sem token de conta.");
    }
    private static void require(boolean condition) { if (!condition) throw new AssertionError(); }
}
