# Arquitetura

O LanceMate é uma página web sem framework e sem etapa de compilação. O mesmo código em `app/` roda no navegador, dentro do Android e dentro do programa de computador. Cada plataforma só acrescenta o que o navegador não faz.

```mermaid
flowchart LR
  subgraph App["app/ (igual em toda parte)"]
    T[Telas e tabuleiro] --> M[Motores: Stockfish e Maia]
    T --> C[Conteúdo: aulas, puzzles, finais, livros]
    T --> G[(Dados no aparelho)]
    M --> U[Tutor]
    G --> U
    U --> T
  end
  A[Android: WebView] --> App
  D[Computador: Electron] --> App
  N[Navegador] --> App
  App -. opcional .-> S[Servidor: Supabase]
  App -. opcional .-> L[Rede local: online/lan.mjs]
```

## Pastas

| Pasta | O que tem |
|---|---|
| `app/index.html` | Estrutura da página, regras do xadrez e o centro do app |
| `app/core/` | Um arquivo por assunto: tutor, puzzles, histórico, relógio, salas |
| `app/raw/` | Conteúdo pronto para o app: aulas, puzzles, livros, imagens |
| `app/runtime/` | Stockfish e Maia, com os pesos |
| `content/` | Textos de xadrez no formato em que as pessoas escrevem |
| `android/` | O aplicativo Android que abre a página, com avisos, arquivos e atualização |
| `desktop/` | O programa de computador (Electron) |
| `online/` | Servidor opcional: banco, funções e rede local |
| `website/` | O site do projeto |
| `tests/` e `tools/` | Conferências e ferramentas |

## Como o código carrega

`app/index.html` lista os arquivos de `app/core/` em ordem. Não há módulos: o que um arquivo define fica visível para os seguintes. Um arquivo novo precisa entrar em três listas: `app/index.html`, `app/sw.js` (cópia sem internet) e `online/lan-assets.mjs` (rede local). `node tests/asset-lists.cjs` acusa se faltar alguma.

## Um app, dois cursos

**A regra: o que não é do xadrez nem do inglês é do app, e existe uma vez só, no mesmo código.**

O inglês abre dentro da página do app, sem recarregar nada. Uma tela do app nunca troca de curso: ela só esconde o que é do outro.

| É do app | Onde está |
|---|---|
| Topo, menu de baixo, menu do lado e “Mais” | `index.html`, `app-shell.js` |
| Folha “O que você quer aprender?” | `course.js` |
| Configurações, tema, letra, idioma e modo de tela | `index.html` |
| Lista das Configurações, cada assunto em sua tela e quem abre um assunto direto (`settingsPages.open`) | `settings-pages.js` |
| Conta, sincronização e backup | `data.js`, `account-session.js`, `sync.js` |
| Criar conta e Entrar: idade, e-mail, código, apelido e primeira cópia (as telas) | `account-entry.js` |
| Criar conta: a conversa com o servidor | `new-account.js` |
| Seis quadrados do código, de Criar conta e da Administração | `code-squares.js` |
| Perfil, Conquistas, Comunidade e Compartilhar | `player-profile.js`, `achievements.js`, `social.js`, `share.js` |
| Notificações e lembrete de revisão dos dois cursos | `notifications.js`, `english-due.js` |
| Ajuda | `help.js` |
| Janela que sobe de baixo, a lista de todo `<select>` e a pergunta de sim ou não (`appAsk`) | `app-windows.js` |
| Tocar fora fecha a janela de cima, em todas as janelas dos dois cursos | `window-outside.js` |
| Laterais da tela deitada e a câmera: quanto se afasta de cada lado, automático ou escolhido em Configurações | `screen-edges.js` `screen-edges-card.js` |
| Aviso que flutua no alto da tela, um por vez (`appNotice`) | `app-notice.js` |
| Janelas da atualização no Android, desenhadas pela página, e o que mudou nesta versão | `app-updates.js` `whats-new.js` |
| Botão “!” e “Meus relatos” | `content-report.js` |
| Vozes: a escolha, o cartão e as 16 vozes em inglês | `voices.js`, `voices-core.js`, `voices-worker.js` |
| Vozes em português do tutor, só no Android: a lista, a grafia de fala e a leitura; o motor é `TutorVoice.java` | `voices-pt-core.js`, `voices-pt.js` |
| Voz do aparelho | `device-voice.js`, `EnglishVoice.java` |
| Pacotes para baixar | `packs-list.js`, `packs.js`, `AppPacks.java`, `desktop/packs.cjs` |
| Atualização do app | `AndroidUpdates.java`, `update-check.cjs` |

É de cada curso: as aulas, os exercícios, o tutor, a revisão e a seção dele nas Configurações (“Jogo” ou “Inglês”).

Um pedaço de tela que só vale em um curso leva `data-only="chess"` ou `data-only="english"`. `tests/one-app-browser.cjs` abre os dois cursos e compara topo, menu, “Mais”, Configurações e avisos, item por item. O que pode ser diferente está escrito no começo dele; um item novo em um curso só, fora dessa lista, derruba o teste.

O curso fala com o app por `LanceShell`, e o app fala com o curso por `EnglishCourse`. Nenhum dos dois mexe direto na tela do outro.

## Onde ficam os dados

- **Preferências, rating e progresso do xadrez:** `localStorage`.
- **Partidas, partida em andamento, conquistas e progresso do inglês** (`big-saved.js`)**:** IndexedDB.
- **Dias seguidos:** `lcDays` (`study-days.js`), um registro só para os dois cursos. Junta por união de dias; a hora e o fuso servem para quem viaja. `lcClock`, `lcNextStep` e `lcDailyPuzzles` são só do aparelho e não entram no backup.
- **Sessão da conta, se houver:** guardada cifrada; no Android, com chave do sistema.

Sem conta, nada disso sai do aparelho sem uma ação da pessoa. Com a sincronização ligada, uma cópia privada vai para a conta; o inglês vai em arquivos (`vault.js`, `vault-format.js`). O detalhe está em [Privacidade](../PRIVACY.md).

## Sem internet

No navegador, `app/sw.js` guarda uma cópia dos arquivos na primeira visita. No Android e no computador eles já vêm no pacote. Motores, aulas, puzzles, livros e tutor não usam rede.

## O tutor

Não há IA que conversa. O Stockfish mede o lance, `tutor-cause.js` procura no tabuleiro o que aconteceu, e `tutor-path.js` monta o caminho de estudo com textos escritos por pessoas. As regras estão em [Currículo e tutor](curriculo.md).

## Android, computador e servidor

- **Android:** `MainActivity` abre a página numa origem interna, sem acesso a arquivos nem navegação para fora. As pontes nativas aceitam listas fechadas de endereços.
- **Ícone do Android:** cada tema tem uma entrada no manifesto (`activity-alias`), e só uma fica ligada (`LauncherIcon.java`). A troca acontece quando o app sai da tela. As entradas abrem `DoorActivity`, que abre o app em uma tarefa própria: assim ele continua aberto quando a entrada muda. A entrada padrão mantém o nome `MainActivity`, que é o do ícone já instalado. Nunca renomeie nem remova uma entrada.
- **Computador:** Electron com a página isolada do sistema.
- **Rede local:** `online/lan.mjs` guarda as salas em um computador da casa. No programa do computador ele roda em um processo separado, só depois que a pessoa abre as salas (`desktop/lan-host.cjs`). O app do Android fala com ele por `NativeLan.java`, que só aceita endereço particular e só o caminho `/lan-api` (`LanPolicy.java`). A conta nunca passa por ali: a sessão da casa é outra. Um celular Android também pode guardar as salas, sem computador: `LanHouse.java` atende só `/lan-api`, só no endereço do Wi‑Fi, do cabo ou do ponto de acesso, e só enquanto a pessoa quer; as regras ficam na página (`app/core/lan-host.js`) e `online/lan-host.test.mjs` as compara com as do servidor. As salas vivem na memória: fechar o app acaba com elas. O endereço é digitado; não há busca automática de aparelhos, que pediria anunciar o celular na rede.
- **Servidor:** opcional. As regras das partidas online são conferidas no banco, não no celular. O código está em `online/supabase/`.
