/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

/**
 * The door of the rooms this phone keeps (app/core/lan-host.js). It listens on one private address, only while the person
 * wants, and lets in only the game service: no page, no file and no other path. Plain Java, so that it is tested anywhere.
 */
final class LanHouse {
    interface Game { void ask(int id, String token, String body); }
    private static final int GUESTS = 8, WAITING = 24, EACH = 4, READ = 4000, ANSWER = 4500, HEAD = 4096;

    private static final class Pending { int status; String text; }

    final String host;
    private final ServerSocket door;
    private final Game game;
    private final ThreadPoolExecutor guests = new ThreadPoolExecutor(GUESTS, GUESTS, 20, TimeUnit.SECONDS, new ArrayBlockingQueue<>(WAITING),
            work -> new Thread(work, "lance-house"));
    private final Map<Integer, Pending> pending = new HashMap<>();
    private final Map<InetAddress, Integer> inside = new HashMap<>();
    private int next;
    private volatile boolean closed;

    /** address:port already accepted by LanPolicy.host. */
    LanHouse(String host, Game game) throws IOException {
        this.host = host;
        this.game = game;
        int colon = host.lastIndexOf(':');
        door = new ServerSocket();
        try {
            door.setReuseAddress(true);
            door.bind(new InetSocketAddress(InetAddress.getByName(host.substring(0, colon)), Integer.parseInt(host.substring(colon + 1))), 16);
        } catch (IOException taken) { door.close(); throw taken; }
        guests.allowCoreThreadTimeOut(true);
        Thread listen = new Thread(this::listen, "lance-house-door");
        listen.setDaemon(true);
        listen.start();
    }

    private void listen() {
        while (!closed) {
            Socket guest;
            try { guest = door.accept(); } catch (IOException gone) { 
                if (closed || door.isClosed()) return;
                try { Thread.sleep(200); } catch (InterruptedException stopped) { return; } // no memory for one more: not a busy loop
                continue;
            }
            InetAddress from = guest.getInetAddress();
            if (!enter(from)) { shut(guest); continue; }
            try { guests.execute(() -> { try { serve(guest); } finally { leave(from); } }); }
            catch (RejectedExecutionException full) { leave(from); shut(guest); }
        }
    }

    /** One device cannot hold every place: a game needs two requests at a time. */
    private boolean enter(InetAddress from) {
        synchronized (inside) {
            int now = inside.getOrDefault(from, 0);
            if (now >= EACH) return false;
            inside.put(from, now + 1);
            return true;
        }
    }

    private void leave(InetAddress from) {
        synchronized (inside) { if (inside.merge(from, -1, Integer::sum) <= 0) inside.remove(from); }
    }

    private void serve(Socket guest) {
        try {
            // Only who is in the same house: a phone may have other networks at the same time.
            if (LanPolicy.host(guest.getInetAddress().getHostAddress()) == null) return;
            guest.setSoTimeout(READ);
            long end = System.nanoTime() + READ * 1000000L;
            InputStream input = guest.getInputStream();
            LanPolicy.Asked asked = LanPolicy.asked(head(input, end), host);
            if (asked.status != 0) { answer(guest, asked.status, asked.status == 200 ? "{\"protocol\":1}" : "{\"error\":\"Pedido inválido.\"}"); return; }
            byte[] body = new byte[asked.length];
            for (int at = 0, size; at < body.length; at += size) {
                size = input.read(body, at, body.length - at);
                if (size < 0 || System.nanoTime() > end) return;
            }
            Pending done = ask(asked.token, new String(body, StandardCharsets.UTF_8));
            answer(guest, done == null ? 503 : done.status, done == null ? "{\"error\":\"Falha no servidor local.\"}" : done.text);
        } catch (IOException | RuntimeException unavailable) {
            // The device tries again by itself.
        } finally { shut(guest); }
    }

    private static String head(InputStream input, long end) throws IOException {
        ByteArrayOutputStream all = new ByteArrayOutputStream();
        for (int same = 0; same < 4; ) {
            int one = input.read();
            if (one < 0 || all.size() >= HEAD || System.nanoTime() > end) throw new IOException("Pedido recusado.");
            all.write(one);
            same = one == (same % 2 == 0 ? '\r' : '\n') ? same + 1 : one == '\r' ? 1 : 0;
        }
        return all.toString("US-ASCII");
    }

    private Pending ask(String token, String body) {
        Pending mine = new Pending();
        int id;
        synchronized (pending) { id = ++next; pending.put(id, mine); }
        game.ask(id, token, body);
        synchronized (pending) {
            long end = System.nanoTime() + ANSWER * 1000000L;
            try {
                for (long left; mine.status == 0 && !closed && (left = (end - System.nanoTime()) / 1000000L) > 0; ) pending.wait(left);
            } catch (InterruptedException stopped) { Thread.currentThread().interrupt(); }
            pending.remove(id);
            return mine.status == 0 ? null : mine;
        }
    }

    /** The page answers a request; one that is late or unknown changes nothing. */
    void answer(int id, int status, String text) {
        if (status < 200 || status > 599 || text == null || text.length() > LanPolicy.RESPONSE / 4) return;
        synchronized (pending) {
            Pending waiting = pending.get(id);
            if (waiting == null || waiting.status != 0) return;
            waiting.text = text;
            waiting.status = status;
            pending.notifyAll();
        }
    }

    private static void answer(Socket guest, int status, String text) throws IOException {
        byte[] body = text.getBytes(StandardCharsets.UTF_8);
        guest.getOutputStream().write(("HTTP/1.1 " + status + " LanceMate\r\nContent-Type: application/json\r\nContent-Length: " + body.length
                + "\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n").getBytes(StandardCharsets.US_ASCII));
        guest.getOutputStream().write(body);
        guest.getOutputStream().flush();
    }

    private static void shut(Socket socket) { try { socket.close(); } catch (IOException ignored) {} }

    void close() {
        closed = true;
        try { door.close(); } catch (IOException ignored) {}
        synchronized (pending) { pending.notifyAll(); }
        guests.shutdownNow();
    }
}
