// SPDX-License-Identifier: AGPL-3.0-only
package br.com.lancecerto.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.webkit.JavascriptInterface;

import java.io.File;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;
import java.util.function.Consumer;

/** A voz do próprio aparelho, para os dois cursos: o inglês e o que o tutor do xadrez lê, em português, inglês ou espanhol. Nada é enviado. O app só grava, e apaga em seguida, a frase curta de measure(). */
final class EnglishVoice {
    private static final int MAX_TEXT = 300;
    private static final int MAX_READING = 60000;
    private static final String READING = "leitura-";
    private static final String LINE = "fala-";   // uma fala da série; o número volta para a página quando ela termina
    private final Context context;
    private final Consumer<String> page;   // roda uma linha na página do app
    private final Handler main = new Handler(Looper.getMainLooper());
    private static final String SLOW = "voz-devagar";
    private boolean measuring;
    private static final String SAMPLE = "She walks to work every day.";
    private final SoundFocus focus;
    private TextToSpeech engine;       // criado só quando um dos cursos pede
    private boolean started;           // o motor respondeu
    private boolean wantsEnglish;
    private Runnable waiting;          // a leitura pedida antes de o motor responder
    private int reading;
    private boolean closed;
    private volatile boolean available;
    private volatile boolean shortens;
    private volatile String names="";  // vozes em inglês dos Estados Unidos que já estão no aparelho, uma por linha
    private final Map<String,Voice> cast = new TreeMap<>();
    private boolean acting;            // a última fala usou a voz ou o tom de um personagem

    EnglishVoice(Context context, SoundFocus focus, Consumer<String> page) {
        this.focus = focus;
        this.context = context.getApplicationContext();
        this.page = page;
    }

    /** A primeira pergunta liga o motor de voz; quando ele responde, a página é avisada. */
    @JavascriptInterface
    public boolean disponivel() {
        if (!available) main.post(() -> {
            wantsEnglish = true;
            if (started) english(); else open();
        });
        return available;
    }

    @JavascriptInterface
    public void falar(String texto, float velocidade) {
        if (!available || texto == null) return;
        String text = texto.trim();
        if (text.isEmpty() || text.length() > MAX_TEXT) return;
        float rate = rate(velocidade);
        main.post(() -> {
            if (engine == null) return;
            own(Locale.US);
            engine.setSpeechRate(rate);
            engine.speak(text, TextToSpeech.QUEUE_FLUSH, null, "ingles");
        });
    }

    /** Uma palavra por linha, com uma pausa curta depois de cada uma. */
    @JavascriptInterface
    public void pausado(String palavras, float velocidade, int pausa) {
        if (!available || palavras == null || palavras.length() > MAX_TEXT) return;
        String[] parts = palavras.trim().split("\\s*\\n\\s*");
        float rate = rate(velocidade);
        long gap = Math.max(100, Math.min(1000, pausa));
        main.post(() -> {
            if (engine == null) return;
            engine.stop();
            own(Locale.US);
            engine.setSpeechRate(rate);
            for (String part : parts) {
                if (part.isEmpty()) continue;
                engine.speak(part, TextToSpeech.QUEUE_ADD, null, "ingles");
                engine.playSilentUtterance(gap, TextToSpeech.QUEUE_ADD, "pausa");
            }
        });
    }

    /** Vozes que a série pode dar aos personagens. */
    @JavascriptInterface
    public String vozes() {
        return available ? names : "";
    }

    /** Uma fala da série, com a voz e o tom de quem fala. Quando termina, a página recebe o mesmo número. */
    @JavascriptInterface
    public void dizer(String texto, float velocidade, String voz, float tom, int numero) {
        if (!available || texto == null) return;
        String text = texto.trim();
        if (text.isEmpty() || text.length() > MAX_TEXT) return;
        float rate = rate(velocidade), pitch = tom >= .5f && tom <= 2f ? tom : 1f;
        main.post(() -> {
            if (engine == null) return;
            acting = true;
            Voice voice = voz == null ? null : cast.get(voz);
            if (voice != null) engine.setVoice(voice); else engine.setLanguage(Locale.US);
            engine.setPitch(pitch);
            engine.setSpeechRate(rate);
            engine.speak(text, TextToSpeech.QUEUE_FLUSH, null, LINE + numero);
        });
    }

    /** O resto do curso fala sempre com a voz de costume: a do idioma, sem o tom de nenhum personagem. */
    private void own(Locale language) {
        engine.setLanguage(language);
        if (acting) engine.setPitch(1f);
        acting = false;
    }

    private void collect() {
        try {
            for (Voice voice : engine.getVoices()) {
                if (Locale.US.equals(voice.getLocale()) && !voice.isNetworkConnectionRequired()
                        && !voice.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) cast.put(voice.getName(), voice);
            }
            names = String.join("\n", cast.keySet());
        } catch (RuntimeException unknown) { cast.clear(); }   // sem a lista, a série usa uma voz só e muda o tom
    }

    /** Há vozes que encurtam as velocidades baixas; com elas, a página fala por partes para durar o dobro. */
    @JavascriptInterface
    public boolean encurta() {
        return available && shortens;
    }

    private static float rate(float wanted) {
        return wanted >= .3f && wanted <= 1.5f ? wanted : 1f;
    }

    @JavascriptInterface
    public void parar() {
        main.post(() -> { waiting = null; reading++; if (engine != null) engine.stop(); });
    }

    private void open() {
        if (engine != null || closed) return;
        engine = new TextToSpeech(context, status -> main.post(() -> {
            if (engine == null) return;
            if (status != TextToSpeech.SUCCESS) {
                // Sem motor de voz: a leitura pedida termina, e a próxima tenta de novo.
                engine.shutdown();
                engine = null;
                if (waiting != null) { waiting = null; ended(false); }
                return;
            }
            started = true;
            engine.setOnUtteranceProgressListener(progress);
            Runnable first = waiting;
            waiting = null;
            if (first != null) first.run();
            if (wantsEnglish) english();
        }));
    }

    private void english() {
        if (available || measuring || closed || engine == null) return;
        try {
            if (engine.setLanguage(Locale.US) < TextToSpeech.LANG_COUNTRY_AVAILABLE) return;
            measure();
        } catch (RuntimeException broken) { begin(); }
    }

    /** O que o app lê em voz alta: uma frase por linha, no idioma do texto. */
    @JavascriptInterface
    public void narrar(String texto, String idioma, float velocidade) {
        if (texto == null || texto.length() > MAX_READING) return;
        Locale language = "en".equals(idioma) ? Locale.US : "es".equals(idioma) ? new Locale("es", "ES") : new Locale("pt", "BR");
        String[] parts = texto.trim().split("\\s*\\n\\s*");
        float rate = rate(velocidade);
        main.post(() -> {
            if (closed) return;
            waiting = null;
            if (started) read(parts, language, rate);
            else { waiting = () -> read(parts, language, rate); open(); }
        });
    }

    private void read(String[] parts, Locale language, float rate) {
        int mine = ++reading, last = -1;
        try {
            // Serve a voz do mesmo idioma de outro país: espanhol do México, português de Portugal.
            if (engine.setLanguage(language) >= TextToSpeech.LANG_AVAILABLE) {
                if (acting) engine.setPitch(1f);
                acting = false;
                engine.setSpeechRate(rate);
                for (int i = parts.length - 1; i >= 0 && last < 0; i--) if (!parts[i].isEmpty()) last = i;
                boolean first = true;
                for (int i = 0; i <= last; i++) {
                    if (parts[i].isEmpty()) continue;
                    String part = parts[i].substring(0, Math.min(parts[i].length(), TextToSpeech.getMaxSpeechInputLength() - 1));
                    engine.speak(part, first ? TextToSpeech.QUEUE_FLUSH : TextToSpeech.QUEUE_ADD, null, READING + (i == last ? mine : 0));
                    first = false;
                }
            }
        } catch (RuntimeException broken) { last = -1; }
        if (last < 0) ended(false);
    }

    private void ended(boolean spoken) {
        if (!closed) page.accept("window.lanceVoiceEnd?.(" + spoken + ")");
    }

    private final UtteranceProgressListener progress = new UtteranceProgressListener() {
        // The measurement of the voice makes no sound.
        private void heard(String id, boolean on) { if (id != null && !id.startsWith("voz-")) focus.voice(on); }
        @Override public void onStart(String id) { heard(id, true); }
        @Override public void onStop(String id, boolean interrupted) { heard(id, false); }
        @Override public void onError(String id) { onDone(id); }
        @Override public void onDone(String id) {
            heard(id, false);
            main.post(() -> {
                if ((READING + reading).equals(id)) ended(true);
                else if (SLOW.equals(id)) measured();
                else if (id != null && id.startsWith(LINE) && !closed) page.accept("window.lanceVoiceDone?.(" + id.substring(LINE.length()) + ")");
            });
        }
    };

    private void begin() {
        if (available || closed || engine == null) return;
        collect();
        available = true;
        page.accept("window.lanceVoiceReady?.()");
    }

    /** Uma vez por voz: grava a mesma frase nas duas velocidades, sem tocar, compara a duração e apaga. */
    private void measure() {
        String name = String.valueOf(engine.getDefaultEngine());
        SharedPreferences saved = context.getSharedPreferences("voz", Context.MODE_PRIVATE);
        if (name.equals(saved.getString("motor", null))) {
            shortens = saved.getBoolean("encurta", false);
            begin();
            return;
        }
        measuring = true;
        engine.setSpeechRate(.92f);
        engine.synthesizeToFile(SAMPLE, null, sample("voz-normal"), "voz-normal");
        engine.setSpeechRate(.46f);
        engine.synthesizeToFile(SAMPLE, null, sample(SLOW), SLOW);
        main.postDelayed(this::begin, 3000);   // a voz nunca espera mais do que isso pela medida
    }

    private File sample(String name) {
        return new File(context.getCacheDir(), name + ".wav");
    }

    private void measured() {
        if (engine == null) return;
        File normal = sample("voz-normal"), slow = sample(SLOW);
        long usual = normal.length() - 44, wide = slow.length() - 44;
        if (usual > 2000 && wide > 2000) {
            shortens = wide < usual * 1.7;
            context.getSharedPreferences("voz", Context.MODE_PRIVATE).edit()
                    .putString("motor", String.valueOf(engine.getDefaultEngine())).putBoolean("encurta", shortens).apply();
        }
        normal.delete();
        slow.delete();
        begin();
    }

    void close() {
        closed = true;
        available = false;
        if (engine != null) {
            engine.stop();
            engine.shutdown();
            engine = null;
        }
    }
}
