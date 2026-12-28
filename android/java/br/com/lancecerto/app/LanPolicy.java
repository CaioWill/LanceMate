/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

/** What the app may ask of a computer in the house: only the game service, only by a private IPv4, never with a token of the account. */
final class LanPolicy {
    static final int PORT = 8780, REQUEST = 4096, RESPONSE = 64 * 1024;
    private LanPolicy() {}

    /** "192.168.0.10" or "192.168.0.10:8781" as "address:port"; null for anything else. */
    static String host(String typed) {
        if (typed == null || !typed.matches("\\d{1,3}(\\.\\d{1,3}){3}(:\\d{4,5})?")) return null;
        String[] parts = typed.split(":", 2);
        String[] numbers = parts[0].split("\\.");
        int[] ip = new int[4];
        for (int index = 0; index < 4; index++) {
            if (numbers[index].length() > 1 && numbers[index].startsWith("0")) return null;
            ip[index] = Integer.parseInt(numbers[index]);
            if (ip[index] > 255) return null;
        }
        boolean home = ip[0] == 10 || ip[0] == 192 && ip[1] == 168 || ip[0] == 172 && ip[1] >= 16 && ip[1] <= 31;
        int port = parts.length == 2 ? Integer.parseInt(parts[1]) : PORT;
        return home && port >= 1024 && port <= 65535 ? parts[0] + ":" + port : null;
    }

    /** The session of the house is 48 hexadecimal digits. A token of the account never has this shape. */
    static boolean token(String token) { return token != null && (token.isEmpty() || token.matches("[0-9a-f]{48}")); }

    static boolean body(String body) {
        return body != null && (body.isEmpty() || body.startsWith("{") && body.endsWith("}") && body.length() <= REQUEST);
    }

    /** Empty body: only asks who is there. HTTP/1.0, so the answer comes whole and the connection ends with it. */
    static String head(String host, String token, int length) {
        return (length == 0 ? "GET" : "POST") + " /lan-api HTTP/1.0\r\nHost: " + host + "\r\nOrigin: http://" + host + "\r\nAccept: application/json\r\n"
                + (length == 0 ? "" : "Content-Type: application/json\r\nContent-Length: " + length + "\r\n")
                + (token.isEmpty() ? "" : "Authorization: Bearer " + token + "\r\n") + "Connection: close\r\n\r\n";
    }

    /** Status of an answer in JSON; 0 when it is not one. */
    static int status(String head) {
        String[] lines = head.split("\r\n");
        if (!lines[0].matches("HTTP/1\\.[01] [1-5]\\d\\d( .*)?")) return 0;
        for (String line : lines) {
            if (line.toLowerCase(java.util.Locale.ROOT).matches("content-type:\\s*application/json(;.*)?")) return Integer.parseInt(lines[0].substring(9, 12));
        }
        return 0;
    }
}
