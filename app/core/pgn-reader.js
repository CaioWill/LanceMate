// SPDX-License-Identifier: AGPL-3.0-only
// Real PGN files bring more than the rules engine reads: ";" comments, "%" lines, castling with zeros and long notation.
// The engine reads the common case; only what it refuses goes through the slower reading, move by move.
const pgnReader=(()=>{
  const RESULTS=["1-0","0-1","1/2-1/2","*"];
  // Headers apart, comments and variations out. The braces and the parentheses may cross lines.
  function split(text,branches=false) {
    const headers=[];let moves="",brace=false,started=false,depth=0;
    for(const line of text.replace(/^\ufeff/,"").split(/\r\n|\r|\n/)){
      if(!brace&&line.startsWith("%"))continue;
      if(!brace&&!started&&/^\s*(\[.*\])?\s*$/.test(line)){if(line.trim())headers.push(line.trim());continue;}
      started=true;
      for(const char of line){
        if(brace){if(char==="}")brace=false;continue;}
        if(char==="{"){brace=true;moves+=" ";}
        else if(char===";")break;
        else if(branches&&(char==="("||char===")"))moves+=" "+char+" ";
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
  // The game and each variation of it, whole from the first move: one list of moves for each.
  function lines(text) {
    const found=[],open=[];let line=[];
    for(const token of split(text,true).tokens){
      if(token==="("){open.push(line);line=line.slice(0,-1);}
      else if(token===")"){if(open.length){found.push(line);line=open.pop();}}
      else if(!RESULTS.includes(token))line.push(token);
    }
    while(open.length)line=open.pop();
    const all=[line,...found],told=all.map(moves=>moves.join(" ")+" ");
    return all.filter((moves,index)=>!index||moves.length&&!told.some((other,at)=>at!==index&&other.startsWith(told[index])&&(other!==told[index]||at<index)));
  }
  // What was written beside the moves: {number of moves already made: text}. A variation goes, as text, to the position where it leaves the game.
  const LONGEST=2000;
  function annotations(text) {
    const body=text.replace(/^\ufeff/,"").split(/\r\n|\r|\n/), notes={}, clean=value=>value.replace(/\[%[^\]]*\]/g," ").replace(/\$\d+/g," ").replace(/\s+/g," ").trim();
    const add=(at,value)=>{value=clean(value);if(value&&value!=="()")notes[at]=((notes[at]?notes[at]+"\n":"")+value).slice(0,LONGEST);};
    let brace=false,started=false,depth=0,word="",said="",aside="",made=0;
    const end=()=>{const token=word.replace(/^\d+\.+/,"");if(token&&!/^\d+$/.test(token)&&!/^(\$\d+|[!?+#=\-±∓⩲⩱∞.]+|e\.?p?\.?|p\.?)$/.test(token)&&!RESULTS.includes(token))made++;word="";};
    for(const line of body){
      if(!brace&&line.startsWith("%"))continue;
      if(!brace&&!started&&/^\s*(\[.*\])?\s*$/.test(line))continue;
      started=true;
      for(let i=0;i<line.length;i++){
        const char=line[i];
        if(brace){if(char==="}"){brace=false;if(depth)aside+=" ";else{add(made,said);said="";}}else if(depth)aside+=char;else said+=char;continue;}
        if(char==="{"){if(!depth)end();else aside+=" ";brace=true;}
        else if(char===";"){if(depth)aside+=" "+line.slice(i+1);else{end();add(made,line.slice(i+1));}break;}
        else if(char==="("){if(!depth){end();aside="";}depth++;aside+="(";}
        else if(char===")"){if(!depth)continue;aside=aside.trimEnd()+")";if(!--depth)add(Math.max(0,made-1),aside);}
        else if(depth)aside+=char;
        else if(/\s/.test(char))end();
        else word+=char;
      }
      if(brace){if(depth)aside+=" ";else said+=" ";}else if(depth)aside+=" ";else end();
    }
    return notes;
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
  return {load,split,lines,annotations};
})();
Object.assign(UI_MESSAGES,{
  "Parei no lance {number} das brancas: {move}. Confira esse lance.":["Stopped at White's move {number}: {move}. Check that move.","Me detuve en la jugada {number} de las blancas: {move}. Revisa esa jugada."],
  "Parei no lance {number} das pretas: {move}. Confira esse lance.":["Stopped at Black's move {number}: {move}. Check that move.","Me detuve en la jugada {number} de las negras: {move}. Revisa esa jugada."],
  "Primeira que não deu para ler: partida {game}.":["First one that could not be read: game {game}.","Primera que no se pudo leer: partida {game}."]
});
