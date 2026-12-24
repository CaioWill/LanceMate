/* SPDX-License-Identifier: AGPL-3.0-only */
package com.k2fsa.sherpa.onnx;

import java.io.File;
import java.util.HashMap;
import java.util.Map;

/**
 * The door to the official sherpa-onnx library (Apache 2.0), only for the Supertonic voices.
 * The library looks for these classes and fields by name, those of the other models included: do not rename them.
 */
public final class OfflineTts implements AutoCloseable {
    private final long engine;
    private boolean closed;

    /** Opens the model of a folder whose files were already checked: the library ends the process on a broken one. */
    public OfflineTts(File folder, int threads) {
        OfflineTtsConfig config=new OfflineTtsConfig();
        config.model.numThreads=threads;
        OfflineTtsSupertonicModelConfig files=config.model.supertonic;
        files.durationPredictor=new File(folder,"duration_predictor.int8.onnx").getPath();
        files.textEncoder=new File(folder,"text_encoder.int8.onnx").getPath();
        files.vectorEstimator=new File(folder,"vector_estimator.int8.onnx").getPath();
        files.vocoder=new File(folder,"vocoder.int8.onnx").getPath();
        files.ttsJson=new File(folder,"tts.json").getPath();
        files.unicodeIndexer=new File(folder,"unicode_indexer.bin").getPath();
        files.voiceStyle=new File(folder,"voice.bin").getPath();
        engine=newFromFile(config);
        if (engine==0) throw new IllegalStateException("A voz não abriu.");
    }

    /** One sentence, from -1 to 1, or null. The same text always sounds the same. */
    public float[] say(String text, String language, int speaker, int steps, float speed) {
        if (closed) return null;
        GenerationConfig config=new GenerationConfig();
        config.sid=speaker;
        config.numSteps=steps;
        config.speed=speed;
        config.extra.put("lang",language);
        config.extra.put("seed","42");
        config.extra.put("max_len","400");
        GeneratedAudio sound=generateWithConfigImpl(engine,text,config,null);
        return sound==null ? null : sound.samples;
    }

    @Override public void close() { if (!closed) { closed=true; delete(engine); } }

    private native long newFromFile(OfflineTtsConfig config);
    private native void delete(long engine);
    private native GeneratedAudio generateWithConfigImpl(long engine, String text, GenerationConfig config, Object callback);
}

final class GeneratedAudio {
    final float[] samples;
    final int sampleRate;
    GeneratedAudio(float[] samples, int sampleRate) { this.samples=samples; this.sampleRate=sampleRate; }
}

final class GenerationConfig {
    float silenceScale=.2f, speed=1;
    int sid, referenceSampleRate, numSteps=5;
    float[] referenceAudio;
    String referenceText;
    Map<String,String> extra=new HashMap<>();
    int[][] phonemeCodepoints;
    String[][] tokens;
}

final class OfflineTtsConfig {
    OfflineTtsModelConfig model=new OfflineTtsModelConfig();
    String ruleFsts="", ruleFars="";
    int maxNumSentences=1;
    float silenceScale=.2f;
}

final class OfflineTtsModelConfig {
    OfflineTtsVitsModelConfig vits=new OfflineTtsVitsModelConfig();
    OfflineTtsMatchaModelConfig matcha=new OfflineTtsMatchaModelConfig();
    OfflineTtsKokoroModelConfig kokoro=new OfflineTtsKokoroModelConfig();
    OfflineTtsZipVoiceModelConfig zipvoice=new OfflineTtsZipVoiceModelConfig();
    OfflineTtsKittenModelConfig kitten=new OfflineTtsKittenModelConfig();
    OfflineTtsPocketModelConfig pocket=new OfflineTtsPocketModelConfig();
    OfflineTtsSupertonicModelConfig supertonic=new OfflineTtsSupertonicModelConfig();
    int numThreads=1;
    boolean debug;
    String provider="cpu";
}

final class OfflineTtsSupertonicModelConfig { String durationPredictor="", textEncoder="", vectorEstimator="", vocoder="", ttsJson="", unicodeIndexer="", voiceStyle=""; }

/* Models that LanceMate does not use: the library reads their empty fields. */
final class OfflineTtsVitsModelConfig { String model="", lexicon="", tokens="", dataDir=""; float noiseScale, noiseScaleW, lengthScale=1; }
final class OfflineTtsMatchaModelConfig { String acousticModel="", vocoder="", lexicon="", tokens="", dataDir=""; float noiseScale, lengthScale=1; }
final class OfflineTtsKokoroModelConfig { String model="", voices="", tokens="", lexicon="", lang="", dataDir=""; float lengthScale=1; }
final class OfflineTtsZipVoiceModelConfig { String tokens="", encoder="", decoder="", vocoder="", dataDir="", lexicon=""; float featScale, tShift, targetRms, guidanceScale; }
final class OfflineTtsKittenModelConfig { String model="", voices="", tokens="", dataDir="", lexicon=""; float lengthScale=1; }
final class OfflineTtsPocketModelConfig { String lmFlow="", lmMain="", encoder="", decoder="", textConditioner="", vocabJson="", tokenScoresJson=""; int voiceEmbeddingCacheCapacity; }
