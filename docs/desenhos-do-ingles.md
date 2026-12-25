# Desenhos do inglês

Cada palavra do curso tem um desenho próprio, feito em código (SVG) nos arquivos `app/raw/english-art-<unidade>.js`. Eles são leves, abrem sem internet e não vêm de banco de imagens.

**A regra principal: o que está em coral é a palavra. O resto é contexto, em tons calmos.** Quem estuda aprende a olhar para o coral.

## O estilo

| | Regra |
|---|---|
| Quadro | 320 × 240, cantos arredondados pelo app |
| Tamanho real | Precisa ser entendido em um segundo, com 145 px de largura |
| Traço | `#24423a`, 3 px, pontas e cantos redondos; detalhes pequenos em 2 px |
| Cor da palavra | Coral, `HOT` no código. Só a palavra usa essa cor |
| Outras cores | As do `kit`: verde, amarelo, areia, azul e branco, sempre chapadas |
| Luz | Sem sombra, brilho ou degradê. O volume vem do traço |
| Fundo | Um tom liso e, se precisar, uma faixa de chão. O fundo é o mesmo no claro e no escuro |
| Pessoas | Tons de pele, cabelos e idades variados. Homens e mulheres em qualquer papel |
| Braços e pernas | Sempre presos ao corpo, segurando ou apontando para o que importa |

## O que o desenho precisa dizer

- **Coisa:** a coisa inteira, grande, em coral.
- **Parte de algo:** o todo em tom calmo e a parte em coral.
- **Ação:** alguém fazendo, com seta ou marcas de movimento quando ajudar.
- **Adjetivo:** dois lado a lado, o comum e o que tem a qualidade, em coral.
- **Família:** a árvore com "me" em amarelo e a pessoa da palavra em coral.
- **Ideia abstrata:** a situação em que alguém diria a palavra.
- **Pares que se confundem** (*borrow* e *lend*, *lose* e *miss*): desenhos que não se parecem.

Não use texto em português nem a palavra da resposta. Números, "P" de estacionamento e falas curtas em inglês, como "Why?" ou "Phew!", podem entrar quando ajudam sem entregar.

## A prova

1. Monte uma folha com os desenhos da unidade em 145 px, no claro e no escuro.
2. Mostre só os desenhos, embaralhados e sem nome, a quem não conhece o curso. Peça a palavra em inglês que cada um mostra.
3. Refaça os que ninguém entendeu. Muitas ideias abstratas não chegam à palavra exata; nelas, a situação precisa ser reconhecida.
4. Rode `node tests/english-content.cjs`: ele confere se toda palavra tem desenho e se nenhum saiu quebrado.
