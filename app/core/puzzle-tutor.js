/* SPDX-License-Identifier: AGPL-3.0-only */
// Explains a puzzle from its own position: what a wrong move allows and why the solution works.
// Every sentence names pieces and squares found by the rules or by the local Stockfish line.
const pzText=(pt,en,es)=>uiLanguage==="en"?en:uiLanguage==="es"?es:pt;
const PZ_PIECES={
  p:["o peão","the pawn","el peón"],n:["o cavalo","the knight","el caballo"],b:["o bispo","the bishop","el alfil"],
  r:["a torre","the rook","la torre"],q:["a dama","the queen","la dama"],k:["o rei","the king","el rey"]
};
const PZ_VALUE={p:1,n:3,b:3,r:5,q:9,k:100};
const pzLang=()=>uiLanguage==="en"?1:uiLanguage==="es"?2:0;
const pzPiece=type=>PZ_PIECES[type][pzLang()];
const pzAt=(type,square)=>pzPiece(type)+pzText(" de "," on "," de ")+square;
const pzCap=text=>text[0].toUpperCase()+text.slice(1);
// Portuguese and Spanish contract the article after "de" and "a".
const pzOf=text=>uiLanguage==="en"?"of "+text:uiLanguage==="es"?(text.startsWith("el ")?"del "+text.slice(3):"de "+text):
  text.replace(/^o /,"do ").replace(/^a /,"da ");
const pzList=items=>items.length<2?items.join(""):items.slice(0,-1).join(", ")+pzText(" e "," and "," y ")+items.at(-1);
const pzSan=san=>localizedNotation(san);
const pzXY=square=>[square.charCodeAt(0)-97,Number(square[1])-1];
const pzSquare=(x,y)=>x>=0&&x<8&&y>=0&&y<8?String.fromCharCode(97+x)+(y+1):null;
const PZ_LINES={b:[[1,1],[1,-1],[-1,1],[-1,-1]],r:[[1,0],[-1,0],[0,1],[0,-1]]};
PZ_LINES.q=[...PZ_LINES.b,...PZ_LINES.r];
const PZ_STEPS={n:[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],k:PZ_LINES.q};

// Squares attacked by the piece on `square`. `through` keeps going past the first piece.
function pzAttacks(board,square,through=false) {
  const piece=board.get(square), [x,y]=pzXY(square), found=[];
  if (!piece) return found;
  if (piece.type==="p") {
    const step=piece.color==="w"?1:-1;
    return [pzSquare(x-1,y+step),pzSquare(x+1,y+step)].filter(Boolean).map(to=>({to,piece:board.get(to),behind:null}));
  }
  if (PZ_STEPS[piece.type]) return PZ_STEPS[piece.type].map(([dx,dy])=>pzSquare(x+dx,y+dy)).filter(Boolean).map(to=>({to,piece:board.get(to),behind:null}));
  for (const [dx,dy] of PZ_LINES[piece.type]) for (let n=1,front=null;n<8;n++) {
    const to=pzSquare(x+dx*n,y+dy*n);
    if (!to) break;
    const target=board.get(to);
    found.push({to,piece:target,behind:front});
    if (target) {if (!through||front) break;front={square:to,piece:target};}
  }
  return found;
}
function pzPieces(board,color) {
  const list=[];
  for (let y=0;y<8;y++) for (let x=0;x<8;x++) {
    const square=pzSquare(x,y), piece=board.get(square);
    if (piece&&(!color||piece.color===color)) list.push({square,...piece});
  }
  return list;
}
const pzAttackers=(board,square,color)=>pzPieces(board,color).filter(item=>pzAttacks(board,item.square).some(hit=>hit.to===square));
const pzKing=(board,color)=>pzPieces(board,color).find(item=>item.type==="k").square;

function pzMateReason(board) {
  const loser=board.turn(), winner=loser==="w"?"b":"w", king=pzKing(board,loser), [x,y]=pzXY(king);
  const checkers=pzAttackers(board,king,winner), own=[], covered=[];
  for (const [dx,dy] of PZ_STEPS.k) {
    const square=pzSquare(x+dx,y+dy);
    if (!square) continue;
    if (board.get(square)?.color===loser) own.push(square); else covered.push(square);
  }
  if (!checkers.length) return "";
  const checker=checkers[0], [cx,cy]=pzXY(checker.square), close=Math.max(Math.abs(cx-x),Math.abs(cy-y))===1;
  const guard=close?pzAttackers(board,checker.square,winner)[0]:null;
  for (const item of checkers) if (covered.includes(item.square)) covered.splice(covered.indexOf(item.square),1);
  const parts=[checkers.length>1?
    pzText("O rei em "+king+" recebe dois xeques ao mesmo tempo, então só poderia andar.","The king on "+king+" is in check from two pieces, so it could only move.","El rey en "+king+" recibe dos jaques a la vez, así que solo podría moverse."):
    guard?pzText(pzCap(pzAt(checker.type,checker.square))+" dá mate de perto e o rei não pode capturar: "+pzAt(guard.type,guard.square)+" protege a casa.",
      pzCap(pzAt(checker.type,checker.square))+" mates at close range and the king cannot take: "+pzAt(guard.type,guard.square)+" guards that square.",
      pzCap(pzAt(checker.type,checker.square))+" da mate de cerca y el rey no puede capturar: "+pzAt(guard.type,guard.square)+" protege la casilla."):
    pzText(pzCap(pzAt(checker.type,checker.square))+" dá mate no rei de "+king+".",pzCap(pzAt(checker.type,checker.square))+" mates the king on "+king+".",pzCap(pzAt(checker.type,checker.square))+" da mate al rey de "+king+".")];
  if (own.length>=2) parts.push(own.length>=covered.length+1?
    pzText("As próprias peças em "+pzList(own)+" fecharam a saída.","Its own pieces on "+pzList(own)+" blocked the way out.","Sus propias piezas en "+pzList(own)+" cerraron la salida."):
    pzText("Parte da fuga estava ocupada pelas próprias peças ("+pzList(own)+") e o resto está sob ataque.","Part of the escape was taken by its own pieces ("+pzList(own)+") and the rest is under attack.","Parte de la huida estaba ocupada por sus propias piezas ("+pzList(own)+") y el resto está bajo ataque."));
  else if (covered.length===1) parts.push(pzText("A última casa de fuga, "+covered[0]+", também está sob ataque.","The last escape square, "+covered[0]+", is covered too.","La última casilla de huida, "+covered[0]+", también está bajo ataque."));
  else if (covered.length) parts.push(pzText("As casas de fuga "+pzList(covered.slice(0,4))+" também estão sob ataque.","The escape squares "+pzList(covered.slice(0,4))+" are covered too.","Las casillas de huida "+pzList(covered.slice(0,4))+" también están bajo ataque."));
  return parts.join(" ");
}

// Facts found while replaying the line. Each one returns a sentence or "".
function pzFork(before,after,move,answer) {
  if (answer?.to===move.to) return "";
  const enemy=move.color==="w"?"b":"w", type=move.promotion??move.piece;
  const hits=pzAttacks(after,move.to).filter(hit=>hit.piece?.color===enemy&&
    (hit.piece.type==="k"||PZ_VALUE[hit.piece.type]>PZ_VALUE[type]||hit.piece.type!=="p"&&!pzAttackers(after,hit.to,enemy).length))
    .sort((a,b)=>PZ_VALUE[b.piece.type]-PZ_VALUE[a.piece.type]);
  if (hits.length<2) return "";
  const targets=pzList(hits.slice(0,3).map(hit=>pzAt(hit.piece.type,hit.to)));
  return hits[0].piece.type==="k"?
    pzText("De "+move.to+", "+pzPiece(type)+" ataca ao mesmo tempo "+targets+". Como é xeque, não dá tempo de salvar o outro alvo.",
      "From "+move.to+", "+pzPiece(type)+" attacks "+targets+" at the same time. It is check, so there is no time to save the other target.",
      "Desde "+move.to+", "+pzPiece(type)+" ataca a la vez "+targets+". Como es jaque, no hay tiempo de salvar el otro objetivo."):
    pzText(pzCap(pzPiece(type))+" chega a "+move.to+" e ataca "+targets+". O adversário só consegue salvar um.",
      pzCap(pzPiece(type))+" reaches "+move.to+" and attacks "+targets+". Only one of them can be saved.",
      pzCap(pzPiece(type))+" llega a "+move.to+" y ataca "+targets+". El rival solo puede salvar uno.");
}
function pzLineTheme(before,after,move,answer) {
  if (answer?.to===move.to) return null;
  const enemy=move.color==="w"?"b":"w";
  for (const item of pzPieces(after,move.color).filter(item=>PZ_LINES[item.type])) {
    for (const hit of pzAttacks(after,item.square,true)) {
      if (!hit.behind||!hit.piece||hit.piece.color!==enemy||hit.behind.piece.color!==enemy) continue;
      const front=PZ_VALUE[hit.behind.piece.type], back=PZ_VALUE[hit.piece.type];
      if (back>front&&back>=5&&front>=3&&(hit.piece.type==="k"||back>PZ_VALUE[item.type]))
        if (item.square===move.to||pzAttacks(before,hit.behind.square).some(guard=>guard.to===move.to)) return {kind:"pin",text:pzText(pzCap(pzAt(hit.behind.piece.type,hit.behind.square))+" está sem liberdade: se sair, "+pzAt(item.type,item.square)+" alcança "+pzAt(hit.piece.type,hit.to)+".",
          pzCap(pzAt(hit.behind.piece.type,hit.behind.square))+" is not free to leave: "+pzAt(item.type,item.square)+" would reach "+pzAt(hit.piece.type,hit.to)+".",
          pzCap(pzAt(hit.behind.piece.type,hit.behind.square))+" no puede salir: "+pzAt(item.type,item.square)+" alcanzaría "+pzAt(hit.piece.type,hit.to)+".")};
      if (item.square===move.to&&front>back&&front>=5&&back>=3)
        return {kind:"skewer",text:hit.behind.piece.type==="k"?pzText(
          "O rei de "+hit.behind.square+" é obrigado a sair da linha "+pzOf(pzAt(item.type,item.square))+", e atrás dele está "+pzAt(hit.piece.type,hit.to)+".",
          "The king on "+hit.behind.square+" has to step off the line "+pzOf(pzAt(item.type,item.square))+", and behind it stands "+pzAt(hit.piece.type,hit.to)+".",
          "El rey de "+hit.behind.square+" está obligado a salir de la línea "+pzOf(pzAt(item.type,item.square))+", y detrás está "+pzAt(hit.piece.type,hit.to)+"."):pzText(pzCap(pzAt(item.type,item.square))+" ataca "+pzAt(hit.behind.piece.type,hit.behind.square)+". Quando essa peça sai da linha, fica exposto o que estava atrás: "+pzAt(hit.piece.type,hit.to)+".",
          pzCap(pzAt(item.type,item.square))+" attacks "+pzAt(hit.behind.piece.type,hit.behind.square)+". When that piece leaves the line, what stood behind it is exposed: "+pzAt(hit.piece.type,hit.to)+".",
          pzCap(pzAt(item.type,item.square))+" ataca "+pzAt(hit.behind.piece.type,hit.behind.square)+". Cuando esa pieza sale de la línea, queda expuesto lo que había detrás: "+pzAt(hit.piece.type,hit.to)+".")};
    }
  }
  return null;
}
function pzDiscovered(before,after,move) {
  const enemy=move.color==="w"?"b":"w";
  for (const item of pzPieces(after,move.color).filter(item=>PZ_LINES[item.type]&&item.square!==move.to)) {
    const old=new Set(pzAttacks(before,item.square).map(hit=>hit.to));
    const hit=pzAttacks(after,item.square).find(hit=>hit.piece?.color===enemy&&PZ_VALUE[hit.piece.type]>=3&&!old.has(hit.to));
    if (hit) return pzText(pzCap(pzPiece(move.promotion??move.piece))+" sai de "+move.from+" e abre a linha "+pzOf(pzAt(item.type,item.square))+", que passa a atacar "+pzAt(hit.piece.type,hit.to)+". São duas ameaças num lance só.",
      pzCap(pzPiece(move.promotion??move.piece))+" leaves "+move.from+" and opens the line "+pzOf(pzAt(item.type,item.square))+", which now attacks "+pzAt(hit.piece.type,hit.to)+". One move, two threats.",
      pzCap(pzPiece(move.promotion??move.piece))+" sale de "+move.from+" y abre la línea "+pzOf(pzAt(item.type,item.square))+", que pasa a atacar "+pzAt(hit.piece.type,hit.to)+". Son dos amenazas en una jugada.");
  }
  return "";
}
// The reply takes a piece away from a square that the next move uses.
// The reply takes a piece away from a square that the next move uses.
const pzFeminine=type=>type==="r"||type==="q";
function pzDeflection(before,first,reply,next,offer) {
  if (!reply||!next||reply.to===next.to||next.piece==="k"||!(next.captured||next.promotion||/[+#]/.test(next.san))) return "";
  if (!pzAttacks(before,reply.from).some(hit=>hit.to===next.to)) return "";
  const after=new Chess(before.fen());after.move(first);
  // Only a check, a capture or an attack on the piece really forces it to leave.
  if (!first.san.includes("+")&&!offer&&!pzAttackers(after,reply.from,first.color).length) return "";
  const who=pzAt(reply.piece,reply.from), a=pzFeminine(reply.piece)?"a":"o";
  return offer?
    pzText("O lance em "+offer.to+" custa material, mas tira "+who+" da defesa de "+next.to+". Com a casa livre, vem "+pzSan(next.san)+".",
      "The move to "+offer.to+" costs material, but it pulls "+who+" away from "+next.to+". With that square free, "+pzSan(next.san)+" follows.",
      "La jugada en "+offer.to+" cuesta material, pero aparta "+who.replace(/^el /,"al ")+" de la defensa de "+next.to+". Con la casilla libre llega "+pzSan(next.san)+"."):
    pzText(pzCap(who)+" vigiava "+next.to+" e foi obrigad"+a+" a sair. Por isso "+pzSan(next.san)+" funciona.",
      pzCap(who)+" was guarding "+next.to+" and had to leave. That is why "+pzSan(next.san)+" works.",
      pzCap(who)+" vigilaba "+next.to+" y se vio obligad"+a+" a salir. Por eso "+pzSan(next.san)+" funciona.");
}
// A piece lands between an enemy defender and what it was protecting.
function pzInterference(before,after,move,later) {
  const enemy=move.color==="w"?"b":"w";
  for (const item of pzPieces(after,enemy).filter(item=>PZ_LINES[item.type]&&item.square!==move.to)) {
    const now=new Set(pzAttacks(after,item.square).map(hit=>hit.to));
    if (!now.has(move.to)) continue;
    const lost=pzAttacks(before,item.square).find(hit=>!now.has(hit.to)&&later.some(next=>next.to===hit.to));
    if (lost) return pzText("Em "+move.to+", "+pzPiece(move.piece)+" corta a linha entre "+pzAt(item.type,item.square)+" e "+lost.to+". Sem essa defesa, "+pzSan(later.find(next=>next.to===lost.to).san)+" passa a funcionar.",
      "On "+move.to+", "+pzPiece(move.piece)+" cuts the line between "+pzAt(item.type,item.square)+" and "+lost.to+". Without that defence, "+pzSan(later.find(next=>next.to===lost.to).san)+" works.",
      "En "+move.to+", "+pzPiece(move.piece)+" corta la línea entre "+pzAt(item.type,item.square)+" y "+lost.to+". Sin esa defensa, "+pzSan(later.find(next=>next.to===lost.to).san)+" funciona.");
  }
  return "";
}
function pzDefenderTaken(before,move,later) {
  if (!move.captured||move.flags.includes("e")) return "";
  const guarded=new Set(pzAttacks(before,move.to).map(hit=>hit.to)), next=later.find(item=>guarded.has(item.to)&&item.to!==move.to&&(item.captured||/[+#]/.test(item.san)));
  return next?pzText(pzCap(pzAt(move.captured,move.to))+" protegia "+next.to+". Depois que você captura esse defensor, "+pzSan(next.san)+" fica possível.",
    pzCap(pzAt(move.captured,move.to))+" was protecting "+next.to+". Once you take that defender, "+pzSan(next.san)+" becomes possible.",
    pzCap(pzAt(move.captured,move.to))+" protegía "+next.to+". Cuando capturas a ese defensor, "+pzSan(next.san)+" se hace posible."):"";
}
function pzClearance(before,after,move,later) {
  for (const next of later) {
    if (next.piece===move.piece&&next.from===move.to) continue;
    const between=pzAttacks(after,next.from).some(hit=>hit.to===next.to)&&!pzAttacks(before,next.from).some(hit=>hit.to===next.to);
    if (next.to!==move.from&&!(between&&before.get(next.from))) continue;
    return next.to===move.from?
      pzText(pzCap(pzPiece(move.piece))+" sai de "+move.from+" para deixar a casa livre. É ali que "+pzSan(next.san)+" decide.",pzCap(pzPiece(move.piece))+" leaves "+move.from+" to vacate the square. That is where "+pzSan(next.san)+" decides.",pzCap(pzPiece(move.piece))+" sale de "+move.from+" para dejar libre la casilla. Allí decide "+pzSan(next.san)+"."):
      pzText(pzCap(pzPiece(move.piece))+" de "+move.from+" estava no caminho. Quando sai, "+pzSan(next.san)+" passa pela linha aberta.",pzCap(pzPiece(move.piece))+" on "+move.from+" was in the way. Once it leaves, "+pzSan(next.san)+" uses the open line.",pzCap(pzPiece(move.piece))+" de "+move.from+" estorbaba. Cuando sale, "+pzSan(next.san)+" aprovecha la línea abierta.");
  }
  return "";
}
// The last move wins a piece that has no safe square.
function pzTrapped(after,move) {
  const enemy=after.turn();
  if (after.in_check()) return "";
  const target=pzAttacks(after,move.to).filter(hit=>hit.piece?.color===enemy&&hit.piece.type!=="k"&&hit.piece.type!=="p"&&
    (PZ_VALUE[hit.piece.type]>PZ_VALUE[move.piece]||!pzAttackers(after,hit.to,enemy).length)).sort((a,b)=>PZ_VALUE[b.piece.type]-PZ_VALUE[a.piece.type])[0];
  if (!target) return "";
  const escapes=after.moves({square:target.to,verbose:true}).some(item=>{
    if (item.captured&&PZ_VALUE[item.captured]>=PZ_VALUE[item.piece]) return true;
    after.move(item);const safe=!pzAttackers(after,item.to,move.color).length;after.undo();return safe;
  });
  const who=pzAt(target.piece.type,target.to), it=pzFeminine(target.piece.type);
  return escapes?"":pzText(pzCap(pzSan(move.san))+" ataca "+who+", e "+(it?"ela":"ele")+" não tem casa segura para fugir.",pzSan(move.san)+" attacks "+who+", which has no safe square.",pzSan(move.san)+" ataca "+who+", que no tiene casilla segura para huir.");
}
function pzGain(first,last,color) {
  const count=(board,side)=>pzPieces(board,side).reduce((sum,item)=>sum+(item.type==="k"?0:PZ_VALUE[item.type]),0), enemy=color==="w"?"b":"w";
  return (count(last,color)-count(last,enemy))-(count(first,color)-count(first,enemy));
}
// One or two sentences about the line that was played.
function puzzleIdea(fen,sans,themes="") {
  const board=new Chess(fen), color=board.turn(), steps=[];
  for (const san of sans) {
    const before=new Chess(board.fen()), move=board.move(san);
    if (!move) return "";
    steps.push({move,before,after:new Chess(board.fen())});
  }
  const mine=steps.filter(({move})=>move.color===color), first=steps[0], last=steps.at(-1), has=id=>themes.includes(PUZZLE_THEME_LETTER[id]);
  const mate=board.in_checkmate(), gain=pzGain(new Chess(fen),board,color), out=[];
  const reply=steps[1]?.move, next=steps[2]?.move, offered=reply?.captured&&reply.to===first.move.to&&PZ_VALUE[first.move.piece]>=PZ_VALUE[first.move.captured??"p"]?first.move:null;
  const later=mine.slice(1).map(({move})=>move), checks=mine.every(({move})=>/[+#]/.test(move.san));
  const deflect=pzDeflection(first.before,first.move,reply,next,offered);
  const attract=!deflect&&offered&&reply.piece==="k"&&/[+#]/.test(next?.san??"")?(reply.to===offered.to?
    pzText("O rei é obrigado a capturar em "+offered.to+", e ali "+pzSan(next.san)+" o alcança. A entrega serviu para levá-lo a essa casa.","The king has to take on "+offered.to+", and there "+pzSan(next.san)+" reaches it. The offer was made to bring it to that square.","El rey está obligado a capturar en "+offered.to+", y allí "+pzSan(next.san)+" lo alcanza. La entrega sirvió para llevarlo a esa casilla."):
    pzText("A entrega em "+offered.to+" puxa o rei para "+reply.to+", onde "+pzSan(next.san)+" o alcança.","The offer on "+offered.to+" drags the king to "+reply.to+", where "+pzSan(next.san)+" reaches it.","La entrega en "+offered.to+" arrastra al rey a "+reply.to+", donde "+pzSan(next.san)+" lo alcanza.")):"";
  const find=test=>{for (const {move,before,after} of mine) {const text=test(before,after,move,steps[steps.findIndex(step=>step.move===move)+1]?.move);if (text) return text;}return "";};
  const blocks=pzInterference(first.before,first.after,first.move,later), opened=first.move.piece==="k"||first.move.captured?"":pzClearance(first.before,first.after,first.move,later);
  if (mate) {
    if (steps.length>1) out.push(deflect||attract||has("interference")&&blocks||has("clearance")&&opened||pzDefenderTaken(first.before,first.move,later)||(
      !first.move.san.includes("+")?pzText(pzSan(first.move.san)+" não dá xeque, mas prepara um mate que o adversário já não consegue evitar.",pzSan(first.move.san)+" is not check, but it prepares a mate that can no longer be stopped.",pzSan(first.move.san)+" no da jaque, pero prepara un mate que el rival ya no puede evitar."):
      checks&&fen.length%2?pzText(pzList(mine.map(({move})=>pzSan(move.san)))+": só xeques. Quem está em xeque não pode preparar nenhuma defesa.",pzList(mine.map(({move})=>pzSan(move.san)))+": nothing but checks. A side in check cannot prepare any defence.",pzList(mine.map(({move})=>pzSan(move.san)))+": solo jaques. Quien está en jaque no puede preparar ninguna defensa."):
      checks?pzText("São "+mine.length+" xeques seguidos, então o adversário nunca tem tempo de reorganizar a defesa.","That is "+mine.length+" checks in a row, so the opponent never gets time to reorganise.","Son "+mine.length+" jaques seguidos, así que el rival nunca tiene tiempo de reorganizar la defensa."):""));
    out.push(pzMateReason(board));
    return out.filter(Boolean).join(" ");
  }
  const taken=mine.filter(({move})=>move.captured).sort((a,b)=>PZ_VALUE[b.move.captured]-PZ_VALUE[a.move.captured])[0]?.move, start=first.move;
  const loose=()=>{
    if (!start.captured) return "";
    const target=start.flags.includes("e")?start.to[0]+start.from[1]:start.to, guarded=pzAttackers(first.before,target,color==="w"?"b":"w").length>0;
    return guarded?pzText(pzCap(pzPiece(start.captured))+" em "+target+" parecia defendid"+(pzFeminine(start.captured)?"a":"o")+". Conte as capturas até o fim: a troca favorece você.",pzCap(pzPiece(start.captured))+" on "+target+" looked protected. Count the captures to the end: the exchange favours you.",pzCap(pzPiece(start.captured))+" en "+target+" parecía defendid"+(pzFeminine(start.captured)?"a":"o")+". Cuenta las capturas hasta el final: el cambio te favorece."):
      pzText(pzCap(pzPiece(start.captured))+" em "+target+" estava sem nenhuma defesa.",pzCap(pzPiece(start.captured))+" on "+target+" had no defender at all.",pzCap(pzPiece(start.captured))+" en "+target+" no tenía ninguna defensa.");
  };
  const promote=()=>{
    const queen=mine.find(({move})=>move.promotion); if (!queen) return "";
    const pushes=mine.filter(({move})=>move.piece==="p"&&move.to[0]===queen.move.to[0]).length, safe=!pzAttackers(queen.after,queen.move.to,color==="w"?"b":"w").length;
    return pzText("O peão promove em "+queen.move.to+(pushes>1?" depois de "+pushes+" lances seus":"")+(safe?", e nenhuma peça adversária alcança essa casa.":". Mesmo que a peça nova seja capturada, a troca favorece você."),
      "The pawn promotes on "+queen.move.to+(pushes>1?" after "+pushes+" of your moves":"")+(safe?", and no enemy piece reaches that square.":". Even if the new piece is captured, the exchange favours you."),
      "El peón corona en "+queen.move.to+(pushes>1?" tras "+pushes+" jugadas tuyas":"")+(safe?", y ninguna pieza rival alcanza esa casilla.":". Aunque capturen la pieza nueva, el cambio te favorece."));
  };
  const lastReply=steps.filter(({move})=>move.color!==color).at(-1)?.move;
  const order=[
    [has("doubleCheck"),()=>find((b,a,m)=>pzAttackers(a,pzKing(a,a.turn()),m.color).length>1?pzText("Com "+pzSan(m.san)+" o rei recebe dois xeques. Não adianta capturar nem bloquear um deles: ele precisa andar.","After "+pzSan(m.san)+" the king is in check twice. Capturing or blocking one is not enough: it has to move.","Tras "+pzSan(m.san)+" el rey recibe dos jaques. No sirve capturar ni tapar uno: tiene que moverse."):"")],
    [has("interference"),()=>blocks],
    [has("capturingDefender"),()=>pzDefenderTaken(first.before,first.move,later)],
    [has("clearance"),()=>opened],
    [has("deflection")||has("attraction")||has("sacrifice"),()=>deflect||attract],
    [has("hangingPiece"),loose],
    [has("fork"),()=>find(pzFork)],
    [has("discoveredAttack")||has("clearance"),()=>find(pzDiscovered)],
    [has("skewer")||has("pin")||has("xRayAttack"),()=>find((b,a,m,r)=>pzLineTheme(b,a,m,r)?.text)],
    [has("trappedPiece"),()=>pzTrapped(last.after,last.move)||find((b,a,m)=>pzTrapped(a,m))],
    [has("promotion"),promote],
    [has("zugzwang")&&lastReply,()=>pzText("O adversário fica sem lance útil. Se pudesse passar, passaria; como precisa jogar, "+pzSan(lastReply.san)+" abre o caminho para "+pzSan(last.move.san)+".","The opponent runs out of useful moves. They would pass if they could; forced to play, "+pzSan(lastReply.san)+" lets in "+pzSan(last.move.san)+".","El rival se queda sin jugadas útiles. Si pudiera pasar, pasaría; como debe jugar, "+pzSan(lastReply.san)+" abre el camino a "+pzSan(last.move.san)+".")],
    [true,()=>promote()||pzDefenderTaken(first.before,first.move,later)||deflect||attract||find(pzFork)||find(pzDiscovered)||find((b,a,m,r)=>pzLineTheme(b,a,m,r)?.text)||pzTrapped(last.after,last.move)]
  ];
  for (const [use,make] of order) if (use) {const text=make();if (text) {out.push(text);break;}}
  if (!out.length) out.push(taken&&taken!==start?
    pzText(start.san.includes("+")?pzSan(start.san)+" obriga o adversário a responder e, em seguida, "+pzSan(taken.san)+" leva "+pzPiece(taken.captured)+" em "+taken.to+".":
        "Contra "+pzSan(reply.san)+", a resposta é "+pzSan(taken.san)+", que leva "+pzPiece(taken.captured)+" em "+taken.to+". "+pzSan(start.san)+" já contava com isso.",
      start.san.includes("+")?pzSan(start.san)+" forces a reply, and then "+pzSan(taken.san)+" takes "+pzPiece(taken.captured)+" on "+taken.to+".":
        "Against "+pzSan(reply.san)+", the answer is "+pzSan(taken.san)+", taking "+pzPiece(taken.captured)+" on "+taken.to+". "+pzSan(start.san)+" had already planned for it.",
      start.san.includes("+")?pzSan(start.san)+" obliga al rival a responder y luego "+pzSan(taken.san)+" captura "+pzPiece(taken.captured)+" en "+taken.to+".":
        "Contra "+pzSan(reply.san)+", la respuesta es "+pzSan(taken.san)+", que captura "+pzPiece(taken.captured)+" en "+taken.to+". "+pzSan(start.san)+" ya contaba con eso."):
    loose()||pzText("Aqui só "+pzSan(start.san)+" conserva o resultado."+(reply&&next?" Contra "+pzSan(reply.san)+", continue com "+pzSan(next.san)+".":"")+" Refaça a conta com outro lance e veja o que o adversário ganha.",
      "Here only "+pzSan(start.san)+" keeps the result."+(reply&&next?" Against "+pzSan(reply.san)+", carry on with "+pzSan(next.san)+".":"")+" Try the count again with another move and see what the opponent gains.",
      "Aquí solo "+pzSan(start.san)+" conserva el resultado."+(reply&&next?" Contra "+pzSan(reply.san)+", sigue con "+pzSan(next.san)+".":"")+" Repite la cuenta con otra jugada y mira qué gana el rival."));
  if (gain>=1) out.push(gain>=8?pzText("No fim da sequência você ganhou uma vantagem decisiva de material.","By the end of the line you have a decisive material advantage.","Al final de la secuencia tienes una ventaja material decisiva."):
    pzText("Contando as trocas, o saldo é de +"+gain+(gain===1?" ponto.":" pontos."),"Counting the exchanges, you are up "+gain+(gain===1?" point.":" points."),"Contando los cambios, el saldo es de +"+gain+(gain===1?" punto.":" puntos.")));
  return out.join(" ");
}

// What the wrong move allows. Mate puzzles use the rules; the others use the engine's answer.
function puzzleMissedMate(board,move) {
  const said=pzSan(move.san);
  if (!board.in_check()) {
    const replies=board.moves({verbose:true}), away=replies.find(item=>item.piece==="k");
    return away?pzText(said+" não dá xeque, então o rei tem um lance para respirar e pode ir para "+away.to+".",said+" is not check, so the king gets a free move and can go to "+away.to+".",said+" no da jaque, así que el rey tiene un respiro y puede ir a "+away.to+"."):
      pzText(said+" não dá xeque. O adversário ganha um lance livre para se defender.",said+" is not check. The opponent gets a free move to defend.",said+" no da jaque. El rival gana una jugada libre para defenderse.");
  }
  const replies=board.moves({verbose:true}), take=replies.find(item=>item.to===move.to&&item.captured), run=replies.filter(item=>item.piece==="k"&&!item.captured), block=replies.find(item=>item.piece!=="k"&&item.to!==move.to);
  if (take) return pzText("Depois de "+said+", "+pzAt(take.piece,take.from)+" captura em "+move.to+" e o ataque acaba.","After "+said+", "+pzAt(take.piece,take.from)+" takes on "+move.to+" and the attack is over.","Tras "+said+", "+pzAt(take.piece,take.from)+" captura en "+move.to+" y el ataque termina.");
  if (run.length) return pzText("Depois de "+said+", o rei ainda escapa para "+pzList([...new Set(run.map(item=>item.to))].slice(0,3))+". Procure um xeque que cubra "+(run.length>1?"essas casas.":"essa casa."),
    "After "+said+", the king still escapes to "+pzList([...new Set(run.map(item=>item.to))].slice(0,3))+". Look for a check that covers "+(run.length>1?"those squares.":"that square."),
    "Tras "+said+", el rey todavía escapa a "+pzList([...new Set(run.map(item=>item.to))].slice(0,3))+". Busca un jaque que cubra "+(run.length>1?"esas casillas.":"esa casilla."));
  return block?pzText("O xeque de "+said+" pode ser bloqueado: "+pzAt(block.piece,block.from)+" entra em "+block.to+".","The check "+said+" can be blocked: "+pzAt(block.piece,block.from)+" steps in on "+block.to+".","El jaque "+said+" se puede tapar: "+pzAt(block.piece,block.from)+" entra en "+block.to+"."):"";
}
function puzzleMistake(fen,move,result) {
  const board=new Chess(fen), played=board.move({from:move.from,to:move.to,promotion:move.promotion});
  if (!played||board.game_over()) return "";
  const said=pzSan(played.san), reply=result?.pv?.length?board.moves({verbose:true}).find(item=>moveCode(item)===result.pv[0]):null;
  if (!reply) return "";
  const after=new Chess(board.fen()); after.move(reply);
  const answer=pzSan(reply.san);
  if (after.in_checkmate()) return pzText(said+" permite "+answer+", que é mate.",said+" allows "+answer+", which is mate.",said+" permite "+answer+", que es mate.");
  if (result.mate>0) return pzText("Depois de "+said+", o adversário começa um mate com "+answer+". Primeiro cuide do seu rei.","After "+said+", the opponent starts a mating attack with "+answer+". Look after your king first.","Tras "+said+", el rival inicia un mate con "+answer+". Primero cuida de tu rey.");
  if (reply.captured) {
    const target=reply.flags.includes("e")?reply.to[0]+reply.from[1]:reply.to, back=after.moves({verbose:true}).some(item=>item.to===reply.to&&item.captured);
    return pzText("Depois de "+said+", o adversário joga "+answer+" e captura "+pzPiece(reply.captured)+" em "+target+(back?". Você pode retomar, mas a conta não fecha a seu favor.":", sem que você possa retomar."),
      "After "+said+", the opponent plays "+answer+" and takes "+pzPiece(reply.captured)+" on "+target+(back?". You can recapture, but the count does not favour you.":", and you cannot recapture."),
      "Tras "+said+", el rival juega "+answer+" y captura "+pzPiece(reply.captured)+" en "+target+(back?". Puedes recuperar, pero la cuenta no te favorece.":", sin que puedas recuperar."));
  }
  const fork=pzFork(board,after,reply);
  if (fork) return pzText("A resposta é "+answer+". ","The answer is "+answer+". ","La respuesta es "+answer+". ")+fork;
  // The target that was hanging gets away.
  const wasHit=pzAttackers(board,reply.from,played.color).length>0;
  if (wasHit&&PZ_VALUE[reply.piece]>=3) return pzText("Depois de "+said+", "+pzAt(reply.piece,reply.from)+" escapa com "+answer+". Procure um lance que não dê esse tempo.","After "+said+", "+pzAt(reply.piece,reply.from)+" gets away with "+answer+". Look for a move that does not allow it.","Tras "+said+", "+pzAt(reply.piece,reply.from)+" escapa con "+answer+". Busca una jugada que no dé ese tiempo.");
  if (after.in_check()) return pzText("Depois de "+said+", o adversário responde com xeque, "+answer+", e toma a iniciativa.","After "+said+", the opponent answers with check, "+answer+", and takes over the initiative.","Tras "+said+", el rival responde con jaque, "+answer+", y toma la iniciativa.");
  const guard=pzAttacks(after,reply.to).find(hit=>hit.piece?.color===reply.color&&pzAttackers(after,hit.to,played.color).length);
  return guard?pzText("Depois de "+said+", "+answer+" defende "+pzAt(guard.piece.type,guard.to)+" a tempo.","After "+said+", "+answer+" defends "+pzAt(guard.piece.type,guard.to)+" in time.","Tras "+said+", "+answer+" defiende "+pzAt(guard.piece.type,guard.to)+" a tiempo."):
    pzText("Depois de "+said+", o adversário tem tempo para "+answer+" e a chance passa.","After "+said+", the opponent has time for "+answer+" and the chance is gone.","Tras "+said+", el rival tiene tiempo para "+answer+" y la oportunidad pasa.");
}
async function explainPuzzleMistake(activity,fen,move) {
  const index=activity.index, mate=puzzleIsMate(activity);
  const board=new Chess(fen);board.move({from:move.from,to:move.to,promotion:move.promotion});
  let text=mate?puzzleMissedMate(board,move):"";
  if (!text) {
    const result=await evalFen(board.fen(),"full").catch(()=>null);
    if (puzzle!==activity||activity.index!==index||activity.done||activity.solution||g.fen()!==fen) return;
    text=puzzleMistake(fen,move,result);
  }
  if (!text) return;
  activity.mistake=text;
  learningMessage(text+" "+uiText("Tente mais uma vez."),true);
}
Object.assign(UI_MESSAGES,{
  "Desvio":["Deflection","Desviación"],"Tire um defensor do lugar em que ele é necessário.":["Drag a defender away from where it is needed.","Saca a un defensor del lugar donde es necesario."],
  "Que peça adversária segura a posição? O que a obrigaria a sair?":["Which enemy piece holds the position together? What would force it to leave?","¿Qué pieza rival sostiene la posición? ¿Qué la obligaría a salir?"],
  "Atração":["Attraction","Atracción"],"Atraia uma peça para uma casa ruim, mesmo que custe material.":["Lure a piece to a bad square, even if it costs material.","Atrae una pieza a una mala casilla, aunque cueste material."],
  "Para que casa o rei ou a dama não gostaria de ir? Você consegue obrigar?":["Which square would the king or queen hate to visit? Can you force it?","¿A qué casilla no querría ir el rey o la dama? ¿Puedes obligarlos?"],
  "Interferência":["Interference","Interferencia"],"Coloque uma peça no caminho entre dois defensores.":["Place a piece on the line between two defenders.","Coloca una pieza en el camino entre dos defensores."],
  "Duas peças se protegem de longe? Procure a casa entre elas.":["Do two pieces protect each other from afar? Look for the square between them.","¿Dos piezas se protegen de lejos? Busca la casilla entre ellas."],
  "Raio X":["X-ray","Rayos X"],"Uma peça age através de outra na mesma linha.":["A piece acts through another one on the same line.","Una pieza actúa a través de otra en la misma línea."],
  "Se as peças da linha forem trocadas, quem continua mirando a casa?":["If the pieces on the line are exchanged, who still aims at the square?","Si se cambian las piezas de la línea, ¿quién sigue apuntando a la casilla?"],
  "Peça presa":["Trapped piece","Pieza atrapada"],"Ataque uma peça que não tem casa segura para fugir.":["Attack a piece that has no safe square.","Ataca una pieza que no tiene casilla segura."],
  "Que peça adversária tem menos casas livres? Conte uma por uma.":["Which enemy piece has the fewest free squares? Count them one by one.","¿Qué pieza rival tiene menos casillas libres? Cuéntalas una por una."],
  "Xeque duplo":["Double check","Jaque doble"],"Dois xeques ao mesmo tempo obrigam o rei a andar.":["Two checks at once force the king to move.","Dos jaques a la vez obligan al rey a moverse."],
  "Que peça pode sair dando xeque e abrir outro xeque atrás dela?":["Which piece can leave with check and open another check behind it?","¿Qué pieza puede salir dando jaque y abrir otro jaque detrás?"],
  "Mate do corredor":["Back-rank mate","Mate del pasillo"],"O rei preso na última fileira pelos próprios peões.":["The king is stuck on the back rank behind its own pawns.","El rey queda encerrado en la última fila por sus propios peones."],
  "O rei adversário tem uma casa de fuga? Quem vigia a última fileira?":["Does the enemy king have an escape square? Who watches the back rank?","¿El rey rival tiene una casilla de escape? ¿Quién vigila la última fila?"],
  "Mate abafado":["Smothered mate","Mate ahogado"],"O cavalo dá mate a um rei cercado pelas próprias peças.":["The knight mates a king surrounded by its own pieces.","El caballo da mate a un rey rodeado por sus propias piezas."],
  "Quais casas o rei perdeu para as próprias peças? De onde o cavalo daria xeque?":["Which squares did the king lose to its own pieces? From where would the knight give check?","¿Qué casillas perdió el rey por sus propias piezas? ¿Desde dónde daría jaque el caballo?"],
  "Lance intermediário":["In-between move","Jugada intermedia"],"Antes de recapturar, procure uma ameaça mais forte.":["Before recapturing, look for a stronger threat.","Antes de recapturar, busca una amenaza más fuerte."],
  "Você precisa mesmo recapturar agora? Há um xeque ou uma ameaça maior antes?":["Do you really have to recapture now? Is there a check or a bigger threat first?","¿De verdad tienes que recapturar ahora? ¿Hay antes un jaque o una amenaza mayor?"],
  "Zugzwang":["Zugzwang","Zugzwang"],"Deixe o adversário sem nenhum lance bom.":["Leave the opponent without a single good move.","Deja al rival sin ninguna jugada buena."],
  "Se fosse a vez dele, que lance não pioraria a posição? Como passar a vez?":["If it were their turn, which move would not make things worse? How can you pass the turn?","Si le tocara al rival, ¿qué jugada no empeoraría su posición? ¿Cómo pasarle el turno?"],
  "Capturar o defensor":["Capture the defender","Capturar al defensor"],"Elimine a peça que protege o alvo.":["Remove the piece that protects the target.","Elimina la pieza que protege el objetivo."],
  "Quem protege a peça que você quer? Dá para capturar esse defensor?":["Who protects the piece you want? Can you take that defender?","¿Quién protege la pieza que quieres? ¿Puedes capturar a ese defensor?"],
  "Liberar a linha":["Clearance","Despeje de línea"],"Tire a sua própria peça do caminho com ganho de tempo.":["Move your own piece out of the way with tempo.","Aparta tu propia pieza del camino ganando tiempo."],
  "Que casa ou linha uma peça sua ocupa e outra aproveitaria melhor?":["Which square or line does one of your pieces occupy that another would use better?","¿Qué casilla o línea ocupa una pieza tuya que otra aprovecharía mejor?"],
  "Rei exposto":["Exposed king","Rey expuesto"],"Aproveite um rei com poucos defensores.":["Take advantage of a king with few defenders.","Aprovecha un rey con pocos defensores."],
  "Que linhas até o rei estão abertas? Comece pelos xeques.":["Which lines to the king are open? Start with the checks.","¿Qué líneas hacia el rey están abiertas? Empieza por los jaques."],
  "Lance silencioso":["Quiet move","Jugada silenciosa"],"O lance decisivo não captura nem dá xeque.":["The decisive move is neither a capture nor a check.","La jugada decisiva no captura ni da jaque."],
  "Se nenhum xeque resolve, que casa de fuga você pode tirar antes?":["If no check works, which escape square can you take away first?","Si ningún jaque funciona, ¿qué casilla de escape puedes quitar antes?"],
  "Final de peões":["Pawn endgame","Final de peones"],"Conte os tempos e dispute as casas de avanço.":["Count the tempi and fight for the squares ahead of the pawns.","Cuenta los tiempos y disputa las casillas de avance."],
  "Qual rei chega primeiro? O peão pode esperar um lance?":["Which king arrives first? Can the pawn wait a move?","¿Qué rey llega primero? ¿Puede esperar el peón una jugada?"],
  "Final de torres":["Rook endgame","Final de torres"],"Mantenha a torre ativa e corte o rei adversário.":["Keep the rook active and cut off the enemy king.","Mantén activa la torre y corta al rey rival."],
  "A torre está atrás do peão passado? Ela corta o rei?":["Is the rook behind the passed pawn? Does it cut off the king?","¿La torre está detrás del peón pasado? ¿Corta al rey?"],
  "Final de bispos":["Bishop endgame","Final de alfiles"],"Pense na cor das casas que o bispo alcança.":["Think about the colour of the squares the bishop can reach.","Piensa en el color de las casillas que alcanza el alfil."],
  "Os peões estão na cor do bispo? Quem controla a casa de promoção?":["Are the pawns on the bishop’s colour? Who controls the promotion square?","¿Los peones están en el color del alfil? ¿Quién controla la casilla de coronación?"],
  "Final de cavalos":["Knight endgame","Final de caballos"],"O cavalo é lento: conte quantos lances ele precisa.":["The knight is slow: count how many moves it needs.","El caballo es lento: cuenta cuántas jugadas necesita."],
  "Em quantos lances o cavalo chega ao peão? E o rei?":["How many moves does the knight need to reach the pawn? And the king?","¿En cuántas jugadas llega el caballo al peón? ¿Y el rey?"],
  "Final de damas":["Queen endgame","Final de damas"],"Use xeques para melhorar a dama com ganho de tempo.":["Use checks to improve the queen with tempo.","Usa los jaques para mejorar la dama ganando tiempo."],
  "Que xeque melhora sua dama ou aproxima seu rei? O peão já pode andar?":["Which check improves your queen or brings your king closer? Can the pawn go now?","¿Qué jaque mejora tu dama o acerca tu rey? ¿Ya puede avanzar el peón?"],
  "Final de dama e torre":["Queen and rook endgame","Final de dama y torre"],"Com peças pesadas, a segurança do rei decide.":["With heavy pieces, king safety decides.","Con piezas pesadas decide la seguridad del rey."],
  "Qual dos dois reis está mais exposto? Procure o xeque que abre a entrada.":["Which king is more exposed? Look for the check that opens the way in.","¿Cuál de los dos reyes está más expuesto? Busca el jaque que abre la entrada."],
  "Mates":["Checkmates","Mates"],"Ganhar material":["Winning material","Ganar material"],"Combinações":["Combinations","Combinaciones"],
  "Você já fez todos os puzzles destes filtros. As revisões aparecem na data certa.":["You have done every puzzle for these filters. Reviews show up on the right date.","Ya hiciste todos los puzzles de estos filtros. Los repasos aparecen en su fecha."],
  "1 puzzle disponível com estes filtros.":["1 puzzle available with these filters.","1 puzzle disponible con estos filtros."],
  "Contando os puzzles…":["Counting puzzles…","Contando los puzzles…"],"Tente mais uma vez.":["Try once more.","Inténtalo otra vez."],
  "Preparando o puzzle…":["Getting the puzzle ready…","Preparando el puzzle…"],
  "Para você":["For you","Para ti"],"Você errou {missed} de {n} em {theme}. Vamos insistir nesse ponto.":["You missed {missed} of {n} in {theme}. Let’s keep working on it.","Fallaste {missed} de {n} en {theme}. Vamos a insistir en ese punto."],
  "Seu nível e os temas em que você mais erra":["Your level and the themes you miss most","Tu nivel y los temas en que más fallas"]
});
