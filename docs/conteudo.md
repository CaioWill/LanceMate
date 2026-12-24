# Conteúdo de xadrez

Você não precisa programar. Os textos ficam em `content/`, num formato simples, sempre em português, inglês e espanhol. Se você só escreve em uma língua, envie assim mesmo e diga isso: outra pessoa traduz.

| Quero acrescentar | Arquivo |
|---|---|
| Aula | `content/lessons-*.txt` |
| Abertura | `content/openings-*.txt` |
| Final | `content/endings-*.txt` |
| Capítulo de livro | `content/book-*.txt` |
| Partida comentada | `content/games-*.txt` (sempre no fim do arquivo) |
| Estudo de uma posição | `app/raw/position-studies.js` |
| Puzzle | Vêm da base aberta do Lichess, com `tools/generate-puzzles.py` |

O formato, com cada marca explicada, está em [content/README.md](../content/README.md). O jeito mais rápido é copiar um item parecido e trocar o texto.

## Um exemplo

Este exercício está na aula sobre conferir xeques, capturas e ameaças:

```text
[ask mate1] 3r2k1/5ppp/8/8/8/2P5/1Q2rPPP/3R2K1 b - - 0 1
text: De pretas, você pode capturar a dama branca. Antes, passe os olhos pelos xeques.
 | As Black, you can take the white queen. First, run through the checks.
 | Con negras puedes capturar la dama blanca. Antes, repasa los jaques.
+ Rxd1#: Mate. A captura da dama parecia óbvia, mas o xeque terminava a partida.
 | …
- Rxb2: Ganha a dama e leva mate: {Rxd8#}. O seu rei também não tem saída.
 | …
```

As linhas que começam com `+` são respostas certas, `-` são erros com explicação própria e `hint:` é a dica. Lances no meio do texto vão entre chaves, em inglês: `{Ra8#}`. O app troca a letra da peça em cada idioma.

## Conferir

```sh
node tools/build-content.cjs        # transforma content/ nos arquivos que o app lê
node tools/check-chess-content.cjs  # lances legais, soluções, três idiomas, repetições e ligações
```

O segundo comando para no primeiro problema e diz onde está. Para conferir a avaliação das posições existe `tools/verify-content.py`, que usa a tabela de finais do Lichess e o Stockfish; pede o pacote Python `chess`.

## O que faz um bom texto

- Uma ideia por tela, em frases curtas.
- Explique por que o lance funciona, não só qual é.
- Diga o que olhar no tabuleiro, para a pessoa repetir sozinha.
- Texto seu. Não copie livro, vídeo ou site. Lances de partidas são fatos e podem ser usados; comentários de outras pessoas, não.
- Anote a origem em [fontes.md](fontes.md) quando a posição ou a partida vier de algum lugar.

O conteúdo é publicado sob [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
