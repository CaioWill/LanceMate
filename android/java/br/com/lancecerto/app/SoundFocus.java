/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.os.Handler;
import android.os.Looper;

/**
 * Whoever studies with music on: while a voice of the app speaks, Android turns the music of the other app down; during a call
 * and while the microphone listens, it pauses. When the app is quiet again, the music comes back by itself.
 */
final class SoundFocus {
    static final int NOTHING=0, VOICE=1, ALONE=2;
    // Between two sentences there is always a moment of silence: the music must not go up and down with it.
    private static final long PAUSE=900;
    private final AudioManager audio;
    private final Handler main=new Handler(Looper.getMainLooper());
    private AudioFocusRequest asked;
    private int have;
    private boolean voice, listening, call;
    private final Runnable settle=this::settle;

    SoundFocus(Context context) {
        audio=(AudioManager)context.getSystemService(Context.AUDIO_SERVICE);
    }

    /** What to ask for, from who is using the sound now. */
    static int wanted(boolean voice,boolean listening,boolean call) {
        return listening||call?ALONE:voice?VOICE:NOTHING;
    }

    synchronized void voice(boolean on) {voice=on;change();}
    synchronized void listening(boolean on) {listening=on;change();}
    synchronized void call(boolean on) {call=on;change();}
    /** The app left the screen: nothing of it goes on sounding. */
    synchronized void quiet() {voice=listening=call=false;settle();}

    private void change() {
        main.removeCallbacks(settle);
        if (wanted(voice,listening,call)>have) settle(); else main.postDelayed(settle,PAUSE);
    }

    private synchronized void settle() {
        main.removeCallbacks(settle);
        int want=wanted(voice,listening,call);
        if (want==have) return;
        if (asked!=null) audio.abandonAudioFocusRequest(asked);
        asked=null;have=want;
        if (want==NOTHING) return;
        asked=new AudioFocusRequest.Builder(want==ALONE?AudioManager.AUDIOFOCUS_GAIN_TRANSIENT:AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
            .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
            .setOnAudioFocusChangeListener(change->{},main).build();
        audio.requestAudioFocus(asked);
    }
}
