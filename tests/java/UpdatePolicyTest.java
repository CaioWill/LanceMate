/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import java.io.*;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.Base64;

final class UpdatePolicyTest {
    static final String REPO="test-owner/private-artifacts", PKG="br.com.lancecerto.aprender";
    static final String HASH="aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
    static final String COMMIT="bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
    static final long NOW=1800000000L;
    static KeyPair key;
    static int passed;
    static String payload(long code,long seq,long issued,long expiry,String state) {
        return String.join("\n",UpdateManifest.MAGIC_V2,REPO,"stable",PKG,Long.toString(code),"1.0."+code,
                "candidate.apk","32768",HASH,Base64.getEncoder().encodeToString("Synthetic".getBytes(StandardCharsets.UTF_8)),
                Long.toString(seq),Long.toString(issued),Long.toString(expiry),COMMIT,state,"");
    }
    static byte[] sign(String payload,KeyPair signer) throws Exception {
        byte[] bytes=payload.getBytes(StandardCharsets.US_ASCII);
        Signature sig=Signature.getInstance("SHA256withRSA");
        sig.initSign(signer.getPrivate());sig.update(bytes);
        return (Base64.getEncoder().encodeToString(bytes)+"\n"+Base64.getEncoder().encodeToString(sig.sign())+"\n").getBytes(StandardCharsets.US_ASCII);
    }
    static UpdateManifest parse(String p) throws Exception {return UpdateManifest.verify(sign(p,key),key.getPublic(),REPO,"stable",PKG);}
    static void allow(UpdateManifest m,long now,UpdateManifest prior,long revoked) throws Exception {
        m.enforce(now,prior==null?0:prior.versionCode,prior==null?0:prior.sequence,
            prior==null?"":prior.payloadHash,revoked,prior==null?"":prior.artifactIdentity(),prior==null?0:NOW);
    }
    static void check(boolean b,String name) {if(!b)throw new AssertionError(name);passed++;System.out.println("PASS "+name);}
    interface Action {void run() throws Exception;}
    static void reject(Action a,String name) throws Exception {
        try{a.run();}catch(GeneralSecurityException|IllegalArgumentException|IOException e){check(true,name);return;}
        throw new AssertionError("accepted: "+name);
    }
    public static void main(String[] args) throws Exception {
        KeyPairGenerator generator=KeyPairGenerator.getInstance("RSA");generator.initialize(2048);key=generator.generateKeyPair();
        String active=payload(76,10,NOW-10,NOW+3600,"active");
        UpdateManifest a=parse(active);allow(a,NOW,null,0);check(a.active()&&a.versionCode==76&&a.commit.equals(COMMIT),"signed V2");
        allow(a,NOW,a,0);check(true,"same exact envelope idempotent");
        reject(()->UpdateManifest.verify(sign(active,generator.generateKeyPair()),key.getPublic(),REPO,"stable",PKG),"wrong signature");
        reject(()->UpdateManifest.verify(sign(active,key),key.getPublic(),REPO,"beta",PKG),"wrong channel");
        reject(()->UpdateManifest.verify(sign(active,key),key.getPublic(),REPO,"stable","br.com.lancecerto.app"),"wrong package");
        reject(()->UpdateManifest.verify(sign(active,key),key.getPublic(),"other/repo","stable",PKG),"wrong repo");
        reject(()->allow(parse(payload(75,11,NOW-10,NOW+3600,"active")),NOW,a,0),"lower version");
        reject(()->allow(parse(payload(77,9,NOW-10,NOW+3600,"active")),NOW,a,0),"lower sequence replay");
        reject(()->allow(parse(active.replace("U3ludGhldGlj","T3RoZXI=")),NOW,a,0),"same sequence different payload");
        reject(()->allow(parse(payload(76,11,NOW-10,NOW+3600,"active").replace(HASH,HASH.replace('a','c'))),NOW,a,0),"same code different artifact");
        reject(()->allow(parse(payload(76,11,NOW+1,NOW+3600,"active")),NOW,a,0),"future issue");
        reject(()->allow(a,NOW+3600,a,0),"expired at boundary");
        reject(()->allow(a,NOW-1,a,0),"clock rollback");
        reject(()->parse(payload(76,11,NOW,NOW+UpdateManifest.MAX_VALIDITY+1,"active")),"oversized validity");
        reject(()->parse(payload(76,11,NOW,NOW+3600,"unknown")),"unknown status");
        UpdateManifest suspended=parse(payload(76,11,NOW-10,NOW+3600,"suspended"));allow(suspended,NOW,a,0);
        check(!suspended.active()&&suspended.sameArtifact(a),"signed suspension");
        reject(()->allow(a,NOW,suspended,76),"replay after suspension");
        reject(()->allow(parse(payload(76,12,NOW-10,NOW+3600,"active")),NOW,suspended,76),"revoked code cannot reactivate");
        UpdateManifest repaired=parse(payload(77,12,NOW-10,NOW+3600,"active"));allow(repaired,NOW,suspended,76);
        check(repaired.active()&&!repaired.sameArtifact(a),"higher code recovery");
        String legacy=String.join("\n",UpdateManifest.MAGIC,REPO,"stable",PKG,"76","1.0.76","candidate.apk","32768",HASH,"","");
        reject(()->allow(parse(legacy),NOW,null,0),"V1 not authorized for new install");
        check(a.tag().equals("v1.0.76"),"release tag comes from the signed name");
        check(!UpdateManifest.validChannel("beta")&&UpdateManifest.validChannel("stable"),"stable is the only channel");
        check(a.matchesApk(PKG,76,"1.0.76",32768,HASH),"artifact match");
        check(!a.matchesApk(PKG,76,"1.0.76",32768,HASH.replace('a','c')),"tampered hash rejected");
        check(!a.matchesApk(PKG,76,"1.0.76",32767,HASH),"truncated archive rejected");
        URL start=UpdateManifest.assetUrl(REPO,a.tag(),a.apk);
        check(UpdateManifest.allowedRedirect(start,new URL("https://release-assets.githubusercontent.com/file?temporary=1")),"approved HTTPS redirect");
        for(String url:new String[]{"http://release-assets.githubusercontent.com/file","https://evil.invalid/file","https://github.com/login","https://github.com:444/file","https://user@github.com/file","https://release-assets.githubusercontent.com/file#x"})
            check(!UpdateManifest.allowedRedirect(start,new URL(url)),"reject redirect "+url);
        byte[] data=new byte[32768];data[0]=42;
        ByteArrayOutputStream out=new ByteArrayOutputStream();MessageDigest digest=MessageDigest.getInstance("SHA-256");
        final long[] bytes={0};
        UpdateTransfer.Progress progress=new UpdateTransfer.Progress(){public void check(){}public void report(long b,long t){bytes[0]=b;}};
        UpdateTransfer.copy(new ByteArrayInputStream(data),out,data.length,true,progress,digest);
        check(java.util.Arrays.equals(data,out.toByteArray())&&bytes[0]==data.length&&MessageDigest.isEqual(digest.digest(),MessageDigest.getInstance("SHA-256").digest(data)),"exact transfer and digest");
        reject(()->UpdateTransfer.copy(new ByteArrayInputStream(data),new ByteArrayOutputStream(),data.length+1,true,null,null),"incomplete transfer");
        reject(()->UpdateTransfer.copy(new ByteArrayInputStream(data),new ByteArrayOutputStream(),data.length-1,true,null,null),"oversized transfer");
        reject(()->UpdateTransfer.copy(new InputStream(){public int read() throws IOException{throw new IOException("network");}},new ByteArrayOutputStream(),10,true,null,null),"connection fails");
        UpdateTransfer.Progress cancelled=new UpdateTransfer.Progress(){public void check()throws IOException{throw new IOException("cancel");}public void report(long b,long t){throw new AssertionError();}};
        reject(()->UpdateTransfer.copy(new ByteArrayInputStream(data),new ByteArrayOutputStream(),data.length,true,cancelled,null),"cancel before bytes");
        check(!UpdateTransfer.hasSpace(data.length+UpdateTransfer.RESERVE-1,data.length),"insufficient storage");
        check(UpdateTransfer.hasSpace(data.length+UpdateTransfer.RESERVE,data.length),"storage boundary");
        byte[] envelope=sign(active,key);String line=UpdateManifest.keep(envelope);
        check(!line.contains("\n")&&java.util.Arrays.equals(envelope,UpdateManifest.kept(line+"\n    "))&&UpdateManifest.verify(UpdateManifest.kept(line),key.getPublic(),REPO,"stable",PKG).sameArtifact(a),"the version already found survives being saved");
        long minute=60000L, day=86400000L, at=1800000000000L;
        check(UpdateTiming.due(at,0,0),"first opening looks for a version");
        check(!UpdateTiming.due(at+4*minute,at,0)&&UpdateTiming.due(at+5*minute,at,0),"every return looks again after five minutes");
        check(UpdateTiming.due(at+minute,at-day,0),"a search that failed is not written down: the next return tries again");
        check(!UpdateTiming.due(at+minute,at-day,at)&&UpdateTiming.due(at+5*minute,at-day,at),"a source that asked to slow down is left alone for a while");
        check(UpdateTiming.due(at-day,at,0),"a clock set back holds nothing");
        check(UpdateTiming.deferred(77,at+day-1,77,at)&&!UpdateTiming.deferred(77,at+day,77,at),"not now is worth one day");
        check(!UpdateTiming.deferred(78,at+minute,77,at),"not now is only for that version");
        System.out.println("TOTAL "+passed+" policy/transfer checks");
    }
}
