/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

/** The page can only send the address of the app, never another one or a hidden character. */
final class ShareTextTest {
    static void check(boolean ok,String name) { if (!ok) throw new AssertionError(name); System.out.println("PASS "+name); }
    public static void main(String[] args) {
        String link=ShareText.ADDRESS;
        check(ShareText.allowed("LanceMate: aprenda e jogue xadrez, grátis e sem anúncio. "+link),"the sentence and the official address");
        check(!ShareText.allowed(null)&&!ShareText.allowed("")&&!ShareText.allowed(link),"nothing without the sentence");
        check(!ShareText.allowed("Veja https://example.org/ e "+link),"no second address");
        check(!ShareText.allowed("Veja "+link+"app.apk")&&!ShareText.allowed("Veja https://example.org/"),"no other address");
        check(!ShareText.allowed("Veja\u0007 "+link)&&!ShareText.allowed(new String(new char[300]).replace('\0','a')+" "+link),"no control characters and no long text");
        String report="Relatos do LanceMate Inglês (1)\n\n1. O português está errado\nFrase: Eu “moro” aqui.";
        check(ShareText.reports(report)&&!ShareText.allowed(report),"the problem reports have their own rule");
        check(!ShareText.reports(null)&&!ShareText.reports("")&&!ShareText.reports("Veja https://example.org/"),"nothing without the title of the reports");
        check(!ShareText.reports(report+"\u0007")&&!ShareText.reports(report+new String(new char[100_000]).replace('\0','a')),"no control characters and no endless report");
    }
}
