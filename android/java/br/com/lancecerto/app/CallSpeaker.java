/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.content.Context;
import android.media.AudioDeviceCallback;
import android.media.AudioDeviceInfo;
import android.media.AudioManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.webkit.JavascriptInterface;

import java.util.List;
import java.util.function.Consumer;

/**
 * The loudspeaker button of a call. The page calls begin() when the call is answered, set() when the button is touched and
 * end() when it is over; it hears about a headset that arrives or leaves in window.lanceSpeaker(state).
 * Only the way out changes, never the volume, and everything goes back to how it was at the end.
 */
final class CallSpeaker {
    // The browser inside the app also looks for a way out when a device arrives; the choice of the person comes after it.
    private static final long SETTLE=500;
    private final AudioManager audio;
    private final SoundFocus focus;
    private final Consumer<String> page;
    private final Handler main=new Handler(Looper.getMainLooper());
    private boolean open, touched, before, sco;
    /** null: the person never chose, and the way out is the one the device gives. */
    private Boolean loud;
    // Android can accept a route before it becomes active. Read back, without
    // forcing another route when a headset was connected in the meantime.
    private final Runnable report=()->{
        synchronized (CallSpeaker.this) {
            if (open) tell(state());
        }
    };
    private final Runnable again=()->{
        String state;
        synchronized (CallSpeaker.this) {
            if (!open) return;
            apply();
            state=state();
        }
        tell(state);
    };
    private final AudioDeviceCallback devices=new AudioDeviceCallback() {
        @Override public void onAudioDevicesAdded(AudioDeviceInfo[] added) {later();}
        @Override public void onAudioDevicesRemoved(AudioDeviceInfo[] removed) {later();}
    };

    CallSpeaker(Context context,SoundFocus focus,Consumer<String> page) {
        this.focus=focus;
        audio=(AudioManager)context.getSystemService(Context.AUDIO_SERVICE);
        this.page=page;
    }

    private void later() {
        main.removeCallbacks(again);
        main.postDelayed(again,SETTLE);
    }

    private void tell(String state) {
        page.accept("window.lanceSpeaker?.("+state+")");
    }

    private int[] found() {
        if (Build.VERSION.SDK_INT>=Build.VERSION_CODES.S) {
            List<AudioDeviceInfo> list=audio.getAvailableCommunicationDevices();
            int[] types=new int[list.size()];
            for (int i=0;i<types.length;i++) types[i]=list.get(i).getType();
            return types;
        }
        AudioDeviceInfo[] list=audio.getDevices(AudioManager.GET_DEVICES_OUTPUTS);
        int[] types=new int[list.length];
        for (int i=0;i<types.length;i++) types[i]=list[i].getType();
        return types;
    }

    private int now() {
        if (Build.VERSION.SDK_INT>=Build.VERSION_CODES.S) {
            AudioDeviceInfo device=audio.getCommunicationDevice();
            return device==null?CallRoute.NONE:device.getType();
        }
        int worn=CallRoute.worn(found());
        if (audio.isSpeakerphoneOn()) return CallRoute.SPEAKER;
        return worn!=CallRoute.NONE?worn:CallRoute.pick(found(),false);
    }

    /** {"out":"speaker","choice":true}: where the voice comes out now, and whether there is something to choose. */
    private String state() {
        return "{\"out\":\""+CallRoute.name(now())+"\",\"choice\":"+CallRoute.choice(found())+"}";
    }

    private boolean apply() {
        int[] found=found();
        // Nothing worn and nothing chosen: the device decides.
        if (CallRoute.worn(found)==CallRoute.NONE && loud==null) {
            if (touched) giveBack();
            return true;
        }
        int want=CallRoute.pick(found,loud!=null && loud);
        if (want==CallRoute.NONE) return false;
        if (Build.VERSION.SDK_INT>=Build.VERSION_CODES.S) {
            for (AudioDeviceInfo device:audio.getAvailableCommunicationDevices()) {
                if (device.getType()!=want) continue;
                if (!audio.setCommunicationDevice(device)) return false;
                touched=true;
                main.removeCallbacks(report);
                main.postDelayed(report,SETTLE*2);
                return true;
            }
            return false;
        }
        touched=true;
        boolean blue=CallRoute.bluetooth(want);
        if (blue && !sco) {audio.startBluetoothSco();audio.setBluetoothScoOn(true);sco=true;}
        else if (!blue && sco) {audio.setBluetoothScoOn(false);audio.stopBluetoothSco();sco=false;}
        audio.setSpeakerphoneOn(want==CallRoute.SPEAKER);
        return true;
    }

    private void giveBack() {
        touched=false;
        if (Build.VERSION.SDK_INT>=Build.VERSION_CODES.S) {audio.clearCommunicationDevice();return;}
        if (sco) {audio.setBluetoothScoOn(false);audio.stopBluetoothSco();sco=false;}
        audio.setSpeakerphoneOn(before);
    }

    /** chosen: "loud", "ear" or "" when the person never touched the button. */
    @JavascriptInterface
    public synchronized String begin(String chosen) {
        if (!open) {
            open=true;
            if (Build.VERSION.SDK_INT<Build.VERSION_CODES.S) before=audio.isSpeakerphoneOn();
            audio.registerAudioDeviceCallback(devices,main);
            focus.call(true);
        }
        loud="loud".equals(chosen)?Boolean.TRUE:"ear".equals(chosen)?Boolean.FALSE:null;
        apply();
        return state();
    }

    @JavascriptInterface
    public synchronized String set(boolean on) {
        if (!open) return "{\"out\":\"\",\"choice\":false}";
        int[] routes=found();
        if (!CallRoute.choice(routes) || CallRoute.worn(routes)!=CallRoute.NONE) return state();
        Boolean old=loud;
        loud=on;
        if (!apply()) {
            loud=old;
            return state().replace("}",",\"failed\":true}");
        }
        return state();
    }

    /** A voice of the page started or finished; the microphone of an exercise opened or closed. */
    @JavascriptInterface
    public void talk(boolean on) {focus.voice(on);}

    @JavascriptInterface
    public void listen(boolean on) {focus.listening(on);}

    /** Hung up, dropped, left the screen or left the app: the sound goes back to how it was. */
    @JavascriptInterface
    public synchronized void end() {
        if (!open) return;
        open=false;
        main.removeCallbacks(report);
        main.removeCallbacks(again);
        audio.unregisterAudioDeviceCallback(devices);
        focus.call(false);
        if (touched) giveBack();
        loud=null;
    }
}
