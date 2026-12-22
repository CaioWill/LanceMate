/* SPDX-License-Identifier: AGPL-3.0-only */
const importedAt=performance.now();
importScripts("maia-encoding.js", "../runtime/ort.wasm.min.js");
const importMs=performance.now()-importedAt;

const runtime = new URL("../runtime/", self.location.href).href;
ort.env.wasm.wasmPaths = runtime;
ort.env.wasm.numThreads = 1;
const options = {executionProviders: ["wasm"], graphOptimizationLevel: "all"};
let session;

self.onmessage = async ({data}) => {
  const {id, fen, moves, rating, opponent, measure} = data;
  const started=performance.now(),cold=!session;
  try {
    session ||= ort.InferenceSession.create(runtime + "maia3-5m.onnx", options);
    const engine = await session;
    const loaded=performance.now();
    const elo = number => new ort.Tensor("int64", BigInt64Array.of(BigInt(number)), [1]);
    const result = await engine.run({
      tokens: new ort.Tensor("float32", MaiaEncoding.encodeMaia(fen), [1,64,97]),
      self_elo: elo(rating), opponent_elo: elo(opponent)
    });
    const inferred=performance.now();
    try {
      const black = fen.split(" ")[1] === "b";
      const policy = result.move_logits.data;
      const logits = moves.map(move => policy[MaiaEncoding.maiaMoveIndex(move, black)]);
      if (!logits.every(Number.isFinite)) throw new Error("Saída inválida do modelo.");
      self.postMessage({id, logits,...(measure?{metrics:{cold,importMs:cold?importMs:0,sessionMs:loaded-started,inferenceMs:inferred-loaded,extractionMs:performance.now()-inferred}}:{})});
    } finally {
      Object.values(result).forEach(tensor => tensor.dispose());
    }
  } catch (error) {
    self.postMessage({id, error: String(error)});
  }
};
