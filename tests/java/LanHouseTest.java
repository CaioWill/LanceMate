/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.NetworkInterface;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.Collections;

final class LanHouseTest {
    private static LanHouse house;

    public static void main(String[] args) throws Exception {
        for (String good : new String[]{"wlan0", "swlan0", "ap0", "ap_br_wlan0", "eth0", "softap0"}) require(LanPolicy.house(good));
        for (String bad : new String[]{null, "", "rmnet_data0", "ccmni0", "tun0", "lo", "dummy0", "p2p0", "wlan0:x"}) require(!LanPolicy.house(bad));
        String host = "192.168.0.10:8780", token = "0123456789abcdef0123456789abcdef0123456789abcdef";
        LanPolicy.Asked asked = LanPolicy.asked(LanPolicy.head(host, token, 20), host);
        require(asked.status == 0 && asked.length == 20 && asked.token.equals(token)); // what the app sends is what the app takes
        require(LanPolicy.asked(LanPolicy.head(host, "", 0), host).status == 200);
        String post = LanPolicy.head(host, "", 20);
        require(LanPolicy.asked(post.replace("Host: " + host, "Host: evil.example"), host).status == 421);
        require(LanPolicy.asked(post.replace("Origin: http://" + host, "Origin: http://evil.example"), host).status == 403);
        require(LanPolicy.asked(post.replace("Origin: http://" + host + "\r\n", ""), host).status == 403);
        require(LanPolicy.asked(post.replace("/lan-api", "/index.html"), host).status == 404 && LanPolicy.asked("", host).status == 404);
        require(LanPolicy.asked(post.replace("Length: 20", "Length: 5000"), host).status == 400 && LanPolicy.asked(post.replace("Length: 20", "Length: -1"), host).status == 400);
        require(LanPolicy.asked(post.replace("application/json\r\nContent", "text/plain\r\nContent"), host).status == 400);
        require(LanPolicy.asked(more(post, "Transfer-Encoding: chunked"), host).status == 400 && LanPolicy.asked(more(post, "Host: " + host), host).status == 400);
        require(LanPolicy.asked(more(post, "Authorization: Bearer eyJhbGciOi.eyJzdWIiOi.c2ln"), host).status == 401);

        String own = own();
        if (own == null) { System.out.println("Celular anfitrião: regras conferidas; sem rede privada aqui, a porta não foi provada."); return; }
        int port = 18790;
        while (house == null) {
            try { house = new LanHouse(own + ":" + port, (id, session, body) -> { if (!body.contains("silencio")) house.answer(id, 200, "{\"eco\":" + body.length() + ",\"é\":\"" + session.length() + "\"}"); }); }
            catch (IOException taken) { if (++port > 18799) throw taken; }
        }
        host = own + ":" + port;
        require(send(LanPolicy.head(host, "", 0)).endsWith("\r\n\r\n{\"protocol\":1}"));
        String answer = send(LanPolicy.head(host, token, 18) + "{\"type\":\"session\"}");
        require(answer.startsWith("HTTP/1.1 200 ") && answer.endsWith("{\"eco\":18,\"é\":\"48\"}") && LanPolicy.status(answer.substring(0, answer.indexOf("\r\n\r\n"))) == 200);
        require(send(LanPolicy.head(host, "", 18).replace("Host: " + own, "Host: x") + "{\"type\":\"session\"}").startsWith("HTTP/1.1 421 "));
        // Many at once: everyone has an answer or a closed door, and the next one still gets in.
        Thread[] crowd = new Thread[30];
        final String where = host;
        for (int index = 0; index < crowd.length; index++) { crowd[index] = new Thread(() -> { try { send(LanPolicy.head(where, "", 0)); } catch (IOException refused) { /* full */ } }); crowd[index].start(); }
        for (Thread each : crowd) each.join();
        require(send(LanPolicy.head(host, "", 0)).contains("protocol"));
        // Who says nothing, and a page that does not answer, do not hold the door.
        long before = System.nanoTime();
        try (Socket quiet = open()) { quiet.getOutputStream().write("POST ".getBytes(StandardCharsets.US_ASCII)); require(quiet.getInputStream().read() < 0); }
        require((System.nanoTime() - before) / 1000000L < 6000);
        require(send(LanPolicy.head(host, "", 12) + "{\"silencio\"}").startsWith("HTTP/1.1 503 "));
        house.answer(1, 200, "{}"); // late
        // One device takes at most four places at a time: the fifth finds the door closed, and it opens again when the others leave.
        Socket[] held = new Socket[4];
        for (int index = 0; index < held.length; index++) { held[index] = open(); held[index].getOutputStream().write("POST ".getBytes(StandardCharsets.US_ASCII)); }
        Thread.sleep(200);
        try (Socket fifth = open()) { fifth.setSoTimeout(1000); int got; try { got = fifth.getInputStream().read(); } catch (java.net.SocketTimeoutException waiting) { throw new AssertionError("the fifth got in"); } catch (IOException shut) { got = -1; } require(got < 0); }
        for (Socket each : held) each.close();
        Thread.sleep(300);
        require(send(LanPolicy.head(host, "", 0)).contains("protocol"));
        house.close();
        try (Socket gone = open()) { require(false); } catch (IOException closed) { /* the rooms are closed */ }
        System.out.println("Celular anfitrião: só o serviço do jogo, só pelo endereço da casa, e a porta fecha.");
        System.exit(0);
    }

    private static Socket open() throws IOException {
        Socket socket = new Socket();
        int colon = house.host.lastIndexOf(':');
        socket.connect(new InetSocketAddress(house.host.substring(0, colon), Integer.parseInt(house.host.substring(colon + 1))), 2000);
        socket.setSoTimeout(8000);
        return socket;
    }

    private static String send(String request) throws IOException {
        try (Socket socket = open()) {
            socket.getOutputStream().write(request.getBytes(StandardCharsets.UTF_8));
            ByteArrayOutputStream all = new ByteArrayOutputStream();
            InputStream input = socket.getInputStream();
            for (int one; (one = input.read()) >= 0; ) all.write(one);
            return all.toString("UTF-8");
        }
    }

    private static String own() throws IOException {
        for (NetworkInterface each : Collections.list(NetworkInterface.getNetworkInterfaces())) {
            if (!each.isUp() || each.isLoopback()) continue;
            for (InetAddress address : Collections.list(each.getInetAddresses()))
                if (address instanceof Inet4Address && LanPolicy.host(address.getHostAddress()) != null) return address.getHostAddress();
        }
        return null;
    }

    private static String more(String head, String line) { return head.replace("Connection: close", line + "\r\nConnection: close"); }

    private static void require(boolean condition) { if (!condition) throw new AssertionError(); }
}
