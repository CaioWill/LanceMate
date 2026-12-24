/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

public final class CallRouteTest {
    private static void same(Object expected,Object found,String name) {
        if (!expected.equals(found)) throw new AssertionError(name+": "+found+", esperado "+expected);
    }

    private static int[] of(int... types) {return types;}

    public static void main(String[] args) {
        int[] phone=of(CallRoute.EAR,CallRoute.SPEAKER), tablet=of(CallRoute.SPEAKER);
        same(CallRoute.SPEAKER,CallRoute.pick(phone,true),"viva-voz ligado");
        same(CallRoute.EAR,CallRoute.pick(phone,false),"viva-voz desligado");
        same(CallRoute.SPEAKER,CallRoute.pick(tablet,false),"tablet não tem o alto-falante do ouvido");
        same(true,CallRoute.choice(phone),"no celular há o que escolher");
        same(false,CallRoute.choice(tablet),"no tablet o botão não aparece");
        for (int worn:of(CallRoute.WIRED,CallRoute.HEADPHONES,CallRoute.USB,CallRoute.USB_HEADSET,CallRoute.BLUETOOTH,CallRoute.BLE,CallRoute.HEARING_AID)) {
            for (boolean loud:new boolean[]{true,false}) same(worn,CallRoute.pick(of(CallRoute.EAR,CallRoute.SPEAKER,worn),loud),"o fone manda");
            same("headset",CallRoute.name(worn),"nome do fone");
        }
        same(CallRoute.WIRED,CallRoute.pick(of(CallRoute.BLUETOOTH,CallRoute.SPEAKER,CallRoute.WIRED),true),"com os dois, o de fio");
        same(CallRoute.NONE,CallRoute.pick(of(),true),"sem saída nenhuma");
        same("",CallRoute.name(CallRoute.NONE),"sem nome");
        same("speaker",CallRoute.name(CallRoute.SPEAKER),"nome do viva-voz");same("ear",CallRoute.name(CallRoute.EAR),"nome do ouvido");
        same(true,CallRoute.bluetooth(CallRoute.BLE),"sem fio");same(false,CallRoute.bluetooth(CallRoute.USB_HEADSET),"com fio");
        System.out.println("PASS CallRoute: fone, viva-voz, ouvido e tablet.");
    }
}
