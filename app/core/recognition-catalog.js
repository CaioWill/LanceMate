// SPDX-License-Identifier: AGPL-3.0-only
// Original catalogue, localized; mock progress intentionally omitted.
const RECOGNITION_CATALOG=[
  {
    "id": "fundamentos",
    "title": [
      "Base sólida",
      "Solid foundation",
      "Base sólida"
    ],
    "description": [
      "Resolver roque, resposta ao xeque e mate simples sem auxílio, em posições diferentes.",
      "Solve castling, responses to check and simple mate without help in different positions.",
      "Resuelve el enroque, respuestas al jaque y mate simple sin ayuda en posiciones diferentes."
    ],
    "category": [
      "Aprendizado",
      "Learning",
      "Aprendizaje"
    ],
    "group": "learning",
    "goal": 3,
    "authority": "future",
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
      "Registrar candidatos e calcular todas as defesas em três posições inéditas, sem mover peças.",
      "Record candidates and calculate all defenses in three unseen positions without moving pieces.",
      "Registra candidatos y calcula todas las defensas en tres posiciones inéditas sin mover piezas."
    ],
    "category": [
      "Habilidade",
      "Skill",
      "Habilidad"
    ],
    "group": "learning",
    "goal": 3,
    "authority": "future",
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
      "Identificar três garfos distintos em posições inéditas e explicar os alvos.",
      "Identify three distinct forks in unseen positions and explain the targets.",
      "Identifica tres dobles ataques distintos en posiciones inéditas y explica los objetivos."
    ],
    "category": [
      "Habilidade",
      "Skill",
      "Habilidad"
    ],
    "group": "learning",
    "goal": 3,
    "authority": "future",
    "reward": "board:ardosia"
  },
  {
    "id": "finais",
    "title": [
      "Técnica de final",
      "Endgame technique",
      "Técnica de finales"
    ],
    "description": [
      "Demonstrar oposição, regra do quadrado, Lucena e Philidor em tarefas independentes.",
      "Demonstrate opposition, the square rule, Lucena and Philidor in independent tasks.",
      "Demuestra oposición, regla del cuadrado, Lucena y Philidor en tareas independientes."
    ],
    "category": [
      "Aprendizado",
      "Learning",
      "Aprendizaje"
    ],
    "group": "learning",
    "goal": 4,
    "authority": "future",
    "reward": "board:marfim"
  },
  {
    "id": "aplicacao",
    "title": [
      "Conhecimento em jogo",
      "Knowledge in play",
      "Conocimiento en juego"
    ],
    "description": [
      "Aplicar os conceitos estudados em duas partidas independentes, com confirmação da análise e do tutor.",
      "Apply studied concepts in two independent games, confirmed by analysis and tutor.",
      "Aplica los conceptos estudiados en dos partidas independientes, con confirmación del análisis y del tutor."
    ],
    "category": [
      "Partidas",
      "Games",
      "Partidas"
    ],
    "group": "learning",
    "goal": 2,
    "authority": "future",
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
      "Encontrar recursos defensivos em três situações críticas distintas, sem assistência.",
      "Find defensive resources in three different critical situations without assistance.",
      "Encuentra recursos defensivos en tres situaciones críticas distintas, sin asistencia."
    ],
    "category": [
      "Partidas",
      "Games",
      "Partidas"
    ],
    "group": "learning",
    "goal": 3,
    "authority": "future",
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
      "Confirmar uma competência em prática, revisão espaçada e aplicação independente.",
      "Confirm a skill in practice, spaced review and independent application.",
      "Confirma una competencia en práctica, revisión espaciada y aplicación independiente."
    ],
    "category": [
      "Evolução",
      "Progress",
      "Evolución"
    ],
    "group": "learning",
    "goal": 3,
    "authority": "future",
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
      "Superar dificuldade recorrente confirmada e demonstrar retenção em posições diferentes.",
      "Overcome a confirmed recurring difficulty and demonstrate retention in different positions.",
      "Supera una dificultad recurrente confirmada y demuestra retención en posiciones distintas."
    ],
    "category": [
      "Evolução",
      "Progress",
      "Evolución"
    ],
    "group": "learning",
    "goal": 2,
    "authority": "future",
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
      "Receber validação de uma contribuição implementada e relevante.",
      "Receive validation of a relevant implemented contribution.",
      "Recibe validación de una contribución relevante e implementada."
    ],
    "category": [
      "Comunidade",
      "Community",
      "Comunidad"
    ],
    "group": "community",
    "goal": 1,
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
      "Ter uma contribuição de acessibilidade ou qualidade validada pelo responsável.",
      "Have a quality or accessibility contribution validated by the responsible person.",
      "Consigue que una contribución de calidad o accesibilidad sea validada por el responsable."
    ],
    "category": [
      "Comunidade",
      "Community",
      "Comunidad"
    ],
    "group": "community",
    "goal": 1,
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
      "Concluir cinco partidas online verificadas pelo servidor.",
      "Finish five online games verified by the server.",
      "Completa cinco partidas en línea verificadas por el servidor."
    ],
    "category": [
      "Online",
      "Online",
      "En línea"
    ],
    "group": "competition",
    "goal": 5,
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
      "Concluir três partidas competitivas válidas.",
      "Finish three valid competitive games.",
      "Completa tres partidas competitivas válidas."
    ],
    "category": [
      "Competição",
      "Competition",
      "Competición"
    ],
    "group": "competition",
    "goal": 3,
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
      "Demonstrar decisões da Najdorf em três posições independentes.",
      "Demonstrate Najdorf decisions in three independent positions.",
      "Demuestra decisiones de la Najdorf en tres posiciones independientes."
    ],
    "category": [
      "Aberturas",
      "Openings",
      "Aperturas"
    ],
    "group": "learning",
    "goal": 3,
    "authority": "future",
    "reward": "pieces:jubileu"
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
      "Resolver três padrões de cavalo em posições inéditas e justificar a ameaça.",
      "Solve three knight patterns in unseen positions and justify the threat.",
      "Resuelve tres patrones de caballo en posiciones inéditas y justifica la amenaza."
    ],
    "category": [
      "Habilidade",
      "Skill",
      "Habilidad"
    ],
    "group": "learning",
    "goal": 3,
    "authority": "future",
    "reward": "pieces:minimal"
  },
  {
    "id": "estrategia",
    "title": [
      "Mapa invisível",
      "Invisible map",
      "Mapa invisible"
    ],
    "description": [
      "Justificar planos em três estruturas diferentes, sem auxílio.",
      "Justify plans in three different structures without help.",
      "Justifica planes en tres estructuras diferentes, sin ayuda."
    ],
    "category": [
      "Habilidade",
      "Skill",
      "Habilidad"
    ],
    "group": "learning",
    "goal": 3,
    "authority": "future",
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
      "Executar mates básicos em três posições inéditas.",
      "Execute basic mates in three unseen positions.",
      "Ejecuta mates básicos en tres posiciones inéditas."
    ],
    "category": [
      "Finais",
      "Endgames",
      "Finales"
    ],
    "group": "learning",
    "goal": 3,
    "authority": "future",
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
      "Salvar três posições difíceis com recurso defensivo verificado.",
      "Save three difficult positions with a verified defensive resource.",
      "Salva tres posiciones difíciles con un recurso defensivo verificado."
    ],
    "category": [
      "Defesa",
      "Defense",
      "Defensa"
    ],
    "group": "learning",
    "goal": 3,
    "authority": "future",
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
      "Concluir um torneio validado, sem exigir vitória.",
      "Finish a validated tournament, without requiring a win.",
      "Completa un torneo validado, sin exigir victoria."
    ],
    "category": [
      "Competição",
      "Competition",
      "Competición"
    ],
    "group": "competition",
    "goal": 1,
    "authority": "server",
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
      "Ter contribuição de impacto validada e implementada pela equipe.",
      "Have an impactful contribution validated and implemented by the team.",
      "Consigue que una contribución de impacto sea validada e implementada por el equipo."
    ],
    "category": [
      "Comunidade",
      "Community",
      "Comunidad"
    ],
    "group": "community",
    "goal": 1,
    "authority": "server",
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
      "Reconhecimento permanente proposto para as primeiras 300 contas elegíveis. A concessão ainda não está disponível.",
      "Proposed permanent recognition for the first 300 eligible accounts. Awards are not available yet.",
      "Reconocimiento permanente propuesto para las primeras 300 cuentas elegibles. La concesión todavía no está disponible."
    ],
    "category": [
      "Comunidade",
      "Community",
      "Comunidad"
    ],
    "group": "community",
    "goal": 1,
    "authority": "server",
    "reward": "emblem:pioneiro"
  }
];
