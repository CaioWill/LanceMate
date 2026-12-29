<div align="center">

<img src="app/raw/lancemate-monogram.svg" width="88" height="88" alt="Logotipo do LanceMate">

# LanceMate

**Aprenda, jogue e entenda seus erros no xadrez. Grátis, sem anúncio e sem precisar de internet.**

[Usar no navegador](https://caiowill.github.io/LanceMate/app/) · [Baixar para Android](https://github.com/CaioWill/LanceMate/releases/latest) · [Baixar para Linux](https://github.com/CaioWill/LanceMate/releases/latest) · [Site](https://caiowill.github.io/LanceMate/)

[![Versão](https://img.shields.io/github/v/release/CaioWill/LanceMate?label=vers%C3%A3o&color=27654f)](https://github.com/CaioWill/LanceMate/releases/latest)
[![Licença AGPL-3.0](https://img.shields.io/badge/licen%C3%A7a-AGPL--3.0-27654f)](LICENSE)
![Android, Linux e navegador](https://img.shields.io/badge/funciona%20em-Android%20%7C%20Linux%20%7C%20navegador-27654f)

Português · [English](README.en.md)

<img src="website/assets/home-pt-BR-light.webp" width="180" alt="Tela inicial, com o próximo passo de estudo"> <img src="website/assets/tutor-pt-BR-light.webp" width="180" alt="O tutor mostra no tabuleiro a captura que o lance permitiu e explica o erro"> <img src="website/assets/plan-pt-BR-light.webp" width="180" alt="O plano do tutor, com um próximo passo e o motivo"> <img src="website/assets/puzzle-pt-BR-dark.webp" width="180" alt="Um puzzle no tema escuro, com o tabuleiro e a dica"> <img src="website/assets/play-pt-BR-dark.webp" width="180" alt="Uma partida contra o app no tema escuro"> <img src="website/assets/fix-pt-BR-light.webp" width="180" alt="O tutor de inglês marca a palavra errada na frase escrita e explica o motivo">

</div>

## O que ele faz

Para quem está começando e para quem já joga e quer parar de repetir os mesmos erros.

- **Explica o erro.** Depois da partida, o tutor mostra no tabuleiro o que aconteceu, diz o que olhar da próxima vez e sugere uma aula e puzzles sobre aquilo.
- **Ensina do começo.** 20 aulas, 11.620 puzzles, 24 aberturas, 40 finais, 6 livros e 20 partidas comentadas.
- **Joga com você.** Contra o app, em vários níveis, ou com alguém no mesmo aparelho.
- **Analisa as suas partidas.** As jogadas aqui e as do Lichess e do Chess.com, só com o nome de usuário.
- **Também ensina inglês.** Um segundo curso, para quem fala português, do começo ao avançado (A1 a C1): 58 unidades, 5.800 frases, 5.000 palavras, todas com cartão, mais de 3.000 com desenho próprio, 3 livros, uma série para ouvir e um tutor que explica o erro.
- **Conversa por voz em inglês.** No Android, com memória suficiente, você liga para um de seis personagens. Tudo roda no aparelho, e a sua voz não sai dele. É um download à parte.

O xadrez está em português, inglês e espanhol. O curso de inglês é explicado em português.

## Por que é diferente

- **Grátis de verdade.** Não há plano pago, anúncio nem compra. O código é aberto.
- **Funciona sem internet.** As aulas, os puzzles, o adversário e a análise ficam no aparelho. A internet só serve para baixar versões novas e buscar partidas de outros sites.
- **Não pede conta** e não tem rastreador. Suas partidas ficam no seu aparelho, e você pode salvar uma cópia em Configurações.
- **O tutor aponta no tabuleiro.** Ele confere peça por peça o que aconteceu e usa explicações escritas antes. Quando não encontra um motivo claro, diz isso.

## Instalar no Android

1. Na página de [versões](https://github.com/CaioWill/LanceMate/releases/latest), toque no arquivo que termina em `.apk`.
2. Abra o arquivo. Se o Android perguntar, permita instalar apps deste navegador.
3. Toque em **Instalar**.

Precisa de Android 8 ou mais novo. As próximas versões chegam pelo próprio app. O Android avisa que o app não veio da loja, porque ele é distribuído aqui e não na Play Store: [saiba mais](docs/perguntas.md).

## Usar no computador

- **Windows, Mac ou qualquer outro:** abra a [versão do navegador](https://caiowill.github.io/LanceMate/app/). Depois da primeira visita ela também funciona sem internet.
- **Linux de 64 bits:** baixe o arquivo que termina em `.deb` na página de [versões](https://github.com/CaioWill/LanceMate/releases/latest) e abra com o instalador de pacotes.

No iPhone, use a versão do navegador. Ainda não testamos nele, e não há app na App Store.

## Como está o projeto

O app está pronto para usar. Só jogar pela internet e levar o progresso para outro aparelho pedem conta. Ela é grátis, para quem tem 18 anos ou mais, e existe no app do Android e no navegador. Lances e resultados das aulas foram conferidos por programas, mas nenhum professor de xadrez revisou o conteúdo ainda. O que vem depois está no [roteiro](docs/roteiro.md).

## Como ajudar

Você não precisa programar. [Conte um problema do app](https://github.com/CaioWill/LanceMate/issues/new/choose), teste no seu celular, corrija uma tradução ou escreva um exercício. Comece por [Como contribuir](CONTRIBUTING.md) ou escolha uma das [primeiras tarefas](docs/primeiras-tarefas.md).

Se quiser, dá para apoiar com um [Pix](https://livepix.gg/lancemate) ou com [cartão, pelo GitHub](https://github.com/sponsors/CaioWill). Apoiar é opcional e não libera nenhuma função: o app é grátis e igual para todo mundo. Quem quiser recebe um agradecimento no perfil.

<!-- Quem apoia: escondido enquanto não houver ninguém. O dono decide cada nome, e só entra quem aceitou aparecer. Para mostrar, tire esta marca e a do fim, aqui e no README.en.md:
**Quem apoia:** [Nome](https://exemplo.org).
-->

Tem uma dúvida? Veja as [perguntas frequentes](docs/perguntas.md).

## Para quem programa

HTML, CSS e JavaScript, sem framework e sem etapa de compilação. Com Git e Python 3:

```sh
git clone --depth 1 https://github.com/CaioWill/LanceMate.git
cd LanceMate
python3 -m http.server 3780 --directory app
```

Abra `http://localhost:3780/`. O resto está na [documentação](docs/README.md): [começar](docs/comecar.md), [arquitetura](docs/arquitetura.md), [testes](docs/testes.md) e [publicar](docs/publicar.md).

## Licenças

Código: [AGPL-3.0-only](LICENSE). Textos, posições e ilustrações próprios: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Os componentes de outras pessoas estão em [Créditos](docs/creditos.md). Veja também [Privacidade](PRIVACY.md), [Segurança](SECURITY.md) e [Novidades](CHANGELOG.md).
