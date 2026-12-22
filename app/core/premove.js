/* SPDX-License-Identifier: AGPL-3.0-only */
let premove=null, premoveFrom=null, premovePromotion=false;

function premoveContext() {
  if (prefs.premove!=="on") return null;
  if (tab==="jogar"&&againstBot()&&gameInProgress()&&!exam&&mode!=="diagnostic") {
    return {key:"bot:"+TK,side:BS.c,plies:g.history().length};
  }
  const {room,connected,epoch,simultaneous}=onlineRoom;
  if (tab==="online"&&connected&&!simultaneous&&!sharedStudy.active&&room?.status==="playing") {
    return {key:"room:"+epoch+":"+room.code,side:room.side,plies:room.moves.length};
  }
  return null;
}

function clearPremove() {
  premove=premoveFrom=null;
  if (premovePromotion) {
    premovePromotion=false;
    $("#promotion").close();
  }
}

function premovePossible(from,to,side) {
  const piece=g.get(from), target=g.get(to);
  if (from===to||piece?.color!==side||target?.color===side) return false;
  const df=Math.abs(from.charCodeAt(0)-to.charCodeAt(0));
  const dr=Number(to[1])-Number(from[1]), rank=Math.abs(dr);
  if (piece.type==="p") {
    const forward=dr*(side==="w"?1:-1);
    return df<=1&&(forward===1||df===0&&forward===2&&from[1]===(side==="w"?"2":"7"));
  }
  if (piece.type==="n") return df*rank===2;
  if (piece.type==="k") {
    return df<=1&&rank<=1||df===2&&dr===0&&from===(side==="w"?"e1":"e8");
  }
  const straight=df===0||dr===0, diagonal=df===rank;
  return piece.type==="r"?straight:piece.type==="b"?diagonal:straight||diagonal;
}

function tapPremove(square,context) {
  const from=premoveFrom, piece=g.get(square);
  if (piece?.color===context.side) {
    premove=null;
    premoveFrom=from===square?null:square;
    return draw();
  }
  if (!from||!premovePossible(from,square,context.side)) {
    clearPremove();
    return draw();
  }
  const queue=promotion=>{
    premove={...context,from,to:square,promotion};
    premoveFrom=null;
    draw();
  };
  if (g.get(from)?.type!=="p"||!/[18]$/.test(square)) return queue();
  premovePromotion=true;
  choosePromotion(context.side,piece=>{
    const current=premoveContext();
    if (premovePromotion&&current?.key===context.key&&current.plies===context.plies&&g.turn()!==context.side) {
      premovePromotion=false;
      queue(piece);
    }
  });
}

function takePremove() {
  const context=premoveContext();
  if (context&&g.turn()!==context.side) {
    if (premove&&(premove.key!==context.key||premove.plies!==context.plies)) clearPremove();
    return null;
  }
  const queued=premove;
  clearPremove();
  if (!queued||!context||queued.key!==context.key||context.plies!==queued.plies+1||g.game_over()) return null;
  return g.moves({square:queued.from,verbose:true}).find(move=>
    move.to===queued.to&&move.promotion===queued.promotion);
}

function renderPremove() {
  const button=$("#cancelPremove");
  button.hidden=!premove;
  if (premove) button.textContent=uiText("Cancelar lance antecipado {from}–{to}",premove);
}
