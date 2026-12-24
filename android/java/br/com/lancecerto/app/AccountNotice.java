/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

/** Is there an invitation the player was not told about? Plain Java, so the rule can be tested anywhere. */
final class AccountNotice {
    static final String[] KINDS={"invite","contact"};

    /** The answer of the server: a quantity and a mark that changes with the list. */
    static final class Seen {
        final int count;
        final String mark;
        Seen(int count,String mark) { this.count=Math.max(0,count); this.mark=mark==null?"":mark; }
    }

    /**
     * More than before is always new. The same quantity is new only when the list changed, and an empty mark
     * means that the page itself showed these. Fewer means that one was answered.
     */
    static boolean fresh(Seen before,Seen now) {
        return now.count>0 && (now.count>before.count
                || now.count==before.count && !before.mark.isEmpty() && !before.mark.equals(now.mark));
    }

    static boolean validCode(String code) { return code!=null && code.matches("[a-f0-9]{64}"); }
    static boolean validUser(String user) { return user!=null && user.matches("[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}"); }

    private AccountNotice() {}
}
