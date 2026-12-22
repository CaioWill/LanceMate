/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

/** Fail closed until a separately authorized, server-backed beta grant exists. */
final class UpdateChannelPolicy {
    private UpdateChannelPolicy() {}
    static boolean allowed(String channel) { return "stable".equals(channel); }
    static String selected(String preference) { return allowed(preference) ? preference : "stable"; }
}
