/* SPDX-License-Identifier: AGPL-3.0-only */
// A move the rules do not allow is answered in words: what forbids it, never which move is good.
const REFUSAL_WAYS={
  p:["O peão anda para a frente, uma casa, ou duas no primeiro lance dele, e captura na diagonal.","The pawn moves forward one square, or two on its first move, and captures diagonally.","El peón avanza una casilla, o dos en su primera jugada, y captura en diagonal."],
  n:["O cavalo anda em L: duas casas para um lado e uma para o outro.","The knight moves in an L: two squares one way and one the other.","El caballo se mueve en L: dos casillas hacia un lado y una hacia el otro."],
  b:["O bispo só anda na diagonal.","The bishop only moves diagonally.","El alfil solo se mueve en diagonal."],
  r:["A torre só anda em linha reta, para a frente, para trás e para os lados.","The rook only moves in straight lines: forward, back and sideways.","La torre solo se mueve en línea recta: adelante, atrás y a los lados."],
  q:["A dama anda em linha reta ou na diagonal.","The queen moves in straight lines or diagonally.","La dama se mueve en línea recta o en diagonal."],
  k:["O rei anda uma casa por vez.","The king moves one square at a time.","El rey se mueve una casilla cada vez."]
};
// Where the piece could go if there were no king to look after.
function refusalReach(board,from) {
  const piece=board.get(from), [x,y]=pzXY(from);
  if (piece.type!=="p") return pzAttacks(board,from).filter(hit=>hit.piece?.color!==piece.color).map(hit=>hit.to);
  const step=piece.color==="w"?1:-1, one=pzSquare(x,y+step), two=y===(piece.color==="w"?1:6)?pzSquare(x,y+2*step):null, reach=[];
  if (one&&!board.get(one)) {reach.push(one);if (two&&!board.get(two)) reach.push(two);}
  return reach.concat(pzAttacks(board,from).filter(hit=>hit.piece&&hit.piece.color!==piece.color).map(hit=>hit.to));
}
/* `to` is null when the piece was only picked and has no legal move at all. Returns "" when there is nothing to say. */
function moveRefusal(position,from,to=null) {
  const board=new Chess(position.fen()), piece=board.get(from);
  if (!piece||piece.color!==board.turn()) return "";
  const legal=board.moves({square:from,verbose:true});
  if (to?legal.some(move=>move.to===to):legal.length) return "";
  const enemy=piece.color==="w"?"b":"w", king=pzKing(board,piece.color), reach=refusalReach(board,from), checkers=pzAttackers(board,king,enemy);
  const named=item=>pzAt(item.type,item.square), who=pzList(checkers.map(named));
  if (to) {
    const [x,y]=pzXY(from), [tx,ty]=pzXY(to);
    if (piece.type==="k"&&y===ty&&Math.abs(tx-x)===2&&x===4)
      return pzText("Agora não dá para rocar. Rei e torre não podem ter se mexido, o caminho tem de estar livre, e o rei não pode estar em xeque nem passar por casa atacada.",
        "You cannot castle now. King and rook must not have moved, the path must be free, and the king cannot be in check or cross an attacked square.",
        "Ahora no se puede enrocar. El rey y la torre no pueden haberse movido, el camino debe estar libre, y el rey no puede estar en jaque ni pasar por una casilla atacada.");
    if (!reach.includes(to)) {
      const straight=x===tx||y===ty, slope=Math.abs(tx-x)===Math.abs(ty-y), line=piece.type==="q"&&(straight||slope)||piece.type==="r"&&straight||piece.type==="b"&&slope;
      return line?pzText("Tem uma peça no caminho. Só o cavalo pula por cima das outras.","There is a piece in the way. Only the knight jumps over the others.","Hay una pieza en el camino. Solo el caballo salta por encima de las demás."):
        REFUSAL_WAYS[piece.type][pzLang()];
    }
    if (piece.type==="k") {
      const after=new Chess(position.fen());after.remove(from);after.remove(to);after.put(piece,to);
      const guards=pzAttackers(after,to,enemy);
      if (guards.length) return pzText("O rei não pode ir para "+to+": "+pzList(guards.map(named))+" "+(guards.length>1?"atacam":"ataca")+" essa casa.",
        "The king cannot go to "+to+": "+pzList(guards.map(named))+" "+(guards.length>1?"attack":"attacks")+" that square.",
        "El rey no puede ir a "+to+": "+pzList(guards.map(named))+" "+(guards.length>1?"atacan":"ataca")+" esa casilla.");
    }
  }
  if (checkers.length) return pzText("Seu rei está em xeque: "+who+" "+(checkers.length>1?"atacam":"ataca")+" o rei. Só vale um lance que acabe com o xeque.",
    "Your king is in check from "+who+". Only a move that ends the check is allowed.",
    "Tu rey está en jaque: "+who+" "+(checkers.length>1?"atacan":"ataca")+" al rey. Solo vale una jugada que termine con el jaque.");
  if (piece.type==="k") return pzText("O rei não tem casa segura agora: as vizinhas estão ocupadas ou atacadas.","The king has no safe square now: the ones around it are taken or attacked.","El rey no tiene casilla segura ahora: las vecinas están ocupadas o atacadas.");
  if (reach.length) {
    const open=new Chess(position.fen());open.remove(from);
    const pin=pzList(pzAttackers(open,king,enemy).map(named)), self=pzCap(pzAt(piece.type,from));
    return pzText(self+" não pode sair: está na frente do rei. Sem essa peça ali, "+pin+" daria xeque.",
      self+" cannot leave: it stands in front of the king. Without it there, "+pin+" would give check.",
      self+" no puede salir: está delante del rey. Sin esa pieza ahí, "+pin+" daría jaque.");
  }
  return pzCap(pzAt(piece.type,from))+pzText(" está sem saída agora: outras peças fecham o caminho."," has nowhere to go now: other pieces block the way."," no tiene salida ahora: otras piezas cierran el camino.");
}
/* The answer never covers the board: under it, over the player strip; beside it when the screen is short and wide; above it if there is no room.
   Nothing moves to make room, and it leaves with the next touch. It is about one position of one activity: when either changes,
   or the board leaves the screen, it goes too (draw, selectTab and openLearn ask). */
const refusalNote={
  timer:0, about:null, gone:()=>refusalNote.clear(),
  clear() {
    clearTimeout(this.timer);this.about=null;document.getElementById("moveRefusal")?.remove();
    removeEventListener("scroll",this.gone,true);removeEventListener("resize",this.gone);
  },
  keep() {if (this.about&&(this.about.token!==TK||this.about.tab!==tab||!boardOnScreen()||this.about.fen!==g.fen())) this.clear();},
  show(from,to=null) {
    this.clear();
    const text=moveRefusal(g,from,to), board=$("#board"), holder=board?.closest("#appMain");
    if (!text||!holder) return;
    const note=document.createElement("p");
    this.about={token:TK,tab,fen:g.fen()};
    note.id="moveRefusal"; note.setAttribute("role","status"); note.textContent=text;
    holder.append(note);
    const area=board.getBoundingClientRect(), nav=document.getElementById("appNav")?.getBoundingClientRect();
    const floor=nav&&nav.height&&nav.top>innerHeight/2&&nav.width>innerWidth/2?nav.top:innerHeight, gap=6;
    const put=(left,top,width)=>{
      Object.assign(note.style,{left:left+"px",top:top+"px",width:width+"px"});
      const at=note.getBoundingClientRect();          // a holder with its own frame shifts a fixed box
      if (Math.abs(at.left-left)>1||Math.abs(at.top-top)>1) Object.assign(note.style,{left:2*left-at.left+"px",top:2*top-at.top+"px"});
    };
    put(area.left,area.bottom+gap,area.width);
    const tall=note.offsetHeight, side=innerWidth-area.right-3*gap;
    if (area.bottom+gap+tall<=floor) note.dataset.place="below";
    else if (side>=220) {note.dataset.place="side";put(area.right+2*gap,Math.max(area.top,gap),Math.min(side,360));}
    else {note.dataset.place="above";put(area.left,Math.max(gap,area.top-gap-tall),area.width);}
    this.timer=setTimeout(()=>this.clear(),8000);
    addEventListener("scroll",this.gone,{capture:true,passive:true});addEventListener("resize",this.gone);
  }
};
