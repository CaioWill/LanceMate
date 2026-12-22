/* SPDX-License-Identifier: CC-BY-SA-4.0 */
const ENDGAME_MESSAGES={
  "Mate de dama e rei":["Queen and king checkmate","Mate con dama y rey"],
  "Use a dama para limitar o rei adversário. Aproxime seu rei para proteger as casas de fuga. Quando o rei adversário estiver no canto, deixe uma casa legal até estar pronto para dar mate. A dama sozinha pode afogar o rei.":
    ["Use the queen to restrict the opposing king. Bring your king closer to cover the escape squares. Once the opposing king is in the corner, leave it a legal move until you are ready to give mate. The queen alone can cause stalemate.",
      "Usa la dama para limitar al rey rival. Acerca tu rey para cubrir las casillas de escape. Cuando el rey rival esté en el rincón, déjale una jugada legal hasta que puedas dar mate. La dama sola puede ahogar al rey."],
  "Mate de torre e rei":["Rook and king checkmate","Mate con torre y rey"],
  "Corte uma fileira com a torre, traga o rei e empurre o adversário para a borda. O xeque decisivo ocorre quando seu rei cobre as casas de fuga da fileira seguinte.":
    ["Use the rook to cut off a rank, bring your king closer and drive the opposing king to the edge. Give the final check when your king covers the escape squares on the next rank.",
      "Corta una fila con la torre, acerca tu rey y empuja al rey rival hacia el borde. Da el jaque decisivo cuando tu rey cubra las casillas de escape de la fila contigua."],
  "Mate com dois bispos":["Two-bishop checkmate","Mate con dos alfiles"],
  "Os bispos controlam duas diagonais de cores diferentes. Aproxime seu rei para tirar casas de fuga e use os dois bispos para apertar o espaço em direção ao canto.":
    ["The bishops control diagonals of opposite colors. Bring your king closer to take away escape squares and use both bishops to squeeze the opposing king toward a corner.",
      "Los alfiles controlan diagonales de distinto color. Acerca tu rey para quitar casillas de escape y usa ambos alfiles para arrinconar al rey rival."],
  "Mate com bispo e cavalo":["Bishop and knight checkmate","Mate con alfil y caballo"],
  "Conduza o rei adversário a um canto da cor do bispo. O bispo de d3 se move pelas casas claras, como a8 e h1. Use o cavalo para controlar casas escuras e guiar o rei até um desses cantos.":
    ["Drive the opposing king to a corner that matches the bishop’s color. The bishop on d3 moves on light squares such as a8 and h1. Use the knight to cover dark squares and guide the king toward one of those corners.",
      "Conduce al rey rival a un rincón del color del alfil. El alfil de d3 se mueve por casillas claras, como a8 y h1. Usa el caballo para controlar las casillas oscuras y guiar al rey hacia uno de esos rincones."],
  "Bispo e cavalo · O mate no canto":["Bishop and knight · Mate in the corner","Alfil y caballo · Mate en el rincón"],
  "Dê mate em dois. O rei preto está em a1, um canto escuro. Dê xeque com o bispo e observe para onde o rei ainda pode fugir.":
    ["Mate in two. Black’s king is on a1, a dark corner square. Check with the bishop and see where the king can still escape.",
      "Da mate en dos. El rey negro está en a1, un rincón oscuro. Da jaque con el alfil y observa a dónde puede escapar el rey."],
  "O bispo cobre a1 e a3. Seu rei cobre b1, b2 e b3. Encontre um xeque de cavalo contra o rei em a2.":
    ["The bishop covers a1 and a3. Your king covers b1, b2 and b3. Find a knight check against the king on a2.",
      "El alfil cubre a1 y a3. Tu rey cubre b1, b2 y b3. Encuentra un jaque de caballo contra el rey de a2."],
  "Cb4 é mate. O cavalo dá xeque e as fugas continuam cobertas pelo bispo e pelo rei.":
    ["Nb4 is mate. The knight gives check while the bishop and king keep the escape squares covered.",
      "Cb4 es mate. El caballo da jaque y el alfil y el rey siguen cubriendo las casillas de escape."],
  "Cc1 também é mate. O cavalo ataca a2 a partir de c1, e as fugas continuam cobertas pelo bispo e pelo rei.":
    ["Nc1 is also mate. The knight attacks a2 from c1, while the bishop and king still cover the escape squares.",
      "Cc1 también es mate. El caballo ataca a2 desde c1, y el alfil y el rey siguen cubriendo las casillas de escape."],
  "Final de torres · A ponte":["Rook ending · Building a bridge","Final de torres · La construcción del puente"],
  "Seu rei ocupa a casa de promoção e a torre adversária pode dar xeques laterais. Afaste o rei preto com Td1+, prepare a torre para interpor-se aos xeques e, só então, tire seu rei de b8. Procure construir a ponte na quarta fileira.":
    ["Your king occupies the promotion square and the opposing rook can check from the side. Drive Black’s king away with Rd1+, prepare your rook to block the checks, then bring your king out of b8. Aim to build the bridge on the fourth rank.",
      "Tu rey ocupa la casilla de coronación y la torre rival puede dar jaques laterales. Aleja al rey negro con Td1+, prepara tu torre para interponerla a los jaques y luego saca tu rey de b8. Intenta construir el puente en la cuarta fila."],
  "Final de torres · Defesa de Philidor":["Rook ending · Philidor defense","Final de torres · Defensa de Philidor"],
  "Você defende com as pretas. Nesta posição, já é possível preparar xeques por trás com …Ta1, embora o peão ainda esteja em e5. A lição do currículo compara essa ideia com a espera na sexta fileira.":
    ["You defend as Black. In this position …Ra1 already prepares checks from behind, even with the pawn still on e5. The curriculum lesson compares this idea with waiting on the sixth rank.",
      "Defiendes con negras. En esta posición …Ta1 ya prepara jaques por detrás, aunque el peón siga en e5. La lección del currículo compara esta idea con la espera en la sexta fila."],
  "O rei branco entrou em f6. Dê xeque por trás, na coluna f.":
    ["White’s king has reached f6. Give check from behind on the f-file.",
      "El rey blanco ha entrado en f6. Da jaque por detrás en la columna f."],
  "A torre branca ainda ameaça na sétima fileira. Preserve o empate levando o rei preto a f8.":
    ["White’s rook still threatens along the seventh rank. Preserve the draw by moving Black’s king to f8.",
      "La torre blanca aún amenaza por la séptima fila. Mantén las tablas llevando el rey negro a f8."],
  "Sequência concluída em posição de empate com defesa correta. Antes do avanço do peão, a torre corta o rei. Depois do avanço, a distância permite xeques por trás. A retirada do rei a f8 funciona nesta posição concreta.":
    ["You completed the defense in a position that is drawn with correct play. Before the pawn advances, the rook cuts off the king. Once the pawn advances, the distance allows checks from behind. Retreating with the king to f8 works in this particular position.",
      "Has completado la defensa en una posición de tablas con juego correcto. Antes del avance del peón, la torre corta el paso al rey. Después del avance, la distancia permite dar jaques por detrás. La retirada del rey a f8 funciona en esta posición concreta."],
  "Oposição e promoção":["Opposition and promotion","Oposición y coronación"],
  "Quando os reis ficam na mesma coluna com uma casa entre eles, quem tem a vez precisa ceder espaço ou evitar o confronto. Encontre as casas de avanço para o rei antes de empurrar o peão.":
    ["When the kings stand on the same file with one square between them, the side to move must yield ground or avoid the confrontation. Find the squares your king can advance to before pushing the pawn.",
      "Cuando los reyes están en la misma columna con una casilla entre ellos, el bando al que le toca jugar debe ceder terreno o evitar el enfrentamiento. Encuentra las casillas de avance del rey antes de empujar el peón."],
  "Bispo e peão de torre · Defesa do canto":["Bishop and rook pawn · Defending the corner","Alfil y peón de torre · Defensa del rincón"],
  "Você defende com as pretas. O peão branco quer promover em h8, uma casa escura. O bispo branco está em uma casa clara. Leve seu rei ao canto que o bispo não pode atacar.":
    ["You defend as Black. White’s pawn aims to promote on h8, a dark square. White’s bishop is on a light square. Bring your king to the corner the bishop cannot attack.",
      "Defiendes con negras. El peón blanco quiere coronar en h8, una casilla oscura. El alfil blanco está en una casilla clara. Lleva tu rey al rincón que el alfil no puede atacar."],
  "O rei branco se aproximou para proteger h7. Encontre a única casa legal para o rei preto.":
    ["White’s king has come closer to protect h7. Find Black’s only legal king move.",
      "El rey blanco se ha acercado para proteger h7. Encuentra la única jugada legal del rey negro."],
  "O peão deu xeque ao subir para h7. Volte para a casa de promoção.":
    ["The pawn gave check by advancing to h7. Return to the promotion square.",
      "El peón ha dado jaque al avanzar a h7. Vuelve a la casilla de coronación."],
  "Defesa concluída. O rei preto ocupa h8 e o bispo não consegue expulsá-lo. Se as brancas fecharem as últimas fugas com Rh6, a posição fica afogada. Se retirarem a proteção de h7, o rei preto pode capturar o peão.":
    ["Defense complete. Black’s king occupies h8 and the bishop cannot drive it out. If White closes the last escape squares with Kh6, Black is stalemated. If White stops protecting h7, Black’s king can take the pawn.",
      "Defensa completada. El rey negro ocupa h8 y el alfil no puede expulsarlo. Si las blancas cierran las últimas casillas de escape con Rh6, el rey negro queda ahogado. Si dejan de proteger h7, el rey negro puede capturar el peón."],
  "Bispos de cores opostas · Bloqueio":["Opposite-colored bishops · Blockade","Alfiles de distinto color · Bloqueo"],
  "Defenda com as pretas. Leve seu bispo a uma casa de onde ele controle e7, a casa escura que o peão precisa atravessar para promover.":
    ["Defend as Black. Move your bishop to a square from which it controls e7, the dark square the pawn must pass through to promote.",
      "Defiende con negras. Lleva tu alfil a una casilla desde la que controle e7, la casilla oscura por la que debe pasar el peón para coronar."],
  "O peão avançou com xeque. De b4, seu bispo alcança e7 pela diagonal b4–c5–d6–e7.":
    ["The pawn advanced with check. From b4, your bishop reaches e7 along the b4–c5–d6–e7 diagonal.",
      "El peón ha avanzado con jaque. Desde b4, tu alfil alcanza e7 por la diagonal b4–c5–d6–e7."],
  "A captura elimina o último peão e mantém o empate teórico. Aqui o bispo branco, de casas claras, não pode disputar e7.":
    ["The capture removes the last pawn and keeps the theoretical draw. White’s light-squared bishop cannot contest e7.",
      "La captura elimina el último peón y mantiene las tablas teóricas. El alfil blanco, de casillas claras, no puede disputar e7."],
  "Cavalo contra peão · Sacrifício para empatar":["Knight against pawn · Sacrificing for a draw","Caballo contra peón · Sacrificio para hacer tablas"],
  "Defenda com as pretas. O peão de a7 ameaça promover e o rei branco pode tomar seu cavalo. Encontre a jogada que encerra o perigo imediatamente.":
    ["Defend as Black. The a7-pawn threatens to promote and White’s king can take your knight. Find the move that ends the danger immediately.",
      "Defiende con negras. El peón de a7 amenaza con coronar y el rey blanco puede capturar tu caballo. Encuentra la jugada que elimina el peligro de inmediato."],
  "Empate por material insuficiente. Sem o peão, ficaram apenas dois reis e um cavalo. Antes de tentar salvar uma peça, confira se entregá-la elimina o último recurso de vitória do adversário.":
    ["Draw by insufficient material. Without the pawn, only two kings and a knight remain. Before trying to save a piece, check whether giving it up removes your opponent’s last winning resource.",
      "Tablas por material insuficiente. Sin el peón solo quedan dos reyes y un caballo. Antes de intentar salvar una pieza, comprueba si entregarla elimina el último recurso de victoria del rival."],
  "Se o jogador da vez não tem nenhum lance legal e seu rei não está em xeque, a partida é empatada. Teste como a dama pode limitar casas sem deixar o rei adversário sem jogada.":
    ["If the side to move has no legal move and its king is not in check, the game is drawn. Try using the queen to restrict squares while leaving the opposing king a legal move.",
      "Si el bando al que le toca jugar no tiene ninguna jugada legal y su rey no está en jaque, la partida acaba en tablas. Prueba a limitar las casillas con la dama y deja una jugada legal al rey rival."],
  "Oposição":["Opposition","Oposición"],
  "Na oposição direta, uma casa separa os reis em uma fileira ou coluna. É um recurso dos finais de peão. A utilidade depende das casas disponíveis e de quem deve jogar.":
    ["In direct opposition the kings face each other on a rank or file with one square between them. This is a pawn-ending technique whose effect depends on the available squares and the side to move.",
      "En la oposición directa, los reyes se enfrentan en una fila o columna con una casilla entre ellos. Es un recurso de los finales de peones que depende de las casillas disponibles y del turno."],
  "Interposição":["Interposition","Interposición"],
  "Interpor uma peça entre o rei e a peça que dá xeque funciona contra damas, torres e bispos. No final de Lucena, a torre pode interromper a sequência de xeques e proteger o peão passado.":
    ["A piece can block a check from a queen, rook or bishop by moving between the attacker and the king. In the Lucena position, the rook can interrupt the checks and protect the passed pawn.",
      "Una pieza puede bloquear el jaque de una dama, una torre o un alfil si se interpone entre el atacante y el rey. En la posición de Lucena, la torre puede cortar la serie de jaques y proteger el peón pasado."],
  "Um peão é passado quando não há peões inimigos na sua coluna nem nas colunas adjacentes que possam impedi-lo de avançar. Peças e reis ainda podem bloqueá-lo.":
    ["A pawn is passed when no enemy pawn on its own file or either neighboring file can stop its advance. Other pieces and kings can still block it.",
      "Un peón está pasado cuando ningún peón rival de su columna o de las columnas vecinas puede frenar su avance. Las demás piezas y los reyes todavía pueden bloquearlo."],
  "Peças coordenadas retiram as casas de fuga. O xeque-mate exige que o rei esteja em xeque e que captura, bloqueio e fuga sejam impossíveis.":
    ["Coordinated pieces cover the escape squares. For checkmate, the king must be in check with no way to capture the attacker, block the check or escape.",
      "Las piezas coordinadas cubren las casillas de escape. Para que haya jaque mate, el rey debe estar en jaque sin posibilidad de capturar al atacante, bloquear el jaque ni escapar."],
  "Bispo da cor errada":["Wrong-colored bishop","Alfil del color equivocado"],
  "Num final de rei, bispo e peão de torre contra rei, o defensor pode empatar se alcançar o canto de promoção de cor oposta à do bispo. Observe como o peão e os reis limitam as fugas.":
    ["With king, bishop and rook pawn against king, the defender can draw by reaching the promotion corner when it is the opposite color to the bishop’s squares. Watch how the pawn and kings restrict the escape squares.",
      "En un final de rey, alfil y peón de torre contra rey, el defensor puede hacer tablas si alcanza el rincón de coronación cuando es del color opuesto al del alfil rival. Observa cómo el peón y los reyes limitan las casillas de escape."],
  "Xeques por trás":["Checks from behind","Jaques por detrás"],
  "Em finais de torre, dê xeque por trás quando houver distância e o peão limitar o movimento do rei adversário. Na defesa de Philidor, a torre muda de função depois do avanço do peão.":
    ["In rook endings, check from behind when there is room and the pawn restricts the opposing king. In the Philidor defense, the rook changes roles after the pawn advances.",
      "En los finales de torre, da jaques por detrás cuando haya distancia y el peón limite el movimiento del rey rival. En la defensa de Philidor, la torre cambia de función tras el avance del peón."],
  "Bispos de cores opostas":["Opposite-colored bishops","Alfiles de distinto color"],
  "Cada bispo atua em casas de uma só cor. O defensor pode bloquear um peão passado na cor do próprio bispo, se o rei e os demais peões do adversário não conseguirem romper o bloqueio.":
    ["Each bishop moves on squares of a single color. The defender can blockade a passed pawn on a square of their bishop’s color if the opposing king and remaining pawns cannot break the blockade.",
      "Cada alfil se mueve por casillas de un solo color. El defensor puede bloquear un peón pasado en una casilla del color de su alfil si el rey y los demás peones rivales no pueden romper el bloqueo."],
  "Se nenhuma sequência de lances legais pode levar a xeque-mate, a posição está morta e termina empatada. Rei e cavalo contra rei é um exemplo.":
    ["If no sequence of legal moves can lead to checkmate, the position is dead and the game is drawn. King and knight against king is an example.",
      "Si ninguna secuencia de jugadas legales puede llevar a jaque mate, la posición está muerta y la partida acaba en tablas. Rey y caballo contra rey es un ejemplo."]
};
