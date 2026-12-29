/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.webkit.JavascriptInterface;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.RejectedExecutionException;

/** A game with the computer of the house. Plain HTTP stays closed in network.xml: this one road goes to one path of a private address. */
final class NativeLan {
    interface Result { void ready(int id, int status, String text); }
    private static final int CONNECT = 4000, READ = 5000;
    private final Context context;
    private final Result display;
    private final ExecutorService network = Executors.newFixedThreadPool(2, work -> new Thread(work, "lance-lan"));
    private final Map<Integer, Socket> requests = new HashMap<>();
    private boolean closed;

    NativeLan(Context context, Result display) { this.context = context.getApplicationContext(); this.display = display; }

    @JavascriptInterface public synchronized boolean send(int id, String address, String token, String body) {
        String host = LanPolicy.host(address);
        if (closed || id < 1 || requests.size() >= 4 || requests.containsKey(id) || host == null || !LanPolicy.token(token) || !LanPolicy.body(body)) return false;
        Socket socket = new Socket();
        requests.put(id, socket);
        try { network.execute(() -> exchange(id, socket, host, token, body.getBytes(StandardCharsets.UTF_8))); }
        catch (RejectedExecutionException stopped) { requests.remove(id); return false; }
        return true;
    }

    @JavascriptInterface public void cancel(int id) {
        Socket socket;
        synchronized (this) { socket = requests.remove(id); }
        if (socket != null) shut(socket);
    }

    void close() {
        Socket[] open;
        synchronized (this) { closed = true; open = requests.values().toArray(new Socket[0]); requests.clear(); }
        for (Socket socket : open) shut(socket);
        network.shutdownNow();
    }

    private static void shut(Socket socket) { try { socket.close(); } catch (IOException ignored) {} }

    /** A Wi-Fi without internet is not the network Android uses by itself, and the computer is on it. */
    private void useHouse(Socket socket) {
        ConnectivityManager manager = context.getSystemService(ConnectivityManager.class);
        if (manager == null) return;
        for (Network candidate : manager.getAllNetworks()) {
            NetworkCapabilities can = manager.getNetworkCapabilities(candidate);
            if (can == null || can.hasTransport(NetworkCapabilities.TRANSPORT_VPN)
                    || !can.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) && !can.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET)) continue;
            try { candidate.bindSocket(socket); return; } catch (IOException | RuntimeException refused) { /* The one Android uses stays. */ }
        }
    }

    private void exchange(int id, Socket socket, String host, String token, byte[] body) {
        int status = 0;
        String text = "";
        try {
            int colon = host.lastIndexOf(':');
            // The rooms this phone keeps are reached from inside, without choosing a network.
            if (java.net.NetworkInterface.getByInetAddress(InetAddress.getByName(host.substring(0, colon))) == null) useHouse(socket);
            socket.connect(new InetSocketAddress(InetAddress.getByName(host.substring(0, colon)), Integer.parseInt(host.substring(colon + 1))), CONNECT);
            socket.setSoTimeout(READ);
            ByteArrayOutputStream request = new ByteArrayOutputStream();
            request.write(LanPolicy.head(host, token, body.length).getBytes(StandardCharsets.US_ASCII));
            request.write(body);
            socket.getOutputStream().write(request.toByteArray());
            socket.getOutputStream().flush();
            String answer = read(socket.getInputStream());
            int split = answer.indexOf("\r\n\r\n");
            if (split > 0) {
                status = LanPolicy.status(answer.substring(0, split));
                if (status != 0) text = answer.substring(split + 4);
            }
        } catch (IOException | RuntimeException unavailable) {
            status = 0; text = "";
        } finally { shut(socket); }
        synchronized (this) { if (requests.remove(id) == null) return; }
        display.ready(id, status, text);
    }

    private static String read(InputStream input) throws IOException {
        ByteArrayOutputStream all = new ByteArrayOutputStream();
        byte[] part = new byte[4096];
        long end = System.nanoTime() + READ * 1000000L;
        for (int size; (size = input.read(part)) >= 0; ) {
            all.write(part, 0, size);
            if (all.size() > LanPolicy.RESPONSE || System.nanoTime() > end) throw new IOException("Resposta recusada.");
        }
        return all.toString("UTF-8");
    }
}
