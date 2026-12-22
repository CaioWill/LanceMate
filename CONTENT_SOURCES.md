# Fontes de conteúdo

- As posições e explicações do diagnóstico inicial são originais, sob CC BY-SA 4.0. As regras foram conferidas no manual da FIDE e as defesas de finais, na base do Lichess. [Tarefas e fontes](CURRICULUM.md#diagnóstico-inicial-no-treino-personalizado)
- A unidade Oposição e casas-chave, em `app/raw/curriculum.js`, reúne explicações e exercícios originais em português, inglês e espanhol sob CC BY-SA 4.0. Os resultados de vitória e empate foram verificados na base pública do Lichess. [Posições e evidências](CURRICULUM.md)
- A unidade A regra do quadrado usa posições, diagrama e explicações originais em português, inglês e espanhol sob CC BY-SA 4.0. As alternativas das três avaliações e o contraste foram conferidos na base pública do Lichess. [Posições e evidências](CURRICULUM.md)
- A unidade Philidor e a defesa da terceira fileira usa posições, diagramas e textos originais sob CC BY-SA 4.0. Os resultados das linhas e exercícios foram conferidos na base pública do Lichess. [Posições, fontes e soluções](CURRICULUM.md#unidade-disponível--philidor-e-a-defesa-da-terceira-fileira)

- As traduções em inglês e espanhol dos estudos da Biblioteca em `app/raw/library-translations.js` seguem a licença CC BY-SA 4.0 dos textos originais. A coleção Réti–Tartakower mantém seus dados e o hash SHA-256, com as traduções no catálogo do app.
- As traduções dos onze exercícios de finais e dos nove conceitos interativos em `app/raw/endgame-translations.js` seguem a licença CC BY-SA 4.0 do material original em `app/core/study.js`.
- Os títulos, descrições e comentários em inglês e espanhol das aberturas guiadas estão em `app/raw/opening-translations.js` e seguem a licença CC BY-SA 4.0 dos materiais originais em `app/index.html`.

- Comentários e exercícios didáticos próprios seguem CC BY-SA 4.0.
- Partidas Morphy em Paris, Anderssen–Kieseritzky e Byrne–Fischer. Os registros e referências aparecem em cada capítulo. Os comentários foram escritos para o aplicativo.
- As variantes comentadas da Partida da Ópera, da Imortal e de Byrne–Fischer são material didático original. As sequências alternativas foram conferidas com Stockfish 19 Lite e com o motor de regras.
- Capablanca–Tartakower, Nova York, 1924. Os lances históricos foram conferidos no registro da partida e a rodada e o resultado na cobertura do torneio. Os capítulos, diagramas, exercícios e comentários das variantes são originais, sob CC BY-SA 4.0. O Stockfish 19 Lite e o motor de regras foram usados para conferir as duas variantes. [Registro da partida](https://historicchessgames.com/games/new-york-1924-capablanca-tartakower-89/) e [sexta rodada](https://en.chessbase.com/post/new-york-1924-round-6-lasker-and-lasker-play-remarkable-draw).
- Puzzles com ID individual e rating vêm do Lichess (CC0). A seleção adicional pode ser reconstruída com `tools/generate-puzzles.py` usando o CSV da base. A posição de partida do exercício é após o primeiro lance do arquivo.
- As alternativas aceitas durante a prática são calculadas pelo Stockfish local e reexecutadas pelo motor de regras. A conferência usa a solução cadastrada como referência e preserva o ID, o rating e a sequência importados. [Base de puzzles do Lichess](https://database.lichess.org/#puzzles).
- O arquivo ECO indexa posições das tabelas CC0 do repositório [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings), usando as cinco famílias A–E.
- A área Ao vivo consulta a API de transmissões do Lichess. Ela usa dados da fonte e não redistribui imagens ou vídeos.
- Os exercícios guiados de finais têm posições e textos didáticos próprios. Os resultados das linhas de Philidor, bispo de cor errada, bispos de cores opostas, sacrifício de cavalo e mate de bispo e cavalo foram conferidos na [base de finais do Lichess](https://lichess.org/tablebase). Na última posição do mate de bispo e cavalo, Cb4 e Cc1 dão mate imediato. A base foi usada na revisão do material, que funciona offline.

A captura de abertura no site foi produzida no próprio Lance Certo em um perfil de teste sem dados pessoais. Usa o tabuleiro e as peças já creditados no inventário.

- A coleção Táticas do Lichess usa os puzzles CC0 00Qqp, 005Bm, 0017R, 003S3, 006fF e 0000D. [Base oficial](https://database.lichess.org/#puzzles).
- Réti–Tartakower, Viena 1910. Sequência histórica conferida na seção sobre xeque duplo. Capítulos e exercício originais sob CC BY-SA 4.0. [Registro](https://en.wikipedia.org/wiki/Double_check).
- Os estudos de posição em `app/raw/position-studies.js` (posições, perguntas e explicações em português, inglês e espanhol) são material original do LanceMate sob CC BY-SA 4.0; os que partem de partidas citam os jogadores e o ano. `tests/position-studies.cjs` confere a legalidade das posições e das linhas e a coerência entre os idiomas; a qualidade didática não é verificada por máquina, e correções são bem-vindas.
