# Testes

## Rápidos, sem instalar nada

Node.js 22 ou mais novo. Levam segundos.

```sh
node tests/asset-lists.cjs           # arquivos da página, da cópia sem internet e da rede local
node tests/voices.cjs               # vozes em inglês: lista, pacote, amostras e fala lenta
node tests/error-messages.cjs        # frases sem tradução e mensagens técnicas na tela
node tests/device-tests.cjs          # toda função do app tem linha em testes-no-aparelho.md
node tests/puzzle-library.cjs        # escolha e memória dos puzzles
node tests/tutor-cause.cjs           # causas do tutor em posições conferidas à mão
node tests/position-studies.cjs      # estudos de posição
node tools/check-chess-content.cjs   # todo o conteúdo de xadrez
node tests/chess-lessons-engine.cjs    # o motor confere o que as lições ensinam (2 minutos)
```

## Servidor

```sh
npm ci --prefix online
npm test --prefix online
```

As regras rodam num PostgreSQL embutido. Nada é enviado para fora.

## No navegador

Instale uma vez e deixe o app aberto em outro terminal com `python3 -m http.server 3780 --directory app`.

```sh
npm install --no-save playwright axe-core
npx playwright install chromium
export LANCE_CHROMIUM=$(node -p 'require("playwright").chromium.executablePath()')
bash tools/test-browser.sh jogo      # também: dados, aprender, online, admin, visual
```

Para rodar um só: `LANCE_TEST_URL=http://127.0.0.1:3780/ node tests/tutor-browser.cjs`.

Cada teste abre um Chromium inteiro. Rode um grupo por vez. A bateria completa passa de uma hora num computador comum.

## Android e computador

```sh
bash tools/test-update.sh            # atualização assinada; pede o JDK
node tests/desktop-update.cjs        # aviso de versão nova no computador
```

## No celular

Quem administra o servidor tem **Administração → Testes do app**, que confere o aparelho numa área separada. A lista do que ele cobre, e do que fica de fora, está em [testes-no-aparelho.md](testes-no-aparelho.md).

O GitHub não roda os testes sozinho a cada envio. Diga no pull request quais você rodou.
