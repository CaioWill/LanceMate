/* SPDX-License-Identifier: CC-BY-SA-4.0 */
const LIBRARY_TRANSLATIONS={
  "0":{
    en:{
      name:"Morphy × Duke of Brunswick and Count Isouard",
      event:"Paris, 1858 · The Opera Game",
      theme:"Development and attack on the king in the center",
      notes:{
        0:"Watch how many white pieces join the attack while Black’s king stays in the center. Before advancing, try to predict how Morphy will use the d-file.",
        5:"The advance d4 opens the center while Black’s pieces still have little space. Open lines favor the side that can develop faster.",
        13:"The queen on b3 creates two threats: b7 on the b-file and f7 along the diagonal also attacked by the bishop on c4.",
        15:"Morphy develops the knight instead of chasing the b7-pawn. He keeps the pressure on and brings another piece into the attack.",
        19:"The sacrifice on b5 opens the b5–e8 diagonal for the bishop. If the c6-pawn takes the knight, Bxb5 comes with check.",
        23:"Castling queenside shelters the king and puts the rook straight onto the d-file. The second rook can join it there.",
        25:"The first rook takes the knight on d7, and Black’s rook takes its place. White’s second rook can now attack it on d7.",
        29:"The bishop removes the rook blocking d7. After …Nxd7, look for a move that draws the knight away from the d-file.",
        31:"White offers the queen on b8. The knight leaves d7 to take it, opening the file.",
        33:"The rook reaches d8 with mate. The bishop on g5 protects it along the diagonal. The whole sequence brought those two pieces to the squares they needed."
      },
      chapters:{
        0:[null,"In Paris, Morphy played White against the Duke of Brunswick and Count Isouard. Follow the fight for the center and count how many pieces on each side leave their starting squares."],
        15:[null,"White threatens f7 and can keep developing. Black tries to drive the bishop away and gain time with …b5, but the move opens lines near Black’s own king."],
        28:[null,"The open d-file connects both white rooks to Black’s king. Black’s pieces have to block the file in succession, and Morphy trades material for access to d8."]
      },
      exercise:{
        question:"Which check forces the knight to leave the d-file?",
        feedback:"The knight on d7 keeps the rook out. Qb8+ forces the capture on b8. Now Rd8 is mate because the bishop on g5 protects d8.",
        takeaway:"When the only defense is a blocking piece, calculate whether you can lure it away with check. Morphy set this up by doubling his rooks on the d-file.",
        comments:["Qb8+ gives check along the eighth rank and offers the queen to the knight on d7.",
          "The knight captures on b8. The d-file is open all the way to d8.",
          "The rook gives mate on d8, protected along the diagonal by the bishop on g5."]
      },
      variations:{
        14:{title:"The b7-pawn and the queen trade",
          intro:"Compare taking on b7 with Nc3, the move played. In this line, Black offers a queen trade with check.",
          comments:["The queen wins the pawn and threatens the rook on a8. Black can give check before dealing with that threat.",
            "The check on b4 offers the trade. The bishop on f8 protects the queen along the diagonal opened by the d-pawn.",
            "White accepts the trade. White keeps the extra pawn, but the queens are out of the attack.",
            "The bishop recaptures with check along the b4–e1 diagonal. White must answer before developing another piece.",
            "In this line, the king moves out of check and loses castling rights. Return to the game to compare with Morphy’s rook on d1 after castling queenside."]}
      }
    },
    es:{
      name:"Morphy × duque de Brunswick y conde Isouard",
      event:"París, 1858 · La partida de la Ópera",
      theme:"Desarrollo y ataque al rey en el centro",
      notes:{
        0:"Observa cuántas piezas blancas se suman al ataque mientras el rey negro sigue en el centro. Antes de avanzar, intenta prever cómo utilizará Morphy la columna d.",
        5:"El avance d4 abre el centro cuando las piezas negras aún tienen poco espacio. Las líneas abiertas favorecen al bando que puede desarrollarse más rápido.",
        13:"La dama en b3 crea dos amenazas: b7 por la columna b y f7 por la diagonal que también ataca el alfil de c4.",
        15:"Morphy desarrolla el caballo en lugar de ir tras el peón de b7. Así mantiene la presión y suma otra pieza al ataque.",
        19:"El sacrificio en b5 abre la diagonal b5–e8 para el alfil. Si el peón de c6 toma el caballo, Axb5 llega con jaque.",
        23:"El enroque largo protege al rey y coloca la torre directamente en la columna d. La segunda torre también puede ocuparla.",
        25:"La primera torre captura el caballo de d7 y la torre negra ocupa su lugar. La segunda torre blanca ya puede atacarla en d7.",
        29:"El alfil elimina la torre que bloqueaba d7. Tras …Cxd7, busca una jugada que aparte al caballo de la columna d.",
        31:"Las blancas ofrecen la dama en b8. El caballo abandona d7 para capturarla y deja abierta la columna.",
        33:"La torre llega a d8 con mate. El alfil de g5 la protege por la diagonal. La secuencia llevó a ambas piezas a las casillas que necesitaban."
      },
      chapters:{
        0:[null,"En París, Morphy jugó con blancas contra el duque de Brunswick y el conde Isouard. Sigue la lucha por el centro y cuenta cuántas piezas de cada bando salen de sus casillas iniciales."],
        15:[null,"Las blancas amenazan f7 y pueden seguir desarrollándose. Las negras intentan expulsar al alfil y ganar tiempo con …b5, pero así abren líneas cerca de su propio rey."],
        28:[null,"La columna d abierta conecta las dos torres blancas con el rey negro. Las piezas negras se ven obligadas a bloquearla una tras otra, y Morphy cambia material por acceso a d8."]
      },
      exercise:{
        question:"¿Qué jaque obliga al caballo a abandonar la columna d?",
        feedback:"El caballo de d7 impide la entrada de la torre. Db8+ fuerza la captura en b8. Ahora Td8 es mate porque el alfil de g5 protege d8.",
        takeaway:"Cuando la única defensa consiste en bloquear con una pieza, calcula si puedes apartarla con jaque. Morphy preparó esta situación doblando las torres en la columna d.",
        comments:["Db8+ da jaque por la octava fila y ofrece la dama al caballo de d7.",
          "El caballo captura en b8. La columna d queda abierta hasta d8.",
          "La torre da mate en d8, protegida por la diagonal del alfil de g5."]
      },
      variations:{
        14:{title:"El peón de b7 y el cambio de damas",
          intro:"Compara la captura en b7 con Cc3, la jugada de la partida. En esta línea, las negras ofrecen el cambio de damas con jaque.",
          comments:["La dama gana el peón y amenaza la torre de a8. Las negras pueden dar jaque antes de responder a la amenaza.",
            "El jaque en b4 ofrece el cambio. El alfil de f8 protege a la dama por la diagonal que abrió el peón de d.",
            "Las blancas aceptan el cambio. Conservan el peón de ventaja, pero las damas quedan fuera del ataque.",
            "El alfil recaptura con jaque por la diagonal b4–e1. Las blancas tienen que responder antes de desarrollar otra pieza.",
            "En esta línea, el rey sale del jaque y pierde el derecho a enrocar. Vuelve a la partida para comparar con la torre de Morphy en d1 tras el enroque largo."]}
      }
    }
  },
  "1":{
    en:{
      event:"London, 1851 · The Immortal Game",
      theme:"Initiative, escape squares and a mating net",
      notes:{
        0:"Follow how the knights and bishops restrict Black’s king. This game is a study in attack with concrete risks to calculate.",
        3:"The King’s Gambit offers a pawn to contest the center and open the f-file. Black accepts and soon shows that the diagonal to e1 is exposed too.",
        7:"White’s king loses castling rights. Before offering material in the opening, count the checks your opponent can give.",
        17:"The knight reaches f5 with an attack on the queen. From there it also targets g7, a key square in the final attack.",
        27:"White brings the queen into play on f3. The pawns have driven Black’s queen around, and now White’s pieces need to turn the space into concrete threats.",
        33:"The knight on d5 attacks the queen on f6. It now controls e7 as well, the square the bishop will need on the last move.",
        35:"The bishop reaches d6 and cuts off escape through e7. Black keeps taking material far from the king.",
        37:"The advance e5 prevents Black’s queen from returning to g7 along the b2–g7 diagonal by blocking the line on e5.",
        41:"The check on g7 forces the king to d8. Before advancing, work out how to remove the defender of e7.",
        43:"The queen gives check from f6. In the game the g8-knight captures on f6, clearing e7 for bishop mate. The other legal defense, …Ne7, also allows Bxe7#.",
        45:"The bishop mates on e7, protected by the knight on d5. The knight on g7 covers e8, cutting off the square Black’s king just left."
      },
      chapters:{
        0:[null,"Anderssen and Kieseritzky played this game in London in 1851. The King’s Gambit creates an imbalance: White opens lines and accepts risks, while Black can consolidate the extra material if given time."],
        18:[null,"White’s knights target the squares near the king. Black brings the queen forward and threatens the rooks, but the defending pieces have little room."],
        39:[null,"Compare the material with each side’s ability to give check. White needs a forcing sequence. Black has gained material through captures, but the king is still boxed in."]
      },
      exercise:{
        question:"Which check deflects the g8-knight and clears e7?",
        feedback:"From f6, the queen gives check. In the game the knight captures on f6, and the bishop reaches e7 under the protection of the d5-knight. The g7-knight covers e8. If Black blocks with …Ne7, Bxe7 is also mate.",
        takeaway:"Before sacrificing, identify which piece protects the mating square and count the king’s escape squares in the resulting position.",
        comments:["The queen gives check along the f6–e7–d8 diagonal.",
          "In the game the g8-knight captures on f6. By leaving g8, it stops attacking e7.",
          "The bishop reaches e7, protected by the knight on d5. The knight on g7 covers e8, and the knight on d5 also covers c7."]
      },
      variations:{
        36:{title:"Recovering the bishop instead of keeping the mating net",
          intro:"In the game, Anderssen played e5 to cut off the queen’s diagonal. Compare that with the alternative that prepares to take the bishop on g1.",
          comments:["White’s last rook leaves a1, attacked by Black’s queen on b2, and goes to work on the e-file.",
            "The c8-bishop enters the b7–h1 diagonal and attacks the d5-knight, a key piece in the mating net.",
            "The king takes the bishop on g1. Compare that gain with the game position, where White’s king was still on f1 when the queen took the rook.",
            "Black develops the knight. The queen stays on b2 and can still help defend along the light squares.",
            "White’s queen changes diagonals. The game followed a different attack, with the queen sacrificed on f6."]}
      }
    },
    es:{
      event:"Londres, 1851 · La partida Inmortal",
      theme:"Iniciativa, casillas de escape y red de mate",
      notes:{
        0:"Observa cómo los caballos y los alfiles limitan al rey negro. Esta partida es un estudio de ataque con riesgos concretos que conviene calcular.",
        3:"El Gambito de Rey ofrece un peón para disputar el centro y abrir la columna f. Las negras aceptan y pronto muestran que la diagonal hasta e1 también ha quedado expuesta.",
        7:"El rey blanco pierde el derecho a enrocar. Antes de ofrecer material en la apertura, cuenta los jaques que puede dar tu rival.",
        17:"El caballo llega a f5 atacando a la dama. Desde allí también apunta a g7, una casilla clave en el ataque final.",
        27:"La dama blanca entra en juego por f3. Los peones han hecho retroceder a la dama negra, y ahora las piezas blancas deben convertir ese espacio en amenazas concretas.",
        33:"El caballo de d5 ataca la dama de f6. También pasa a controlar e7, la casilla que necesitará el alfil en la última jugada.",
        35:"El alfil llega a d6 y corta la huida por e7. Las negras siguen capturando material lejos de su rey.",
        37:"El avance e5 impide que la dama negra vuelva a g7 por la diagonal b2–g7, al cerrar la línea en e5.",
        41:"El jaque en g7 obliga al rey a ir a d8. Antes de seguir, busca cómo apartar al defensor de e7.",
        43:"La dama da jaque desde f6. En la partida, el caballo de g8 captura en f6 y deja libre e7 para el mate de alfil. La otra defensa legal, …Ce7, también permite Axe7#.",
        45:"El alfil da mate en e7, protegido por el caballo de d5. El caballo de g7 cubre e8 e impide que el rey vuelva a la casilla que acaba de dejar."
      },
      chapters:{
        0:[null,"Anderssen y Kieseritzky jugaron esta partida en Londres en 1851. El Gambito de Rey crea un desequilibrio: las blancas abren líneas y aceptan riesgos, mientras que las negras pueden consolidar el material si ganan tiempo."],
        18:[null,"Los caballos blancos apuntan a las casillas cercanas al rey. Las negras adelantan la dama y amenazan las torres, pero sus piezas defensoras tienen poco espacio."],
        39:[null,"Compara el material con la capacidad de dar jaques. Las blancas necesitan una secuencia forzada. Las negras han ganado material con sus capturas, pero el rey sigue encerrado."]
      },
      exercise:{
        question:"¿Qué jaque desvía al caballo de g8 y deja libre e7?",
        feedback:"Desde f6, la dama da jaque. En la partida, el caballo captura en f6 y el alfil entra en e7 protegido por el caballo de d5. El caballo de g7 cubre e8. Si las negras bloquean con …Ce7, Axe7 también es mate.",
        takeaway:"Antes de sacrificar, identifica qué pieza protege la casilla de mate y cuenta las posibles huidas del rey en la posición resultante.",
        comments:["La dama da jaque por la diagonal f6–e7–d8.",
          "En la partida, el caballo de g8 captura en f6. Al salir de g8, deja de atacar e7.",
          "El alfil entra en e7 protegido por el caballo de d5. El caballo de g7 cubre e8 y el de d5 también cubre c7."]
      },
      variations:{
        36:{title:"Recuperar el alfil en vez de mantener la red de mate",
          intro:"En la partida, Anderssen jugó e5 para cortar la diagonal de la dama. Compáralo con la alternativa que prepara la captura del alfil de g1.",
          comments:["La última torre blanca sale de a1, atacada por la dama negra de b2, y pasa a actuar en la columna e.",
            "El alfil de c8 entra en la diagonal b7–h1 y ataca al caballo de d5, una pieza clave en la red de mate.",
            "El rey captura el alfil de g1. Compara esa ganancia de material con la partida, en la que el rey blanco aún estaba en f1 cuando la dama tomó la torre.",
            "Las negras desarrollan el caballo. La dama sigue en b2 y aún puede ayudar en la defensa por las casillas claras.",
            "La dama blanca cambia de diagonal. En la partida, el ataque tomó otro rumbo y la dama se sacrificó en f6."]}
      }
    }
  },
  "2":{
    en:{
      event:"New York, 1956 · Rosenwald Tournament",
      theme:"Piece activity and discovered checks",
      notes:{
        0:"Fischer will exploit White’s king in the center. Watch how the value of the queen changes when the other pieces gain forcing moves.",
        20:"The bishop on g4 pins the f3-knight against the rook on d1. The pressure on f3 limits White’s defense of the center.",
        22:"The knight on a4 attacks the queen on c5 and threatens to take the c3-knight. The move connects tactics on both sides of the board.",
        26:"Black captures on e4. The f3-knight is still pinned, and Black’s knight now threatens c3. Notice that White’s rook is still at the end of the bishop’s diagonal.",
        32:"The check on the e-file removes White’s castling rights and sends the king to f1. The king’s position will allow a series of checks.",
        34:"Fischer leaves the queen on b6 under attack and develops the bishop to e6. If the bishop takes the queen, try to find Black’s first check.",
        36:"The bishop takes on c4 with check. The knight can now leave and return to the c4–f1 diagonal, giving direct and discovered checks.",
        44:"The knight goes to c3 with discovered check. It keeps the initiative and gets closer to the rook on d1.",
        50:"The knight captures the rook on d1. The coordinated activity of Black’s pieces compensates for giving up the queen.",
        70:"The bishops and knight drive White’s king across the board with a series of checks. Count the squares each piece controls before going on.",
        82:"The rook on c2 gives mate. The knight on c3 covers b1 and d1, and the bishop on b3 protects the rook."
      },
      chapters:{
        0:[null,"Donald Byrne faced Bobby Fischer in the 1956 Rosenwald Tournament. Fischer was 13. Black fianchettoes the bishop and challenges the center with …d5, preparing to play along the diagonals."],
        20:[null,"White’s king loses the chance to castle safely. Fischer starts calculating attacks on the central pieces before attending to the safety of his own queen."],
        34:[null,"The bishop goes to e6, deliberately leaving the queen exposed. Black coordinates checks along the diagonal and the e-file, creating an initiative that lasts well beyond the sacrifice."]
      },
      exercise:{
        question:"Once White has accepted the queen sacrifice, how does Black begin the sequence of checks?",
        feedback:"From c4, the bishop gives check along the c4–d3–e2–f1 diagonal. After Kg1, Ne2+ sends the king back to f1 and allows Nxd4+, a discovered check that wins the d4-pawn.",
        takeaway:"Calculate the position after the sacrifice is accepted. Here the bishop, knight and rook gain time through consecutive checks, regain material and carry the advantage into the endgame.",
        comments:["The bishop captures on c4 and gives check along the diagonal to f1.",
          "The king goes to g1. Black’s knight can give another check and keep the initiative.",
          "From e2, the knight attacks g1. White has to get the king out of check.",
          "The king returns to f1, on the diagonal still blocked by the knight on e2.",
          "The knight takes the d4-pawn and uncovers the check from the c4-bishop."]
      },
      variations:{
        34:{title:"Trading queens and avoiding the checks played in the game",
          intro:"After …Be6, Byrne took the queen on b6. With Qxc3, White can play for exchanges and avoid the historical sequence of checks.",
          comments:["White’s queen takes the knight on c3. Black’s queen can still capture the bishop on c5.",
            "Black’s queen reaches c5 and captures the bishop. White can now trade queens with the d4-pawn.",
            "The pawn recaptures and leaves the d-file. White’s queen is still exposed on c3.",
            "The bishop from g7 crosses the long diagonal and captures the queen, completing the trade.",
            "The white bishop on e7 takes the bishop on e6. The king on f1 avoids the mating net seen in the game, but Black keeps active pieces.",
            "The rook recaptures on e6 and stays active on the open file. Compare the remaining pieces with the historical line after …Bxc4+."]}
      }
    },
    es:{
      event:"Nueva York, 1956 · Torneo Rosenwald",
      theme:"Actividad de las piezas y jaques a la descubierta",
      notes:{
        0:"Fischer va a aprovechar que el rey blanco sigue en el centro. Observa cómo cambia el valor de la dama cuando las otras piezas ganan jugadas forzadas.",
        20:"El alfil de g4 clava al caballo de f3 contra la torre de d1. La presión sobre f3 limita la defensa blanca del centro.",
        22:"El caballo de a4 ataca a la dama de c5 y amenaza con capturar al caballo de c3. La jugada enlaza las tácticas de los dos flancos.",
        26:"Las negras capturan en e4. El caballo de f3 sigue clavado y el caballo negro pasa a amenazar c3. Observa que la torre blanca aún está al final de la diagonal del alfil.",
        32:"El jaque por la columna e quita a las blancas el derecho al enroque y lleva al rey a f1. Su posición permitirá una serie de jaques.",
        34:"Fischer deja atacada la dama de b6 y desarrolla el alfil a e6. Si el alfil captura la dama, intenta encontrar el primer jaque de las negras.",
        36:"El alfil captura en c4 con jaque. Ahora el caballo puede salir de la diagonal c4–f1 y volver a ella, dando jaques directos y a la descubierta.",
        44:"El caballo va a c3 con jaque a la descubierta. Además de mantener la iniciativa, se acerca a la torre de d1.",
        50:"El caballo captura la torre de d1. La actividad coordinada de las piezas negras compensa la entrega de la dama.",
        70:"Los alfiles y el caballo conducen al rey blanco por el tablero con una serie de jaques. Cuenta las casillas que controla cada pieza antes de seguir.",
        82:"La torre de c2 da mate. El caballo de c3 cubre b1 y d1, y el alfil de b3 protege la torre."
      },
      chapters:{
        0:[null,"Donald Byrne se enfrentó a Bobby Fischer en el Torneo Rosenwald de 1956. Fischer tenía 13 años. Las negras colocan el alfil en fiancheto y presionan el centro con …d5, preparando el juego por las diagonales."],
        20:[null,"El rey blanco pierde la posibilidad de enrocarse con seguridad. Fischer empieza a calcular ataques contra las piezas centrales antes de ocuparse de su propia dama."],
        34:[null,"El alfil entra en e6 y deja la dama expuesta a propósito. Las negras coordinan jaques por la diagonal y la columna e, y mantienen la iniciativa mucho después del sacrificio."]
      },
      exercise:{
        question:"Una vez que las blancas han aceptado el sacrificio de dama, ¿cómo empiezan las negras la serie de jaques?",
        feedback:"Desde c4, el alfil da jaque por la diagonal c4–d3–e2–f1. Tras Rg1, Ce2+ devuelve el rey a f1 y permite Cxd4+, un jaque a la descubierta que gana el peón de d4.",
        takeaway:"Calcula la posición después de aceptar el sacrificio. Aquí el alfil, el caballo y la torre ganan tiempos con jaques consecutivos, recuperan material y mantienen la ventaja hasta el final.",
        comments:["El alfil captura en c4 y da jaque por la diagonal que termina en f1.",
          "El rey va a g1. El caballo negro puede dar otro jaque y conservar la iniciativa.",
          "Desde e2, el caballo ataca g1. Las blancas tienen que sacar al rey del jaque.",
          "El rey vuelve a f1, en la diagonal que el caballo de e2 todavía bloquea.",
          "El caballo toma el peón de d4 y descubre el jaque del alfil de c4."]
      },
      variations:{
        34:{title:"Cambiar damas y evitar los jaques de la partida",
          intro:"Tras …Ae6, Byrne tomó la dama en b6. Con Dxc3, las blancas pueden buscar cambios y evitar la secuencia histórica de jaques.",
          comments:["La dama blanca captura el caballo de c3. La dama negra todavía puede tomar el alfil de c5.",
            "La dama negra entra en c5 y captura el alfil. Las blancas ya pueden cambiar las damas con el peón de d4.",
            "El peón recaptura y sale de la columna d. La dama blanca sigue expuesta en c3.",
            "El alfil de g7 recorre la diagonal larga y captura la dama, completando el cambio.",
            "El alfil blanco de e7 toma al de e6. El rey de f1 evita la red de mate de la partida, pero las negras mantienen sus piezas activas.",
            "La torre recaptura en e6 y sigue activa en la columna abierta. Compara las piezas restantes con las de la línea histórica tras …Axc4+."]}
      }
    }
  },
  "xadrez-classico-v1/reti-tartakower-1910":{
    en:{
      event:"Vienna, 1910",
      theme:"Attacking with double check",
      chapters:{
        0:[null,"The game begins with the Caro–Kann. Follow the opening of the d-file and watch how castling queenside can put the rook straight onto that file."],
        15:[null,"Castling queenside puts the rook on d1 and leaves the bishop on d2. The bishop still blocks its own rook, but the pieces are already lined up for a discovered check."],
        18:[null,"After taking the queen, Black’s king stands on d8, in line with White’s rook. Réti moves the bishop off d2 with check and opens the rook’s line on the same move."],
        21:[null,"In the game the king went to c7 and Bd8 was mate. The rook protects the bishop on d8. If the king had retreated to e8, Rd8 would have mated with support from the bishop on g5."]
      },
      exercise:{
        question:"Which move draws Black’s king onto your rook’s file?",
        feedback:"Qd8+ forces the capture on d8. Bg5+ is double check: the bishop attacks along the diagonal while the rook attacks along the d-file.",
        takeaway:"Look for hidden alignments. A piece that moves away with check can open another piece’s line and force the king to move."
      }
    },
    es:{
      event:"Viena, 1910",
      theme:"Ataque con jaque doble",
      chapters:{
        0:[null,"La partida comienza con la Caro–Kann. Sigue la apertura de la columna d y observa cómo el enroque largo puede colocar la torre directamente en esa columna."],
        15:[null,"El enroque largo coloca la torre en d1 y deja el alfil en d2. El alfil aún bloquea a su propia torre, pero las piezas ya están alineadas para un jaque a la descubierta."],
        18:[null,"Tras capturar la dama, el rey negro queda en d8, alineado con la torre blanca. Réti retira el alfil de d2 con jaque y, en la misma jugada, abre la línea de la torre."],
        21:[null,"En la partida, el rey fue a c7 y Ad8 fue mate. La torre protege al alfil en d8. Si el rey hubiera retrocedido a e8, Td8 habría dado mate con el apoyo del alfil de g5."]
      },
      exercise:{
        question:"¿Qué jugada atrae al rey negro a la columna de tu torre?",
        feedback:"Dd8+ fuerza la captura en d8. Ag5+ es jaque doble: el alfil ataca por la diagonal mientras la torre ataca por la columna d.",
        takeaway:"Busca alineaciones ocultas. Una pieza que se aparta dando jaque puede abrir la línea de otra y obligar al rey a moverse."
      }
    }
  },
  "capablanca-tartakower-1924":{
    en:{
      event:"New York, 1924 · Round 6",
      theme:"Endgames · Active king and passed pawns on two wings",
      notes:{
        0:"Capablanca, then world champion, faced Tartakower in round six at New York. The game opens with a fight for e4 and ends with a king crossing the board twice. Watch how the role of each piece changes as the exchanges unfold.",
        18:"The knight comes to e4, supported by the f5-pawn and the bishop on b7. Capablanca disrupts that coordination by exchanging on e7. After …Nxc3 and bxc3, White has doubled c-pawns, but the pawn on c3 supports d4.",
        36:"White brings the rook to e1 before playing e4. The pawn advance exchanges Black’s f-pawn and opens the file on which the heavy pieces will be traded. Black’s knight sits on a5, and Tartakower prepares the counterstrike …d5.",
        48:"After cxd5 and …exd5, White’s c4-pawn is gone. Black has targets on c3 and a4, but the black d5-pawn can become a target for White’s king. The queens come off next.",
        59:"The rook reaches h7. The exchanges on the h-file gave White an entry point, while Black’s rook found activity on c6. Compare the two fronts: White’s rook attacks the pawns on the seventh rank and Black’s rook puts pressure on c3.",
        68:"By recapturing on f5, Tartakower removes his own pawn from the g-file. White’s g5-pawn is now passed. The pawn on f5 still controls g4, which White’s king must go around. The c3-pawn is under attack. Would you defend it or improve your king?",
        71:"The check on c3 won a pawn but drove White’s king to h4. From there it can return through g5 once g6 clears that square. Black’s rook tries to keep the initiative by attacking f4.",
        77:"Capablanca reaches f6 despite being two pawns down. His king supports g6 and controls g7. The rook can give a protected check on g7 or cross the seventh rank to take on c7.",
        89:"The pawn reaches g7 with check. Even as White’s king moves away, the rook can protect the pawn along the seventh rank. While Black’s king guards against promotion, Capablanca captures on a7 and then on d5.",
        103:"Tartakower resigned after d6. The rook on c7 guards g7, and White’s king protects the d6-pawn. If Black’s rook turns toward the d-pawn, the g-pawn still ties down the king. Open the final variation to see why a side check and a rook capture still cannot stop promotion."
      },
      chapters:{
        0:["The fight for e4","Tartakower’s setup combines …f5 with the bishop on b7. White aims to dismantle the outpost on e4 and regain the initiative in the center. Notice the difference between gaining space and controlling a square with several pieces."],
        48:["From central tension to the endgame","Compare the pawn on c3, which helped support the center, with the same pawn after the exchanges: it is now a target for Black’s rook. White compensates by opening an entry point for the rook on the h-file."],
        68:["A route for the king","The arrows mark the king’s first steps around the wing. The f5-pawn stops the king from entering g4. The route through g3 and h4 lets the king come back through g5 once the pawn advances."],
        77:["The king supports the attack","The king on f6 supports the pawn and protects the rook’s entry square. Tartakower tries to keep his rook active with side checks. Follow the game until the advance to g7 restricts Black’s king."],
        103:["Two promotion threats","The g-pawn keeps Black’s king near g8 while the d-pawn advances with the help of White’s king. In the variation Black can still take the rook and the g-pawn, but by then the d-pawn has promoted with check."]
      },
      exercise:{
        question:"How do you start bringing the king toward the g5-pawn without going through g4?",
        comments:[
          "The king starts to go around g4. White’s rook stays active on h7.",
          "Black takes the first pawn. The check gives White’s king the next step on its route.",
          "On h4, the king waits for its own pawn to clear g5.",
          "The rook attacks f4 and threatens to capture it with check.",
          "The pawn clears g5 and moves closer to the seventh rank.",
          "Tartakower wins a second pawn. Black’s f5-pawn still controls g4, but it cannot stop the king coming through g5.",
          "The king reaches g5, attacks the rook on f4, and prepares to step onto f6.",
          "The rook moves out of attack. The f6-square remains open.",
          "The king protects g6 and g7. See how that allows the rook to change roles and begin taking pawns on the seventh rank."
        ],
        feedback:"Kg3 prepares Kh4. After g6, the king reaches g5 and f6. Compare this with retreating to f2, which takes it away from the passed pawn.",
        takeaway:"When calculating a rook ending, trace the routes of both kings. Check which checks the defending rook can give and whether they drive the king away from its destination or help it get there."
      },
      variations:{
        71:{
          title:"Create queenside counterplay",
          intro:"After 36.Kh4, compare putting pressure on f4 with preparing …b5. A new front on the queenside means White’s rook must also pay attention to the center pawns.",
          comments:[
            "With a6, Black supports a possible advance of the b6-pawn.",
            "The rook moves from h7 to d7 and attacks d5.",
            "Black’s rook puts pressure on f4 again. The queenside pawns can still advance later.",
            "White’s pawn moves closer to promotion and clears g5 for the king.",
            "Black takes on f4 with check, but the king already has a destination on the fifth rank.",
            "The king reaches g5 and attacks the rook.",
            "The rook moves away and seeks activity on the e-file.",
            "With White’s rook on d7 in this variation, White can take the d5-pawn. The white pawn on d4 is now passed as well."
          ]
        },
        103:{
          title:"Play on after the resignation",
          intro:"Tartakower resigned in this position. In this study continuation, Black gives a side check and tries to trade the rook for the pawn about to promote.",
          comments:[
            "The rook checks along the c-file. White’s king can move without abandoning the d6-pawn.",
            "The king protects d6 and prepares the pawn advance.",
            "Black’s only pawn starts its race. It is still four moves from promotion.",
            "White threatens to promote on the next move.",
            "Black removes the rook from the seventh rank. The g7-pawn is left unprotected.",
            "The pawn promotes with check. Black’s king must respond before it can save the rook.",
            "The king takes the g7-pawn, which has already served its purpose.",
            "The new queen takes the rook. Return to the position where Tartakower resigned and identify the two threats that forced Black to choose."
          ]
        }
      }
    },
    es:{
      event:"Nueva York, 1924 · 6.ª ronda",
      theme:"Finales · Rey activo y peones pasados en dos flancos",
      notes:{
        0:"Capablanca, entonces campeón mundial, se enfrentó a Tartakower en la sexta ronda de Nueva York. La partida empieza con una lucha por e4 y acaba con un rey que cruza el tablero dos veces. Observa cómo cambia la función de las piezas con cada cambio.",
        18:"El caballo llega a e4, apoyado por el peón de f5 y el alfil de b7. Capablanca deshace esa coordinación cambiando en e7. Tras …Cxc3 y bxc3, las blancas tienen peones doblados en la columna c, pero el peón de c3 sostiene d4.",
        36:"La torre blanca va a e1 antes de jugar e4. El avance cambia el peón negro de f5 y abre la columna por la que se cambiarán las piezas mayores. El caballo negro está en a5 y Tartakower prepara el contragolpe …d5.",
        48:"Tras cxd5 y …exd5, desaparece el peón blanco de c4. Las negras tienen objetivos en c3 y a4, pero el peón negro de d5 puede convertirse en un objetivo para el rey blanco. A continuación se cambian las damas.",
        59:"La torre llega a h7. Los cambios en la columna h dieron a las blancas una vía de entrada, mientras que la torre negra encontró actividad en c6. Compara los dos frentes: la torre blanca ataca los peones de la séptima fila y la negra presiona c3.",
        68:"Al recapturar en f5, Tartakower retira su propio peón de la columna g. El peón blanco de g5 queda pasado. El de f5 sigue controlando g4, una casilla que el rey blanco debe rodear. El peón de c3 está atacado. ¿Lo defenderías o mejorarías la posición del rey?",
        71:"El jaque en c3 ganó un peón, pero llevó al rey blanco a h4. Desde allí puede volver por g5 cuando g6 libere esa casilla. La torre negra intenta conservar la iniciativa atacando f4.",
        77:"Capablanca llega a f6 pese a tener dos peones de menos. Su rey sostiene g6 y controla g7. La torre puede dar un jaque protegido en g7 o cruzar la séptima fila para capturar en c7.",
        89:"El peón llega a g7 con jaque. Aunque el rey blanco se aleje, la torre puede proteger el peón a lo largo de la séptima fila. Mientras el rey negro vigila la promoción, Capablanca captura en a7 y después en d5.",
        103:"Tartakower abandonó tras d6. La torre de c7 protege g7 y el rey blanco protege el peón de d6. Si la torre negra se ocupa del peón d, el peón g sigue atando al rey. Abre la variante final para ver por qué un jaque lateral y la captura de una torre tampoco detienen la promoción."
      },
      chapters:{
        0:["La lucha por e4","El planteamiento de Tartakower combina …f5 con el alfil de b7. Las blancas quieren eliminar el puesto avanzado de e4 y recuperar la iniciativa en el centro. Observa la diferencia entre ganar espacio y controlar una casilla con varias piezas."],
        48:["De la tensión central al final","Compara el peón de c3, que ayudaba a sostener el centro, con el mismo peón después de los cambios: ahora es un objetivo para la torre negra. Las blancas compensan esa debilidad abriendo una vía de entrada para su torre por la columna h."],
        68:["Una ruta para el rey","Las flechas marcan los primeros pasos del rey por el flanco. El peón de f5 impide que entre en g4. La ruta por g3 y h4 le permite volver por g5 cuando avance el peón."],
        77:["El rey sostiene el ataque","El rey de f6 sostiene el peón y protege la casilla de entrada de la torre. Tartakower intenta mantener activa su torre con jaques laterales. Sigue la partida hasta que el avance a g7 restrinja al rey negro."],
        103:["Dos amenazas de promoción","El peón g obliga al rey negro a permanecer cerca de g8 mientras el peón d avanza con ayuda de su rey. En la variante, las negras todavía pueden capturar la torre y el peón de g, pero para entonces el peón de d ya ha promovido con jaque."]
      },
      exercise:{
        question:"¿Cómo empiezas a llevar el rey hacia el peón de g5 sin pasar por g4?",
        comments:[
          "El rey empieza a rodear g4. La torre blanca sigue activa en h7.",
          "Las negras capturan el primer peón. El jaque da al rey blanco el siguiente paso de su ruta.",
          "Desde h4, el rey espera a que su propio peón deje libre g5.",
          "La torre ataca f4 y amenaza con capturar allí dando jaque.",
          "El peón libera g5 y se acerca a la séptima fila.",
          "Tartakower gana un segundo peón. El peón negro de f5 sigue controlando g4, pero no puede impedir que el rey pase por g5.",
          "El rey llega a g5, ataca la torre de f4 y prepara el paso a f6.",
          "La torre se aparta del ataque. La casilla f6 sigue disponible.",
          "El rey protege g6 y g7. Observa cómo esa protección permite a la torre cambiar de función y empezar a capturar peones en la séptima."
        ],
        feedback:"Rg3 prepara Rh4. Tras g6, el rey llega a g5 y f6. Compáralo con retroceder a f2, que lo aleja del peón pasado.",
        takeaway:"Al calcular un final de torres, traza la ruta de ambos reyes. Comprueba qué jaques puede dar la torre defensora y si alejan al rey de su objetivo o lo ayudan a llegar."
      },
      variations:{
        71:{
          title:"Crear contrajuego en el flanco de dama",
          intro:"Tras 36.Rh4, compara la presión sobre f4 con la preparación de …b5. Abrir un frente en el flanco de dama obliga a la torre blanca a vigilar también los peones centrales.",
          comments:[
            "Con a6, las negras apoyan un posible avance del peón de b6.",
            "La torre cambia h7 por d7 y ataca d5.",
            "La torre negra vuelve a presionar f4. Los peones del flanco de dama aún pueden avanzar más adelante.",
            "El peón blanco se acerca a la promoción y deja g5 libre para el rey.",
            "Las negras capturan en f4 con jaque, pero el rey ya tiene destino en la quinta fila.",
            "El rey entra en g5 atacando la torre.",
            "La torre se aparta y busca actividad por la columna e.",
            "Con la torre blanca en d7 en esta variante, las blancas ya pueden capturar el peón de d5. El peón blanco de d4 también queda pasado."
          ]
        },
        103:{
          title:"Jugar más allá del abandono",
          intro:"Tartakower abandonó en esta posición. En esta continuación de estudio, las negras dan un jaque lateral e intentan cambiar la torre por el peón a punto de promover.",
          comments:[
            "La torre da jaque por la columna c. El rey blanco puede salir sin abandonar el peón de d6.",
            "El rey protege d6 y prepara el avance del peón.",
            "El único peón negro inicia su carrera. Aún le faltan cuatro avances para promover.",
            "Las blancas amenazan con promover en la siguiente jugada.",
            "Las negras eliminan la torre de la séptima fila. El peón de g7 queda desprotegido.",
            "La promoción da jaque. El rey negro debe responder antes de poder salvar su torre.",
            "El rey toma el peón de g7, que ya ha cumplido su función.",
            "La nueva dama captura la torre. Vuelve a la posición del abandono para identificar las dos amenazas que obligaron a las negras a elegir."
          ]
        }
      }
    }
  }
};
