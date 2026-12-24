/* SPDX-License-Identifier: CC-BY-SA-4.0 */
const DIAGNOSTIC_TASKS = [
  {
    area:"Regras", lesson:"special-moves", fen:"4k3/8/8/8/8/8/8/4K2R w K - 0 1", solutions:["O-O"],
    prompt:["Faça o roque curto com as brancas.","Castle kingside as White.","Enroca en corto con blancas."],
    explanation:[
      "Mova o rei de e1 para g1. A torre passa de h1 para f1 no mesmo lance. O caminho está livre e e1, f1 e g1 não estão atacadas.",
      "Move the king from e1 to g1. The rook moves from h1 to f1 in the same move. The path is clear and e1, f1 and g1 are not under attack.",
      "Mueve el rey de e1 a g1. La torre pasa de h1 a f1 en la misma jugada. El camino está libre y e1, f1 y g1 no están bajo ataque."
    ]
  },
  {
    area:"Regras", lesson:"answer-check", fen:"k3r3/8/8/8/5P2/2B5/8/4K3 w - - 0 1", solutions:["Be5"],
    prompt:["Saia do xeque usando o bispo como escudo.","Use the bishop to block the check.","Usa el alfil para tapar el jaque."],
    explanation:[
      "Be5 interrompe a linha da torre entre e8 e e1, e o peão de f4 protege o bispo. O rei também pode fugir, mas interpor uma peça é outra forma de responder a um xeque à distância.",
      "Be5 interrupts the rook’s line from e8 to e1, and the f4 pawn protects the bishop. The king can also move away, but blocking with a piece is another way to answer a long-range check.",
      "Ae5 corta la línea de la torre entre e8 y e1, y el peón de f4 protege al alfil. El rey también puede escapar, pero interponer una pieza es otra forma de responder a un jaque a distancia."
    ]
  },
  {
    area:"Tática", lesson:"king-safety", fen:"6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1", solutions:["Re8#"],
    prompt:["Dê xeque-mate em um lance.","Give checkmate in one move.","Da jaque mate en una jugada."],
    explanation:[
      "Te8 é mate. A torre controla a oitava fileira e os próprios peões pretos ocupam as casas de fuga. Nenhuma peça preta pode capturar a torre ou bloquear o xeque.",
      "Re8 is mate. The rook controls the eighth rank and Black’s own pawns occupy the king’s escape squares. No black piece can take the rook or block the check.",
      "Te8 es mate. La torre controla la octava fila y los propios peones negros ocupan las casillas de escape. Ninguna pieza negra puede capturar la torre ni tapar el jaque."
    ]
  },
  {
    area:"Tática", lesson:"double-attack", fen:"4k3/5r2/8/5N2/8/8/8/4K3 w - - 0 1", solutions:["Nd6+"],
    prompt:["Dê xeque com o cavalo e ataque a torre no mesmo lance.","Give a knight check and attack the rook in the same move.","Da jaque con el caballo y ataca la torre en la misma jugada."],
    explanation:[
      "Cd6+ ataca o rei em e8 e a torre em f7. Cg7+ também dá xeque, mas de g7 o cavalo não alcança f7.",
      "Nd6+ attacks the king on e8 and the rook on f7. Ng7+ also gives check, but a knight on g7 cannot reach f7.",
      "Cd6+ ataca al rey en e8 y a la torre en f7. Cg7+ también da jaque, pero desde g7 el caballo no alcanza f7."
    ]
  },
  {
    area:"Finais", lesson:"pawn-square", fen:"8/8/8/8/3P1k2/8/8/7K b - - 0 1", solutions:["Ke4","Kg4","Kf5","Kg5"],
    prompt:["Jogue de pretas. Escolha um lance de rei que conserve o empate.","Play as Black. Choose a king move that holds the draw.","Juega con negras. Elige un movimiento de rey que mantenga las tablas."],
    explanation:[
      "Re4, Rg4, Rf5 e Rg5 mantêm o rei dentro do quadrado que parte de d4. Se o rei recuar para a terceira fileira, fica a pelo menos cinco passos de d8 e o peão só precisa de quatro.",
      "Ke4, Kg4, Kf5 and Kg5 keep the king inside the square starting on d4. If the king retreats to the third rank, it is at least five steps from d8 and the pawn needs only four.",
      "Re4, Rg4, Rf5 y Rg5 mantienen al rey dentro del cuadrado que empieza en d4. Si el rey retrocede a la tercera fila, queda al menos a cinco pasos de d8 y el peón solo necesita cuatro."
    ]
  },
  {
    area:"Finais", lesson:"philidor-third-rank", fen:"3k4/8/3P3r/2K5/R7/8/8/8 b - - 0 1", solutions:["Rh1","Rh2","Rh3"],
    prompt:["Jogue de pretas. Encontre uma defesa que conserve o empate.","Play as Black. Find a defence that holds the draw.","Juega con negras. Encuentra una defensa que mantenga las tablas."],
    explanation:[
      "…Th1, …Th2 e …Th3 dão à torre distância para dar xeques por trás. O peão em d6 já corta a linha da sexta fileira. …Th4 perde para Txh4.",
      "…Rh1, …Rh2 and …Rh3 give the rook room to check from behind. The pawn on d6 already interrupts the sixth-rank cut. …Rh4 loses to Rxh4.",
      "…Th1, …Th2 y …Th3 dan a la torre distancia para dar jaques por detrás. El peón en d6 ya corta la sexta fila. …Th4 pierde tras Txh4."
    ]
  }
];

const DIAGNOSTIC_PROBES = {
  "mate-in-one": {
    area:"Tática", fen:"7k/7p/5KQ1/8/8/8/8/8 w - - 0 1", solutions:["Qe8#","Qg7#"],
    prompt:["Encontre um mate em um lance com as brancas.","Find a mate in one as White.","Encuentra un mate en una jugada con blancas."],
    explanation:[
      "De8 é mate pela oitava fileira: a dama controla g8, o rei branco controla g7 e o peão ocupa h7. Dg7 também é mate: o rei branco protege a dama, que controla g8 e h7.",
      "Qe8 is mate along the back rank: the queen covers g8, White’s king covers g7, and the pawn occupies h7. Qg7 is also mate: White’s king protects the queen, which covers g8 and h7.",
      "De8 es mate por la octava fila: la dama controla g8, el rey blanco controla g7 y el peón ocupa h7. Dg7 también es mate: el rey blanco protege a la dama, que controla g8 y h7."
    ]
  }
};
