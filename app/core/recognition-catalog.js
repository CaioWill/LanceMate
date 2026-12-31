// SPDX-License-Identifier: AGPL-3.0-only
// Original catalogue, localized; mock progress intentionally omitted.
/* goal: what gives the medal. levels: the same medal goes on from bronze to silver and gold, and the first one is always the goal.
   was: the metal it was drawn in before the levels existed; who has it from then keeps at least that one.
   next: a medal of one event, or a mark that already has the following ones: the window tells how far the next is. */
const RECOGNITION_CATALOG=[
  {
    "id": "fundamentos",
    "title": [
      "Base sólida",
      "Solid foundation",
      "Base sólida"
    ],
    "description": [
      "Acerte de primeira a segunda posição das aulas de xeque e de lances especiais, e conclua um mate básico contra o motor sem deixar a vitória escapar.",
      "Get the second position of the lessons on checks and on special moves right the first time, and finish a basic mate against the engine without letting the win slip.",
      "Acierta a la primera la segunda posición de las lecciones de jaque y de jugadas especiales, y termina un mate básico contra el motor sin dejar escapar la victoria."
    ],
    "category": [
      "Aprendizado",
      "Learning",
      "Aprendizaje"
    ],
    "group": "learning",
    "goal": 3,
    "authority": "local",
    "reward": "frame:folha"
  },
  {
    "id": "calculo",
    "title": [
      "Antes de mover",
      "Before moving",
      "Antes de mover"
    ],
    "description": [
      "Na aula de mate em dois, acerte de primeira o cálculo sem mover peças, a outra posição e a revisão no dia marcado.",
      "In the mate-in-two lesson, get right the first time the calculation without moving pieces, the other position and the review on its day.",
      "En la lección de mate en dos, acierta a la primera el cálculo sin mover piezas, la otra posición y el repaso en su día."
    ],
    "category": [
      "Habilidade",
      "Skill",
      "Habilidad"
    ],
    "group": "learning",
    "goal": 3,
    "authority": "local",
    "reward": "pieces:geometrico"
  },
  {
    "id": "garfo",
    "title": [
      "Olhar duplo",
      "Double vision",
      "Doble visión"
    ],
    "description": [
      "Resolva de primeira, sem dica, três puzzles de garfo que você nunca viu.",
      "Solve three fork puzzles you have never seen, the first time and without a hint.",
      "Resuelve a la primera, sin pista, tres puzzles de doble ataque que nunca viste."
    ],
    "category": [
      "Habilidade",
      "Skill",
      "Habilidad"
    ],
    "group": "learning",
    "goal": 3,
    "levels": [3, 15, 50],
    "authority": "local",
    "reward": "board:crepusculo"
  },
  {
    "id": "finais",
    "title": [
      "Técnica de final",
      "Endgame technique",
      "Técnica de finales"
    ],
    "description": [
      "Complete os estudos da regra do quadrado, oposição, Lucena e Philidor acertando tudo de primeira, sem dica.",
      "Complete the studies of the rule of the square, opposition, Lucena and Philidor with everything right the first time and no hint.",
      "Completa los estudios de la regla del cuadrado, oposición, Lucena y Philidor acertando todo a la primera, sin pista."
    ],
    "category": [
      "Aprendizado",
      "Learning",
      "Aprendizaje"
    ],
    "group": "learning",
    "goal": 4,
    "authority": "local",
    "reward": "board:pinho"
  },
  {
    "id": "aplicacao",
    "title": [
      "Conhecimento em jogo",
      "Knowledge in play",
      "Conocimiento en juego"
    ],
    "description": [
      "Depois de estudar uma abertura, jogue-a em duas partidas e não erre nos seus oito primeiros lances, conforme a análise.",
      "After studying an opening, play it in two games without a mistake in your first eight moves, according to the analysis.",
      "Después de estudiar una apertura, juégala en dos partidas sin errores en tus ocho primeras jugadas, según el análisis."
    ],
    "category": [
      "Partidas",
      "Games",
      "Partidas"
    ],
    "group": "learning",
    "goal": 2,
    "levels": [2, 10, 30],
    "was": "silver",
    "authority": "local",
    "reward": "title:estudioso"
  },
  {
    "id": "defesa",
    "title": [
      "Defesa precisa",
      "Precise defense",
      "Defensa precisa"
    ],
    "description": [
      "Resolva de primeira, sem dica, três puzzles de defesa que você nunca viu.",
      "Solve three defensive puzzles you have never seen, the first time and without a hint.",
      "Resuelve a la primera, sin pista, tres puzzles de defensa que nunca viste."
    ],
    "category": [
      "Partidas",
      "Games",
      "Partidas"
    ],
    "group": "learning",
    "goal": 3,
    "levels": [3, 15, 50],
    "authority": "local",
    "reward": "avatar:torre"
  },
  {
    "id": "revisao",
    "title": [
      "Aprendizado duradouro",
      "Lasting learning",
      "Aprendizaje duradero"
    ],
    "description": [
      "Acerte a revisão de três estudos diferentes quando ela vencer.",
      "Get the review of three different studies right when it is due.",
      "Acierta el repaso de tres estudios diferentes cuando llegue su día."
    ],
    "category": [
      "Evolução",
      "Progress",
      "Evolución"
    ],
    "group": "learning",
    "goal": 3,
    "levels": [3, 10, 25],
    "was": "silver",
    "authority": "local",
    "reward": "palette:aurora"
  },
  {
    "id": "evolucao",
    "title": [
      "Uma nova etapa",
      "A new stage",
      "Una nueva etapa"
    ],
    "description": [
      "Termine dois caminhos do tutor para erros que se repetiam e jogue três partidas analisadas sem o erro voltar.",
      "Finish two tutor paths for mistakes that kept happening and play three analysed games without the mistake coming back.",
      "Termina dos caminos del tutor para errores que se repetían y juega tres partidas analizadas sin que el error vuelva."
    ],
    "category": [
      "Evolução",
      "Progress",
      "Evolución"
    ],
    "group": "learning",
    "goal": 2,
    "levels": [2, 4, 6],
    "was": "silver",
    "authority": "local",
    "reward": "frame:aurora"
  },
  {
    "id": "comunidade",
    "title": [
      "Construção coletiva",
      "Building together",
      "Construcción colectiva"
    ],
    "description": [
      "Tenha sugestões suas colocadas no app pela equipe. Enviar sem a equipe aprovar não conta.",
      "Have your suggestions put into the app by the team. Sending without the team approving does not count.",
      "Consigue que el equipo ponga sugerencias tuyas en la aplicación. Enviar sin que el equipo apruebe no cuenta."
    ],
    "category": [
      "Comunidade",
      "Community",
      "Comunidad"
    ],
    "group": "community",
    "goal": 1,
    "levels": [1, 3, 10],
    "authority": "server",
    "reward": "emblem:comunidade"
  },
  {
    "id": "qualidade",
    "title": [
      "Cuidado com o jogo",
      "Care for the game",
      "Cuidado del juego"
    ],
    "description": [
      "Ter uma sugestão de acessibilidade, falha ou teste colocada no app.",
      "Have a suggestion about accessibility, a problem or testing put into the app.",
      "Consigue que una sugerencia de accesibilidad, fallo o prueba llegue a la aplicación."
    ],
    "category": [
      "Comunidade",
      "Community",
      "Comunidad"
    ],
    "group": "community",
    "goal": 1,
    "levels": [1, 3, 10],
    "was": "silver",
    "authority": "server",
    "reward": "frame:bronze"
  },
  {
    "id": "primeiro",
    "title": [
      "A partida inteira",
      "The whole game",
      "La partida completa"
    ],
    "description": [
      "Conclua uma partida local válida, sem abandonar, com desfecho comprovado pelas regras.",
      "Finish a valid local game without abandoning it, with an outcome verified by the rules.",
      "Completa una partida local válida sin abandonar, con desenlace verificado por las reglas."
    ],
    "category": [
      "Partidas",
      "Games",
      "Partidas"
    ],
    "group": "participation",
    "goal": 1,
    "next": "veterano",
    "authority": "local",
    "reward": "avatar:dama"
  },
  {
    "id": "veterano",
    "title": [
      "Veterano das 64 casas",
      "Veteran of the 64 squares",
      "Veterano de las 64 casillas"
    ],
    "description": [
      "Conclua 50 partidas locais válidas, sem abandono ou duplicação do acontecimento.",
      "Finish 50 valid local games, without abandonment or duplicated events.",
      "Completa 50 partidas locales válidas, sin abandono ni duplicación del acontecimiento."
    ],
    "category": [
      "Partidas",
      "Games",
      "Partidas"
    ],
    "group": "participation",
    "goal": 50,
    "levels": [50, 100, 250],
    "was": "gold",
    "authority": "local",
    "reward": "frame:bronze"
  },
  {
    "id": "maia",
    "title": [
      "De frente com Maia",
      "Face to face with Maia",
      "Frente a Maia"
    ],
    "description": [
      "Conclua uma partida local em que Maia efetivamente jogou, sem lances de motor de reserva.",
      "Finish a local game in which Maia actually played, without fallback engine moves.",
      "Completa una partida local en la que Maia haya jugado realmente, sin movimientos del motor de reserva."
    ],
    "category": [
      "Bots",
      "Bots",
      "Bots"
    ],
    "group": "participation",
    "goal": 1,
    "levels": [1, 10, 30],
    "authority": "local",
    "reward": "avatar:cavalo"
  },
  {
    "id": "online",
    "title": [
      "Além do tabuleiro",
      "Beyond the board",
      "Más allá del tablero"
    ],
    "description": [
      "Concluir cinco partidas online, contra pelo menos dois adversários.",
      "Finish five online games, against at least two opponents.",
      "Completa cinco partidas en línea, contra al menos dos rivales."
    ],
    "category": [
      "Online",
      "Online",
      "En línea"
    ],
    "group": "competition",
    "goal": 5,
    "levels": [5, 25, 100],
    "authority": "server",
    "reward": "frame:aurora"
  },
  {
    "id": "competitivo",
    "title": [
      "Sob pressão",
      "Under pressure",
      "Bajo presión"
    ],
    "description": [
      "Concluir três partidas competitivas.",
      "Finish three rated games.",
      "Completa tres partidas competitivas."
    ],
    "category": [
      "Competição",
      "Competition",
      "Competición"
    ],
    "group": "competition",
    "goal": 3,
    "levels": [3, 15, 50],
    "was": "silver",
    "authority": "server",
    "reward": "title:explorador"
  },
  {
    "id": "bullet",
    "title": [
      "Instinto em segundos",
      "Instinct in seconds",
      "Instinto en segundos"
    ],
    "description": [
      "Concluir cinco partidas bullet válidas. Vale partida local encerrada no tabuleiro (mate ou empate) com relógio deste ritmo.",
      "Finish five valid bullet games. A local game ended on the board (mate or draw) with a clock of this pace counts.",
      "Completa cinco partidas bullet válidas. Cuenta la partida local terminada en el tablero (mate o tablas) con reloj de este ritmo."
    ],
    "category": [
      "Ritmos",
      "Time controls",
      "Ritmos"
    ],
    "group": "participation",
    "goal": 5,
    "levels": [5, 25, 100],
    "authority": "local",
    "reward": "avatar:torre"
  },
  {
    "id": "blitz",
    "title": [
      "Relâmpago calculado",
      "Calculated lightning",
      "Relámpago calculado"
    ],
    "description": [
      "Concluir cinco partidas blitz válidas. Vale partida local encerrada no tabuleiro (mate ou empate) com relógio deste ritmo.",
      "Finish five valid blitz games. A local game ended on the board (mate or draw) with a clock of this pace counts.",
      "Completa cinco partidas blitz válidas. Cuenta la partida local terminada en el tablero (mate o tablas) con reloj de este ritmo."
    ],
    "category": [
      "Ritmos",
      "Time controls",
      "Ritmos"
    ],
    "group": "participation",
    "goal": 5,
    "levels": [5, 25, 100],
    "authority": "local",
    "reward": "board:crepusculo"
  },
  {
    "id": "rapida",
    "title": [
      "Tempo de pensar",
      "Time to think",
      "Tiempo para pensar"
    ],
    "description": [
      "Concluir cinco partidas rápidas válidas. Vale partida local encerrada no tabuleiro (mate ou empate) com relógio deste ritmo.",
      "Finish five valid rapid games. A local game ended on the board (mate or draw) with a clock of this pace counts.",
      "Completa cinco partidas rápidas válidas. Cuenta la partida local terminada en el tablero (mate o tablas) con reloj de este ritmo."
    ],
    "category": [
      "Ritmos",
      "Time controls",
      "Ritmos"
    ],
    "group": "participation",
    "goal": 5,
    "levels": [5, 25, 100],
    "authority": "local",
    "reward": "frame:aurora"
  },
  {
    "id": "classica",
    "title": [
      "Paciência de mestre",
      "Master’s patience",
      "Paciencia de maestro"
    ],
    "description": [
      "Concluir três partidas clássicas válidas. Vale partida local encerrada no tabuleiro (mate ou empate) com relógio deste ritmo.",
      "Finish three valid classical games. A local game ended on the board (mate or draw) with a clock of this pace counts.",
      "Completa tres partidas clásicas válidas. Cuenta la partida local terminada en el tablero (mate o tablas) con reloj de este ritmo."
    ],
    "category": [
      "Ritmos",
      "Time controls",
      "Ritmos"
    ],
    "group": "participation",
    "goal": 3,
    "levels": [3, 10, 30],
    "was": "silver",
    "authority": "local",
    "reward": "palette:aurora"
  },
  {
    "id": "siciliana",
    "title": [
      "Espírito Siciliano",
      "Sicilian spirit",
      "Espíritu siciliano"
    ],
    "description": [
      "Alcançar uma posição da Siciliana em cinco partidas válidas, ECO B20–B99. Conta pela ordem usual dos lances: 1.e4 c5.",
      "Reach a Sicilian position in five valid games, ECO B20–B99. Counts by the usual move order: 1.e4 c5.",
      "Alcanza una posición siciliana en cinco partidas válidas, ECO B20–B99. Cuenta por el orden habitual de jugadas: 1.e4 c5."
    ],
    "category": [
      "Aberturas",
      "Openings",
      "Aperturas"
    ],
    "group": "learning",
    "goal": 5,
    "levels": [5, 20, 50],
    "authority": "local",
    "reward": "pieces:geometrico"
  },
  {
    "id": "najdorf",
    "title": [
      "O enigma de Najdorf",
      "The Najdorf enigma",
      "El enigma de Najdorf"
    ],
    "description": [
      "Alcançar a Najdorf em três partidas válidas. Conta pela ordem usual dos lances: 1.e4 c5 2.Cf3 d6 3.d4 cxd4 4.Cxd4 Cf6 5.Cc3 a6.",
      "Reach the Najdorf in three valid games. The usual move order counts: 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6.",
      "Alcanza la Najdorf en tres partidas válidas. Cuenta el orden habitual de jugadas: 1.e4 c5 2.Cf3 d6 3.d4 cxd4 4.Cxd4 Cf6 5.Cc3 a6."
    ],
    "category": [
      "Aberturas",
      "Openings",
      "Aperturas"
    ],
    "group": "learning",
    "goal": 3,
    "levels": [3, 10, 25],
    "was": "silver",
    "authority": "local",
    "reward": "title:explorador"
  },
  {
    "id": "italiana",
    "title": [
      "Arte italiana",
      "Italian art",
      "Arte italiana"
    ],
    "description": [
      "Jogar cinco partidas que alcançam a Italiana. Conta pela ordem usual dos lances: 1.e4 e5 2.Cf3 Cc6 3.Bc4.",
      "Play five games reaching the Italian Game. Counts by the usual move order: 1.e4 e5 2.Nf3 Nc6 3.Bc4.",
      "Juega cinco partidas que alcancen la apertura italiana. Cuenta por el orden habitual de jugadas: 1.e4 e5 2.Cf3 Cc6 3.Ac4."
    ],
    "category": [
      "Aberturas",
      "Openings",
      "Aperturas"
    ],
    "group": "learning",
    "goal": 5,
    "levels": [5, 20, 50],
    "authority": "local",
    "reward": "title:estudioso"
  },
  {
    "id": "francesa",
    "title": [
      "A muralha francesa",
      "The French wall",
      "La muralla francesa"
    ],
    "description": [
      "Alcançar a Defesa Francesa em cinco partidas válidas. Conta pela ordem usual dos lances: 1.e4 e6.",
      "Reach the French Defense in five valid games. Counts by the usual move order: 1.e4 e6.",
      "Alcanza la defensa francesa en cinco partidas válidas. Cuenta por el orden habitual de jugadas: 1.e4 e6."
    ],
    "category": [
      "Aberturas",
      "Openings",
      "Aperturas"
    ],
    "group": "learning",
    "goal": 5,
    "levels": [5, 20, 50],
    "authority": "local",
    "reward": "board:pinho"
  },
  {
    "id": "cavalos",
    "title": [
      "Dança dos cavalos",
      "Dance of the knights",
      "Danza de los caballos"
    ],
    "description": [
      "Resolva de primeira, sem dica, puzzles de três temas diferentes em que o primeiro lance é de cavalo.",
      "Solve puzzles of three different themes in which the first move is a knight move, the first time and without a hint.",
      "Resuelve a la primera, sin pista, puzzles de tres temas diferentes en los que la primera jugada es de caballo."
    ],
    "category": [
      "Habilidade",
      "Skill",
      "Habilidad"
    ],
    "group": "learning",
    "goal": 3,
    "levels": [3, 6, 10],
    "was": "silver",
    "authority": "local",
    "reward": "avatar:cavalo"
  },
  {
    "id": "estrategia",
    "title": [
      "Mapa invisível",
      "Invisible map",
      "Mapa invisible"
    ],
    "description": [
      "Complete três capítulos do livro Estratégia sem mistério acertando todas as perguntas de primeira, sem dica.",
      "Complete three chapters of the book Strategy without mystery with every question right the first time and no hint.",
      "Completa tres capítulos del libro Estrategia sin misterio acertando todas las preguntas a la primera, sin pista."
    ],
    "category": [
      "Habilidade",
      "Skill",
      "Habilidad"
    ],
    "group": "learning",
    "goal": 3,
    "levels": [3, 6, 8],
    "was": "silver",
    "authority": "local",
    "reward": "palette:aurora"
  },
  {
    "id": "mate",
    "title": [
      "O último passo",
      "The final step",
      "El último paso"
    ],
    "description": [
      "Dê mate no motor em três finais básicos diferentes, sem dica e sem deixar a vitória escapar.",
      "Checkmate the engine in three different basic endings, without a hint and without letting the win slip.",
      "Da mate al motor en tres finales básicos diferentes, sin pista y sin dejar escapar la victoria."
    ],
    "category": [
      "Finais",
      "Endgames",
      "Finales"
    ],
    "group": "learning",
    "goal": 3,
    "levels": [3, 4, 6],
    "was": "silver",
    "authority": "local",
    "reward": "title:estudioso"
  },
  {
    "id": "impossivel",
    "title": [
      "A arte do impossível",
      "The art of the impossible",
      "El arte de lo imposible"
    ],
    "description": [
      "Segure o empate contra o motor em três finais difíceis diferentes, sem dica e sem um lance que perca.",
      "Hold the draw against the engine in three different difficult endings, without a hint and without a losing move.",
      "Aguanta el empate contra el motor en tres finales difíciles diferentes, sin pista y sin una jugada que pierda."
    ],
    "category": [
      "Defesa",
      "Defense",
      "Defensa"
    ],
    "group": "learning",
    "goal": 3,
    "levels": [3, 8, 15],
    "was": "gold",
    "authority": "local",
    "reward": "frame:aurora"
  },
  {
    "id": "biblioteca",
    "title": [
      "No lugar do mestre",
      "In the master’s place",
      "En lugar del maestro"
    ],
    "description": [
      "Encontre corretamente o lance no exercício de uma partida comentada.",
      "Find the correct move in an annotated game exercise.",
      "Encuentra el movimiento correcto en el ejercicio de una partida comentada."
    ],
    "category": [
      "Biblioteca",
      "Library",
      "Biblioteca"
    ],
    "group": "learning",
    "goal": 1,
    "authority": "local",
    "reward": "frame:folha"
  },
  {
    "id": "torneio",
    "title": [
      "Círculo de competidores",
      "Circle of competitors",
      "Círculo de competidores"
    ],
    "description": [
      "Jogar um torneio da Arena até o fim. Não precisa vencer.",
      "Play an Arena tournament to the end. Winning is not needed.",
      "Juega un torneo de la Arena hasta el final. No hace falta ganar."
    ],
    "category": [
      "Competição",
      "Competition",
      "Competición"
    ],
    "group": "competition",
    "goal": 1,
    "levels": [1, 5, 15],
    "was": "silver",
    "authority": "local",
    "reward": "emblem:comunidade"
  },
  {
    "id": "legado",
    "title": [
      "Construtor de legado",
      "Legacy builder",
      "Constructor de legado"
    ],
    "description": [
      "Ter três sugestões suas colocadas no app pela equipe.",
      "Have three of your suggestions put into the app by the team.",
      "Consigue que el equipo ponga tres sugerencias tuyas en la aplicación."
    ],
    "category": [
      "Comunidade",
      "Community",
      "Comunidad"
    ],
    "group": "community",
    "goal": 3,
    "authority": "server",
    "merged": "comunidade",
    "reward": "frame:folha"
  },
  {
    "id": "pioneiro",
    "title": [
      "Pioneiro do LanceMate",
      "LanceMate Pioneer",
      "Pionero de LanceMate"
    ],
    "description": [
      "Estar entre as primeiras 300 contas com perfil.",
      "Be among the first 300 accounts with a profile.",
      "Estar entre las primeras 300 cuentas con perfil."
    ],
    "category": [
      "Comunidade",
      "Community",
      "Comunidad"
    ],
    "group": "community",
    "goal": 1,
    "authority": "server",
    "limited": true,
    "reward": "emblem:pioneiro"
  },
  {
    "id": "apoiador",
    "title": [
      "Apoiador",
      "Supporter",
      "Donante"
    ],
    "description": [
      "Para quem já apoiou o LanceMate. É só um agradecimento e não dá vantagem.",
      "For anyone who has supported LanceMate. It is only a thank you and gives no advantage.",
      "Para quien ya apoyó a LanceMate. Es solo un agradecimiento y no da ventaja."
    ],
    "category": [
      "Agradecimento",
      "Thank you",
      "Agradecimiento"
    ],
    "group": "community",
    "goal": 1,
    "authority": "server",
    "thanks": true
  },
  {
    "id": "patrocinador",
    "title": [
      "Patrocinador",
      "Sponsor",
      "Patrocinador"
    ],
    "description": [
      "Para quem já apoiou o LanceMate todo mês. É só um agradecimento e não dá vantagem.",
      "For anyone who has supported LanceMate every month. It is only a thank you and gives no advantage.",
      "Para quien ya apoyó a LanceMate cada mes. Es solo un agradecimiento y no da ventaja."
    ],
    "category": [
      "Agradecimento",
      "Thank you",
      "Agradecimiento"
    ],
    "group": "community",
    "goal": 1,
    "authority": "server",
    "thanks": true
  },
  {
    "id": "en-unidade",
    "title": [
      "Primeira unidade",
      "First unit",
      "Primera unidad"
    ],
    "description": [
      "Termine uma unidade do curso de inglês: a regra, as frases, ouvir e ler.",
      "Finish one unit of the English course: the rule, the sentences, listening and reading.",
      "Termina una unidad del curso de inglés: la regla, las frases, escuchar y leer."
    ],
    "category": [
      "Curso de inglês",
      "English course",
      "Curso de inglés"
    ],
    "group": "english",
    "goal": 1,
    "next": "en-meio",
    "authority": "local",
    "course": true,
    "reward": "frame:folha"
  },
  {
    "id": "en-dias",
    "title": [
      "Sete dias de inglês",
      "Seven days of English",
      "Siete días de inglés"
    ],
    "description": [
      "Estude inglês em sete dias diferentes. Não precisam ser seguidos.",
      "Study English on seven different days. They do not have to be in a row.",
      "Estudia inglés en siete días distintos. No tienen que ser seguidos."
    ],
    "category": [
      "Curso de inglês",
      "English course",
      "Curso de inglés"
    ],
    "group": "english",
    "goal": 7,
    "levels": [7, 30, 100],
    "was": "silver",
    "authority": "local",
    "course": true,
    "reward": "palette:aurora"
  },
  {
    "id": "en-frases",
    "title": [
      "Mão na escrita",
      "Hands on writing",
      "Manos a la escritura"
    ],
    "description": [
      "Escreva certo 500 frases do curso de inglês.",
      "Write 500 sentences of the English course correctly.",
      "Escribe bien 500 frases del curso de inglés."
    ],
    "category": [
      "Curso de inglês",
      "English course",
      "Curso de inglés"
    ],
    "group": "english",
    "goal": 500,
    "levels": [500, 1500, 3000],
    "was": "gold",
    "authority": "local",
    "course": true,
    "reward": "title:estudioso"
  },
  {
    "id": "en-palavras",
    "title": [
      "Vocabulário vivo",
      "Living vocabulary",
      "Vocabulario vivo"
    ],
    "description": [
      "Leve 200 cartões até usar a palavra numa frase.",
      "Take 200 cards to the point of using the word in a sentence.",
      "Lleva 200 tarjetas hasta usar la palabra en una frase."
    ],
    "category": [
      "Curso de inglês",
      "English course",
      "Curso de inglés"
    ],
    "group": "english",
    "goal": 200,
    "levels": [200, 600, 1200],
    "was": "silver",
    "authority": "local",
    "course": true,
    "reward": "avatar:torre"
  },
  {
    "id": "en-livro",
    "title": [
      "Livro inteiro",
      "A whole book",
      "Un libro entero"
    ],
    "description": [
      "Leia um livro do curso de inglês até o fim e responda às perguntas.",
      "Read one book of the English course to the end and answer the questions.",
      "Lee un libro del curso de inglés hasta el final y responde las preguntas."
    ],
    "category": [
      "Curso de inglês",
      "English course",
      "Curso de inglés"
    ],
    "group": "english",
    "goal": 1,
    "levels": [1, 2, 3],
    "was": "silver",
    "authority": "local",
    "course": true,
    "reward": "frame:bronze"
  },
  {
    "id": "en-serie",
    "title": [
      "Caso encerrado",
      "Case closed",
      "Caso cerrado"
    ],
    "description": [
      "Ouça os seis episódios de Lost and Found e responda às perguntas.",
      "Listen to the six episodes of Lost and Found and answer the questions.",
      "Escucha los seis episodios de Lost and Found y responde las preguntas."
    ],
    "category": [
      "Curso de inglês",
      "English course",
      "Curso de inglés"
    ],
    "group": "english",
    "goal": 6,
    "authority": "local",
    "course": true,
    "reward": "title:explorador"
  },
  {
    "id": "en-fala",
    "title": [
      "Em voz alta",
      "Out loud",
      "En voz alta"
    ],
    "description": [
      "Fale 30 frases diferentes no treino de fala.",
      "Say 30 different sentences in the speaking practice.",
      "Di 30 frases distintas en la práctica de habla."
    ],
    "category": [
      "Curso de inglês",
      "English course",
      "Curso de inglés"
    ],
    "group": "english",
    "goal": 30,
    "levels": [30, 100, 300],
    "was": "silver",
    "authority": "local",
    "course": true,
    "reward": "avatar:dama"
  },
  {
    "id": "en-ligacao",
    "title": [
      "Alô?",
      "Hello?",
      "¿Hola?"
    ],
    "description": [
      "Converse em inglês com alguém da ligação, com pelo menos três falas suas.",
      "Talk in English with someone on the call, with at least three turns of yours.",
      "Conversa en inglés con alguien de la llamada, con al menos tres intervenciones tuyas."
    ],
    "category": [
      "Curso de inglês",
      "English course",
      "Curso de inglés"
    ],
    "group": "english",
    "goal": 1,
    "levels": [1, 10, 30],
    "authority": "local",
    "course": true,
    "reward": "avatar:cavalo"
  },
  {
    "id": "en-meio",
    "title": [
      "Metade do caminho",
      "Halfway there",
      "La mitad del camino"
    ],
    "description": [
      "Termine 29 das 58 unidades do curso de inglês.",
      "Finish 29 of the 58 units of the English course.",
      "Termina 29 de las 58 unidades del curso de inglés."
    ],
    "category": [
      "Curso de inglês",
      "English course",
      "Curso de inglés"
    ],
    "group": "english",
    "goal": 29,
    "next": "en-completo",
    "authority": "local",
    "course": true,
    "reward": "board:pinho"
  },
  {
    "id": "en-completo",
    "title": [
      "Do hello ao C1",
      "From hello to C1",
      "Del hello al C1"
    ],
    "description": [
      "Termine as 58 unidades do curso de inglês.",
      "Finish the 58 units of the English course.",
      "Termina las 58 unidades del curso de inglés."
    ],
    "category": [
      "Curso de inglês",
      "English course",
      "Curso de inglés"
    ],
    "group": "english",
    "goal": 58,
    "authority": "local",
    "course": true,
    "reward": "frame:aurora"
  },
  {
    "id": "dias-semana",
    "title": [
      "Uma semana seguida",
      "A week in a row",
      "Una semana seguida"
    ],
    "description": [
      "Faça uma lição de xadrez ou de inglês em 7 dias seguidos.",
      "Do a chess or English lesson 7 days in a row.",
      "Haz una lección de ajedrez o de inglés 7 días seguidos."
    ],
    "category": [
      "Participação",
      "Participation",
      "Participación"
    ],
    "group": "participation",
    "goal": 7,
    "next": "dias-mes",
    "authority": "local",
    "course": true
  },
  {
    "id": "dias-mes",
    "title": [
      "Um mês seguido",
      "A month in a row",
      "Un mes seguido"
    ],
    "description": [
      "Faça uma lição de xadrez ou de inglês em 30 dias seguidos.",
      "Do a chess or English lesson 30 days in a row.",
      "Haz una lección de ajedrez o de inglés 30 días seguidos."
    ],
    "category": [
      "Participação",
      "Participation",
      "Participación"
    ],
    "group": "participation",
    "goal": 30,
    "next": "dias-cem",
    "authority": "local",
    "course": true
  },
  {
    "id": "dias-cem",
    "title": [
      "Cem dias seguidos",
      "A hundred days in a row",
      "Cien días seguidos"
    ],
    "description": [
      "Faça uma lição de xadrez ou de inglês em 100 dias seguidos.",
      "Do a chess or English lesson 100 days in a row.",
      "Haz una lección de ajedrez o de inglés 100 días seguidos."
    ],
    "category": [
      "Participação",
      "Participation",
      "Participación"
    ],
    "group": "participation",
    "goal": 100,
    "next": "dias-ano",
    "authority": "local",
    "course": true
  },
  {
    "id": "dias-ano",
    "title": [
      "Um ano inteiro",
      "A whole year",
      "Un año entero"
    ],
    "description": [
      "Faça uma lição de xadrez ou de inglês em 365 dias seguidos.",
      "Do a chess or English lesson 365 days in a row.",
      "Haz una lección de ajedrez o de inglés 365 días seguidos."
    ],
    "category": [
      "Participação",
      "Participation",
      "Participación"
    ],
    "group": "participation",
    "goal": 365,
    "authority": "local",
    "course": true
  },
  {
    "id": "platina-xadrez",
    "title": [
      "Platina de Xadrez",
      "Chess platinum",
      "Platino de ajedrez"
    ],
    "description": [
      "Conclua o caminho inteiro do xadrez: aulas, capítulos, puzzles, finais, aberturas, partidas comentadas e o diagnóstico.",
      "Finish the whole chess path: lessons, chapters, puzzles, endings, openings, annotated games and the assessment.",
      "Termina todo el camino del ajedrez: lecciones, capítulos, puzzles, finales, aperturas, partidas comentadas y el diagnóstico."
    ],
    "category": [
      "Aprendizado",
      "Learning",
      "Aprendizaje"
    ],
    "group": "learning",
    "goal": 1,
    "authority": "local",
    "course": true,
    "platinum": true
  },
  {
    "id": "platina-ingles",
    "title": [
      "Platina de Inglês",
      "English platinum",
      "Platino de inglés"
    ],
    "description": [
      "Conclua o curso de inglês inteiro: todas as unidades com escrever e ouvir, os três livros, as duas séries e o ouro da fala.",
      "Finish the whole English course: every unit with writing and listening, the three books, the two series and the speaking gold.",
      "Termina todo el curso de inglés: todas las unidades con escribir y escuchar, los tres libros, las dos series y el oro del habla."
    ],
    "category": [
      "Inglês",
      "English",
      "Inglés"
    ],
    "group": "english",
    "goal": 1,
    "authority": "local",
    "course": true,
    "platinum": true
  },
  {
    "id": "platina-lancemate",
    "title": [
      "Platina LanceMate",
      "LanceMate platinum",
      "Platino LanceMate"
    ],
    "description": [
      "Ganhe as platinas de Xadrez e de Inglês e leve ao nível máximo as demais conquistas. Apoio e conquistas por tempo limitado ficam de fora.",
      "Earn the Chess and English platinums and take every other achievement to its top level. Support and limited-time achievements stay out.",
      "Gana los platinos de Ajedrez e Inglés y lleva al nivel máximo los demás logros. El apoyo y los logros por tiempo limitado quedan fuera."
    ],
    "category": [
      "Participação",
      "Participation",
      "Participación"
    ],
    "group": "participation",
    "goal": 1,
    "authority": "local",
    "course": true,
    "platinum": true
  }
];
const RECOGNITION_METALS=["bronze","silver","gold"],RECOGNITION_LEVELS=Object.freeze(Object.fromEntries(RECOGNITION_CATALOG.filter(item=>item.levels).map(item=>[item.id,item.levels])));
// The day the levels arrived. The date comes with the award, so every device answers the same.
const RECOGNITION_LEVELS_SINCE=Date.UTC(2026,11,29,3);
