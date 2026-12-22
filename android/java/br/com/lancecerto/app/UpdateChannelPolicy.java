/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

/** Only the stable channel exists; any other saved value falls back to it. */
final class UpdateChannelPolicy {
    private UpdateChannelPolicy() {}
    static boolean allowed(String channel) { return "stable".equals(channel); }
    static String selected(String preference) { return allowed(preference) ? preference : "stable"; }
}
