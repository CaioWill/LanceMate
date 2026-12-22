/* SPDX-License-Identifier: CC-BY-SA-4.0 */
const OPPOSITION_LESSON = {
  title: ["Oposição e casas-chave", "Opposition and key squares", "Oposición y casillas clave"],
  objective: [
    "Escolha um caminho para o rei que conserve a vitória ou encontre a única defesa que mantém o empate. Pré-requisito: saber mover os reis e promover um peão.",
    "Choose a route for the king that preserves a win, or find the only defence that holds the draw. Prerequisite: know how kings move and how to promote a pawn.",
    "Elige una ruta para el rey que conserve la victoria o encuentra la única defensa que mantiene las tablas. Requisito: saber mover los reyes y coronar un peón."
  ],
  example: {
    fen: "8/4k3/8/4K3/4P3/8/8/8 b - - 0 1",
    text: [
      "O peão branco está em e4. As casas d6, e6 e f6 são casas-chave: se o rei branco ocupar uma delas, poderá conservar a vitória. Os reis em e5 e e7 estão em oposição direta. As pretas têm a vez e precisam sair da coluna ou recuar.",
      "The white pawn is on e4. The squares d6, e6 and f6 are key squares: reaching any of them with the white king preserves the win. The kings on e5 and e7 are in direct opposition. Black must step off the file or retreat.",
      "El peón blanco está en e4. Las casillas d6, e6 y f6 son clave: si el rey blanco ocupa una de ellas, conserva la victoria. Los reyes en e5 y e7 están en oposición directa. Las negras deben salir de la columna o retroceder."
    ],
    moves: [
      ["Kd7", [
        "O rei preto vai para d7 e ainda controla d6 e e6. Veja qual casa-chave deixou de controlar.",
        "The black king moves to d7 and still controls d6 and e6. Look for the key square it no longer controls.",
        "El rey negro va a d7 y aún controla d6 y e6. Busca la casilla clave que ha dejado de controlar."
      ]],
      ["Kf6", [
        "Em f6 o rei branco já está à frente do peão e controla e7. As brancas podem preparar o avanço protegido. A oposição ajudou a abrir a rota pelo outro lado.",
        "On f6 the white king is ahead of its pawn and controls e7. White can prepare a protected advance. Opposition opened a route on the opposite side.",
        "En f6, el rey blanco está por delante de su peón y controla e7. Las blancas pueden preparar un avance protegido. La oposición abrió una ruta por el otro lado."
      ]]
    ]
  },
  contrast: {
    fen: "8/4k3/8/4K3/4P3/8/8/8 w - - 0 1",
    text: [
      "Agora é a vez das brancas. O rei não pode entrar na sexta fileira e o próprio rei bloqueia e5 para o peão. Se jogar Rd5, a resposta …Rd7 mantém a oposição e o empate. Se jogar Rf5, a defesa é …Rf7. Use a oposição para perguntar quem precisa ceder espaço.",
      "White moves now. The king cannot enter the sixth rank and blocks the pawn on e5. After Kd5, …Kd7 keeps the opposition and holds the draw. After Kf5, the defence is …Kf7. Use opposition to ask who must give way.",
      "Ahora juegan las blancas. El rey no puede entrar en la sexta fila y bloquea el avance del peón a e5. Tras Rd5, …Rd7 conserva la oposición y las tablas. Tras Rf5, la defensa es …Rf7. Usa la oposición para identificar quién debe ceder espacio."
    ]
  },
  practice: {
    fen: "8/3k4/8/4K3/3P4/8/8/8 w - - 0 1",
    text: [
      "As brancas podem ganhar. O rei preto está em d7 e o peão branco em d4. Encontre o único lance que conserva a vitória.",
      "White can win. The black king is on d7 and the white pawn on d4. Find the only move that keeps the win.",
      "Las blancas pueden ganar. El rey negro está en d7 y el peón blanco en d4. Encuentra la única jugada que mantiene la victoria."
    ],
    solutions: ["Kd5"],
    correct: [
      "Em d5, seu rei toma a oposição. Se as pretas cederem para um lado, procure a casa-chave do outro. O peão pode esperar.",
      "On d5 your king takes the opposition. If Black gives way to one side, look for the key square on the other. The pawn can wait.",
      "En d5 tu rey gana la oposición. Si las negras ceden a un lado, busca la casilla clave del otro. El peón puede esperar."
    ],
    incorrect: [
      "Esse lance deixa escapar a vitória. Encontre a casa à frente do peão que coloca os reis na mesma coluna com uma casa entre eles.",
      "That move lets the win slip. Find the square ahead of the pawn that puts both kings on the same file with one square between them.",
      "Esa jugada deja escapar la victoria. Busca la casilla delante del peón que coloca a ambos reyes en la misma columna con una casilla entre ellos."
    ]
  },
  transfer: {
    fen: "8/4k3/8/3K4/4P3/8/8/8 b - - 0 1",
    text: [
      "Você defende com as pretas. Encontre o único lance que mantém o empate.",
      "You are defending as Black. Find the only move that holds the draw.",
      "Defiendes con las negras. Encuentra la única jugada que mantiene las tablas."
    ],
    solutions: ["Kd7"],
    correct: [
      "…Rd7 mantém a oposição e cobre c6, d6 e e6. O rei branco ainda não alcança uma casa-chave. Você aplicou a ideia do lado da defesa.",
      "…Kd7 keeps the opposition and covers c6, d6 and e6. The white king still cannot reach a key square. You applied the idea from the defending side.",
      "…Rd7 conserva la oposición y controla c6, d6 y e6. El rey blanco aún no puede alcanzar una casilla clave. Aplicaste la idea desde el lado defensor."
    ],
    incorrect: [
      "A defesa perde. Com …Rd7, o rei preto toma a oposição e impede a entrada por d6 e e6. Confira primeiro por onde o outro rei pode avançar.",
      "This defence loses. With …Kd7 the black king takes the opposition and prevents entry through d6 or e6. First check where the other king could advance.",
      "La defensa pierde. Con …Rd7, el rey negro toma la oposición e impide la entrada por d6 y e6. Comprueba primero por dónde puede avanzar el otro rey."
    ]
  },
  recall: {
    fen: "8/4k3/8/5K2/4P3/8/8/8 b - - 0 1",
    text: [
      "As pretas jogam. Encontre o único lance que mantém o empate.",
      "Black to move. Find the only move that holds the draw.",
      "Juegan las negras. Encuentra la única jugada que mantiene las tablas."
    ],
    solutions: ["Kf7"],
    correct: [
      "…Rf7 mantém a oposição e bloqueia a entrada por e6 e f6. Se o rei branco mudar de coluna, verifique novamente as casas-chave.",
      "…Kf7 keeps the opposition and blocks entry via e6 and f6. If the white king changes files, check the key squares again.",
      "…Rf7 mantiene la oposición y bloquea la entrada por e6 y f6. Si el rey blanco cambia de columna, comprueba de nuevo las casillas clave."
    ],
    incorrect: [
      "O empate escapou. …Rf7 mantém o rei defensor alinhado com o branco sem lhe ceder e6 ou f6.",
      "The draw slipped away. …Kf7 keeps the defending king aligned with White's king without giving up e6 or f6.",
      "Se escaparon las tablas. …Rf7 mantiene al rey defensor alineado con el blanco sin ceder e6 ni f6."
    ]
  }
};

const SQUARE_RULE_LESSON = {
  title: ["A regra do quadrado", "The rule of the square", "La regla del cuadrado"],
  objective: [
    "Calcule se o rei alcança um peão passado sem jogar a corrida inteira. Pré-requisito: saber mover o rei e reconhecer um avanço duplo legal.",
    "Work out whether the king catches a passed pawn without playing out the race. Prerequisite: know how the king moves and when a pawn can advance two squares.",
    "Calcula si el rey alcanza un peón pasado sin jugar toda la carrera. Requisito: saber mover el rey y reconocer cuándo el peón puede avanzar dos casillas."
  ],
  compareLabel: "Comparar outra rota do rei",
  example: {
    fen: "8/8/8/8/2P2k2/8/8/7K b - - 0 1",
    diagram: ["c4","g8"],
    text: [
      "O peão de c4 está a quatro avanços da promoção. Imagine um quadrado de c4 até g8, com c8 e g4 nos outros cantos. O rei preto em f4 pode se aproximar. O rei branco está longe e não interfere nesta corrida.",
      "The pawn on c4 is four moves from promotion. Picture a square from c4 to g8, with c8 and g4 as the other corners. The black king on f4 can move closer. The white king is too far away to affect this race.",
      "Al peón de c4 le faltan cuatro avances para coronar. Imagina un cuadrado de c4 a g8, con c8 y g4 en los otros vértices. El rey negro en f4 puede acercarse. El rey blanco está lejos y no interviene en esta carrera."
    ],
    moves: [
      ["Ke4",["O rei vai para e4 e continua dentro do quadrado. O peão reduz o quadrado a cada avanço.","The king moves to e4 and stays inside the square. The square shrinks each time the pawn advances.","El rey va a e4 y sigue dentro del cuadrado. El cuadrado se reduce con cada avance del peón."],["c4","g8"]],
      ["c5",["O quadrado agora vai de c5 a f8. O rei de e4 está fora dele, mas é a sua vez e pode voltar a entrar em d5.","The square now runs from c5 to f8. The king on e4 is outside it, but it is Black's turn and the king can re-enter on d5.","El cuadrado va ahora de c5 a f8. El rey de e4 está fuera, pero juegan las negras y pueden volver a entrar por d5."],["c5","f8"]],
      ["Kd5",["Em d5, o rei entra de novo no quadrado e controla c6.","On d5 the king is back inside the square and controls c6.","En d5, el rey vuelve al cuadrado y controla c6."],["c5","f8"]],
      ["c6",["Se o peão avançar, entra numa casa atacada. Compare as casas alcançáveis pelo rei com o próximo passo do peão.","If the pawn pushes, it enters an attacked square. Compare the squares the king can reach with the pawn's next step.","Si el peón avanza, entra en una casilla atacada. Compara el alcance del rey con el siguiente paso del peón."],["c6","e8"]],
      ["Kxc6",["O rei captura e só restam os dois reis. A partida termina empatada.","The king captures and only the two kings remain. The game is drawn.","El rey captura y solo quedan los dos reyes. La partida termina en tablas."]]
    ]
  },
  contrast: {
    fen: "8/8/8/8/2P5/4k3/8/7K w - - 1 2",
    diagram: ["c4","g8"],
    text: [
      "Compare com a retirada …Re3. As brancas podem ganhar com c5. O quadrado encolhe para c5–f8 e o rei preto terá de gastar um lance só para chegar à quarta fileira. A corrida depende da rota e da vez de jogar.",
      "Compare the retreat …Ke3. White can win with c5. The square shrinks to c5–f8 and Black must spend a move just reaching the fourth rank. The race depends on the route and whose turn it is.",
      "Compara la retirada …Re3. Las blancas ganan con c5. El cuadrado se reduce a c5–f8 y el rey negro debe gastar una jugada solo para llegar a la cuarta fila. La carrera depende de la ruta y del turno."
    ]
  },
  practice: {
    fen: "8/8/8/8/2P3k1/8/8/7K b - - 0 1",
    text: [
      "As pretas defendem. O rei preto está em g4. Jogue para segurar o empate.",
      "Black is defending. The black king is on g4. Play to hold the draw.",
      "Defienden las negras. El rey negro está en g4. Juega para mantener las tablas."
    ],
    solutions: ["Kf4","Kf5","Kg5"],
    correct: [
      "Você manteve o rei no quadrado de c4 a g8. Depois de c5, procure continuar dentro do novo quadrado, de c5 a f8.",
      "You kept the king in the square from c4 to g8. After c5, look to stay inside the new square from c5 to f8.",
      "Has mantenido el rey dentro del cuadrado de c4 a g8. Tras c5, procura seguir dentro del nuevo cuadrado, de c5 a f8."
    ],
    incorrect: [
      "O peão pode escapar. Para formar o quadrado, conte quatro avanços até c8 e alargue a figura na direção do rei preto.",
      "The pawn can escape. To draw the square, count four advances to c8 and extend it towards the black king.",
      "El peón puede escapar. Para trazar el cuadrado, cuenta cuatro avances hasta c8 y extiéndelo hacia el rey negro."
    ]
  },
  transfer: {
    fen: "8/6k1/8/8/8/8/2P5/7K b - - 0 1",
    text: [
      "As pretas defendem outra corrida. O peão branco ainda está na casa inicial. Faça um lance que segura o empate.",
      "Black is defending another race. The white pawn is still on its starting square. Play a move that holds the draw.",
      "Las negras defienden en otra carrera. El peón blanco sigue en su casilla inicial. Juega para mantener las tablas."
    ],
    solutions: ["Kf6","Kg6","Kh6","Kf7","Kh7","Kf8"],
    correct: [
      "O rei ainda pode interceptar o peão. Conte o avanço duplo c2–c4 como um lance. Nesta posição, …Rh6 e …Rh7 ficam fora do quadrado de c4 a g8, mas permitem entrar nele no lance seguinte, mesmo depois de c4.",
      "The king can still intercept the pawn. Count the double advance c2–c4 as one move. Here …Kh6 and …Kh7 lie outside the square from c4 to g8, but Black can enter it on the next move even after c4.",
      "El rey aún puede interceptar el peón. Cuenta el avance doble c2–c4 como una jugada. Aquí …Rh6 y …Rh7 quedan fuera del cuadrado de c4 a g8, pero permiten entrar en él en la jugada siguiente incluso tras c4."
    ],
    incorrect: [
      "O peão escapa com jogo correto. Conte c2–c4 como um lance. Por exemplo, …Rf6 permite entrar no quadrado que começa em c4 depois que o peão avança.",
      "The pawn escapes with correct play. Count c2–c4 as one move. For example, …Kf6 lets the king enter the square that starts at c4 after the pawn advances.",
      "El peón escapa con juego correcto. Cuenta c2–c4 como una jugada. Por ejemplo, …Rf6 permite al rey entrar en el cuadrado que empieza en c4 después del avance."
    ]
  },
  recall: {
    fen: "k7/8/8/1K3p2/8/8/8/8 w - - 0 1",
    text: [
      "Agora as brancas defendem. Com o peão preto em f5, encontre um lance que mantém o empate.",
      "White is defending this time. With the black pawn on f5, find a move that holds the draw.",
      "Ahora defienden las blancas. Con el peón negro en f5, encuentra una jugada que mantiene las tablas."
    ],
    solutions: ["Kb4","Kc4","Kc5"],
    correct: [
      "O rei branco continua dentro do quadrado de f5 a b1. Conte os avanços na direção da primeira fileira quando o peão é preto.",
      "The white king stays within the square from f5 to b1. Count advances towards the first rank when the pawn is black.",
      "El rey blanco sigue dentro del cuadrado de f5 a b1. Cuenta los avances hacia la primera fila cuando el peón es negro."
    ],
    incorrect: [
      "O peão preto pode escapar. Conte até f1 e procure uma casa dentro do quadrado. Rc4, Rc5 e Rb4 mantêm o empate.",
      "The black pawn can escape. Count to f1 and look for a square inside the area. Kc4, Kc5 and Kb4 hold the draw.",
      "El peón negro puede escapar. Cuenta hasta f1 y busca una casilla dentro del cuadrado. Rc4, Rc5 y Rb4 mantienen las tablas."
    ]
  }
};

const LUCENA_LESSON = {
  title: ["Lucena e a ponte de torre", "Lucena and the rook bridge", "Lucena y el puente de torre"],
  objective: [
    "Converta um final de torre e peão contra torre. Aprenda a afastar o rei defensor, tirar seu rei da casa de promoção e interromper os xeques com uma interposição protegida.",
    "Convert rook and pawn against rook. Learn to drive away the defending king, free your own king from the promotion square and stop checks with a protected block.",
    "Convierte un final de torre y peón contra torre. Aprende a alejar al rey defensor, liberar tu rey de la casilla de coronación y cortar los jaques con una interposición protegida."
  ],
  compareLabel: "Comparar a altura da ponte",
  example: {
    fen: "1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1",
    text: [
      "O peão branco está a um passo da promoção, mas o próprio rei ocupa b8. A torre preta pode perseguir o rei assim que ele sair. Antes de mover o rei, encontre um jeito de reduzir os xeques da torre e limitar o rei adversário.",
      "White's pawn is a step from promotion, but its own king occupies b8. Black's rook can chase the king once it emerges. Before moving the king, look for a way to limit the defending king and stop the rook checks.",
      "Al peón blanco le falta un paso para coronar, pero su rey ocupa b8. La torre negra puede perseguir al rey en cuanto salga. Antes de moverlo, busca cómo limitar al rey defensor y cortar los jaques de torre."
    ],
    moves: [
      ["Rd1+", [
        "Td1+ afasta o rei preto. A torre pode continuar na coluna d, separando o rei defensor do peão.",
        "Rd1+ drives the black king away. The rook can stay on the d-file and cut it off from the pawn.",
        "Td1+ aleja al rey negro. La torre puede seguir en la columna d y separarlo del peón."
      ]],
      ["Ke7", [
        "O rei preto vai para e7. A torre branca pode subir pela coluna d sem abrir passagem para ele.",
        "Black's king goes to e7. The white rook can move up the d-file without letting the king cross it.",
        "El rey negro va a e7. La torre blanca puede subir por la columna d sin dejar que el rey la cruce."
      ]],
      ["Rd4", [
        "Td4 prepara a ponte. Quando o rei branco alcançar b5, poderá proteger a torre em b4. Da terceira fileira, um bloqueio em b3 ficaria fora do alcance do rei.",
        "Rd4 prepares the bridge. Once the white king reaches b5, it can protect the rook on b4. A block on b3 would be out of the king's reach.",
        "Td4 prepara el puente. Cuando el rey blanco llegue a b5, podrá proteger la torre en b4. Un bloqueo en b3 quedaría fuera de su alcance."
      ], ["b4", "d4"]],
      ["Ra1", [
        "A torre preta desce até a1. De lá, pode trocar de coluna para dar xeques à distância.",
        "Black's rook drops to a1, ready to switch files and check from a distance.",
        "La torre negra baja a a1, lista para cambiar de columna y dar jaques a distancia."
      ]],
      ["Kc7", [
        "O rei branco sai de b8 por c7. Ele ainda protege b7, e a promoção passa a ser uma ameaça.",
        "The white king leaves b8 via c7. It still protects b7, and promotion is now a threat.",
        "El rey blanco sale de b8 por c7. Aún protege b7 y ya amenaza la coronación."
      ]],
      ["Rc1+", [
        "O xeque de c1 atravessa a coluna c. Procure uma saída que mantenha o rei perto do peão e da torre que fará a ponte.",
        "The check from c1 runs up the c-file. Find a way out that keeps the king close to its pawn and the rook that will form the bridge.",
        "El jaque desde c1 recorre la columna c. Busca una salida que mantenga al rey cerca de su peón y de la torre que hará el puente."
      ]],
      ["Kb6", [
        "Rb6 mantém o peão protegido e aproxima o rei da quarta fileira.",
        "Kb6 keeps the pawn protected and approaches the fourth rank.",
        "Rb6 mantiene protegido el peón y acerca el rey a la cuarta fila."
      ]],
      ["Rb1+", [
        "Agora Td4–b4 bloquearia o xeque, mas o rei em b6 ainda não alcança b4. Esse bloqueio prematuro deixaria escapar a vitória.",
        "Rd4–b4 would block the check, but the king on b6 cannot reach b4 yet. Blocking too soon would lose the win.",
        "Td4–b4 taparía el jaque, pero el rey en b6 aún no alcanza b4. Bloquear ahora dejaría escapar la victoria."
      ], ["b4", "b6"]],
      ["Kc6", [
        "Rc6 evita o xeque e ainda controla b7 pela diagonal. Se a torre capturar o peão, o rei branco pode recapturar.",
        "Kc6 evades the check and still controls b7 diagonally, so the king could recapture the rook if it took the pawn.",
        "Rc6 esquiva el jaque y sigue controlando b7 en diagonal, así que el rey podría recapturar la torre si esta tomara el peón."
      ]],
      ["Rc1+", [
        "A torre volta à coluna c. Compare duas rotas: voltar a b6 permite repetir o xeque da coluna b. Ir a b5 aproxima o rei do bloqueio.",
        "The rook returns to the c-file. Going back to b6 allows another check on the b-file. Going to b5 brings the king within reach of the block.",
        "La torre vuelve a la columna c. Volver a b6 permite otro jaque por la columna b. Ir a b5 acerca al rey a la casilla de bloqueo."
      ]],
      ["Kb5", [
        "De b5, o rei protege b4. O próximo xeque pela coluna b poderá ser bloqueado sem perder a torre.",
        "From b5, the king protects b4. The next check on the b-file can be blocked without losing the rook.",
        "Desde b5 el rey protege b4. El siguiente jaque en la columna b se podrá tapar sin perder la torre."
      ], ["b4", "b5"]],
      ["Rb1+", [
        "É o mesmo xeque que vimos com o rei em b6. Agora confira a diferença: o rei alcança b4.",
        "It is the same check we saw with the king on b6. This time the king can reach b4.",
        "Es el mismo jaque que vimos con el rey en b6. Esta vez el rey sí alcanza b4."
      ], ["b4", "b5"]],
      ["Rb4", [
        "Tb4 completa a ponte. A torre protege o rei ao interromper o xeque e o rei protege a torre.",
        "Rb4 completes the bridge. The rook shields the king from check, and the king protects the rook.",
        "Tb4 completa el puente. La torre protege al rey al cortar el jaque y el rey protege a la torre."
      ], ["b4", "b5"]],
      ["Rxb4+", [
        "Nesta linha, as pretas trocam as torres. Antes de recapturar, verifique se o rei preto alcança b8 a tempo.",
        "In this line Black trades rooks. Before recapturing, check whether the black king can reach b8 in time.",
        "En esta línea las negras cambian las torres. Antes de recapturar, comprueba si el rey negro llega a b8 a tiempo."
      ]],
      ["Kxb4", [
        "Rxb4 deixa apenas os reis e o peão. O rei preto está longe de b8 e tem somente um lance antes da promoção.",
        "Kxb4 leaves just the kings and the pawn. The black king is far from b8 and has only one move before promotion.",
        "Rxb4 deja solo los reyes y el peón. El rey negro está lejos de b8 y solo dispone de una jugada antes de la coronación."
      ]],
      ["Kd6", [
        "…Rd6 aproxima o rei do peão, mas b8 continua fora de seu alcance.",
        "…Kd6 brings the king closer, but b8 remains out of reach.",
        "…Rd6 acerca al rey al peón, pero b8 sigue fuera de su alcance."
      ]],
      ["b8=Q+", [
        "O peão promove com xeque. Em outra partida, procure três condições para a ponte: o rei defensor afastado, a torre pronta para bloquear e o seu rei protegendo a casa de bloqueio.",
        "The pawn promotes with check. In another game, look for three conditions: the defending king cut off, your rook ready to block, and your king protecting the blocking square.",
        "El peón corona con jaque. En otra partida busca tres condiciones: el rey defensor apartado, tu torre lista para bloquear y tu rey protegiendo la casilla de bloqueo."
      ]]
    ]
  },
  contrast: {
    fen: "8/1P2k3/8/1K6/8/3R4/8/1r6 w - - 0 7",
    diagram: ["b3", "d3"],
    text: [
      "Agora a torre branca está em d3. Após Tb3??, …Txb3+ ganha a torre porque o rei em b5 não alcança b3. A posição ainda é vencida: Ra6 e Rc6 escapam do xeque mantendo o peão protegido. A fileira da ponte depende de onde o rei poderá protegê-la.",
      "White's rook is now on d3. After Rb3??, …Rxb3+ wins the rook because the king on b5 cannot reach b3. White still has a win: Ka6 and Kc6 escape check while keeping the pawn protected. The bridge rank depends on where the king can protect the rook.",
      "La torre blanca está ahora en d3. Tras Tb3??, …Txb3+ gana la torre porque el rey en b5 no alcanza b3. Las blancas aún pueden ganar: Ra6 y Rc6 esquivan el jaque y mantienen protegido el peón. La fila del puente depende de dónde pueda proteger la torre el rey."
    ]
  },
  practice: {
    fen: "8/1P2k3/8/1K6/3R4/8/8/1r6 w - - 12 7",
    text: [
      "Resolva o xeque mantendo a vitória. Procure primeiro a interposição que encerra a perseguição.",
      "Answer the check while keeping the win. Look first for the block that ends the chase.",
      "Resuelve el jaque manteniendo la victoria. Busca primero la interposición que acaba con la persecución."
    ],
    solutions: ["Rb4", "Ka6", "Kc6"],
    correct: [
      "A casa b4 está protegida pelo rei. Se a torre preta capturar, o rei recaptura e o peão promove.",
      "The king protects b4. If the black rook captures, the king takes back and the pawn promotes.",
      "El rey protege b4. Si la torre negra captura, el rey recaptura y el peón corona."
    ],
    incorrect: [
      "Esse passo permite o empate. O rei pode ir à sexta fileira ou proteger uma torre que bloqueia em b4.",
      "This step allows a draw. The king can reach the sixth rank, or it can protect the rook that blocks on b4.",
      "Ese paso permite las tablas. El rey puede ir a la sexta fila o proteger la torre que bloquea en b4."
    ],
    feedback: {
      Ka6: ["Ra6 mantém a vitória. Tb4 também ganha e interrompe os xeques pela coluna b.",
        "Ka6 keeps the win. Rb4 also wins and stops the checks on the b-file.",
        "Ra6 mantiene la victoria. Tb4 también gana y corta los jaques por la columna b."],
      Kc6: ["Rc6 mantém a vitória. Depois de …Tc1+, a linha comentada volta a b5 para fazer a ponte.",
        "Kc6 keeps the win. After …Rc1+, the example returns to b5 to build the bridge.",
        "Rc6 mantiene la victoria. Tras …Tc1+, la línea comentada vuelve a b5 para hacer el puente."]
    }
  },
  transfer: {
    fen: "5R2/8/8/3r4/5k2/8/2K2p2/8 b - - 0 7",
    text: [
      "Jogue de pretas, com o peão em f2. A torre branca dá xeque de f8. Como conservar a vitória nesta outra coluna?",
      "Play Black, with the pawn on f2. White's rook checks from f8. How do you keep the win on this different file?",
      "Juega con negras, con el peón en f2. La torre blanca da jaque desde f8. ¿Cómo conservas la victoria en esta otra columna?"
    ],
    solutions: ["Rf5", "Ke3", "Kg3"],
    correct: [
      "…Tf5 é a ponte: o rei preto protege f5 e recaptura se houver troca. Para as pretas, a quarta fileira a partir do seu lado é a fileira 5.",
      "…Rf5 is the bridge: the black king protects f5 and can recapture there. Count four ranks from Black's side and you reach rank 5.",
      "…Tf5 es el puente: el rey negro protege f5 y puede recapturar allí. Cuenta cuatro filas desde el lado negro y llegarás a la fila 5."
    ],
    incorrect: [
      "Esse lance concede o empate. Procure f5 para a torre ou uma saída do rei para a terceira fileira.",
      "This move gives up the win. Look at f5 for the rook or move the king to the third rank.",
      "Esta jugada permite las tablas. Busca f5 para la torre o una salida del rey hacia la tercera fila."
    ],
    feedback: {
      Ke3: ["…Re3 mantém a vitória e protege f2. A alternativa …Tf5 bloqueia o xeque com proteção do rei.",
        "…Ke3 keeps the win and protects f2. The alternative …Rf5 blocks the check with the king's support.",
        "…Re3 mantiene la victoria y protege f2. La alternativa …Tf5 tapa el jaque con el apoyo del rey."],
      Kg3: ["…Rg3 mantém a vitória e protege f2. A alternativa …Tf5 bloqueia o xeque com proteção do rei.",
        "…Kg3 keeps the win and protects f2. The alternative …Rf5 blocks the check with the king's support.",
        "…Rg3 mantiene la victoria y protege f2. La alternativa …Tf5 tapa el jaque con el apoyo del rey."]
    }
  },
  recall: {
    fen: "8/2P2k2/8/2K5/8/4R3/8/2r5 w - - 0 7",
    text: [
      "As brancas estão em xeque. Encontre um lance que conserva a vitória com o peão em c7.",
      "White is in check. Find a move that keeps the win with the pawn on c7.",
      "Las blancas están en jaque. Encuentra una jugada que conserve la victoria con el peón en c7."
    ],
    solutions: ["Kb6", "Kd6"],
    correct: [
      "O rei sai pela sexta fileira e mantém c7 protegido. Tc3?? perderia a torre: o rei em c5 não alcança c3. Prepare a ponte quando puder proteger a casa de bloqueio.",
      "The king escapes on the sixth rank and keeps c7 protected. Rc3?? would lose the rook: the king on c5 cannot reach c3. Set up the bridge when you can protect the blocking square.",
      "El rey sale por la sexta fila y mantiene protegido c7. Tc3?? perdería la torre: el rey en c5 no alcanza c3. Prepara el puente cuando puedas proteger la casilla de bloqueo."
    ],
    incorrect: [
      "Esse lance deixa escapar a vitória. Procure a sexta fileira para sair do xeque mantendo c7 protegido.",
      "This move gives up the win. Look on the sixth rank for an escape that keeps c7 protected.",
      "Esta jugada deja escapar la victoria. Busca una salida en la sexta fila que mantenga protegido c7."
    ],
    feedback: {
      Rc3: ["Após Tc3??, …Txc3+ captura a torre. O rei branco está em c5 e não pode recapturar. Saia do xeque com o rei pela sexta fileira.",
        "After Rc3??, …Rxc3+ takes the rook. The white king is on c5 and cannot recapture. Escape with the king on the sixth rank.",
        "Tras Tc3??, …Txc3+ captura la torre. El rey blanco está en c5 y no puede recapturar. Sal del jaque con el rey por la sexta fila."]
    }
  }
};

const PHILIDOR_LESSON = {
  title: ["Philidor e a defesa da terceira fileira", "Philidor and the third-rank defence", "Philidor y la defensa de la tercera fila"],
  objective: [
    "Mantenha o rei na frente do peão. Saiba quando usar a torre para barrar o rei adversário e quando trocar o corte por xeques por trás.",
    "Keep your king in front of the pawn. Learn when to cut off the opposing king with your rook and when to switch to checks from behind.",
    "Mantén tu rey delante del peón. Aprende cuándo cortar el paso al rey contrario y cuándo cambiar el corte por jaques por detrás."
  ],
  compareLabel: "Comparar depois do avanço",
  example: {
    fen: "4k3/7R/r7/4PK2/8/8/8/8 b - - 0 1",
    diagram: ["a6","h6"],
    text: [
      "Defenda com as pretas. O rei em e8 ocupa a casa de promoção. A torre em a6 controla a sexta fileira, a terceira a partir do lado preto. Com e5 ocupado pelo peão branco, o rei branco precisa de uma rota pela sexta fileira para se adiantar.",
      "Defend as Black. Your king on e8 occupies the promotion square. The rook on a6 controls the sixth rank, the third from Black’s side. With White’s pawn on e5, White needs to cross the sixth rank to get the king ahead of the pawn.",
      "Defiende con negras. El rey de e8 ocupa la casilla de coronación. La torre en a6 controla la sexta fila, la tercera desde el lado negro. Con el peón blanco en e5, el rey blanco necesita cruzar la sexta fila para adelantarse al peón."
    ],
    moves: [
      ["Rb6", [
        "…Tb6 espera sem abrir passagem. Se o rei branco tentar f6 enquanto e6 estiver livre, a torre controla f6 pela sexta fileira.",
        "…Rb6 waits while keeping the king out. If White’s king tries f6 while e6 is clear, the rook controls f6 along the sixth rank.",
        "…Tb6 es una jugada de espera que mantiene el corte. Si el rey blanco intenta ir a f6 con e6 libre, la torre controla f6 desde la sexta fila."
      ], ["b6","h6"]],
      ["e6", [
        "O peão chega a e6 e corta a linha da torre. Agora ela já não controla f6. O próprio peão também ocupa e6, uma casa onde o rei branco poderia se abrigar de xeques pela coluna e.",
        "The pawn reaches e6 and interrupts the rook’s line. The rook no longer controls f6. The pawn also occupies e6, a square where White’s king could otherwise shelter from checks along the e-file.",
        "El peón llega a e6 e interrumpe la línea de la torre. La torre ya no controla f6. El peón también ocupa e6, una casilla donde el rey blanco podría refugiarse de jaques por la columna e."
      ], ["b6","e6"]],
      ["Rb1", [
        "…Tb1 recua para dar xeque de longe pela coluna em que o rei branco parar. A distância dá à torre espaço para mudar de coluna sem ficar ao alcance do rei.",
        "…Rb1 retreats far enough to check along whichever file White’s king occupies. The distance gives the rook room to switch files beyond the king’s reach.",
        "…Tb1 retrocede para dar jaque desde lejos por la columna que ocupe el rey blanco. La distancia permite que la torre cambie de columna sin quedar al alcance del rey."
      ]],
      ["Kf6", [
        "O rei branco entra em f6 e protege e6. Tomar o peão entregaria a torre. Procure um xeque na coluna f.",
        "White’s king reaches f6 and protects e6. Taking the pawn would give up the rook. Look for a check along the f-file.",
        "El rey blanco llega a f6 y protege e6. Capturar el peón entregaría la torre. Busca un jaque por la columna f."
      ]],
      ["Rf1+", [
        "…Tf1+ obriga o rei a sair da coluna f. Este é o único lance que conserva o empate nesta posição.",
        "…Rf1+ forces the king off the f-file. It is the only move that holds the draw here.",
        "…Tf1+ obliga al rey a salir de la columna f. Es la única jugada que mantiene las tablas en esta posición."
      ], ["f1","f6"]],
      ["Ke5", [
        "Re5 mantém o peão defendido pela retaguarda. A torre ainda está longe o bastante para mudar de coluna.",
        "Ke5 keeps the pawn protected from behind. The rook is still far enough away to switch files.",
        "Re5 mantiene el peón protegido desde atrás. La torre sigue lo bastante lejos para cambiar de columna."
      ]],
      ["Re1+", [
        "…Te1+ repete a ideia. O rei branco não pode subir pela coluna e porque seu peão ocupa e6.",
        "…Re1+ repeats the idea. White’s king cannot move up the e-file because its own pawn occupies e6.",
        "…Te1+ repite la idea. El rey blanco no puede subir por la columna e porque su peón ocupa e6."
      ], ["e1","e5"]],
      ["Kd6", [
        "Rd6 volta a proteger o peão. Agora …Txe6+ perderia a torre após Rxe6. Mude a coluna do xeque.",
        "Kd6 protects the pawn again. Now …Rxe6+ would lose the rook after Kxe6. Switch the check to another file.",
        "Rd6 vuelve a proteger el peón. Ahora …Txe6+ perdería la torre tras Rxe6. Cambia la columna del jaque."
      ]],
      ["Rd1+", [
        "…Td1+ conserva o empate. O plano muda porque o peão bloqueou a linha da torre, e funciona aqui porque o rei defensor controla a promoção e a torre tem distância para dar xeque.",
        "…Rd1+ holds the draw. The plan changes because the pawn cut the rook’s line. It works here because the defending king controls promotion and the rook has distance to keep checking.",
        "…Td1+ mantiene las tablas. El plan cambia porque el peón cortó la línea de la torre. Aquí funciona porque el rey defensor controla la coronación y la torre tiene distancia para dar jaques."
      ], ["d1","d6"]]
    ]
  },
  contrast: {
    fen: "4k3/7R/1r2P3/5K2/8/8/8/8 b - - 0 2",
    diagram: ["b6","e6"],
    text: [
      "Compare as duas posições da torre em b6. Com o peão em e5, ela impede a entrada por f6. Com o peão em e6, …Ta6?? já perde após Rf6. …Tb1, …Tb2, …Tb3 e …Tb4 conservam o empate e deixam a torre atrás do rei atacante.",
      "Compare the rook on b6 in both positions. With the pawn on e5 it keeps the king out of f6. With the pawn on e6, …Ra6?? loses after Kf6. …Rb1, …Rb2, …Rb3 and …Rb4 hold the draw and place the rook behind the attacking king.",
      "Compara la torre en b6 en las dos posiciones. Con el peón en e5 impide la entrada por f6. Con el peón en e6, …Ta6?? pierde tras Rf6. …Tb1, …Tb2, …Tb3 y …Tb4 mantienen las tablas y sitúan la torre detrás del rey atacante."
    ]
  },
  practice: {
    fen: "4k3/7R/8/r3PK2/8/8/8/8 b - - 0 1",
    text: [
      "O peão ainda está em e5. Defenda o empate. Procure primeiro como voltar a impedir que o rei branco entre na sexta fileira.",
      "The pawn is still on e5. Hold the draw. Start by looking for a way to keep White’s king out of the sixth rank again.",
      "El peón sigue en e5. Mantén las tablas. Busca primero cómo impedir de nuevo que el rey blanco entre en la sexta fila."
    ],
    solutions: ["Ra1","Ra2","Ra3","Ra4","Ra6"],
    correct: [
      "Esse recuo também empata nesta posição. A torre fica disponível para dar xeques de longe. …Ta6 é a alternativa que restabelece o corte na sexta fileira.",
      "That retreat also draws in this position. The rook stays available to check from a distance. …Ra6 is the alternative that restores the cut along the sixth rank.",
      "Ese retroceso también logra tablas en esta posición. La torre queda disponible para dar jaques desde lejos. …Ta6 es la alternativa que restablece el corte en la sexta fila."
    ],
    incorrect: [
      "Esse lance perde o empate. Compare a sexta fileira, ainda livre, com a possibilidade de levar a torre para trás do rei branco. Em a5, o peão e5 está protegido.",
      "That move gives up the draw. Compare the clear sixth rank with the option of moving your rook behind White’s king. White’s king protects the e5-pawn.",
      "Esa jugada deja escapar las tablas. Compara la sexta fila, todavía libre, con la opción de llevar tu torre detrás del rey blanco. El rey blanco protege el peón de e5."
    ],
    feedback: {
      Ra6: ["…Ta6 restabelece o corte. Com f6 sob ataque, o rei branco não pode se adiantar por ali.",
        "…Ra6 restores the cut. With f6 under attack, White’s king cannot advance that way.",
        "…Ta6 restablece el corte. Con f6 bajo ataque, el rey blanco no puede adelantarse por allí."]
    }
  },
  transfer: {
    fen: "8/8/8/8/2k5/3p3R/r7/3K4 w - - 0 1",
    text: [
      "Agora você defende com as brancas. O peão preto já está em d3. Encontre uma maneira de conservar o empate.",
      "You now defend as White. Black’s pawn has already reached d3. Find a way to hold the draw.",
      "Ahora defiendes con blancas. El peón negro ya llegó a d3. Encuentra una forma de mantener las tablas."
    ],
    solutions: ["Rh5","Rh6","Rh7","Rh8"],
    correct: [
      "A torre ficou atrás do rei preto. O peão em d3 ocupa a mesma fileira em que a torre tentava cortar a passagem. Agora é hora de preparar os xeques por trás.",
      "The rook is now behind Black’s king. The pawn on d3 occupies the rank the rook had been using to cut off the king. This is the moment to prepare checks from behind.",
      "La torre quedó detrás del rey negro. El peón de d3 ocupa la fila en la que la torre intentaba cortar el paso. Es el momento de preparar jaques por detrás."
    ],
    incorrect: [
      "Esse lance perde o empate. O rei em c4 protege o peão de d3. Procure distância para a torre poder dar xeques depois que o rei preto mudar de coluna.",
      "That move loses the draw. The king on c4 protects the d3-pawn. Give your rook enough distance to check after Black’s king changes files.",
      "Esa jugada deja escapar las tablas. El rey en c4 protege el peón de d3. Dale distancia a tu torre para dar jaque cuando el rey negro cambie de columna."
    ]
  },
  recall: {
    fen: "2k5/8/2P4r/1K6/R7/8/8/8 b - - 0 1",
    text: [
      "Defenda com as pretas. O peão está na coluna c e a torre branca controla parte da quarta fileira. Encontre um lance que mantenha o empate.",
      "Defend as Black. The pawn is on the c-file and White’s rook controls part of the fourth rank. Find a move that holds the draw.",
      "Defiende con negras. El peón está en la columna c y la torre blanca controla parte de la cuarta fila. Encuentra una jugada que mantenga las tablas."
    ],
    solutions: ["Rh1","Rh2","Rh3","Kc7","Kb8"],
    correct: [
      "A torre ficou longe o bastante para dar xeques por trás. …Th4 não funciona aqui: a torre branca pode capturar em h4.",
      "The rook is far enough away to check from behind. …Rh4 fails here because White’s rook can capture on h4.",
      "La torre quedó lo bastante lejos para dar jaques por detrás. …Th4 falla aquí porque la torre blanca puede capturar en h4."
    ],
    incorrect: [
      "Esse lance perde o empate. Antes de recuar, confira a linha da torre branca em a4. Para dar xeque por trás, procure uma fileira que ela não possa atacar de imediato.",
      "That move loses the draw. Before retreating, check the line of White’s rook on a4. For a check from behind, look for a rank it cannot attack immediately.",
      "Esa jugada deja escapar las tablas. Antes de retroceder, comprueba la línea de la torre blanca en a4. Para dar jaque por detrás, busca una fila que no pueda atacar de inmediato."
    ],
    feedback: {
      Kc7: ["…Rc7 também empata e mantém o rei na frente do peão. …Th1 é uma alternativa que prepara xeques por trás.",
        "…Kc7 also draws and keeps your king in front of the pawn. …Rh1 is an alternative that prepares checks from behind.",
        "…Rc7 también logra tablas y mantiene el rey delante del peón. …Th1 es una alternativa que prepara jaques por detrás."],
      Kb8: ["…Rb8 também empata nesta posição. …Th1 preserva a opção de dar xeques por trás mantendo o rei em c8.",
        "…Kb8 also draws in this position. …Rh1 keeps your king on c8 and prepares checks from behind.",
        "…Rb8 también logra tablas en esta posición. …Th1 mantiene el rey en c8 y prepara jaques por detrás."]
    }
  }
};

const MATE_CALCULATION_LESSON = {
  title: ["Mate em dois contra qualquer defesa","Mate in two against every defence","Mate en dos ante cualquier defensa"],
  fromGame: [
    "Esta é a posição da sua partida antes do lance. Escolha dois candidatos e calcule mentalmente a melhor resposta a cada um. Depois jogue o lance que força mate em dois.",
    "This is the position from your game before you moved. Pick two candidates and calculate the strongest reply to each in your head. Then play the move that forces mate in two.",
    "Esta es la posición de tu partida antes de la jugada. Elige dos candidatas y calcula mentalmente la mejor respuesta a cada una. Luego juega la que fuerza mate en dos."
  ],
  visualize: {
    fen: "8/3R4/8/2K4k/8/8/2Q5/8 w - - 0 1",
    text: [
      "As brancas jogam e dão mate em dois. Calcule com as peças paradas e escreva uma variante para cada resposta legal à sua primeira jogada.",
      "White plays and mates in two. Keep the pieces in place and write one line for every legal reply to your first move.",
      "Las blancas juegan y dan mate en dos. Calcula con las piezas inmóviles y escribe una variante para cada respuesta legal a tu primera jugada."
    ]
  },
  objective: [
    "Calcule a primeira jogada e o mate após cada resposta do adversário. Pré-requisito: distinguir xeque, mate e afogamento.",
    "Calculate the first move and the mate after each opposing reply. Prerequisite: distinguish check, checkmate and stalemate.",
    "Calcula la primera jugada y el mate tras cada respuesta rival. Requisito: distinguir jaque, mate y ahogado."
  ],
  compareLabel: "Comparar com um xeque imediato",
  example: {
    fen: "8/8/k7/8/6R1/5Q2/8/K7 w - - 0 1",
    text: [
      "O rei preto está em a6. Antes de mover, procure um lance que feche a coluna b sem afogar o rei. Escolha mentalmente duas respostas das pretas e calcule o mate contra cada uma.",
      "The black king is on a6. Before moving, look for a move that closes the b-file without stalemating the king. Picture two replies for Black and calculate the mate against each.",
      "El rey negro está en a6. Antes de mover, busca una jugada que cierre la columna b sin ahogar al rey. Visualiza dos respuestas de las negras y calcula el mate contra cada una."
    ],
    moves: [
      ["Rb4",[
        "Tb4 fecha a coluna b e deixa a5 e a7. A torre também poderá proteger a dama em b7. As duas respostas do rei precisam entrar no cálculo.",
        "Rb4 closes the b-file and leaves a5 and a7. The rook can also protect the queen on b7. Both king moves belong in your calculation.",
        "Tb4 cierra la columna b y deja a5 y a7. La torre también podrá proteger a la dama en b7. Ambas jugadas del rey deben entrar en el cálculo."
      ]],
      ["Ka7",[
        "O rei foi para a7. Veja por que Db7 é seguro agora. Contra …Ra5, a mesma jogada não dá xeque e a dama precisa ir para a3.",
        "The king went to a7. See why Qb7 is safe now. Against …Ka5, that move does not give check and the queen needs to go to a3.",
        "El rey fue a a7. Comprueba por qué Db7 es segura ahora. Contra …Ra5, la misma jugada no da jaque y la dama tiene que ir a a3."
      ]],
      ["Qb7#",[
        "A torre protege a dama em b7 e a dama cobre a6, a8 e b8. Da3 também daria mate nessa variante. Outra primeira jogada é Db3, fechando a coluna b com a dama e reservando Ta4 para o mate.",
        "The rook protects the queen on b7 and the queen covers a6, a8 and b8. Qa3 would also mate in this line. Another first move is Qb3, closing the b-file with the queen and keeping Ra4 for mate.",
        "La torre protege a la dama en b7 y la dama cubre a6, a8 y b8. Da3 también daría mate en esta variante. Otra primera jugada es Db3, cerrando la columna b con la dama y reservando Ta4 para el mate."
      ]]
    ]
  },
  contrast: {
    fen: "8/8/k1Q5/8/6R1/8/8/K7 b - - 1 1",
    text: [
      "Com Dc6+, o rei pode fugir para a7 ou a5. A fuga para a7 basta para refutar o mate em dois. Antes de escolher um xeque, verifique a posição que a melhor resposta vai criar.",
      "After Qc6+, the king can flee to a7 or a5. The escape to a7 is enough to refute mate in two. Before choosing a check, inspect the position the best reply creates.",
      "Tras Dc6+, el rey puede escapar a a7 o a5. La fuga a a7 basta para refutar el mate en dos. Antes de elegir un jaque, revisa la posición que crea la mejor respuesta."
    ]
  },
  practice: {
    fen: "8/k7/8/8/8/2K5/6Q1/5R2 w - - 0 1",
    mateInTwo: true,
    text: [
      "As brancas dão mate em dois. Identifique as casas de fuga e imagine a resposta do rei antes de mover. Você pode testar novamente depois de ver uma refutação.",
      "White mates in two. Identify the escape squares and picture the king's reply before moving. You can try again after seeing a refutation.",
      "Las blancas dan mate en dos. Identifica las casillas de fuga y visualiza la respuesta del rey antes de mover. Puedes volver a intentarlo después de ver una refutación."
    ],
    correct: [
      "Você completou o mate em todas as defesas desse primeiro lance. Reveja qual peça fechou a coluna b e qual deu o mate.",
      "You delivered mate against every reply to your first move. Review which piece closed the b-file and which delivered mate.",
      "Diste mate contra todas las respuestas a tu primera jugada. Repasa qué pieza cerró la columna b y cuál dio mate."
    ],
    incorrect: [
      "O rei ainda tem como responder. Antes de mover, confirme que sua peça dá xeque e que o rei não pode fugir nem capturá-la.",
      "The king can still respond. Before moving, check that your piece gives check and that the king cannot escape or capture it.",
      "El rey aún puede responder. Antes de mover, comprueba que tu pieza da jaque y que el rey no puede escapar ni capturarla."
    ]
  },
  transfer: {
    fen: "8/8/K7/8/8/k7/8/6rq b - - 0 1",
    mateInTwo: true,
    text: [
      "Você joga de pretas. Encontre mate em dois e execute o mate contra todas as respostas apresentadas.",
      "You play Black. Find mate in two and deliver it against every reply shown.",
      "Juegas con negras. Encuentra mate en dos y ejecútalo contra todas las respuestas que aparezcan."
    ],
    correct: [
      "A torre fecha a coluna b. O rei preto cobre a2 e a4. Conforme a resposta do rei branco, a dama dá mate em a8 ou b7.",
      "The rook closes the b-file. The black king covers a2 and a4. Depending on White's reply, the queen mates on a8 or b7.",
      "La torre cierra la columna b. El rey negro cubre a2 y a4. Según responda el rey blanco, la dama da mate en a8 o b7."
    ],
    incorrect: [
      "A resposta fica sem mate imediato. Depois de …Tb1, calcule Da8# contra Ra5 e Db7# contra Ra7.",
      "The reply was not met by immediate mate. After …Rb1, calculate Qa8# against Ka5 and Qb7# against Ka7.",
      "La defensa se queda sin mate inmediato. Tras …Tb1, calcula Da8# contra Ra5 y Db7# contra Ra7."
    ]
  },
  recall: {
    fen: "8/1Q6/5R2/2K5/7k/8/8/8 w - - 0 1",
    mateInTwo: true,
    text: [
      "As brancas dão mate em dois. Antes do primeiro lance, separe as casas de fuga de acordo com a resposta do rei.",
      "White mates in two. Before the first move, work out the king's possible replies and treat each as a separate line.",
      "Las blancas dan mate en dos. Antes de la primera jugada, calcula las posibles respuestas del rey y separa las variantes."
    ],
    correct: [
      "Você completou todas as variantes. Nesta posição, a coluna g separa o rei defensor do restante do tabuleiro.",
      "You completed every line. In this position the g-file cuts off the defending king from the rest of the board.",
      "Completaste todas las variantes. En esta posición, la columna g aísla al rey defensor del resto del tablero."
    ],
    incorrect: [
      "Ainda há defesa. Dg7 limita o rei a h5 ou h3 e permite Th6# contra as duas respostas.",
      "There is still a defence. Qg7 limits the king to h5 or h3 and allows Rh6# against both replies.",
      "Todavía hay defensa. Dg7 limita al rey a h5 o h3 y permite Th6# contra ambas respuestas."
    ]
  },
  findMate: [
    "Esta é uma resposta do adversário. Execute o mate em um.",
    "This is one opposing reply. Deliver mate in one.",
    "Esta es una respuesta del rival. Da mate en una jugada."
  ],
  oneDefense: [
    "Você deu mate nesta variante. Resta verificar outra resposta ao mesmo primeiro lance.",
    "You delivered mate in this line. Now check another reply to the same first move.",
    "Diste mate en esta variante. Ahora comprueba otra respuesta a la misma primera jugada."
  ],
  refuted: [
    "O adversário pode jogar {move}. Depois dessa resposta, nenhum lance dá mate imediato.",
    "Your opponent can play {move}. After that reply, no move gives immediate mate.",
    "El rival puede jugar {move}. Tras esa respuesta, ninguna jugada da mate inmediato."
  ],
  noReply: [
    "A partida termina com esse lance. Procure uma primeira jogada que permita uma resposta e dê mate em seguida.",
    "The game ends with that move. Look for a first move that leaves a legal reply and then gives mate.",
    "La partida termina con esa jugada. Busca una primera jugada que deje una respuesta legal y luego dé mate."
  ]
};
