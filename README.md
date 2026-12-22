# LanceMate

**Evolua a cada lance.** Plataforma livre para jogar, aprender e analisar xadrez em português, inglês e espanhol, no Android, no navegador e no computador.

*Free and open-source chess app to play, learn and analyse, in Portuguese, English and Spanish, for Android, web and desktop.*

![Tela de jogo](website/assets/play-pt-BR-light-phone.webp)

## Baixar

A versão mais recente está em [Releases](https://github.com/CaioWill/LanceMate/releases/latest): APK para Android e `.deb` para Linux de 64 bits. As mudanças de cada versão estão em [CHANGELOG.md](CHANGELOG.md).

## O que há no app

- **Aprender:** unidades interativas (oposição, regra do quadrado, Lucena, Philidor, cálculo de mate), estudos de posição, puzzles, aberturas, finais, biblioteca de partidas comentadas, caderno de estudos e plano de treino.
- **Jogar:** contra o Stockfish 19 Lite ou o Maia-3 no próprio aparelho, a dois no mesmo aparelho, pela rede local, torneios de arena e, com um servidor configurado, salas e pareamento online.
- **Analisar:** revisão de partidas, avaliação do motor, importação e exportação de PGN.
- **Seu espaço:** perfil, conquistas, avisos locais, temas, peças, painéis reorganizáveis, backup e restauração.

O jogo local funciona sem conta e sem internet. Não há anúncios, telemetria própria nem serviço pago.

## Rodar no navegador

```sh
python3 -m http.server 3780 --directory app
```

Abra `http://localhost:3780/`. Os motores e os pesos acompanham o repositório.

## Compilar

As instruções de Android, computador e site estão em [BUILD.md](BUILD.md).

## Recursos online (opcionais)

O repositório não inclui servidor. `app/raw/online.json` vem vazio e o app funciona no modo local. Para ligar contas, salas e sincronização, crie o seu projeto Supabase seguindo [online/README.md](online/README.md) e informe o endereço e a chave *publishable* em `local/online.json` (ignorado pelo git). Nunca use uma chave secreta ou `service_role` no aplicativo.

Na rede local, sem internet: `npm ci --prefix online --omit=dev` e depois `node online/lan.mjs <IPv4-da-rede> 8780`.

## Testes

```sh
npm ci --prefix online && npm test --prefix online      # regras no servidor e políticas SQL
node tests/position-studies.cjs                          # conteúdo dos estudos de posição
node tests/asset-lists.cjs                               # arquivos da página no cache offline e na rede local
bash tools/test-update.sh                                # manifesto de atualização Android (requer JDK)
npm install --no-save playwright axe-core
bash tools/test-browser.sh jogo                          # também: dados aprender online admin visual
```

## Contribuir, segurança e privacidade

[CONTRIBUTING.md](CONTRIBUTING.md) · [SECURITY.md](SECURITY.md) · [PRIVACY.md](PRIVACY.md) · [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)

## Licenças

Código próprio: [AGPL-3.0-only](LICENSE). Textos, posições e ilustrações próprias do LanceMate: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Componentes de terceiros mantêm as licenças listadas em [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md); fontes do conteúdo em [CONTENT_SOURCES.md](CONTENT_SOURCES.md).
