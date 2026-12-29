/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.webkit.JavascriptInterface;

import java.io.IOException;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.net.SocketException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import org.json.JSONArray;
import org.json.JSONObject;

/** Opens and closes the rooms of the house on this phone. No permission beyond the internet the app already has. */
final class NativeLanHost {
    private static final int PORTS = 5;
    private final LanHouse.Game game;
    private LanHouse house;
    private boolean closed;

    NativeLanHost(LanHouse.Game game) { this.game = game; }

    /** Wi-Fi, cable or the phone's own hotspot. Never the mobile network, which also uses private addresses, nor a VPN. */
    private static List<String> addresses() {
        List<String> found = new ArrayList<>();
        try {
            for (NetworkInterface each : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!each.isUp() || each.isLoopback() || !LanPolicy.house(each.getName())) continue;
                for (InetAddress own : Collections.list(each.getInetAddresses()))
                    if (own instanceof Inet4Address && LanPolicy.host(own.getHostAddress()) != null) found.add(own.getHostAddress());
            }
        } catch (SocketException | RuntimeException unavailable) { found.clear(); }
        return found;
    }

    @JavascriptInterface public synchronized String state() {
        List<String> own = addresses();
        // The Wi-Fi changed or went away: that door leads nowhere.
        if (house != null && !own.contains(house.host.substring(0, house.host.lastIndexOf(':')))) shut();
        String address = house == null ? "" : house.host.endsWith(":" + LanPolicy.PORT) ? house.host.substring(0, house.host.lastIndexOf(':')) : house.host;
        try { return new JSONObject().put("address", address).put("addresses", new JSONArray(own)).toString(); }
        catch (org.json.JSONException impossible) { return "{}"; }
    }

    @JavascriptInterface public synchronized String start(String wanted) {
        if (house == null && !closed) {
            List<String> own = addresses();
            String ip = own.contains(wanted) ? wanted : own.isEmpty() ? null : own.get(0);
            for (int port = LanPolicy.PORT; ip != null && house == null && port < LanPolicy.PORT + PORTS; port++) {
                try { house = new LanHouse(ip + ":" + port, game); } catch (IOException taken) { /* the next one */ }
            }
        }
        return state();
    }

    @JavascriptInterface public synchronized String stop() { shut(); return state(); }

    @JavascriptInterface public synchronized void answer(int id, int status, String text) { if (house != null) house.answer(id, status, text); }

    private void shut() { if (house != null) house.close(); house = null; }

    synchronized void close() { closed = true; shut(); }
}
