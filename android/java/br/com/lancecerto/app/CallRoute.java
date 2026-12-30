/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

/**
 * Which way out the voice of a call takes. The numbers are the ones of android.media.AudioDeviceInfo, so this file
 * needs nothing from Android and is tested on the computer.
 */
final class CallRoute {
    static final int NONE=0, EAR=1, SPEAKER=2, WIRED=3, HEADPHONES=4, BLUETOOTH=7, USB=11, USB_HEADSET=22, HEARING_AID=23, BLE=26;
    // What the person put on their own ears comes before any button.
    private static final int[] WORN={WIRED,HEADPHONES,USB_HEADSET,USB,BLE,BLUETOOTH,HEARING_AID};

    private CallRoute() {}

    private static boolean has(int[] found,int type) {
        for (int one:found) if (one==type) return true;
        return false;
    }

    static int worn(int[] found) {
        for (int type:WORN) if (has(found,type)) return type;
        return NONE;
    }

    /** The way out for these devices: headset first, then what the person chose. */
    static int pick(int[] found,boolean loud) {
        int worn=worn(found);
        if (worn!=NONE) return worn;
        if (!loud && has(found,EAR)) return EAR;
        return has(found,SPEAKER)?SPEAKER:NONE;
    }

    /** A tablet has no ear piece: there is nothing to choose, so the control is informational. */
    static boolean choice(int[] found) {
        return has(found,EAR) && has(found,SPEAKER);
    }

    static boolean bluetooth(int type) {
        return type==BLUETOOTH || type==BLE || type==HEARING_AID;
    }

    static String name(int type) {
        return type==EAR?"ear":type==SPEAKER?"speaker":type==NONE?"":"headset";
    }
}
