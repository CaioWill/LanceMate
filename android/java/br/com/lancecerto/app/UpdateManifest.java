/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import java.net.MalformedURLException;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.PublicKey;
import java.security.MessageDigest;
import java.security.Signature;
import java.util.Base64;

final class UpdateManifest {
    static final int MAX_MANIFEST = 16000;
    static final long MAX_APK = 256L * 1024 * 1024;
    static final String FILE = "Lance_Certo_Atualizacao.lcu";
    static final String MAGIC = "LANCE-UPDATE-1";
    static final String MAGIC_V2 = "LANCE-UPDATE-2";
    static final long MAX_VALIDITY = 366L * 86400;
    static final String APK_PATTERN = "[A-Za-z0-9][A-Za-z0-9_.-]{0,95}\\.apk";
    static final String PACKAGE_PATTERN = "br\\.com\\.lancecerto\\.(aprender|app)";
    final String repository, channel, packageName, name, apk, hash, notes;
    final long versionCode, size, sequence, issued, expires;
    final String commit, state, payloadHash;

    static boolean validRepository(String repository) {
        return repository != null && repository.matches("[A-Za-z0-9-]{1,39}/[A-Za-z0-9_][A-Za-z0-9_.-]{0,99}");
    }

    static boolean validChannel(String channel) {
        return "stable".equals(channel);
    }

    /** Official releases use one tag shape only: v followed by three numbers. */
    static boolean validTag(String tag) {
        return tag != null && tag.length() <= 40
                && tag.matches("v(?:0|[1-9][0-9]*)\\.(?:0|[1-9][0-9]*)\\.(?:0|[1-9][0-9]*)");
    }

    String tag() { return "v"+name; }

    static URL latestReleaseUrl(String repo) throws MalformedURLException {
        if (!validRepository(repo)) throw new MalformedURLException("Origem da atualização inválida.");
        return new URL("https://api.github.com/repos/"+repo+"/releases/latest");
    }

    private UpdateManifest(String[] fields, String payloadHash) {
        boolean v2 = fields.length == 16 && MAGIC_V2.equals(fields[0]);
        if ((!v2 && (fields.length != 11 || !MAGIC.equals(fields[0]))) || !validRepository(fields[1])
                || !validChannel(fields[2]) || !fields[3].matches(PACKAGE_PATTERN)
                || !fields[4].matches("[1-9][0-9]{0,9}")
                || !validTag("v"+fields[5]) || !fields[6].matches(APK_PATTERN)
                || !fields[7].matches("[1-9][0-9]{0,8}") || !fields[8].matches("[a-f0-9]{64}")
                || !fields[fields.length-1].isEmpty()) throw new IllegalArgumentException("Metadados inválidos.");

        repository = fields[1];
        channel = fields[2];
        packageName = fields[3];
        versionCode = Long.parseLong(fields[4]);
        name = fields[5];
        apk = fields[6];
        size = Long.parseLong(fields[7]);
        hash = fields[8];
        byte[] content = Base64.getDecoder().decode(fields[9]);
        if (size > MAX_APK || versionCode > 2100000000L || content.length > 6500) {
            throw new IllegalArgumentException("Metadados fora dos limites.");
        }
        notes = new String(content, StandardCharsets.UTF_8);
        this.payloadHash = payloadHash;
        if (v2) {
            if (!fields[10].matches("[1-9][0-9]{0,14}") || !fields[11].matches("[1-9][0-9]{0,11}")
                    || !fields[12].matches("[1-9][0-9]{0,11}") || !fields[13].matches("[a-f0-9]{40}")
                    || !("active".equals(fields[14]) || "suspended".equals(fields[14]))) {
                throw new IllegalArgumentException("Política de atualização inválida.");
            }
            sequence=Long.parseLong(fields[10]); issued=Long.parseLong(fields[11]); expires=Long.parseLong(fields[12]);
            commit=fields[13]; state=fields[14];
            if (expires<=issued || expires-issued>MAX_VALIDITY) throw new IllegalArgumentException("Validade inválida.");
        } else {
            sequence=issued=expires=0; commit=""; state="legacy";
        }
    }

    /** The signed file as one line: Android's preferences change a text that ends in a line break. */
    static String keep(byte[] file) { return Base64.getEncoder().encodeToString(file); }
    static byte[] kept(String line) { return Base64.getDecoder().decode(line.trim()); }

    static UpdateManifest verify(byte[] file, PublicKey key, String repo, String channel, String packageName)
            throws GeneralSecurityException {
        if (file.length > MAX_MANIFEST) throw new IllegalArgumentException("Metadados fora dos limites.");
        String[] envelope = new String(file, StandardCharsets.US_ASCII).split("\n", -1);
        if (envelope.length != 3 || !envelope[2].isEmpty()) throw new IllegalArgumentException("Envelope inválido.");
        byte[] payload = Base64.getDecoder().decode(envelope[0]);
        Signature verifier = Signature.getInstance("SHA256withRSA");
        verifier.initVerify(key);
        verifier.update(payload);
        if (!verifier.verify(Base64.getDecoder().decode(envelope[1]))) {
            throw new GeneralSecurityException("Assinatura dos metadados inválida.");
        }
        UpdateManifest update = new UpdateManifest(new String(payload, StandardCharsets.US_ASCII).split("\n", -1),
                hex(MessageDigest.getInstance("SHA-256").digest(payload)));
        if (!repo.equalsIgnoreCase(update.repository) || !channel.equals(update.channel)
                || !packageName.equals(update.packageName)) {
            throw new GeneralSecurityException("Metadados de outra edição ou canal.");
        }
        return update;
    }

    // Pure signed policy. Same sequence is idempotent only for identical signed bytes.
    // Local ledger is channel scoped; installed version is a separate global floor.
    void enforce(long now, long highest, long priorSequence, String priorHash, long revoked, String priorArtifact, long lastNow)
            throws GeneralSecurityException {
        if (sequence<=0 || now<lastNow || issued>now || expires<=now || versionCode<highest
                || sequence<priorSequence || (sequence==priorSequence && !payloadHash.equals(priorHash))
                || (versionCode==highest && !priorArtifact.isEmpty() && !artifactIdentity().equals(priorArtifact))
                || ("active".equals(state) && versionCode<=revoked)) {
            throw new GeneralSecurityException("Política expirada, revogada ou anterior.");
        }
    }

    String artifactIdentity() { return versionCode+"|"+name+"|"+apk+"|"+size+"|"+hash+"|"+commit; }

    boolean sameArtifact(UpdateManifest other) {
        return other!=null && repository.equalsIgnoreCase(other.repository) && channel.equals(other.channel)
                && packageName.equals(other.packageName) && versionCode==other.versionCode && name.equals(other.name)
                && apk.equals(other.apk) && size==other.size && hash.equals(other.hash) && commit.equals(other.commit);
    }

    boolean active() { return "active".equals(state); }

    static URL assetUrl(String repo, String tag, String asset) throws MalformedURLException {
        if (!validRepository(repo) || !validTag(tag) || !(FILE.equals(asset) || asset.matches(APK_PATTERN))) {
            throw new MalformedURLException("Origem da atualização inválida.");
        }
        return new URL("https://github.com/"+repo+"/releases/download/"+tag+"/"+asset);
    }

    static boolean allowedDownload(URL url) {
        return "https".equals(url.getProtocol()) && (url.getPort() == -1 || url.getPort() == 443)
                && url.getUserInfo() == null && url.getRef() == null
                && ("github.com".equalsIgnoreCase(url.getHost())
                    || "release-assets.githubusercontent.com".equalsIgnoreCase(url.getHost())
                    || "objects.githubusercontent.com".equalsIgnoreCase(url.getHost()));
    }

    static boolean allowedRedirect(URL from, URL to) {
        if (!allowedDownload(from) || !allowedDownload(to)) return false;
        if ("github.com".equalsIgnoreCase(to.getHost()))
            return "github.com".equalsIgnoreCase(from.getHost()) && from.getPath().equals(to.getPath())
                    && to.getQuery()==null;
        return true;
    }

    boolean matchesApk(String pkg, long code, String versionName, long bytes, String sha256) {
        return packageName.equals(pkg) && versionCode == code && name.equals(versionName)
                && size == bytes && hash.equals(sha256);
    }

    static String hex(byte[] bytes) {
        StringBuilder display = new StringBuilder(bytes.length * 2);
        for (byte value : bytes) {
            display.append(Character.forDigit((value & 0xff) >>> 4, 16));
            display.append(Character.forDigit(value & 15, 16));
        }
        return display.toString();
    }
}
