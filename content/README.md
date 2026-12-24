# Textos de xadrez do LanceMate

Os textos ficam aqui, em um formato simples, e `node tools/build-content.cjs` os transforma nos
arquivos `app/raw/*.json` que o aplicativo lê. Não edite os JSON à mão.

- `=== id` começa um item. `--- título` começa um capítulo (livros).
- `campo: texto` traz o português; as duas linhas seguintes, com `|`, trazem inglês e espanhol.
- `[read] FEN` explica com lances; `[mistake] FEN` mostra o erro comum; `[ask ...] FEN` é exercício;
  `[play objetivo] FEN` é prática contra o motor; `[text]` é um cartão só de leitura.
- `> Nf3 Nc6: texto` joga um ou mais lances e comenta. `+ Nf3:` é resposta certa, `- Nf3:` é um erro com
  explicação própria e `?:` é a resposta para os outros lances. `hint:` é a dica.
- Lances dentro do texto vão entre chaves, em inglês: `{Nf3}`. O aplicativo troca a letra em cada idioma.
- `//` separa parágrafos.

Tipos de exercício: `mate1`/`mate2`/`mate3` (só esses lances dão mate no prazo), `keep` (todos os lances que
conservam o resultado teórico), `engine` (melhor lance pelo Stockfish) e `rule` (resposta pelas regras).

## Partidas comentadas (`games-*.txt`)

A ordem das partidas faz parte do progresso salvo: acrescente sempre no fim.

- `name`, `event`, `about`, `result`, `topics`, `source` e `score` (lances em inglês).
- `@ 17w Título` abre uma parte no lance 17 das brancas; `@ 0` é a introdução. Depois vem `text:`.
- `> 7w Qb3: texto` comenta o lance jogado.
- `? 7w: pergunta` pede o lance ao leitor antes de mostrá-lo, com `+`, `-`, `?:` e `hint:` como nos exercícios.
  `?!` marca o exercício que volta na revisão (`line: 3` mostra três lances da solução).
  `judge: rule` ou `judge: computer` registra que a resposta foi decidida pela regra do enunciado ou que o motor
  discorda do lance histórico e o texto explica.
- `& 8w Título` é uma variante a partir daquele lance, com `text:` e linhas `> san: texto`.
- `takeaway:` e `terms:` aparecem depois do exercício.

Conferência: `node tools/check-chess-content.cjs` (regras, idiomas, repetições, ligações) e
`python tools/verify-content.py` (tabela de finais do Lichess e Stockfish local; usado só na produção). As partidas usam `python tools/verify-games.py`.
