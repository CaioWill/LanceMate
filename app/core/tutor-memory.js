/* SPDX-License-Identifier: AGPL-3.0-only */
/* What each analysed game showed, kept while the app is open. Playing the same games again at every visit is what made the
   menu slow. Only what comes from the moves and from the analysis is kept: dates, reviews and lessons are read every time,
   so the next activity is chosen exactly as before. */
const tutorMemory=(()=>{
  const kept=new WeakMap();
  function of(game) {
    // The analysis is replaced when it changes; only the class of a move is corrected in place.
    const an=game.an, classes=an.map(row=>row?.cls??"-").join("");
    let saved=kept.get(game);
    if (!saved||saved.an!==an||saved.mv!==game.mv||saved.fen!==game.initialFen||saved.classes!==classes||saved.assessment!==game.assessment)
      kept.set(game,saved={an,mv:game.mv,fen:game.initialFen,classes,assessment:game.assessment,values:new Map()});
    const {values}=saved;
    let board=null, at=0, broken=false;
    return {
      // The board before the move of this ply, or null when an earlier move is not legal. It only plays what is needed.
      board(ply) {
        board??=recordStart(game.initialFen);
        while (!broken&&at<ply) {if (recordMove(board,game.mv[at])) at++; else broken=true;}
        return broken?null:board;
      },
      get(key,make) {
        if (!values.has(key)) values.set(key,make());
        return values.get(key);
      }
    };
  }
  return Object.freeze({of,forget:game=>{kept.delete(game);tutorGameCache.delete(game);}});
})();
