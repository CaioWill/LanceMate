/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

public final class AdminMoneyTest {
    public static void main(String[] args) {
        Object[][] cases = {{0L, "R$ 0"}, {99L, "R$ 0"}, {100L, "R$ 1"}, {99999L, "R$ 999"}, {100000L, "R$ 1.000"}, {123456789L, "R$ 1.234.567"}, {-5L, "R$ 0"}};
        for (Object[] one : cases)
            if (!AdminMoney.reais((Long) one[0]).equals(one[1])) throw new AssertionError(one[0] + " " + AdminMoney.reais((Long) one[0]));
        System.out.println("Widget da Administração: 7 valores conferidos.");
    }
}
