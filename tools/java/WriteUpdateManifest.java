/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.KeyStore;
import java.security.MessageDigest;
import java.security.PrivateKey;
import java.security.Signature;
import java.security.cert.Certificate;
import java.util.Arrays;
import java.util.Base64;

final class WriteUpdateManifest {
    public static void main(String[] args) throws Exception {
        if (args.length!=16) throw new IllegalArgumentException("Parâmetros do manifesto inválidos.");
        Path apk=Paths.get(args[0]);
        String repo=args[1], channel=args[2], packageName=args[3], code=args[4], name=args[5];
        byte[] notes=Files.readAllBytes(Paths.get(args[6]));
        if (notes.length>6500 || Files.size(apk)>UpdateManifest.MAX_APK) {
            throw new IllegalArgumentException("APK ou notas excedem o limite.");
        }
        KeyStore store=KeyStore.getInstance("PKCS12");
        String passwordText=new String(Files.readAllBytes(Paths.get(args[8])),StandardCharsets.UTF_8);
        char[] pass=passwordText.replaceFirst("\\R\\z","").toCharArray();
        String alias=args[9];
        Certificate certificate;
        byte[] signed;
        byte[] payload;
        try {
            try (InputStream input=Files.newInputStream(Paths.get(args[7]))) { store.load(input,pass); }
            certificate=store.getCertificate(alias);
            if (certificate==null || !args[10].equals(UpdateManifest.hex(
                    MessageDigest.getInstance("SHA-256").digest(certificate.getEncoded())))) {
                throw new IllegalArgumentException("A chave não corresponde ao certificado do APK.");
            }
            MessageDigest digest=MessageDigest.getInstance("SHA-256");
            byte[] block=new byte[65536];
            try (InputStream input=Files.newInputStream(apk)) {
                for (int count; (count=input.read(block))!=-1;) digest.update(block,0,count);
            }
            String metadata=String.join("\n",UpdateManifest.MAGIC_V2,repo,channel,packageName,code,name,
                    apk.getFileName().toString(),String.valueOf(Files.size(apk)),UpdateManifest.hex(digest.digest()),
                    Base64.getEncoder().encodeToString(notes),args[11],args[12],args[13],args[14],args[15],"");
            payload=metadata.getBytes(StandardCharsets.US_ASCII);
            Signature signature=Signature.getInstance("SHA256withRSA");
            signature.initSign((PrivateKey)store.getKey(alias,pass));
            signature.update(payload);
            signed=signature.sign();
        } finally { Arrays.fill(pass,'\0'); }
        String envelope=Base64.getEncoder().encodeToString(payload)+"\n"+Base64.getEncoder().encodeToString(signed)+"\n";
        byte[] output=envelope.getBytes(StandardCharsets.US_ASCII);
        UpdateManifest release=UpdateManifest.verify(output,certificate.getPublicKey(),repo,channel,packageName);
        if (release.issued>System.currentTimeMillis()/1000 || release.expires<=System.currentTimeMillis()/1000)
            throw new IllegalArgumentException("Validade do manifesto inválida.");
        System.out.write(output);
    }
}
