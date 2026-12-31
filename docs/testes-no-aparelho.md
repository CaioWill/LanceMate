# Testes no aparelho

Lista de todas as funções do LanceMate e de como cada uma é conferida em **Mais → Administração → Testes do app**.

- **automático**: o app se confere sozinho, usando os próprios botões numa área separada.
- **à mão**: a pessoa faz, olha e marca *Funcionou*, *Não funcionou* ou *Pular*.
- **fora do app**: não dá para conferir de dentro do aplicativo. O motivo está ao lado, com a conferência que existe no computador.

`tests/device-tests.cjs` falha se aparecer uma área, página, arquivo do app ou parte do Android que não esteja aqui, ou se um teste citado aqui não existir.

## Páginas e estudo

| Função | Códigos | Como | Teste ou motivo |
|---|---|---|---|
| Componente do Android que mostra as telas (mínimo 111) | `WebViewVersion.java` | automático e aviso ao abrir | `files.webview` |
| Abrir o app, páginas do menu | `aprender` `jogar` `analysis` `more` `admin` `main-screens.js` `context-navigation.js` `layout.js` | automático | `files.open` `look.screens` `look.all` |
| Conteúdo guardado no aparelho | `test-area.js` `device-tests.js` `device-test-cases.js` | automático | `files.data` `files.pictures` |
| Abrir sem internet | `offline` | automático | `files.offline` (no Android os arquivos já vêm dentro do app) |
| Página inicial de estudo | `home` `learning-home.js` `progress.js` | automático | `look.screens` |
| Aulas | `curriculum` `curriculum.js` `lessons.js` | automático | `learn.lesson` `learn.lessons-all` |
| Percurso do curso | `path` `course-path.js` | automático | `learn.sections` abre a página; a ordem e o próximo passo: `course-path` e `journey-browser`, no computador |
| Puzzles: erro, acerto, níveis | `puzzles` `puzzle-library.js` `puzzle-tutor.js` | automático | `learn.puzzle` `learn.puzzle-list` |
| Finais | `endings` `guide.js` | automático | `learn.ending` `learn.endings-all` (a prática inteira contra o motor é conferida no computador, por `guide-browser`) |
| Aberturas | `openings` `opening-guides.js` | automático | `learn.opening` `learn.openings-all` |
| Livros | `book` `books.js` | automático | `learn.book` `learn.books-all` |
| Partidas comentadas | `masters` `library` `games.js` `study.js` | automático | `learn.library` |
| Caderno de estudos | `notebook` `notebook.js` | automático | `learn.notebook` |
| Meu repertório | `repertoire` `repertoire.js` | automático | `learn.sections` abre a página; criar e treinar linhas: `regression` e `features`, no computador |
| Coleções para baixar | `collections` `collections.js` | automático | `learn.sections` abre a página; instalar uma coleção: `collections-browser`, no computador |
| Enciclopédia | `encyclopedia` | automático | `learn.sections` |
| Analisar e montar posição | `lab` `board-editor.js` | automático | `board.squares` `board.special` `board.editor` |
| Treino personalizado e tutor | `training` `tutor.js` `tutor-path.js` `tutor-memory.js` `tutor-cause.js` `tutor-voice.js` `tutor-board.js` `tutor-student.js` `auto-analysis.js` | automático | `tutor.advice` `tutor.explain` `tutor.coach` |
| Avaliação de nível | `diagnostic.js` | fora do app | São muitas partidas curtas com o motor. No computador: `diagnostic-browser` |
| Estudos por posição, autoria | `position-studies.js` | fora do app | Conferido no computador: `position-studies-browser` |
| Estudo em grupo | `shared-study.js` | fora do app | Precisa de duas pessoas conectadas. No computador: `study-browser` |
| Avisar erro de conteúdo | `content-report.js`, `report-send.js` | fora do app | O teste do app não envia nada. O envio só existe com `"reports": true` na configuração do servidor. No computador, com banco local: `content-report-browser`, `english-report-send-browser` e `report-send` |
| Avisar a equipe quando o app falha | `app-faults.js` `FaultLog.java` | fora do app | A área de teste erra de propósito, e por isso não guarda falhas. Ao terminar, o teste manda à equipe só o que passou e o que falhou. No computador, com banco local: `app-faults-browser` e `app-faults`. |

## Tabuleiro e partidas

| Função | Códigos | Como | Teste ou motivo |
|---|---|---|---|
| Regras do xadrez | `chess.js` | automático | `board.rules` `board.rules-deep` |
| Dois jogadores no aparelho | `2p` `play-home.js` `open-match.js` | automático | `games.mate` `games.resume` |
| Bot com nível fixo | `fixed` `engines.js` `maia-encoding.js` `maia-worker.js` | automático | `games.bot` `engines.maia` |
| Bot que se adapta | `bot` | fora do app | Mudaria o rating; usa o mesmo motor de `games.bot`. No computador: `features` |
| Relógio da partida | `clock` | automático | `games.clock` |
| Relógio de mesa | `chess-clock.js` `chess-clock-ui.js` `screen-awake.js` | automático | `games.table-clock` |
| Vários tabuleiros | `arena.js` | automático | `games.arena` |
| Torneios | `robin` `swiss` `knockout` `tournaments.js` | fora do app | Torneio inteiro demora muito. No computador: `tournaments` e `features` |
| Partida rápida | `quick-play.js` | à mão | Arrastar o botão redondo. No computador: `quick-play-browser` |
| Lance antecipado | `premove.js` | fora do app | Depende de tempo muito curto. No computador: `premove-browser` |
| Tocar e arrastar peças | `focus-view.js` `touch-press.js` `board-flat.js` `move-refusal.js` | automático | `touch.menu` `touch.glide`; arrastar com o dedo e com a caneta: à mão |
| Linha em volta do botão | `focus-keys.js` | à mão | Só aparece com teclado físico: ligar um, apertar Tab e tocar na tela. No computador: `focus-line-browser` |
| Sala online, sua vez | `online` `rooms.js` `room-realtime.js` `android-online.js` | fora do app | Precisa de duas pessoas e do servidor. No computador: `rooms-browser` |
| Aviso ou suspensão da equipe | `online` `my-measures.js` | fora do app | Vem do servidor, depois de uma decisão da equipe. No computador, com banco local: `player-measures-browser` |
| Rede local | `lan.js` `lan-host.js` `LanPolicy.java` `NativeLan.java` `LanHouse.java` `NativeLanHost.java` | fora do app | Precisa de outro aparelho na mesma rede. No computador: `lan-browser`, `lan-app-browser`, `online/lan-host.test.mjs` e `tests/java` |
| Transmissões | `broadcast` `broadcast.js` `broadcast-live.js` `BroadcastPolicy.java` | fora do app | Vem de outro site. No computador: `broadcast-live`, `broadcast-spectator-browser` e `tests/java` |
| Jogadores seguidos nas transmissões | `broadcast-follow.js` | fora do app | Depende de alguém seguido jogar naquela hora. No computador: `broadcast-live` |

## Inglês

| Função | Códigos | Como | Teste ou motivo |
|---|---|---|---|
| Um app para os dois cursos: topo, menu, Mais e Configurações | `app-shell.js` | automático | `english.open` e `english.look-all` passam pelas telas do app com o inglês aberto. Item por item nos dois cursos: `one-app-browser`, no computador |
| Trocar de curso | `english` `course.js` | automático | `english.switch` abre o inglês, volta ao xadrez e abre o inglês de novo |
| Plano Hoje e ritmo do inglês | `english-plan.js` `english-plan-index.js` `english-practice.js` | à mão | Mudar o número de palavras e os dias de estudo. Retomar a revisão, estudar uma regra e verificar as frases e a leitura do dia. |
| Treino livre e pistas | `english-app.js` | à mão | Conferir que apenas palavras e frases já vistas aparecem. Revelar o português, sem aumentar o nível. |
| Inglês nas Configurações | `settingsEnglish` `english-settings.js` `english-sound.js` | automático | `english.open` abre a seção |
| Pacotes para baixar | `packs-list.js` `packs.js` `AppPacks.java` `PackStore.java` | à mão | Baixar, pausar, continuar e apagar em Configurações, Treino de fala. No computador: `packs`, `packs-browser` e o teste em Java |
| Escrita em inglês com caneta | `english-ink.js` `english-ink-worker.js` | à mão | Baixar o pacote, escrever sem rede, apagar parte do texto e girar a tela. Conferir se a resposta só vai para a correção ao tocar em Conferir. No computador, usar `english-ink-browser` com o pacote. |
| Telas do inglês | `english-app.js` `english-boot.js` | automático | `english.open` `english.look-all` |
| Unidades, frases, histórias e desenhos | `english-store.js` | automático | `english.files` `english.units-all` `english.cards` `english.story`; o backup leva o inglês junto: `data.backup` |
| Tocar em uma palavra da frase | `english-look.js` `english-words.js` | automático | `english.files` abre os arquivos. O sentido e a janela: `english-senses` e `english-look-browser`, no computador |
| Corretor e tutor do inglês | `english-tutor.js` `english-coach.js` | automático | `english.answer` `english.tutor` |
| Voz do aparelho no xadrez | `device-voice.js` | à mão | Ligar a voz no retrato do tutor, em uma aula. No computador: `device-voice-browser` |
| Vozes em português | `voices-pt.js` `voices-pt-core.js` `TutorVoice.java` | à mão | Configurações, Vozes, Em português: ouvir uma amostra, baixar, escolher e ouvir o tutor ler uma explicação com lances. No computador: `voices-pt` e `voices-pt-browser`, com um motor de mentira |
| Vozes | `voices.js` `voices-core.js` `voices-worker.js` | à mão | Configurações, Vozes: ouvir uma amostra, baixar, escolher e ouvir uma frase normal e devagar. No computador: `voices` e `voices-browser`, com `LANCE_VOICES_PACK` para o motor de verdade |
| Voz em inglês | `EnglishVoice.java` | automático e à mão | `english.listen` confere o pedido; `english.voice` diz se o aparelho tem voz em inglês. Ouvir a pronúncia é à mão |
| Relatos de problema no inglês | `english-report.js` | automático e à mão | A janela e a lista são as mesmas do xadrez. `english.open` abre a tela que tem o “!”; o backup leva os relatos junto: `data.backup`. Compartilhar pela folha do sistema é à mão |
| Livro em inglês | `english-book.js` `english-book-core.js` | automático | `english.book` confere os capítulos, os desenhos, o significado de cada palavra e a tela |
| Palavras mais usadas do inglês | `english-more.js` | automático | `english.words-all` abre os 142 conjuntos, os desenhos e o primeiro cartão. No computador, `english-more-browser` faz o caminho inteiro, e `english-tutor-all-browser` prova que o tutor oferece e traz de volta cada uma das 5.000 |
| Cartões do inglês por assunto | `english-decks.js` | no computador | `tests/english-decks.cjs` confere as palavras e os desenhos, e `tests/english-decks-browser.cjs` faz o caminho inteiro. No aparelho, `english.cards` confere a revisão, que é a mesma |
| Procurar palavra nos cartões do inglês | `english-find.js` | no computador | `tests/english-more-browser.cjs` procura em inglês e em português, com e sem acento, e abre o cartão |
| Série para ouvir em inglês | `english-series.js` | automático e à mão | `english.series` confere os episódios, os desenhos, as vozes de cada personagem, o significado de cada palavra e a tela, sem tocar. Ouvir as vozes é à mão |
| Estudar com séries e músicas de verdade, e a busca que abre fora do app | `english-study.js` `outside-search.js` `OutsideSearch.java` | no computador e à mão | `tests/english-study.cjs` confere o texto, e `tests/english-study-browser.cjs` faz o caminho inteiro. Abrir o YouTube e o Spotify de verdade é à mão |
| Falar em inglês | `english-speech.js` `english-speech-core.js` `english-speech-worker.js` `english-speech-tap.js` | automático e à mão | `english.speech` confere as frases, as dicas, o reconhecedor e a tela, sem abrir o microfone. Baixar o pacote e falar de verdade são à mão |
| Aviso tocado com o inglês aberto, e lembrete de revisão dos dois cursos | `english-due.js` | à mão | Depende da barra do Android. No computador: `one-app-browser` e `english-browser` |

## Análise, dados e conta

| Função | Códigos | Como | Teste ou motivo |
|---|---|---|---|
| Motor de análise | `stockfish` | automático | `engines.stockfish` `engines.judgement` |
| Analisar e classificar lances | `rev` | automático | `analysis.review` |
| Lista de partidas | `hist` `history.js` `history-store.js` `online-games.js` | automático | `analysis.history` `data.save` `data.online` (a resposta do site é preparada; a busca de verdade não sai no teste) |
| Importar e exportar partida | `pgn` | automático | `analysis.pgn` |
| Perfil, conquistas, recompensas | `profile` `achievements` `player-profile.js` `achievements.js` `recognition.js` `recognition-catalog.js` `recognition-study.js` `recognition-course.js` | automático | `analysis.profile` abre as páginas; ganhar cada conquista: `achievements-browser`, no computador |
| Backup | `data.js` `study-scope.js` | automático | `data.backup`; seus dados antes e depois: `data.untouched` |
| Copiar dados entre aparelhos | `sync.js` | fora do app | Usa a conta de verdade. No computador: `sync-browser` |
| Dias seguidos de estudo | `study-days.js` `study-days-view.js` | automático | `analysis.profile` abre o cartão; a conta dos dias: `study-days` e `study-days-browser`, no computador |
| Widgets da tela inicial | `home-widgets.js` `DaysWidget.java` `DaysPlan.java` `AdminWidget.java` `AdminMoney.java` `AdminPlan.java` `PuzzleWidget.java` `BoardPlan.java` `CallWidget.java` `CallWidgetPick.java` `CallPlan.java` | fora do app | Pôr o widget na tela inicial e tocar; escolher o personagem e trocar depois: vale nos três com personagem. Dias, a partir de 300x140 dp: a cena se mexe sem salto, o texto se lê, nada se sobrepõe e, depois de uma lição, comemora; com as animações desligadas fica parada. Administração: depois do código os números aparecem e somem 24 horas depois. A conta do dia, os avisos das 19h e das 22h, a semana, o prazo e o que cabe em cada tamanho: `DaysPlanTest`, `AdminPlanTest` e `CallPlanTest`, no computador |
| Sincronizar dois aparelhos sozinho | `account-sync.js`, `account-people.js`, `account-merge.js`, `sync.js` | fora do app | Usa a conta de verdade. No computador: `account-merge`, `account-merge-stories` e `account-sync-browser` |
| Onde o inglês mora no aparelho | `big-saved.js` | fora do app | A queda no meio da mudança só dá para provocar no computador: `big-saved-browser` |
| Inglês inteiro na conta, em arquivos | `vault.js`, `vault-format.js` | fora do app | Usa a conta de verdade. No computador: `online/vault.test.mjs` e `vault-devices-browser`, com um aparelho da 1.3.5 no meio |
| Juntar o inglês de dois aparelhos | `english-merge.js`, `sync-course.js` | fora do app | Usa a conta de verdade. No computador: `english-merge`, `sync-course`, `sync-course-browser` e `english-sync-browser` |
| Entrar na conta | `auth-forms.js` `account-session.js` `google-account.js` `password-recovery.js` `identity-context.js` | automático | `account.screen`; entrar de verdade não é testado para não mexer na conta |
| Resposta do servidor | `server` | automático | `account.server` usa a confirmação já feita ao abrir a Administração |
| Contatos e contribuições | `community` `social.js` `player-find.js` `contributions.js` | fora do app | Precisa de outra pessoa. No computador: `social-browser` e `admin-browser` |
| Primeira abertura | `welcome.js` | à mão | Botão *Ver o app como usuário novo* |
| Administração: denúncias, sugestões, equipe, servidor, histórico | `reports` `content` `faults` `contributions` `staff` `capacity` `tests` `audit` `mobile-admin.js` `admin-panel.js` `capacity-admin.js` | automático | `account.panel` (com uma equipe inventada; nada é enviado). Cada tela inteira, no computador: `mobile-admin-browser` |

## Aparelho e aparência

| Função | Códigos | Como | Teste ou motivo |
|---|---|---|---|
| Avisos dentro do app | `settingsNotify` `notifications.js` | automático | `notices.inside` |
| Compartilhar o app | `share.js` `ShareText.java` | automático e à mão | `files.share` abre a folha, confere o endereço, o QR code e o copiar; enviar por outro app e ler o código com outro celular é à mão |
| Avisos na barra do Android | `Notifier.java` `NoticePlan.java` `NotifyReceiver.java` | à mão | `notices.device` lê a permissão; ver o aviso chegar é à mão, com *Mandar aviso* |
| Convites com o app fechado | `NoticeCheckJob.java` `AccountNotice.java` | fora do app | Depende do servidor e de o Android acordar o app. No computador: `notifications-browser`, `tools/test-update.sh` e `online/closed-notices.test.mjs` |
| Ligação em inglês | `call-art.js` `call-better.js` `call-core.js` `call-ear-core.js` `call-ear-worker.js` `call-engine.js` `call-expression.js` `call-faces.js` `call-fits.js` `call-ideas.js` `call-people.js` `call-screen.js` `call-themes.js` `call.js` `CallRoute.java` `CallSpeaker.java` `CallBrain.java` | à mão | Pede o microfone, dois pacotes e alguém falando. Ligar para uma pessoa, responder por voz e por escrito, desligar, e ver se tudo fecha ao sair do app. No computador: `call` confere as respostas e `call-browser` a ligação inteira |
| Janelas do app | `app-windows.js` | à mão | Configurações, tocar em Tamanho do texto: a lista sobe de baixo, a escolha vale na hora e o Voltar do Android fecha só a lista. No computador: `app-windows-browser` abre a lista de todo `<select>`, em três línguas |
| Tocar fora fecha a janela | `window-outside.js` | à mão | Abrir uma janela do app e tocar no fundo escurecido: fecha só ela, e nada de baixo é acionado. Com texto escrito, ele pergunta antes. No computador: `window-outside-browser` |
| Laterais da tela deitada | `screen-edges.js` `screen-edges-card.js` | à mão | Deitar o aparelho para os dois lados: a página usa a largura toda e só o que ficaria sob a câmera se afasta. Nas telas com barra e menu, a barra fica à esquerda, o menu à direita e a câmera no meio, sem botão por baixo; tabuleiros não mudam. O ajuste está em Configurações, Aparência, *Tela deitada*. No computador: `screen-edges-browser` e `side-bars-browser` imitam a câmera dos dois lados |
| Aviso flutuante | `app-notice.js` | à mão | Configurações, Avisos, *Mandar aviso*: ele aparece no alto sem empurrar a tela, a linha diminui e ele sai em seis segundos; arrastar para o lado fecha. No computador: `notifications-browser` |
| Janelas da atualização | `app-updates.js` `whats-new.js` | à mão | Configurações, *Verificar atualizações*: a janela que aparece é a do app, e não a cinza do Android. No computador: `update-notice-browser` desenha as dez janelas |
| Ajuda, dos dois cursos | `help` `help.js` | à mão | Abrir pelo Mais, procurar uma palavra e tocar no botão da resposta. No computador: `help-browser` abre as perguntas e os botões, nos três idiomas |
| Criar conta e Entrar | `account-entry.js` `new-account.js` `code-squares.js` | à mão | Criar uma conta com um e-mail seu e outra com Google: responder a idade, colar o código, escolher o apelido. Tocar em “Ainda não” e ver que o app continua. No computador: `account-entry-browser` faz o caminho inteiro com um servidor de mentira |
| Lista das Configurações | `settings-pages.js` | à mão | Abrir cada assunto, voltar pela setinha e pelo Voltar do Android: a lista volta na mesma altura. No tablet deitado, a lista fica ao lado. No computador: `settings-pages-browser` abre todos, em sete telas |
| Apoiar o LanceMate | `support.js` `support` | à mão | Abre o Pix fora do app, e o valor vem do servidor. Conferir: a tela abre sem internet, o botão leva ao LivePix e a Administração muda as metas. No computador: `tests/support-browser.cjs` e `online/support.test.mjs` |
| Já apoiei | `support.js` `supportThanks` | à mão | Pede conta. Conferir: pedir, desistir, e o selo aparece no nome depois de o dono confirmar na Administração; desligar no perfil tira o selo. No computador: `tests/support-thanks-browser.cjs` |
| Botão de atualização | `config` `settingsHelp` | automático | `update.button` |
| Instalar uma atualização | `AndroidUpdates.java` `UpdateCheckJob.java` `UpdateChannelPolicy.java` `UpdateFileProvider.java` `UpdateManifest.java` `UpdateTiming.java` `UpdateTransfer.java` | fora do app | Troca o próprio app que está testando. No computador: `tools/test-update.sh` |
| Ícone por tema | `LauncherIcon.java` `DoorActivity.java` `HomeActivity.java` | fora do app | Escolher um tema em Configurações, Aparência, sair do app e olhar o ícone na lista de apps e na tela inicial. As cores e a entrada única: `launcher-icon` |
| Idioma, tema, letra, peças, tabuleiro | `settingsLook` `settingsAccess` `i18n.js` `seasonal.js` | automático | `look.choices` `look.all` |
| Mensagens de erro e leitura de PGN | `error-messages.js` `pgn-reader.js` | automático | `data.pgn` |
| Peças e tabuleiro próprios | `own-look.js` | automático | `look.own` |
| Som e vibração | `settingsPlay` | à mão | O app não ouve nem sente |
| Música de outro app enquanto a voz fala | `SoundFocus.java` | à mão | Com música tocando, ouvir uma frase: ela abaixa e volta. Na ligação e no microfone, pausa e volta |
| Conta e dados nas configurações | `settingsAccount` | automático | `look.screens` `data.backup` |
| Janela, voltar, girar, teclado | `MainActivity.java` | à mão | Dependem do aparelho |
| Ligação com o servidor no Android | `NativeOnline.java` `OnlinePolicy.java` `SessionVault.java` `GoogleOAuthPolicy.java` | fora do app | Guardam a conta de verdade, que o teste não toca. No computador: `tests/java` |
| Leitor de tela e caneta | `reader` `pen` | à mão | Só uma pessoa confere |
| Bateria, reiniciar o aparelho, muita gente | `limits` | fora do app | A tela explica como conferir cada um |
