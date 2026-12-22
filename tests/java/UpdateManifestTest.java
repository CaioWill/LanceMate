/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.security.GeneralSecurityException;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.Signature;
import java.security.cert.CertificateFactory;
import java.util.Base64;

final class UpdateManifestTest {
    private static final String REPO="test-owner/lance-certo";
    private static final String PKG="br.com.lancecerto.aprender";
    private static final String HASH="cafebabecafebabecafebabecafebabecafebabecafebabecafebabecafebabe";

    public static void main(String[] args) throws Exception {
        if (args.length==2) {
            byte[] envelope=Files.readAllBytes(Paths.get(args[0]));
            java.security.cert.Certificate cert;
            try (java.io.InputStream input=Files.newInputStream(Paths.get(args[1]))) {
                cert=CertificateFactory.getInstance("X.509").generateCertificate(input);
            }
            UpdateManifest release=UpdateManifest.verify(envelope,cert.getPublicKey(),REPO,"stable",PKG);
            require(release.size>1024 && UpdateManifest.validTag(release.tag()));
            System.out.println("Manifesto produzido pelo script: certificado, pacote, canal e metadados válidos.");
            return;
        }
        KeyPairGenerator keys=KeyPairGenerator.getInstance("RSA");
        keys.initialize(2048);
        KeyPair key=keys.generateKeyPair();
        String payload=String.join("\n",UpdateManifest.MAGIC,REPO,"stable",PKG,"9","1.0.0",
                "LanceMate-v1.0.0.apk","24400000",HASH,
                Base64.getEncoder().encodeToString("Nova versão".getBytes(StandardCharsets.UTF_8)),"");
        byte[] envelope=sign(payload,key);
        UpdateManifest release=UpdateManifest.verify(envelope,key.getPublic(),REPO,"stable",PKG);
        require(release.versionCode==9 && release.notes.equals("Nova versão"));
        require(release.matchesApk(PKG,9,"1.0.0",24400000,HASH));
        require(!release.matchesApk(PKG,8,"1.0.0",24400000,HASH));
        require(!release.matchesApk(PKG,9,"1.0.0",24400001,HASH));
        require(!release.matchesApk(PKG,9,"1.0.0",24400000,HASH.replace('a','1')));
        require(!release.matchesApk("br.com.lancecerto.app",9,"1.0.0",24400000,HASH));
        rejects(()->UpdateManifest.verify(envelope,keys.generateKeyPair().getPublic(),REPO,"stable",PKG));
        rejects(()->UpdateManifest.verify(envelope,key.getPublic(),REPO,"beta",PKG));
        rejects(()->UpdateManifest.verify(envelope,key.getPublic(),"other/app","stable",PKG));
        rejects(()->UpdateManifest.verify(envelope,key.getPublic(),REPO,"stable","br.com.lancecerto.app"));
        byte[] altered=envelope.clone();
        altered[30]=altered[30]=='A'?(byte)'B':(byte)'A';
        rejects(()->UpdateManifest.verify(altered,key.getPublic(),REPO,"stable",PKG));
        for (String bad : new String[]{payload.replace("LanceMate-v1.0.0.apk","../escape.apk"),
                payload.replace("24400000","999999999"), payload.replace("1.0.0","1.5")}) {
            byte[] signed=sign(bad,key);
            rejects(()->UpdateManifest.verify(signed,key.getPublic(),REPO,"stable",PKG));
        }
        require(UpdateManifest.assetUrl(REPO,release.tag(),release.apk).toString()
                .equals("https://github.com/test-owner/lance-certo/releases/download/v1.0.0/LanceMate-v1.0.0.apk"));
        require(UpdateManifest.latestReleaseUrl(REPO).toString().equals("https://api.github.com/repos/test-owner/lance-certo/releases/latest"));
        rejects(()->UpdateManifest.latestReleaseUrl("test-owner/lance-certo/../other"));
        for (String tag : new String[]{"v1.0.0","v0.9.9","v12.34.56"}) require(UpdateManifest.validTag(tag));
        for (String tag : new String[]{null,"","1.0.0","v1.0","v1.0.0-beta1","v01.0.0","v1.0.0/../x","v1.0.0\n","lance-stable","lance-beta"}) {
            require(!UpdateManifest.validTag(tag));
            rejects(()->UpdateManifest.assetUrl(REPO,tag,UpdateManifest.FILE));
        }
        require(!UpdateManifest.allowedDownload(new URL("https://api.github.com/repos/test-owner/lance-certo/releases/latest")));
        require(UpdateManifest.allowedDownload(new URL("https://release-assets.githubusercontent.com/content?id=1")));
        for (String url : new String[]{"http://github.com/file","https://github.com:8080/file",
                "https://github.com.elsewhere.invalid/file","https://user@github.com/file",
                "https://github.com/file#fragment","https://127.0.0.1/file"}) {
            require(!UpdateManifest.allowedDownload(new URL(url)));
        }
        System.out.println("Manifesto de atualização: assinatura, vínculo, integridade, limites e origem verificados.");
    }

    private static byte[] sign(String value, KeyPair key) throws Exception {
        byte[] payload=value.getBytes(StandardCharsets.US_ASCII);
        Signature signature=Signature.getInstance("SHA256withRSA");
        signature.initSign(key.getPrivate());
        signature.update(payload);
        return (Base64.getEncoder().encodeToString(payload)+"\n"+
                Base64.getEncoder().encodeToString(signature.sign())+"\n").getBytes(StandardCharsets.US_ASCII);
    }

    private static void rejects(Checked action) throws Exception {
        try { action.run(); }
        catch (GeneralSecurityException | IllegalArgumentException | java.net.MalformedURLException expected) { return; }
        throw new AssertionError("Manifesto inválido aceito.");
    }

    private static void require(boolean verified) { if (!verified) throw new AssertionError("Verificação falhou."); }
    private interface Checked { void run() throws Exception; }
}
