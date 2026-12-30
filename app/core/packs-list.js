/* SPDX-License-Identifier: AGPL-3.0-only */
/* The optional packs, by the name of their release on GitHub: files, bytes and SHA-256. "site" is the folder on the
   website, for the browser; without it, the pack is only for the Android and computer apps. The page, the Android app,
   the computer app and tools/build-website.py read this same list: below this line, only JSON. */
globalThis.LancePackList=
{
  "escrita-en-1":{"site":"escrita/en-1","files":[["caneta.bin",5707162,"4d0b7d8518d9d2773a48688ed218c0726ff10258eb119fefa8308c1d7a7eafe2"]]},
  "fala-en-1": {
    "site": "fala/en-1",
    "files": [
      ["model.int8.onnx", 46419854, "66cfde4ce0b6da9e1a4352e58f0c968f87da23070cf229c81ae0d520cddad2a2"],
      ["tokens.txt", 11611, "1adce7866285e6a4aac6208b120d5b8e4302b7cae5f2ae541c343097773fd988"]
    ]
  },
  "vozes-en-1": {
    "site": "vozes/en-1",
    "files": [
      ["model.q8.gguf", 64512352, "a7d9aad2cd6dc66473f24a08bc6d2939030ef4d751ef82349361fbef3272dbae"],
      ["tokenizer.json", 277967, "691a00068fa7b989f2f3e5ae5daa2d1a5bb319f2d5360deafcfb19a8bb6e7936"],
      ["config.json", 4634, "b5d0f88353638370d94035b7d73d7d6577c0554d78f8d7ecfd40490aae39ae85"],
      ["engine-fast.wasm.gz", 1687718, "9ea5a9fe57365dad57c7af9eb0a886fe8478621a5def918b8298c8d570e641ad"],
      ["engine.wasm.gz", 1684301, "7db9b8826ca2fcc70da5386e1073967ab6a870e123ab4fdcc2609d4544eb5af5"],
      ["Zoey.safetensors", 256136, "97c7f8c253413574406ab80dd23f49c3ebb2517163b00a9bf86b9c4cf43e7e23"],
      ["Marlowe.safetensors", 256136, "f739e8c4c76ee7f92e7c94a82002748c8cd22e99582ac49f7b9b94cd63786e18"],
      ["Brooklyn.safetensors", 256136, "b7bf782fc1bc8b4f6200becee34d2b40f97a11bdcea0d0385e0880a3d70fda8f"],
      ["Juniper.safetensors", 256136, "444378eb06b7c492b86e8fc7d13e4db1a3c0cf3e68891a960bf6f0a41a13ef35"],
      ["Harper.safetensors", 256136, "6b3da6e2d796a20c51af892c482bd6509fb88267a221aff83c870843dee2a123"],
      ["Delia.safetensors", 256136, "a0c3dcb91b2247eca56536be9ae8e8becc1c807b1136c5fe101552d6a155b24a"],
      ["Freya.safetensors", 256136, "eb3cd47418349e618408c16bea7153988b3ad04b41a6033039dd474a9a4dcd23"],
      ["Lottie.safetensors", 256136, "a906ebf17e43fded12b3d6bd077abb2df33bc86eff51c1beeb82e5d416527db3"],
      ["Easton.safetensors", 256136, "45c582673cb20edb04ddcca2b5a8865ddfb0a82599efadb269021e87d20fbdd4"],
      ["Micah.safetensors", 256136, "0de1098d1051686a138d068e83ff09deb5053328bc74ec9541a1fdb90bfc24da"],
      ["Miles.safetensors", 256136, "eab20e4f159b48cfbc01b1885804e24f681f80e7a64f909182763a4e3361bee8"],
      ["Russell.safetensors", 256136, "beae9e4030efce0a935fcb0f807dc0784d598bcaa87ad4aacb047436b1eaa411"],
      ["Trevor.safetensors", 256136, "dc1341c8937af5534e6bbcc5c0fc5e7c10312229b59061228074f93683fe2261"],
      ["Alfie.safetensors", 256136, "4de75497fff3030168e8aa6dca23ffeb332b1bc8c25d0bf3507ceadac953ae9c"],
      ["Teddy.safetensors", 256136, "baea0ea9506f3237a5ebfc61afb7c72dbd189c5603b199ef42fbb00dbda379e0"],
      ["Spencer.safetensors", 256136, "cc9ac1107b0ffce282374a19beb7bfa95847724e6b7afbac991b4ae4277d5e6d"]
    ]
  },
  "vozes-pt-1": {
    "files": [
      ["duration_predictor.int8.onnx", 3700147, "c3eb91414d5ff8a7a239b7fe9e34e7e2bf8a8140d8375ffb14718b1c639325db"],
      ["text_encoder.int8.onnx", 36416150, "c7befd5ea8c3119769e8a6c1486c4edc6a3bc8365c67621c881bbb774b9902ff"],
      ["vector_estimator.int8.onnx", 78400833, "20cd86fa5c6effedfda0e7cffe5b0569ca401c440a0c3a1d72bf39286c0db3fd"],
      ["vocoder.int8.onnx", 25991073, "e923d60f53f95eb1ce235f1dc33ec56d9c057823c96fa6f8acf98f32b0da6152"],
      ["tts.json", 8253, "42078d3aef1cd43ab43021f3c54f47d2d75ceb4e75f627f118890128b06a0d09"],
      ["unicode_indexer.bin", 262144, "8402ca48e5189a8950138580b0fff64db6f072f24ac07cd54ba8b2fbb9883b30"],
      ["voice.bin", 517168, "67d5209b0ee8ce6c74105ffbe12fe6a7628aea3b4ba2fcb308a4a67938a93ce8"],
      ["LICENSE.txt", 15007, "0d944a9110fed9a9602d60e0423a272903e7bd21ab060490774efc77c2275e9f"],
      ["AVISO.txt", 1687, "f70208c5e86f374512f932a77d250b2431d2a2225c00422c12fad0e056c3996a"]
    ]
  },
  "ligacao-en-1": {
    "files": [
      ["lfm3-17b-q4_0.gguf", 1049615680, "43a7d09a0e9cba91b63eb7052488b9564569bddfd65754d2e426465e572a7452"]
    ]
  },
  "ouvido-en-1": {
    "files": [
      ["encoder.int8.onnx", 131113202, "0f35509ddeb9b39002fb077d979a9fe74f06eb0bc4dd5c34f512f82e5111d657"],
      ["decoder.int8.onnx", 3955863, "f7c331c5504c2e593c76ed22b728e3f554af6c4a383dde862e719ced08b1da19"],
      ["joiner.int8.onnx", 1411403, "bf7dff69e9f2cdbe9943d70da358f38b361c115ba0105bae7e908e0d6ec782f6"],
      ["tokens.txt", 9953, "450e56bd2f036fe5b6aa821865838cc5aa9d8b0106134ce9a9ba0664abe6cd10"]
    ]
  }
}
