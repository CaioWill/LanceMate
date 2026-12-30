# Componentes de terceiros

## Ilustrações próprias

Os SVGs de `app/raw/achievement-art/`, as peças `app/raw/atelier-*.svg` e `app/raw/geometrico-*.svg`, as recompensas em `app/raw/recognition-rewards/`, os temas em `app/raw/seasonal-brand/` e o monograma, além dos desenhos do curso de inglês em `app/raw/english-art-*.js`, são desenhos originais do projeto LanceMate, sob CC BY-SA 4.0. O nome e a marca LanceMate identificam este projeto.

| Componente | Versão ou artefato | Licença e fonte |
| --- | --- | --- |
| Maia-3 | 5M, pesos ONNX Mobile Maia | AGPL-3.0. [Maia-3](https://github.com/CSSLab/maia3/tree/1e13597c42d4858b7cfd7cfdae01e297263364b2), [peso original](https://huggingface.co/UofTCSSLab/Maia3-5M/tree/b6559de2398d7140b985f28fd2c19fb5e47ddabe) e [conversão e procedência](https://github.com/Dash1971/maia-chess-android-preview/blob/8e03e1a569fe35f1fb53d291330bcb3bbaf50fcb/MODEL_PROVENANCE.md). |
| ONNX Runtime Web | 1.31.1, build WASM de uma thread em uso | MIT. [Código](https://github.com/microsoft/onnxruntime/tree/v1.31.1). |
| Reconhecedor de fala em inglês | `stt_en_conformer_ctc_small`, da NVIDIA NeMo, convertido para ONNX de 8 bits pelo projeto sherpa-onnx. Pacote opcional, fora do app | CC BY 4.0. [Modelo oficial](https://huggingface.co/nvidia/stt_en_conformer_ctc_small), [licença](https://creativecommons.org/licenses/by/4.0/) e [conversão](https://github.com/k2-fsa/sherpa-onnx/releases/tag/asr-models). |
| Vozes em inglês | Phonon 31M, de 8 bits, com `phonon-tts` 0.10.1. O código `app/runtime/phonon_tts.js` vem no app; modelo, motor e vozes são um pacote opcional. As amostras em `app/raw/voices/` foram feitas com ele | Apache-2.0, em `legal/Phonon-Apache-2.0.txt`. [Modelo](https://huggingface.co/gradium/phonon-31m-en) e [código](https://github.com/gradium-ai/xn-ptts). |
| Vozes em português | Supertonic 3, © 2026 Supertone Inc., convertido para 8 bits pelo projeto sherpa-onnx (`sherpa-onnx-supertonic-3-tts-int8-2026-05-11`), com as dez vozes em um arquivo. Pacote opcional, fora do app. As amostras de Helena, Lívia, Marina, Renata, Clara, Rafael, Otávio, Henrique, Tiago e Vicente, em `app/raw/voices/`, foram feitas com ele. Esses nomes são do LanceMate | BigScience Open RAIL-M, em `legal/Supertonic-OpenRAIL-M.txt`, **com restrições de uso** (parágrafo 5 e Anexo A) que valem para quem usa e para quem redistribui. O app as mostra antes de baixar. [Modelo](https://huggingface.co/Supertone/supertonic-3) e [conversão](https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models) |
| Vozes em português: biblioteca que roda o modelo | sherpa-onnx 2.0.4 para Android arm64, com o ONNX Runtime dentro, sem mudança, conferida por `tools/prepare-voice.py`. Vem no app Android | Apache-2.0, em `legal/sherpa-onnx-Apache-2.0.txt`, e MIT, em `legal/ONNX-Runtime-MIT.txt`. [Código e arquivo oficial](https://github.com/k2-fsa/sherpa-onnx/releases/tag/v2.0.4) |
| Ligação: quem conversa | LFM3 1.7B da Liquid AI, `LFM3-1.7B-QAD-Q4_0.gguf`, sem mudança. Pacote opcional, fora do app | LFM Open License v1.0, em `legal/LFM-Open-License-1.0.txt`. [Modelo](https://huggingface.co/LiquidAI/LFM3-1.7B-GGUF). Uso comercial só para quem fatura menos de 10 milhões de dólares por ano |
| Ligação: programa que roda o modelo | llama.cpp b13664 para Android arm64, sem os símbolos de depuração, preparado por `tools/prepare-call.py`. Vem no app Android | MIT, em `legal/llama.cpp-MIT.txt`. [Código e arquivo oficial](https://github.com/ggml-org/llama.cpp/releases/tag/b13664). |
| Ligação: ouvido | `parakeet_tdt_transducer_110m-en`, da NVIDIA NeMo, convertido para ONNX de 8 bits pelo projeto sherpa-onnx. Pacote opcional, fora do app | CC BY 4.0. [Modelo oficial](https://huggingface.co/nvidia/parakeet-tdt_ctc-110m), [licença](https://creativecommons.org/licenses/by/4.0/) e [conversão](https://github.com/k2-fsa/sherpa-onnx/releases/tag/asr-models). |
| Stockfish.js | 19.0.2 Lite Single | GPL-3.0. [Release e fonte correspondente](https://github.com/nmrugg/stockfish.js/releases/tag/v19.0.2). |
| chess.js | Regras JavaScript existentes e 1.4.0 na camada online | BSD-2-Clause. Aviso incluído no HTML existente e [fonte](https://github.com/jhlywa/chess.js). |
| PGlite | 0.6.3, somente testes SQL | Apache-2.0, com PostgreSQL sob PostgreSQL License. [Fonte](https://github.com/electric-sql/pglite). |
| Electron | 45.8.2, runtime desktop | MIT, com avisos de dependências no `LICENSES.chromium.html` do runtime. [Fonte e artefatos de origem](https://github.com/electron/electron/releases/tag/v45.8.2). |
| Electron Packager | 20.3.1, somente empacotamento | BSD-2-Clause. [Fonte](https://github.com/electron/packager). As versões transitivas e respectivas licenças declaradas estão em `desktop/package-lock.json`. |
| plist | 6.0.1, somente empacotamento | MIT. [Fonte](https://github.com/TooTallNate/plist.js). |
| NSIS | 3.10, instalador Windows | Zlib, com CPL-1.0 e exceção de vinculação para o módulo LZMA. [Licenças do NSIS](https://nsis.sourceforge.io/License). |
| ECO e puzzles | EPD e conjunto de exercícios do Lichess | CC0 1.0. [Aberturas](https://github.com/lichess-org/chess-openings) e [puzzles](https://database.lichess.org/#puzzles). |
| Cburnett e Chessnut | Peças existentes | GPL-2.0 ou posterior e Apache-2.0, respectivamente. Avisos no HTML. [Origem](https://github.com/lichess-org/lila/blob/master/COPYING.md). |
| Nunito | 3.602, subconjunto latino em WOFF2 a partir do TTF variável | OFL-1.1. [Revisão do Google Fonts](https://github.com/google/fonts/tree/8b0a1d0f5983c89bc2b93f1b5fb55f9e252744b5/ofl/nunito) e [aviso](../legal/Nunito-OFL.txt). |
| DejaVu Sans | 2.37, símbolos de xadrez U+265A–U+265F em WOFF2 | Avisos Bitstream Vera e Arev no [arquivo de licença](../legal/DejaVu-LICENSE.txt). [Release oficial](https://github.com/dejavu-fonts/dejavu-fonts/releases/tag/version_2_37). |

Os dois subconjuntos são gerados por `tools/build-fonts.py` com verificação SHA-256 dos TTFs. A receita está em [publicar.md](publicar.md). O SHA-256 do Nunito é `ba344451eab25b217a165363b1982048a5e5830a0daf36577973955a04cac793` e o do DejaVu é `58940c21a6d3185eb02e6b321f4cda922b184a22cc964de1b40738f8e994d437`.

Os avisos integrais dos motores e do runtime estão em `legal/`. Os componentes GPL e AGPL mantêm suas licenças. O código próprio segue AGPL-3.0-only. A fonte correspondente dos componentes GPL e AGPL está nos endereços indicados na tabela.

O ONNX Maia-3 5M empacotado tem 21.346.652 bytes e SHA-256 `ddae2aa893b5ca7ec94d24178871f1c337d09fd72ff38abe8d76b8ecf08cb942`, iguais aos registrados pelo Mobile Maia para a conversão Dev 5M. Os arquivos JavaScript e WASM do Stockfish Lite Single foram comparados byte a byte com os da release 19.0.2. A reprodução independente dos binários segue pendente.

Os três arquivos ONNX Runtime Web coincidem byte a byte com `onnxruntime-web@1.31.1` do npm. As 24 peças SVG incorporadas coincidem com os arquivos dos dois conjuntos no repositório Lichess.

O cálculo de rating usa o método publicado por Mark Glickman, com implementação própria em SQL. [Descrição e exemplo do Glicko-2](https://www.glicko.net/glicko/glicko2.pdf).


### Google Sign-In brand mark

`app/raw/google-signin-mark.png`: unmodified-color center crop (80 × 80 px at 4×) of the approved light square icon-only Android/Web button in Google’s official [Sign-In branding assets](https://developers.google.com/static/identity/images/signin-assets.zip), retrieved 2026-12-14. Google trademarks remain Google’s property; use only to identify the official Google authentication action under the [Google Identity branding guidelines](https://developers.google.com/identity/branding-guidelines). No affiliation implied.

## Escrita com caneta e laboratório

Leitor de [FineNotes](https://github.com/Joost-8/FineNotes/tree/47f9017/src/recognition/hwr), de Joost, GPL-3.0-or-later. Modelo [Grape 3.0](https://github.com/Joost-8/Grape/tree/1ca7e4a), Apache-2.0. Fontes, adaptador e avisos em `tools/caneta/`. O pacote caneta.bin inclui o modelo original, NOTICE e LICENSE. O leitor e o treino em app/core/english-ink-worker.js são gerados por tools/caneta/build-course.cjs. O arquivo tune.ts foi adaptado para comparar pesos locais e validar com a mesma configuração de leitura do curso. O código de FineNotes mantém sua licença GPL-3.0-or-later em tools/caneta/finenotes/LICENSE.
