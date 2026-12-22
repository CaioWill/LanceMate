# Currículo enxadrístico

## Competências e evidências

O plano associa cada competência a uma ação observável. A ordem inicial permite voltar às bases ao detectar uma lacuna. Ratings de jogo e puzzles informam a seleção de exercícios. O domínio depende de decisões demonstradas em tarefas diferentes, sem atribuir ao jogador um título ou rating competitivo.

O Caderno de estudos guarda posições FEN, notas e dúvidas que o jogador deseja retomar. Permite criar uma posição ou guardá-la a partir do Laboratório FEN e da revisão. Ao reabrir o tabuleiro, o tutor mostra um lance e uma linha do Stockfish, com explicação de fatos da posição quando os identifica. A dúvida fica visível ao lado da análise. O Treino personalizado oferece até três atalhos para dúvidas abertas e acesso ao caderno completo. O jogador decide quando marcar uma dúvida como resolvida ou reabri-la. O caderno guarda texto privado no aparelho e acompanha o backup local. A análise planejada continua oferecendo puzzles, revisão e estudo de partidas. A interpretação direta de dúvidas escritas permanece pendente.

| Competência | Pré-requisito | Evidência prática planejada |
| --- | --- | --- |
| Regras e fundamentos | Nenhum | Identificar xeque, mate, afogamento e lances legais, incluindo roque, promoção e en passant. |
| Padrões | Regras e ataques das peças | Identificar relações entre peças e reconhecer o mesmo motivo com abertura, cor e distribuição de peças diferentes. |
| Tática | Padrões e ameaças | Encontrar e justificar o lance inicial e a resposta à defesa principal em problemas mistos. |
| Cálculo e visualização | Legalidade, tática | Prever a posição após uma variante, comparar respostas e encontrar o mate contra cada defesa legal. A unidade inicial agora inclui uma posição para registrar o cálculo sem mover as peças. |
| Finais | Regras e cálculo curto | Converter ou defender posições de resultado conhecido, incluindo peões, torres e peças menores. As unidades de oposição, regra do quadrado, Lucena e Philidor estão disponíveis. |
| Avaliação de posições | Cálculo, material e finais iniciais | Comparar duas posições sem avaliação do motor visível e explicar quais fatores mudam o plano. |
| Coordenação e atividade | Avaliação de posições | Encontrar a peça menos útil, propor rota legal e avaliar a reação adversária. |
| Segurança do rei | Tática e coordenação | Comparar dois planos defensivos e calcular a ameaça mais forte. |
| Estruturas de peões | Avaliação e finais de peões | Identificar rupturas e fraquezas e prever o final resultante de uma troca. |
| Estratégia e planejamento | Estruturas, atividade e segurança | Escolher um plano, uma alternativa e o sinal que levaria a mudar de plano. |
| Aberturas e defesas | Desenvolvimento, rei seguro, estruturas | Reconhecer transposições e justificar um plano numa partida completa contra Maia, com aprovação independente do placar. |
| Meio-jogo | Estratégia e cálculo | Comparar candidatos em posições desconhecidas e revisar as consequências do lance escolhido. |
| Conversão de vantagem | Avaliação, estratégia e finais | Escolher entre manter a pressão ou simplificar, preservando a vantagem diante da melhor defesa. |
| Defesa de posições inferiores | Avaliação e cálculo | Identificar o risco imediato, propor uma defesa e sustentar resistência em posições de dois ou mais tipos. |
| Administração do tempo | Partidas completas | Analisar o uso do relógio em momentos críticos e ajustar a distribuição em uma partida posterior. |
| Preparação psicológica e competitiva | Administração do tempo e revisão | Preparar uma rotina antes e após partidas, avaliar sua aplicação em eventos e revisar decisões sob pressão. |
| Análise de partidas próprias e clássicas | Cálculo, avaliação e estratégia | Anotar candidatos e hipóteses antes do motor, verificar os momentos críticos e converter um erro em tarefa de treino. |

## Diagnóstico inicial no Treino personalizado

Seis posições observam decisões específicas antes que o jogador acumule partidas analisadas. As duas tarefas de regras pedem o roque e uma interposição. As duas de tática pedem mate em um e um garfo de cavalo. As duas de finais pedem defender o empate com rei contra peão e com torre contra torre e peão. As posições e explicações são originais e estão disponíveis nos três idiomas, sem rede e sem motor de análise. O motor de regras confere e executa os lances. A base do Lichess confirmou todas as defesas aceitas nas duas posições de finais em 12/12/2026. [Leis do Xadrez da FIDE](https://handbook.fide.com/chapter/e012023) · [Base exata do Lichess](https://tablebase.lichess.ovh/)

Cada posição registra o primeiro lance legal ou a opção de pular. O app separa as respostas a rever das posições puladas e libera as soluções comentadas depois da última resposta. O jogador pode retomar após fechar o app. A revisão começa na primeira lacuna na ordem de pré-requisitos usada pela amostra. As duas posições de finais também indicam a unidade correspondente. Se todas as respostas forem encontradas, a próxima evidência proposta vem de uma partida própria analisada.

A escolha de tarefas curtas permite observar a mesma competência em condições explícitas. Uma primeira partida contra Maia pode complementar a amostra, embora a abertura e as táticas que surgem dependam dos lances dos dois lados. Um modelo estatístico precisaria de tarefas calibradas e validação com perfis distintos. Esta versão usa contagens por área com apenas duas posições cada e preserva os ratings existentes. Ainda faltam calibração com pessoas, validação competitiva e combinação longitudinal com as análises de partidas. [National Research Council sobre observação e interpretação da evidência](https://www.nationalacademies.org/read/10019/chapter/4)

| Tarefa | FEN | Soluções aceitas em SAN internacional |
| --- | --- | --- |
| Roque curto | `4k3/8/8/8/8/8/8/4K2R w K - 0 1` | O-O |
| Interposição do bispo | `k3r3/8/8/8/8/2B5/8/4K3 w - - 0 1` | Be5 |
| Mate em um | `6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1` | Re8# |
| Garfo de cavalo | `4k3/5r2/8/5N2/8/8/8/4K3 w - - 0 1` | Nd6+ |
| Corrida de peão | `8/8/8/8/3P1k2/8/8/7K b - - 0 1` | Ke4, Kg4, Kf5, Kg5 |
| Defesa de torre | `3k4/8/3P3r/2K5/R7/8/8/8 b - - 0 1` | Rh1, Rh2, Rh3 |

O progresso usa o grupo de aprendizado existente do backup, sob a chave versionada `training-diagnostic-v1`. Guarda apenas a sequência de até seis resultados e não altera rating, Histórico ou recorrência de treino ao rever soluções.

### Adaptação do plano a partir de partidas

O bot adaptativo usa a forma recente do rating local para escolher o parâmetro de força. O rating é atualizado a partir dos resultados nas partidas normais. Maia prevê lances humanos em faixas de força. É necessário calibrar o parâmetro contra a dificuldade observada em partidas completas. As provas podem induzir a abertura e são excluídas da amostra de partidas normais do Treino. A prática iniciada pela Biblioteca também fica fora do Histórico competitivo. [Maia-3 e sua finalidade de modelagem](https://github.com/CSSLab/maia3/blob/main/README.md)

Depois das seis posições iniciais, a partida diagnóstica oferece um jogo sem rating e sem abertura guiada, com o jogador de brancas no ritmo-base 10+0. O jogador recebe os 15 minutos da regra de compensação de partidas contra bots sem relógio. O Histórico guarda as entradas de força do modelo, o tempo restante após cada lance humano e a origem das respostas do bot. A revisão mostra um resumo desses dados. Partidas concluídas com respostas do Maia ficam elegíveis para o Treino depois de análise. Partidas abandonadas ou com respostas de reserva continuam revisáveis no Histórico. A calibração por faixa, cor e ritmo e a extensão da informação por lance a outras modalidades seguem pendentes.

O Treino separa decisões diagnósticas tomadas com menos de 20 segundos no início do turno. A contagem usa lances humanos com mais de uma opção legal e classificação definitiva do Stockfish, excluindo a teoria. Pode mostrar um exemplo isolado para revisão. Para recomendar que o jogador recalcule uma posição sem relógio, exige duas linhas de partida distintas, com pelo menos três decisões em cada faixa por partida, proporção maior de erros com pouco tempo e exemplos em posições diferentes. A revisão usa o exercício da partida e seu intervalo de reapresentação. A dificuldade das posições pode explicar a diferença observada. Os limiares são heurísticos e aguardam calibração com jogadores.

Com o diagnóstico completo, o plano cruza duas tarefas com a amostra de até 20 partidas próprias analisadas. Uma corrida perdida após a prática da regra do quadrado usa a observação já exibida no Treino. Um mate em um perdido exige uma análise definitiva do Stockfish e a confirmação do mate pelo motor de regras. Cada tema conta no máximo uma ocorrência por partida. Para mate, só entram partidas concluídas a partir da posição inicial, registradas no jogo. O filtro não usa placar para julgar a decisão.

Uma oportunidade perdida pode orientar o plano se o jogador deu uma resposta incorreta na tarefa relacionada. Uma tarefa pulada ou resolvida exige oportunidades perdidas em duas posições diferentes. Transposições contam uma vez, ignorando os contadores do FEN e alvos de captura en passant ilegal. Uma observação ainda isolada fica visível no diagnóstico e permite voltar ao lance para revisar. Quando ambos os temas ganham prioridade, a defesa na corrida vem primeiro por ter evidência posterior à prática. Esses critérios orientam a próxima atividade. A calibração da confiança, as atividades diagnósticas adicionais e a retenção de longo prazo ainda exigem validação com jogadores. [Interpretação de evidências em avaliações educacionais](https://www.nationalacademies.org/read/10019/chapter/4)

Para mate em um, o tutor também oferece uma posição complementar com rei e dama, diferente da tarefa inicial de mate de torre. O primeiro lance legal fica registrado, e pular permite tentar mais tarde sem revelar a solução. O tabuleiro confirma os dois mates possíveis, `Qe8#` e `Qg7#`, e apresenta uma explicação para cada um. A resposta complementar substitui a inicial ao estimar a dificuldade nesse tema. Um erro nessa posição reforça a evidência da partida. Um acerto preserva o atalho de revisão da partida e ainda permite priorizar o tema quando houver perdas em duas posições distintas. O resultado entra no backup de aprendizado como `training-diagnostic-probe-mate-in-one-v1`. A observação é de transferência próxima entre padrões de mate em um; sua validade como medida de retenção em partidas ainda precisa de estudo.

## Unidade disponível · Oposição e casas-chave

1. O tabuleiro mostra o resultado de os reis estarem em oposição, com a vez do lado defensor. O jogador avança a linha comentada lance a lance.
2. A posição de contraste troca somente o lado a jogar. O texto explica por que o atacante precisa ceder espaço.
3. Na prática, a aplicação pede o único lance que conserva a vitória. Um erro recebe feedback e permite nova tentativa. Esse acerto registra prática assistida.
4. A aplicação usa outra posição, do ponto de vista de quem defende. A primeira tentativa é registrada antes de mostrar a explicação.
5. Uma terceira posição fica disponível depois de 24 horas, inclusive pelo Treino personalizado. Errar agenda uma nova revisão para o dia seguinte. Um acerto registra a revisão como concluída.

Esses registros são evidência de atividades da unidade. Uma revisão acertada pode refletir familiaridade com a posição, sobretudo após receber a solução. A comparação de lados e o atraso ajudam a avaliar a aplicação, e a transferência para partidas completas ainda precisa de instrumentação e validação. A unidade inicial não foi revisada por um treinador.

O tutor recomenda a unidade após um lance da cor do jogador classificado pelo Stockfish como imprecisão ou erro em um final de dois reis e um peão, quando a alternativa legal indicada estabelece oposição direta e o lance jogado não a estabelece. A mesma condição pode sugerir a lição no Treino personalizado entre as 20 partidas próprias analisadas mais recentes, antes de a prática da unidade estar concluída. Avaliações provisórias ficam fora da recomendação. A tela informa o padrão observado na alternativa. A recomendação não mede domínio nem determina por si só o resultado do final. As duas entradas mantêm um atalho de volta ao lance de origem durante a lição.

## Pesquisa e decisões

Consultado em 12/12/2026. Um exemplo resolvido reduz a necessidade de descobrir a técnica antes de a compreender. A prática sem dicas e a recuperação após um intervalo dão evidências distintas. Uma tarefa de defesa diferente da prática de ataque introduz uma mudança de objetivo e de lado a jogar. As revisões de aprendizagem apoiam testar recuperação e espaçamento, com limites para inferir transferência ao xadrez competitivo. O intervalo inicial de 24 horas é uma decisão de implementação sem calibração longitudinal. [Carpenter, Pan e Butler, revisão sobre espaçamento e recuperação](https://www.nature.com/articles/s44159-022-00089-1) · [Pan e Rickard, meta-análise sobre transferência](https://pubmed.ncbi.nlm.nih.gov/29733621/)

Usar a base exata foi preferível para esta unidade de três peças, pois ela distingue vitória e empate sem depender de profundidade de busca. As posições e explicações estão empacotadas para funcionar offline. Os exemplos originais desta unidade foram consultados na base pública em 12/12/2026. O resultado da primeira coluna da API refere-se ao lado a jogar. [API Lichess Tablebase](https://github.com/lichess-org/lila-tablebase)

| Posição | FEN | Resultado conferido |
| --- | --- | --- |
| Exemplo | `8/4k3/8/4K3/4P3/8/8/8 b - - 0 1` | Pretas perdem. Após …Kd7, Kf6 conserva a vitória. |
| Contraste | `8/4k3/8/4K3/4P3/8/8/8 w - - 0 1` | Empate. Após Kd5, somente …Kd7 empata. Após Kf5, somente …Kf7 empata. |
| Prática | `8/3k4/8/4K3/3P4/8/8/8 w - - 0 1` | Apenas Kd5 conserva a vitória. |
| Aplicação | `8/4k3/8/3K4/4P3/8/8/8 b - - 0 1` | Apenas …Kd7 empata. |
| Revisão | `8/4k3/8/5K2/4P3/8/8/8 b - - 0 1` | Apenas …Kf7 empata. |

O conteúdo original e suas traduções seguem CC BY-SA 4.0. A integração, o armazenamento e os testes seguem AGPL-3.0-only.

## Unidade disponível · A regra do quadrado

A unidade ensina a contar os avanços de um peão passado e comparar a corrida com a rota do rei adversário. O exemplo mostra o contorno do quadrado e o atualiza a cada avanço. A explicação também descreve as casas por escrito. No contraste, afastar o rei da rota deixa o peão escapar. A prática pede a defesa, a aplicação acrescenta o avanço duplo e a revisão troca as cores. O progresso e a revisão de cada unidade têm registos próprios. O Treino personalizado lista todas as revisões devidas.

As soluções aceitam todos os lances que preservam o resultado nos exercícios. Na aplicação, há defesas que ficam fora do quadrado desenhado a partir de c4, mas que conseguem entrar nele no lance seguinte, mesmo após o avanço duplo. Essa posição exige considerar quem joga primeiro. O conceito também tem limites quando outro rei bloqueia a trajetória ou protege o peão. [Karsten Müller, Rule of the square](https://books2.chessbase.com/en/the-endgame-academy-vol1-checkmate-pawn-endga-2/rule-of-the-square) · [API Lichess Tablebase](https://github.com/lichess-org/lila-tablebase)

Os FENs e todos os resultados de primeiro lance foram conferidos em 12/12/2026 com a base exata do Lichess. O exemplo jogado termina em empate por material insuficiente. O conteúdo é original e segue CC BY-SA 4.0. A unidade ainda precisa de revisão por um treinador.

| Posição | FEN | Resultado verificado |
| --- | --- | --- |
| Exemplo | `8/8/8/8/2P2k2/8/8/7K b - - 0 1` | …Ke4 conserva o empate. A linha comentada segue c5 …Kd5 c6 …Kxc6. |
| Contraste após …Ke3 | `8/8/8/8/2P5/4k3/8/7K w - - 1 2` | Apenas c5 conserva a vitória. |
| Prática | `8/8/8/8/2P3k1/8/8/7K b - - 0 1` | …Kf4, …Kf5 e …Kg5 conservam o empate. |
| Aplicação | `8/6k1/8/8/8/8/2P5/7K b - - 0 1` | …Kf6, …Kg6, …Kh6, …Kf7, …Kh7 e …Kf8 conservam o empate. |
| Revisão | `k7/8/8/1K3p2/8/8/8/8 w - - 0 1` | Kb4, Kc4 e Kc5 conservam o empate. |

### Recomendação a partir de partidas

Na análise de um lance próprio, o tutor compara o lance jogado com a alternativa do Stockfish em finais com dois reis e um peão adversário. A recomendação exige uma classificação definitiva de imprecisão ou pior e dois lances de rei legais sem captura. O lance jogado precisa deixar o rei fora do quadrado e a alternativa precisa colocá-lo dentro. A contagem considera o avanço duplo quando ele é legal.

O motor de regras confere os avanços diretos do peão e as respostas do rei. A lição aparece quando a defesa pode deter essa corrida na alternativa e, depois do lance jogado, o peão pode promover sem captura imediata. A verificação considera o rei atacante nas casas que ele protege ou ocupa. Linhas em que esse rei precisa se mover ficam fora do critério. O Treino personalizado usa o mesmo critério entre as 20 partidas próprias analisadas mais recentes e oferece a unidade até a primeira prática concluída. Os dois acessos permitem voltar ao lance de origem.

Em 12/12/2026, a base exata confirmou que Ka5 perde na posição de revisão acima, em que Kc5 conserva o empate. Também confirmou que …Kf2 perde em `8/8/8/8/8/5k2/2P5/7K b - - 0 1`, em que …Kf4 conserva o empate. A consulta usou posições sintéticas. O aplicativo executa a recomendação offline. [Base exata do Lichess](https://tablebase.lichess.ovh/) · [Referência enxadrística de Karsten Müller](https://books2.chessbase.com/en/the-endgame-academy-vol1-checkmate-pawn-endga-2/rule-of-the-square)

### Aplicação em partidas completas

Após a primeira prática correta, o Treino personalizado procura corridas nas partidas concluídas e registradas depois dessa prática. A tela usa até 20 partidas próprias, recentes e analisadas. Provas, partidas importadas, partidas iniciadas em posição editada, abandonos e linhas de análise provisórias ficam fora. Conta a primeira decisão comprovada por partida.

Uma defesa encontrada exige um lance bem classificado pelo Stockfish que deixe o rei dentro do quadrado e barre o avanço direto, além de pelo menos uma alternativa legal que deixe o peão escapar. Uma oportunidade perdida exige a diferença no sentido oposto e segue o critério de recomendação da análise. Os botões levam aos lances. O placar da partida não determina a contagem. Os resultados são derivados do Histórico local e não exigem uma cópia adicional de dados.

O ensaio offline usou duas partidas sintéticas desde a posição inicial, cada uma com 148 meios-lances e analisada pelo Stockfish. As duas terminaram empatadas por material insuficiente. A seção distinguiu …Kf4, que deteve o avanço duplo, de …Kf2, que permitia a promoção se as brancas avançassem duas casas. As brancas jogaram c3 no segundo caso. O ensaio demonstra a medição de uma decisão em outro contexto. A contagem não mede domínio nem atribui o resultado observado à lição. A avaliação longitudinal e a revisão especializada seguem pendentes. [Meta-análise sobre transferência da aprendizagem](https://pubmed.ncbi.nlm.nih.gov/29733621/)

## Unidade disponível · Lucena e a ponte de torre

A unidade parte do final de torre e peão contra torre já presente em Finais. O exemplo pode ser percorrido nos dois sentidos. Ele mostra como afastar o rei defensor, preparar a torre, tirar o rei atacante da casa de promoção e interpor a torre com proteção. A mesma ameaça aparece com o rei em b6 e em b5. Só de b5 ele alcança b4 para recapturar. A linha escolhida mostra a troca das torres e a promoção. Outros recursos do defensor e outras posições de torre e peão exigem cálculo próprio. [Referência da técnica de Lucena](https://www.optichess.com/learn/lucena-position/) · [API Lichess Tablebase](https://github.com/lichess-org/lila-tablebase)

A posição de contraste desloca a torre para a terceira fileira, onde uma interposição imediata perde. A prática e a aplicação aceitam todo lance que preserva a vitória e explicam a diferença entre um bloqueio protegido e uma fuga vitoriosa do rei. A aplicação troca as cores e a coluna. A revisão traz uma posição diferente em que é preciso resistir à tentação de bloquear. Essa revisão avalia transferência entre posições de treino. O aproveitamento em partidas completas e a calibração após períodos maiores ainda precisam de evidência.

Em 12/12/2026, a base exata do Lichess confirmou a legalidade e o resultado antes e depois dos 17 meios-lances do exemplo, todos os lances vencedores dos três exercícios e a derrota após Tb3 no contraste. Os lances abaixo usam SAN internacional para facilitar a reprodução. [Base exata](https://tablebase.lichess.ovh/)

| Posição | FEN | Resultado conferido |
| --- | --- | --- |
| Exemplo | `1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1` | As brancas ganham. A linha guiada começa com Rd1+, inclui Rb4 e termina em b8=Q+. |
| Contraste | `8/1P2k3/8/1K6/8/3R4/8/1r6 w - - 0 7` | Ka6 e Kc6 ganham. Rb3 perde. |
| Prática | `8/1P2k3/8/1K6/3R4/8/8/1r6 w - - 12 7` | Rb4, Ka6 e Kc6 conservam a vitória. |
| Aplicação | `5R2/8/8/3r4/5k2/8/2K2p2/8 b - - 0 7` | Rf5, Ke3 e Kg3 conservam a vitória das pretas. |
| Revisão | `8/2P2k2/8/2K5/8/4R3/8/2r5 w - - 0 7` | Kb6 e Kd6 conservam a vitória. Rc3 perde. |

As explicações e traduções são originais e seguem CC BY-SA 4.0. A revisão por um treinador segue pendente.

### Recomendação a partir de partidas

O tutor recomenda Lucena quando o jogador recebe uma classificação de imprecisão ou erro do Stockfish em um final de torre e peão contra torre, e a alternativa principal bloqueia o xeque na quarta fileira a partir do lado atacante. A posição precisa ter o peão na sétima fileira relativa, o próprio rei imediatamente atrás da casa de bloqueio e a torre adversária dando xeque na coluna do peão. O motor de regras confere a interposição, a captura da torre e a recaptura pelo rei. A explicação aponta a casa concreta.

Há acesso pela análise e, até a primeira prática concluída, pelo Treino personalizado. O treino procura o primeiro exemplo relevante entre as 20 partidas próprias analisadas mais recentes. Pelos dois acessos, o jogador pode voltar à partida e ao lance de origem. O critério detecta o bloqueio que aparece como alternativa principal. Outras rotas de Lucena e medidas de transferência para partidas completas ficam em aberto. [Posições de referência e soluções](#unidade-disponível--lucena-e-a-ponte-de-torre)

## Unidade disponível · Philidor e a defesa da terceira fileira

A unidade ensina duas tarefas da torre. Enquanto o peão não corta a linha da torre defensora, ela pode impedir que o rei atacante se adiante. No exemplo, quando e6 corta essa linha, a torre recua para preparar xeques por trás. O rei defensor ocupa a casa de promoção. Os diagramas mostram o corte da fileira e o eixo dos xeques. A linha pode ser percorrida e desfeita lance a lance.

O contraste compara a mesma torre em b6 antes e depois de e6. Antes, o corte mantém f6 inacessível ao rei. Depois, …Ta6 perde para Rf6. A defesa por trás pode funcionar antes do avanço em determinadas posições. O exercício curto da seção Finais preserva essa alternativa com …Ta1 e aponta para a unidade do currículo.

As posições originais foram verificadas na base do Lichess em 12/12/2026. A consulta confirmou o empate em cada etapa do exemplo e todos os primeiros lances que empatam nos exercícios. O material aceita defesas que mantêm o resultado mesmo quando usam outro plano. No teste de aplicação o defensor joga de brancas. Na revisão, a torre atacante em a4 impede que a defensora recue a h4. As explicações são originais, em português, inglês e espanhol, sob CC BY-SA 4.0. [Base de finais do Lichess](https://tablebase.lichess.ovh/) · [Alex Fishbein sobre as alternativas na posição de Philidor](https://chessjournalism.org/wp-content/uploads/2024/06/ACM_34-Instructional-A.-Fishbein_You-thought-you-knew-the-Philidor-Position.pdf#page=1)

| Etapa | FEN | Resultado conferido |
| --- | --- | --- |
| Exemplo | `4k3/7R/r7/4PK2/8/8/8/8 b - - 0 1` | Empate ao longo de …Rb6, e6, …Rb1, Kf6, …Rf1+, Ke5, …Re1+, Kd6, …Rd1+. |
| Contraste | `4k3/7R/1r2P3/5K2/8/8/8/8 b - - 0 2` | …Rb1, …Rb2, …Rb3 e …Rb4 empatam. Depois de …Ra6, Kf6 ganha. |
| Prática | `4k3/7R/8/r3PK2/8/8/8/8 b - - 0 1` | …Ra6 restabelece o corte. …Ra1, …Ra2, …Ra3 e …Ra4 também empatam. |
| Aplicação | `8/8/8/8/2k5/3p3R/r7/3K4 w - - 0 1` | Rh5, Rh6, Rh7 e Rh8 empatam. |
| Revisão | `2k5/8/2P4r/1K6/R7/8/8/8 b - - 0 1` | …Rh1, …Rh2, …Rh3, …Kc7 e …Kb8 empatam. …Rh4 perde para Rxh4. |

### Recomendação de Philidor na análise

Em partidas próprias, o tutor compara um lance lateral da torre defensora com o recuo indicado pelo Stockfish quando o peão já está a dois passos da promoção. O rei defensor precisa ocupar a casa de promoção. A identificação exige uma entrada legal do rei atacante na fileira do peão e, na posição com o recuo da torre, um xeque legal por trás contra essa entrada. O Treino personalizado também pode indicar a unidade antes da primeira prática. As duas entradas permitem voltar à posição analisada. O critério reconhece esse padrão específico. A aplicação em partidas completas e a revisão humana da unidade ainda precisam de evidência.

## Cálculo de mate em dois

A unidade apresenta uma posição original com duas primeiras jogadas vencedoras e compara uma delas com um xeque que dá ao rei uma fuga suficiente. Em seguida, o jogador precisa executar o mate após cada defesa legal ao lance que escolheu. O motor de regras lista todas as respostas offline. Quando o primeiro lance falha, a prática preserva a posição e informa uma resposta que impede o mate imediato. A etapa de aplicação usa as pretas e posição diferente. A revisão reaparece no Treino personalizado após o intervalo já usado pelas demais unidades.

Na análise de uma partida própria, **Calcular o mate nesta posição** reabre a posição antes de um mate em dois perdido. A oportunidade só aparece quando a avaliação do Stockfish é definitiva e o motor de regras confirma que nenhuma primeira jogada dá mate imediato, que a alternativa força mate contra todas as respostas e que o lance jogado deixou escapar essa sequência. O mesmo exercício aparece no Treino personalizado a partir da amostra de partidas recentes. O jogador compara candidatos, executa a solução e pode voltar ao lance. Resolver uma posição conhecida serve à revisão da partida. A avaliação de aplicação e retenção do Currículo continua usando posições independentes.

Cada erro e cada conclusão desse exercício registra data, lance da partida, etapa e resultado no próprio Histórico. As tentativas acompanham a partida no backup. Uma solução completa adia em sete dias a recomendação daquela posição no Treino personalizado. Quem quiser rever a posição antes desse prazo pode abri-la pela análise. O intervalo inicial é uma regra de agendamento cuja eficácia ainda precisa de avaliação com jogadores.

**Calcular sem mover peças** usa uma posição própria para a atividade de visualização. O aluno anota a primeira jogada e as respostas com as coordenadas de origem e destino. A avaliação aceita qualquer mate legal em cada variante e exige uma linha para cada defesa. O programa guarda o resultado da primeira entrega e a data de conclusão em campos separados da prática no tabuleiro. Coordenadas evitam diferenças nas abreviações das peças entre idiomas, mas a habilidade de registrar lances ainda influencia o resultado observado. A verificação de formato é separada da avaliação enxadrística.

As posições de exemplo, prática, aplicação e revisão foram conferidas por enumeração de todas as respostas legais até o mate com chess.js 1.4.0, em 12/12/2026. A atividade de visualização usa a mesma verificação e aceita mates alternativos. A validação demonstra o resultado enxadrístico e a execução da tarefa. Ainda faltam variantes mais longas, avaliação com jogadores e revisão de treinador. [Leis do Xadrez da FIDE, artigos 5.1.1 e 5.2.1](https://handbook.fide.com/chapter/e012023) · [National Research Council sobre tarefas e interpretação de evidências](https://www.nationalacademies.org/read/10019/chapter/4)
