/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import android.webkit.JavascriptInterface;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.Key;
import java.security.KeyStore;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/**
 * The account grant, sealed by an Android Keystore key in private preferences.
 * The manifest excludes preferences from backup and device transfer. Nothing is logged.
 */
final class SessionVault {
    private static final String KEY_ALIAS = "lancemate-account";
    private static final String PREFERENCES = "lance-account";
    private static final String VALUE = "grant";
    private static final String TRANSFORMATION = "AES/GCM/NoPadding";
    private static final int LIMIT = 24 * 1024;

    private final SharedPreferences preferences;

    SessionVault(Context context) {
        preferences = context.getSharedPreferences(PREFERENCES, Context.MODE_PRIVATE);
    }

    @JavascriptInterface
    public synchronized boolean save(String grant) {
        if (grant == null || grant.isEmpty() || grant.length() > LIMIT) return false;
        try {
            Cipher cipher = Cipher.getInstance(TRANSFORMATION);
            cipher.init(Cipher.ENCRYPT_MODE, key());
            String sealed = Base64.encodeToString(cipher.getIV(), Base64.NO_WRAP) + "."
                    + Base64.encodeToString(cipher.doFinal(grant.getBytes(StandardCharsets.UTF_8)), Base64.NO_WRAP);
            // Synchronous: closing the app right after signing in must keep the account.
            return preferences.edit().putString(VALUE, sealed).commit();
        } catch (GeneralSecurityException | IOException unavailable) {
            return false;
        }
    }

    @JavascriptInterface
    public synchronized String load() {
        String sealed = preferences.getString(VALUE, "");
        int separator = sealed.indexOf('.');
        if (separator < 1) return "";
        try {
            Cipher cipher = Cipher.getInstance(TRANSFORMATION);
            cipher.init(Cipher.DECRYPT_MODE, key(),
                    new GCMParameterSpec(128, Base64.decode(sealed.substring(0, separator), Base64.NO_WRAP)));
            return new String(cipher.doFinal(Base64.decode(sealed.substring(separator + 1), Base64.NO_WRAP)),
                    StandardCharsets.UTF_8);
        } catch (GeneralSecurityException | IOException | IllegalArgumentException unreadable) {
            return "";
        }
    }

    @JavascriptInterface
    public synchronized boolean clear() {
        return preferences.edit().remove(VALUE).commit();
    }

    private static SecretKey key() throws GeneralSecurityException, IOException {
        KeyStore store = KeyStore.getInstance("AndroidKeyStore");
        store.load(null);
        Key existing = store.getKey(KEY_ALIAS, null);
        if (existing instanceof SecretKey) return (SecretKey) existing;
        KeyGenerator generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
        generator.init(new KeyGenParameterSpec.Builder(KEY_ALIAS,
                KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setKeySize(256)
                .build());
        return generator.generateKey();
    }
}
