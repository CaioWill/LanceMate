/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

final class AccountNoticeTest {
    private static AccountNotice.Seen seen(int count,String mark) { return new AccountNotice.Seen(count,mark); }
    private static void check(String name,boolean ok) {
        if (!ok) throw new AssertionError(name);
        System.out.println("PASS "+name);
    }

    public static void main(String[] args) {
        AccountNotice.Seen none=seen(0,""),one=seen(1,"aa"),other=seen(1,"bb"),two=seen(2,"cc");
        check("the first invitation is told, once",AccountNotice.fresh(none,one) && !AccountNotice.fresh(one,one));
        check("one more, or another in its place, is told",AccountNotice.fresh(one,two) && AccountNotice.fresh(one,other));
        check("an answered invitation is not news",!AccountNotice.fresh(two,one) && !AccountNotice.fresh(one,seen(0,"dd")) && !AccountNotice.fresh(none,none));
        check("what the page showed is not repeated, but a new one is",!AccountNotice.fresh(seen(1,""),one) && AccountNotice.fresh(seen(1,""),two));
        check("strange answers are harmless",!AccountNotice.fresh(none,seen(-3,null)) && AccountNotice.fresh(seen(-1,null),one));
        char[] zeros=new char[64]; java.util.Arrays.fill(zeros,'0'); String code=new String(zeros);
        check("only a complete code or account is used",AccountNotice.validCode(code) && !AccountNotice.validCode(null) && !AccountNotice.validCode(code+"0")
                && !AccountNotice.validCode(code.substring(1)+"\"") && AccountNotice.validUser("00000000-0000-4000-8000-000000000001") && !AccountNotice.validUser("x") && !AccountNotice.validUser(null));
    }
}
