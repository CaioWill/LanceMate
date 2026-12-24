// SPDX-License-Identifier: AGPL-3.0-only
// Real PGN files bring more than the rules engine reads: ";" comments, "%" lines, castling with zeros and long notation.
// The engine reads the common case; only what it refuses goes through the slower reading, move by move.
const pgnReader=(()=>{
  const RESULTS=["1-0","0-1","1/2-1/2","*"];
  // Headers apart, comments and variations out. The braces and the parentheses may cross lines.
  function split(text) {
    const headers=[];let moves="",brace=false,started=false,depth=0;
    for(const line of text.replace(/^\ufeff/,"").split(/\r\n|\r|\n/)){
      if(!brace&&line.startsWith("%"))continue;
      if(!brace&&!started&&/^\s*(\[.*\])?\s*$/.test(line)){if(line.trim())headers.push(line.trim());continue;}
      started=true;
      for(const char of line){
        if(brace){if(char==="}")brace=false;continue;}
        if(char==="{"){brace=true;moves+=" ";}
        else if(char===";")break;
        else if(char==="(")depth++;
        else if(char===")"){depth=Math.max(0,depth-1);moves+=" ";}
        else if(!depth)moves+=char;
      }
      moves+=" ";
    }
    const tokens=moves.replace(/\be\.\s?p\.?(?=\s|$)/g," ").replace(/\$\d+/g," ").replace(/(^|\s)\d+\s*\.+/g," ").replace(/\.{2,}/g," ").trim().split(/\s+/)
      .map(token=>token.replace(/^\d+\.+/,"")).filter(token=>token&&!/^[!?+#=\-±∓⩲⩱∞]+$/.test(token));
    return {headers,tokens};
  }
  function play(chess,token) {
    const text=token.replace(/^[0Oo]-[0Oo]-[0Oo](?=[+#!?]*$)/,"O-O-O").replace(/^[0Oo]-[0Oo](?=[+#!?]*$)/,"O-O");
    const known=chess.move(text);if(known)return known;
    const long=/^([KQRBNP])?([a-h][1-8])[-x:]?([a-h][1-8])(?:=?\(?([QRBN])\)?)?[+#!?]*$/.exec(text);
    if(!long)return null;
    const [,piece,from,to,promotion]=long;
    if(piece&&chess.get(from)?.type!==piece.toLowerCase())return null;
    return chess.move({from,to,...(promotion?{promotion:promotion.toLowerCase()}:{})});
  }
  // Loads into `chess`. When it stops, the error says at which move.
  function load(chess,text) {
    if(!/[;%]/.test(text)&&chess.load_pgn(text)&&chess.history().length)return chess;
    const {headers,tokens}=split(text);
    if(!tokens.some(token=>!RESULTS.includes(token)))throw new Error("O PGN não contém uma partida válida.");
    if(headers.length)chess.load_pgn(headers.join("\n")+"\n\n*");else chess.reset();
    for(const [index,token] of tokens.entries()){
      if(RESULTS.includes(token)&&index===tokens.length-1){if(!chess.header().Result)chess.header("Result",token);break;}
      const [,,,,,number]=chess.fen().split(" "),white=chess.turn()==="w";
      if(!play(chess,token))throw shownError(white?"Parei no lance {number} das brancas: {move}. Confira esse lance.":"Parei no lance {number} das pretas: {move}. Confira esse lance.",{number,move:token.slice(0,12)});
    }
    return chess;
  }
  return {load,split};
})();
Object.assign(UI_MESSAGES,{
  "Parei no lance {number} das brancas: {move}. Confira esse lance.":["Stopped at White's move {number}: {move}. Check that move.","Me detuve en la jugada {number} de las blancas: {move}. Revisa esa jugada."],
  "Parei no lance {number} das pretas: {move}. Confira esse lance.":["Stopped at Black's move {number}: {move}. Check that move.","Me detuve en la jugada {number} de las negras: {move}. Revisa esa jugada."],
  "Primeira que não deu para ler: partida {game}.":["First one that could not be read: game {game}.","Primera que no se pudo leer: partida {game}."]
});
