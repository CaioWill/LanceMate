# Changelog

Este arquivo segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e o projeto usa [versionamento semântico](https://semver.org/lang/pt-BR/).

## v1.2.0 — 2026-12-24

A maior atualização até agora: o LanceMate ganhou um curso de inglês completo e um tutor de xadrez que explica o erro no tabuleiro. Continua grátis, sem anúncio e sem precisar de internet.

**Vem da 1.0.1? Termine a partida aberta antes de atualizar:** aquela versão não guarda a partida em andamento. O resto do seu progresso passa inteiro.

### Adicionado

**Curso de inglês, para quem fala português**

- **Do começo ao avançado (A1 a C1).** São 58 unidades, com 5.800 frases e 1.450 palavras com desenho. Você escreve frases inteiras, e o tutor mostra o que saiu errado e explica a regra em português.
- **Palavras mais usadas:** mais 1.000 palavras comuns, em 40 conjuntos, para abrir quando quiser. Nos Cartões também dá para procurar uma palavra, em inglês ou em português.
- **Para ler e ouvir:** uma história por unidade, 3 livros e a série *Lost and Found*, em 6 episódios. Toque em uma palavra para ver o que ela quer dizer ali.
- **16 vozes à escolha**, opcionais, em um pacote de 72 MB. Cada uma tem uma amostra. Sem o pacote, o curso usa a voz do aparelho.
- **Treino de fala**, opcional, em um pacote de 46 MB: leia em voz alta e veja o que dá para melhorar. A sua voz não sai do aparelho nem fica gravada.
- **Ligação por voz**, opcional, no Android: converse em inglês com seis personagens. Quem responde é uma inteligência artificial que roda dentro do aparelho, sem internet. Pede 6 GB de memória ou mais e um pacote de 1,2 GB, e o app confere antes de baixar.

**Xadrez**

- **O tutor mostra o erro no tabuleiro:** a captura, a ameaça e o lance melhor, passo a passo. Ele analisa sozinho depois da partida e monta um plano com um próximo passo de cada vez. Quando não tem certeza da causa, ele diz.
- **Muito mais conteúdo:** 11.620 puzzles (eram 75), 20 aulas (eram 5), 24 aberturas (eram 9), 40 finais (eram 11), 20 partidas comentadas (eram 4) e 6 livros.
- **Partida com tutor:** contra o app e sem valer rating, ele avisa antes de um lance que perde peça ou leva mate.
- **Refaça a posição do erro**, com dicas em três degraus. Os puzzles também têm os degraus.
- **Lance proibido tem explicação**, e o tutor pode ler em voz alta.
- **10 vozes em português para o tutor**, opcionais, no Android, em um pacote de 145 MB. Leem os lances por extenso e funcionam sem internet. Pedem 3 GB de memória ou mais. Nos outros aparelhos, continua a voz do próprio aparelho.
- **Traga partidas do Lichess e do Chess.com** só com o nome de usuário.
- **A partida continua de onde parou**, mesmo que o Android feche o app.
- **Você escolhe o que aparece durante a partida:** tamanho do tabuleiro, peças capturadas e rating contra o app.

**No app todo**

- **Um app só para os dois cursos**, com o mesmo menu e as mesmas Configurações. A troca fica no alto da tela.
- **Ajuda** com busca, em Mais, e o botão "!" para contar um erro. No Android, o relato pode ir para a equipe, sem conta.
- **Conquistas sem precisar de conta**, agora também no inglês. Ficam no seu aparelho.
- **Compartilhar o app**, com QR code e link, também sem internet.

**Jogo pela internet, ainda em teste fechado**

- Adversário de força parecida, procura de jogador enquanto você digita, convites com o app fechado, conquistas e progresso iguais nos seus aparelhos, sugestões e resposta da equipe. Contas novas ainda não estão abertas.

### Segurança

- O app agora recusa qualquer código que não seja dele, mesmo escondido em um arquivo de backup alterado por outra pessoa.

### Alterado

- **A precisão da partida ficou mais justa**, e a régua dos erros vem de partidas entre pessoas. Partidas antigas podem mostrar outro número, sem perder exercício nem revisão.
- **Com o celular ou o tablet deitado**, o tabuleiro ocupa a altura toda e o resto fica ao lado.
- Peças e tabuleiros próprios do LanceMate.
- Avisos ganham uma faixa própria no alto e esperam a partida ou o exercício acabar.
- Onde se escolhe o tempo, o app diz que o seu relógio tem uma vez e meia o tempo contra ele.
- Textos mais claros em todas as telas.

### Corrigido

- Partida que se perdia ao fechar o app.
- Com a conta aberta, o estudo de xadrez podia não ser salvo, e o progresso de antes sumia da tela. Agora ele é do aparelho, com ou sem conta. O que estava separado volta sozinho.
- Backup feito sem conta que era recusado em outro aparelho ou depois de reinstalar.
- Se o aparelho fecha o app no meio, o torneio da Arena, a partida com um amigo e o relógio presencial agora voltam de onde pararam.
- No Android 8 a 10, girar o aparelho com o tabuleiro aberto podia fechar o app.
- Avisos e lembretes no Android.
- Nove posições das aulas de xadrez que ensinavam errado.
- Conquistas que ninguém conseguia ganhar.
- Dados danificados ficam guardados à parte, com aviso, em vez de serem trocados por dados vazios.

## v1.0.1 — 2026-12-22

### Alterado

- Atualizar no Android ficou simples: ao abrir, o aplicativo procura uma versão nova sozinho e mostra um aviso. Toque em Atualizar e confirme a instalação.
- As novidades de cada versão ficam em "Saiba mais", só para quem quiser ler.
- O aviso não aparece no meio de uma partida ou atividade. "Agora não" adia por um dia.

### Corrigido

- As atualizações continuam disponíveis para quem fica mais de uma semana sem abrir o aplicativo.

## v1.0.0 — 2026-12-22

Primeira versão oficial do LanceMate, para Android e Linux, em português, inglês e espanhol.

### Adicionado

- Menu inferior flutuante no celular e no tablet, agora o padrão. Em Configurações → Aparência você pode voltar para a barra fixa.
- 123 novos estudos de posição na Biblioteca, em 14 temas. São 288 no total, com todos os lances conferidos nas regras do xadrez.
- Atualização pelo próprio aplicativo no Android: ele consulta a versão oficial no GitHub, confere assinatura, tamanho e SHA-256 e pede sua confirmação para instalar.
- No computador, um botão em Configurações → Conta e dados avisa quando há versão nova e abre a página de download. Nada é baixado ou instalado sozinho.
- Pacote `.deb` para Linux de 64 bits.

### Alterado

- O bot que acompanha a sua força agora se chama Maia. Se você já tinha dado um nome a ele, o seu nome continua.
- Os 165 estudos anteriores foram revisados nos três idiomas, com títulos e explicações mais claros.
- As versões passam a usar o formato `v1.0.0`, em um único canal estável.

### Corrigido

- Erros de xadrez em estudos já publicados, encontrados na revisão com regras e motor.
- Notas internas de autoria que apareciam em alguns estudos.
- As partidas comentadas da Biblioteca acompanham o aplicativo e abrem sem internet no Android.

### Segurança

- O atualizador aceita somente a versão estável publicada, recusa versões antigas e manifestos vencidos e nunca instala sem confirmação.
- Dependência de empacotamento do computador atualizada: `npm audit` sem avisos.
