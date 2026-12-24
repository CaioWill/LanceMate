/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import android.app.ActivityManager;
import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.webkit.JavascriptInterface;

import com.k2fsa.sherpa.onnx.OfflineTts;

import java.io.File;
import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.function.Consumer;
import java.util.function.Supplier;

/**
 * The Portuguese voices of the tutor, from the optional pack: a sentence goes in, its sound comes out, on this device.
 * The page asks with say(), hears back in window.lanceTutorVoice(id,milliseconds) and fetches the sound from
 * "voz-tutor/ID", which is given once. Nothing is written and nothing leaves the device.
 */
final class TutorVoice {
    static final String PACK="vozes-pt-1";
    private static final String LIBRARY="libsherpa-onnx-jni.so";
    private static final int SPEAKERS=10, LONGEST=400, WAITING=8, KEPT=8, THREADS=2;
    // With the model open the app needs some 450 MB more: a device with less than 3 GB keeps its own voice.
    private static final long MEMORY=2800L<<20;
    // Nothing to say for a while: the model closes and the memory comes back. Sooner with the app out of sight.
    private static final long IDLE=300_000, AWAY=60_000;
    private static boolean loaded;
    private final Context context;
    private final Supplier<File> pack;
    private final Consumer<String> page;
    private final Handler main=new Handler(Looper.getMainLooper());
    private final ArrayDeque<Job> jobs=new ArrayDeque<>();
    private final Map<Integer,byte[]> ready=new LinkedHashMap<>();
    private Thread worker;
    private boolean closing, away;
    private long used;

    private static final class Job {
        final int id, speaker, steps;
        final String text;
        Job(int id, String text, int speaker, int steps) { this.id=id; this.text=text; this.speaker=speaker; this.steps=steps; }
    }

    TutorVoice(Context context, Supplier<File> pack, Consumer<String> page) {
        this.context=context.getApplicationContext();
        this.pack=pack;
        this.page=page;
    }

    /** Whether this app carries the library and this device has the processor and the memory for it. */
    @JavascriptInterface
    public boolean able() {
        if (!Arrays.asList(android.os.Build.SUPPORTED_64_BIT_ABIS).contains("arm64-v8a")) return false;
        if (!new File(context.getApplicationInfo().nativeLibraryDir,LIBRARY).isFile()) return false;
        ActivityManager.MemoryInfo memory=new ActivityManager.MemoryInfo();
        ((ActivityManager)context.getSystemService(Context.ACTIVITY_SERVICE)).getMemoryInfo(memory);
        return memory.totalMem>=MEMORY;
    }

    /** Opens the model ahead of the first sentence. */
    @JavascriptInterface
    public void open() { add(null); }

    @JavascriptInterface
    public void say(int id, String text, int speaker, int steps) {
        if (text==null || text.trim().isEmpty() || text.length()>LONGEST || speaker<0 || speaker>=SPEAKERS) { tell(id,-1); return; }
        add(new Job(id,text.trim(),speaker,Math.max(4,Math.min(8,steps))));
    }

    /** Forgets what was not made yet. The sentence being made ends alone and is thrown away. */
    @JavascriptInterface
    public synchronized void stop() { jobs.clear(); ready.clear(); }

    /** Gives the memory back. The next sentence opens the model again. */
    @JavascriptInterface
    public synchronized void close() { jobs.clear(); ready.clear(); closing=true; notifyAll(); }

    /** The app left the screen, or came back to it. */
    synchronized void away(boolean now) { away=now; used=SystemClock.elapsedRealtime(); notifyAll(); }

    /** The sound of one sentence, 16 bits, one channel, 44100 per second; null when it was already taken. */
    synchronized byte[] take(int id) { return ready.remove(id); }

    private synchronized void add(Job job) {
        if (job!=null) {
            if (jobs.size()>=WAITING) { tell(job.id,-1); return; }
            jobs.add(job);
        }
        closing=false;
        used=SystemClock.elapsedRealtime();
        if (worker==null) { worker=new Thread(this::work,"voz-tutor"); worker.start(); }
        notifyAll();
    }

    private void work() {
        OfflineTts engine=null;
        boolean failed=false;
        try {
            File voice=pack.get(); // only a whole and checked pack
            if (voice==null || !able()) throw new IllegalStateException("Sem o pacote da voz.");
            load();
            engine=new OfflineTts(voice.getParentFile(),THREADS);
            for (;;) {
                Job job;
                synchronized (this) {
                    while (jobs.isEmpty() && !closing) {
                        long left=used+(away ? AWAY : IDLE)-SystemClock.elapsedRealtime();
                        if (left<=0) closing=true; else wait(left);
                    }
                    if (closing) return;
                    job=jobs.poll();
                }
                long start=SystemClock.elapsedRealtime();
                byte[] sound=bytes(engine.say(job.text,"pt",job.speaker,job.steps,1.05f));
                synchronized (this) {
                    used=SystemClock.elapsedRealtime();
                    if (closing) return;
                    if (sound!=null) {
                        ready.put(job.id,sound);
                        if (ready.size()>KEPT) ready.remove(ready.keySet().iterator().next());
                    }
                }
                tell(job.id,sound==null ? -1 : SystemClock.elapsedRealtime()-start);
            }
        } catch (InterruptedException stopped) {
            Thread.currentThread().interrupt();
        } catch (RuntimeException | LinkageError broken) {
            failed=true;
            android.util.Log.e("LanceCerto","A voz do tutor não abriu.",broken);
        } finally {
            if (engine!=null) engine.close();
            synchronized (this) {
                worker=null;
                closing=false;
                // Asked while this one was closing: another one opens. After a failure, the page turns to the voice of the device.
                if (!failed && !jobs.isEmpty()) { worker=new Thread(this::work,"voz-tutor"); worker.start(); }
                else { for (Job left:jobs) tell(left.id,-1); jobs.clear(); }
            }
        }
    }

    private static synchronized void load() {
        if (!loaded) System.loadLibrary("sherpa-onnx-jni");
        loaded=true;
    }

    private static byte[] bytes(float[] sound) {
        if (sound==null || sound.length==0) return null;
        byte[] out=new byte[sound.length*2];
        for (int i=0; i<sound.length; i++) {
            int value=Math.round(Math.max(-1,Math.min(1,sound[i]))*32767);
            out[2*i]=(byte)value;
            out[2*i+1]=(byte)(value>>8);
        }
        return out;
    }

    private void tell(int id, long milliseconds) {
        main.post(() -> page.accept("window.lanceTutorVoice?.("+id+","+milliseconds+")"));
    }
}
