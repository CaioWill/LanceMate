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

    /** The names Android gives to Wi-Fi, cable and hotspot. The mobile network is rmnet or ccmni, and a VPN is tun. */
    static boolean house(String network) { return network != null && network.matches("(wlan|swlan|ap|softap|eth|rndis|usb)[_a-z]*\\d*"); }

    /** What a device asked of the rooms of this phone. status 0: a request for the page; 200: who is there; anything else is refused. */
    static final class Asked {
        final int status, length;
        final String token;
        Asked(int status, int length, String token) { this.status = status; this.length = length; this.token = token; }
    }

    static Asked asked(String head, String host) {
        String[] lines = head.split("\r\n");
        if (!lines[0].matches("(GET|POST) /lan-api HTTP/1\\.[01]")) return new Asked(404, 0, "");
        boolean post = lines[0].startsWith("POST");
        String where = null, origin = null, type = null, token = "";
        int length = -1;
        for (int index = 1; index < lines.length; index++) {
            int colon = lines[index].indexOf(':');
            if (colon < 1) return new Asked(400, 0, "");
            String name = lines[index].substring(0, colon).toLowerCase(java.util.Locale.ROOT), value = lines[index].substring(colon + 1).trim();
            switch (name) {
                case "host": if (where != null) return new Asked(400, 0, ""); where = value; break;
                case "origin": origin = value; break;
                case "content-type": type = value; break;
                case "transfer-encoding": return new Asked(400, 0, "");
                case "content-length": if (length >= 0 || !value.matches("\\d{1,4}")) return new Asked(400, 0, ""); length = Integer.parseInt(value); break;
                case "authorization": if (!value.matches("Bearer [0-9a-f]{48}")) return new Asked(401, 0, ""); token = value.substring(7); break;
                default: break;
            }
        }
        // A page of the internet that points a name of its own to this address is refused here.
        if (!host.equals(where)) return new Asked(421, 0, "");
        if (!post) return new Asked(200, 0, "");
        if (!("http://" + host).equals(origin)) return new Asked(403, 0, "");
        if (!"application/json".equals(type) || length < 2 || length > REQUEST) return new Asked(400, 0, "");
        return new Asked(0, length, token);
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
