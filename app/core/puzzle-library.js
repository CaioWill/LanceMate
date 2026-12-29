/* SPDX-License-Identifier: AGPL-3.0-only */
// Puzzle library: six files by level, loaded only when a level is used.
// v1.0.1 rejects a theme it does not know, so progress stores one of its ten
// themes in `theme`. The exact theme goes in `t`, which that version ignores.
const PUZZLE_EXTRA_THEMES={
  deflection:["Desvio","Tire um defensor do lugar em que ele é necessário.","Que peça adversária segura a posição? O que a obrigaria a sair?"],
  attraction:["Atração","Atraia uma peça para uma casa ruim, mesmo que custe material.","Para que casa o rei ou a dama não gostaria de ir? Você consegue obrigar?"],
  interference:["Interferência","Coloque uma peça no caminho entre dois defensores.","Duas peças se protegem de longe? Procure a casa entre elas."],
  xRayAttack:["Raio X","Uma peça age através de outra na mesma linha.","Se as peças da linha forem trocadas, quem continua mirando a casa?"],
  trappedPiece:["Peça presa","Ataque uma peça que não tem casa segura para fugir.","Que peça adversária tem menos casas livres? Conte uma por uma."],
  doubleCheck:["Xeque duplo","Dois xeques ao mesmo tempo obrigam o rei a andar.","Que peça pode sair dando xeque e abrir outro xeque atrás dela?"],
  backRankMate:["Mate do corredor","O rei preso na última fileira pelos próprios peões.","O rei adversário tem uma casa de fuga? Quem vigia a última fileira?"],
  smotheredMate:["Mate abafado","O cavalo dá mate a um rei cercado pelas próprias peças.","Quais casas o rei perdeu para as próprias peças? De onde o cavalo daria xeque?"],
  intermezzo:["Lance intermediário","Antes de recapturar, procure uma ameaça mais forte.","Você precisa mesmo recapturar agora? Há um xeque ou uma ameaça maior antes?"],
  zugzwang:["Zugzwang","Deixe o adversário sem nenhum lance bom.","Se fosse a vez dele, que lance não pioraria a posição? Como passar a vez?"],
  capturingDefender:["Capturar o defensor","Elimine a peça que protege o alvo.","Quem protege a peça que você quer? Dá para capturar esse defensor?"],
  clearance:["Liberar a linha","Tire a sua própria peça do caminho com ganho de tempo.","Que casa ou linha uma peça sua ocupa e outra aproveitaria melhor?"],
  exposedKing:["Rei exposto","Aproveite um rei com poucos defensores.","Que linhas até o rei estão abertas? Comece pelos xeques."],
  quietMove:["Lance silencioso","O lance decisivo não captura nem dá xeque.","Se nenhum xeque resolve, que casa de fuga você pode tirar antes?"],
  pawnEndgame:["Final de peões","Conte os tempos e dispute as casas de avanço.","Qual rei chega primeiro? O peão pode esperar um lance?"],
  rookEndgame:["Final de torres","Mantenha a torre ativa e corte o rei adversário.","A torre está atrás do peão passado? Ela corta o rei?"],
  bishopEndgame:["Final de bispos","Pense na cor das casas que o bispo alcança.","Os peões estão na cor do bispo? Quem controla a casa de promoção?"],
  knightEndgame:["Final de cavalos","O cavalo é lento: conte quantos lances ele precisa.","Em quantos lances o cavalo chega ao peão? E o rei?"],
  queenEndgame:["Final de damas","Use xeques para melhorar a dama com ganho de tempo.","Que xeque melhora sua dama ou aproxima seu rei? O peão já pode andar?"],
  queenRookEndgame:["Final de dama e torre","Com peças pesadas, a segurança do rei decide.","Qual dos dois reis está mais exposto? Procure o xeque que abre a entrada."]
};
const PUZZLE_THEME_BASE={deflection:"sacrifice",attraction:"sacrifice",interference:"sacrifice",xRayAttack:"skewer",
  trappedPiece:"hangingPiece",doubleCheck:"discoveredAttack",backRankMate:"mate",smotheredMate:"mate",intermezzo:"hangingPiece",
  zugzwang:"endgame",capturingDefender:"hangingPiece",clearance:"discoveredAttack",exposedKing:"mate",quietMove:"defensiveMove",
  pawnEndgame:"endgame",rookEndgame:"endgame",bishopEndgame:"endgame",knightEndgame:"endgame",queenEndgame:"endgame",queenRookEndgame:"endgame"};
const PUZZLE_BASE_THEMES=Object.keys(PUZZLE_THEMES);
Object.assign(PUZZLE_THEMES,PUZZLE_EXTRA_THEMES);
const PUZZLE_THEME_GROUPS=[
  ["Mates",["mate","backRankMate","smotheredMate","exposedKing"]],
  ["Ganhar material",["fork","pin","skewer","xRayAttack","discoveredAttack","doubleCheck","hangingPiece","trappedPiece","capturingDefender","intermezzo"]],
  ["Combinações",["sacrifice","deflection","attraction","interference","clearance","quietMove","promotion"]],
  ["Defesa",["defensiveMove"]],
  ["Finais",["endgame","pawnEndgame","rookEndgame","bishopEndgame","knightEndgame","queenEndgame","queenRookEndgame","zugzwang"]]
];
// Same order as tools/generate-puzzles.py.
const PUZZLE_LETTERS=Object.fromEntries(["mate","fork","pin","skewer","discoveredAttack","sacrifice","promotion","defensiveMove","hangingPiece","endgame",
  "deflection","attraction","interference","xRayAttack","trappedPiece","doubleCheck","backRankMate","smotheredMate","intermezzo","zugzwang","capturingDefender",
  "clearance","exposedKing","quietMove","pawnEndgame","rookEndgame","bishopEndgame","knightEndgame","queenEndgame","queenRookEndgame"]
  .map((id,index)=>["abcdefghijklmnopqrstuvwxyzABCD"[index],id]));
const PUZZLE_THEME_LETTER=Object.fromEntries(Object.entries(PUZZLE_LETTERS).map(([letter,id])=>[id,letter]));
const PUZZLE_BANDS=[[600,999],[1000,1249],[1250,1499],[1500,1749],[1750,2049],[2050,2600]];
// Checked against the files by tools/check-chess-content.cjs.
const PUZZLE_LIBRARY_COUNT=11620;
const PUZZLE_LEVEL_RANGE={beginner:[100,1099],intermediate:[1100,1599],advanced:[1600,4000],random:[100,4000],tutor:[100,4000],easier:[100,4000]};

/* Content files */
const puzzleBands=new Map(), puzzleBandLoads=new Map();
let puzzleBase=null, puzzleBaseKey="", puzzlePick=0;
function puzzleLibraryEntry(line) {
  const [id,board,turn,castling,ep,moves,rating,themes]=line.split(" ");
  const codes=moves.match(/[a-h][1-8][a-h][1-8][qrn]?/g);
  const entry=[id,[board,turn,castling,ep,0,1].join(" "),Number(rating),(codes.length+1)/2,null,PUZZLE_LETTERS[themes[0]],themes];
  // The solution tree is only needed for the puzzle on the board.
  Object.defineProperty(entry,4,{enumerable:true,configurable:true,get:()=>puzzleSolutionTree(codes)});
  return entry;
}
function loadPuzzleBand(band) {
  if (puzzleBands.has(band)) return Promise.resolve(puzzleBands.get(band));
  if (!puzzleBandLoads.has(band)) puzzleBandLoads.set(band,fetch("raw/puzzles-"+(band+1)+".json").then(response=>{
    if (!response.ok) throw new Error("Puzzles indisponíveis.");
    return response.json();
  }).then(lines=>{
    const entries=new Map(lines.map(line=>[line.slice(0,5),puzzleLibraryEntry(line)]));
    puzzleBands.set(band,entries);
    return entries;
  }).finally(()=>puzzleBandLoads.delete(band)));
  return puzzleBandLoads.get(band);
}
function puzzleBaseEntries(collection="all") {
  const key=collection+"|"+[...installedCollections.keys()].join();
  if (puzzleBaseKey!==key||!puzzleBase) {
    const downloaded=installedCollections.get(collection);
    const source=downloaded?.type==="puzzles"?downloaded.items:[...PUZZLES,...EXTRA_PUZZLES,...collectionItems("puzzles")];
    puzzleBase=new Map(source.map(entry=>[entry[0],entry]));
    puzzleBaseKey=key;
  }
  return puzzleBase;
}
function puzzleEntry(id) {
  const base=puzzleBaseEntries().get(id);
  if (base) return base;
  for (const entries of puzzleBands.values()) if (entries.has(id)) return entries.get(id);
  return null;
}
function puzzleRatingBand(rating) {
  const found=PUZZLE_BANDS.findIndex(([,max])=>rating<=max);
  return found<0?PUZZLE_BANDS.length-1:found;
}

/* Progress. `results` keeps the recent attempts in the format every version reads.
   Older ones go to `packed`, 14 characters each: id, theme, step, due day, solved day, file. */
/* Is this review due? Nothing is booked for more than half a year, so a later date was written while the clock of the device was
   wrong: it is due too, instead of disappearing until then. */
const reviewDue=(due,now=Date.now())=>Number.isFinite(due)&&(due<=now||due>now+200*DAY);
const PUZZLE_RESULTS_KEPT=700, PUZZLE_RESULTS_MAX=900, PUZZLE_PACKED=14;
const puzzleDay=value=>Math.max(0,Math.min(46655,Math.floor(value/DAY))).toString(36).padStart(3,"0");
function unpackPuzzle(text,at) {
  const state=Number(text[at+6]), solvedDay=parseInt(text.slice(at+10,at+13),36);
  const detail=PUZZLE_LETTERS[text[at+5]]??"mate";
  return {solved:state>4,...(solvedDay?{solvedAt:solvedDay*DAY}:{}),theme:PUZZLE_THEME_BASE[detail]??detail,t:text[at+5],
    ...(text[at+13]==="-"?{}:{b:Number(text[at+13])}),step:state%5-1,due:parseInt(text.slice(at+7,at+10),36)*DAY};
}
function packedPuzzleAt(data,id) {
  const text=typeof data?.packed==="string"?data.packed:"";
  for (let at=text.indexOf(id);at>=0;at=text.indexOf(id,at+1)) if (at%PUZZLE_PACKED===0) return at;
  return -1;
}
function puzzleResult(data,id) {
  if (Object.hasOwn(data?.results||{},id)) return data.results[id];
  const at=packedPuzzleAt(data,id);
  return at<0?null:unpackPuzzle(data.packed,at);
}
function* puzzleResultList(data) {
  for (const [id,result] of Object.entries(data?.results||{})) if (record(result)) yield [id,result];
  const text=typeof data?.packed==="string"?data.packed:"";
  for (let at=0;at+PUZZLE_PACKED<=text.length;at+=PUZZLE_PACKED) {
    const id=text.slice(at,at+5);
    if (!Object.hasOwn(data?.results||{},id)) yield [id,unpackPuzzle(text,at)];
  }
}
function forgetPackedPuzzle(data,id) {
  const at=packedPuzzleAt(data,id);
  if (at>=0) data.packed=data.packed.slice(0,at)+data.packed.slice(at+PUZZLE_PACKED);
}
function compactPuzzleResults(data) {
  const entries=Object.entries(data.results||{});
  if (entries.length<=PUZZLE_RESULTS_MAX) return;
  // Reviews that are due soon stay in full; the most distant ones are packed first.
  const movable=entries.filter(([id,result])=>/^[A-Za-z0-9]{5}$/.test(id)&&record(result)&&
    Number.isSafeInteger(result.due)&&result.due<46656*DAY&&Number.isInteger(result.step))
    .sort((a,b)=>b[1].due-a[1].due).slice(0,entries.length-PUZZLE_RESULTS_KEPT);
  let text=typeof data.packed==="string"?data.packed:"";
  for (const [id,result] of movable) {
    text+=id+(result.t??PUZZLE_THEME_LETTER[result.theme]??"a")+((result.solved?5:0)+result.step+1)+puzzleDay(result.due)+
      (result.solvedAt?puzzleDay(result.solvedAt):"000")+(Number.isInteger(result.b)?result.b:"-");
    delete data.results[id];
  }
  data.packed=text;
}
// A puzzle solved at the first try needs less repetition than a missed one,
// and one that passed every review rests for half a year.
function nextPuzzleReview(previous,correct,now=Date.now()) {
  if (correct&&!previous) return {step:1,due:now+4*DAY};
  if (correct&&previous.step>=3) return {step:3,due:now+180*DAY};
  return nextPracticeReview(previous,correct,now);
}
const puzzleMissing=new Set();
function duePuzzleIds(data,now=Date.now()) {
  return [...puzzleResultList(data)].filter(([,result])=>!Number.isFinite(result.due)||reviewDue(result.due,now))
    .sort((a,b)=>(a[1].due||0)-(b[1].due||0));
}
function puzzleStoredTheme(p) {
  const theme=p.theme||"mate", base=PUZZLE_THEME_BASE[theme];
  return {theme:base??theme,...(base?{t:PUZZLE_THEME_LETTER[theme]}:{}),
    ...(puzzleBaseEntries().has(p.id)?{}:{b:puzzleRatingBand(p.rating)})};
}
const puzzleIsMate=p=>(p.theme||"mate")==="mate"||Boolean(p.themes?.includes("a"));
// A review of a library puzzle loads only the file that holds it.
function startLibraryReview(id,review) {
  const token=TK, band=puzzleResult(puzzleProgress(),id)?.b;
  const next=()=>{puzzleMissing.add(id);if (token===TK) {const other=duePuzzles(true)[0];if (other) startPuzzleEntry(other,review); else openLearn("puzzles");}};
  loadPuzzleBand(band).then(entries=>{
    if (token!==TK) return;
    const entry=entries.get(id);
    return entry?startPuzzleEntry(entry,review):next();
  },next);
}
function puzzleTutorCard() {
  const weak=puzzleWeakTheme();
  return '<div class="setup-options puzzle-levels puzzle-tutor-pick"><button class="primary" data-level="tutor"><strong>'+uiText("Para você")+'</strong><span style="color:inherit">'+
    (weak?uiText("Você errou {missed} de {n} em {theme}. Vamos insistir nesse ponto.",{missed:weak.missed,n:weak.n,theme:uiText(PUZZLE_THEMES[weak.theme][0])}):
      uiText("Seu nível e os temas em que você mais erra"))+'</span></button></div>';
}
function puzzleThemeStats(data=puzzleProgress()) {
  const stats={};
  for (const [,result] of puzzleResultList(data)) {
    const theme=PUZZLE_LETTERS[result.t]??result.theme??"mate", item=stats[theme]??={n:0,missed:0,open:0};
    item.n++;
    if (!result.solved) {item.missed++;if (!(result.step>=2)) item.open++;}
  }
  return stats;
}
// The theme with most unsolved mistakes. A single slip is not a weakness.
function puzzleWeakTheme(data=puzzleProgress()) {
  const [theme,item]=Object.entries(puzzleThemeStats(data)).filter(([,item])=>item.open>=2&&item.missed/item.n>=.34)
    .sort((a,b)=>b[1].open-a[1].open||b[1].missed/b[1].n-a[1].missed/a[1].n)[0]??[];
  return theme?{theme,...item}:null;
}

/* Choosing the next puzzle */
// No library puzzle has plain "endgame" as its main theme: every kind of ending counts for it.
const puzzleOfTheme=(own,theme)=>own===theme||theme==="endgame"&&PUZZLE_THEME_BASE[own]==="endgame";
const puzzleThemeMatch=(entry,theme)=>theme==="all"||(entry[5]||"mate")===theme||
  Boolean(entry[6]?.includes(PUZZLE_THEME_LETTER[theme]));
function puzzleFilterMatch(entry,filter) {
  return entry[2]>=filter.min&&entry[2]<=filter.max&&(!filter.length||entry[3]===filter.length)&&
    (filter.main?puzzleOfTheme(entry[5]||"mate",filter.theme):puzzleThemeMatch(entry,filter.theme));
}
function puzzleFilter(level="random") {
  const min=puzzleMinRating?Number(puzzleMinRating):100, max=puzzleMaxRating?Number(puzzleMaxRating):4000;
  if (!Number.isInteger(min)||!Number.isInteger(max)||min<100||max>4000||min>max||
      $("#filterMinRating")?.validity.badInput||$("#filterMaxRating")?.validity.badInput) return null;
  const [low,high]=PUZZLE_LEVEL_RANGE[level]??PUZZLE_LEVEL_RANGE.random;
  return {min:Math.max(min,low),max:Math.min(max,high),theme:puzzleTheme,length:puzzleLength,collection:puzzleCollection};
}
const puzzleFilterBands=filter=>filter.collection!=="all"?[]:
  PUZZLE_BANDS.flatMap(([low,high],index)=>high>=filter.min&&low<=filter.max?[index]:[]);
function puzzleTarget(filter,level) {
  const rating=puzzleProgress().rating, base=Number.isFinite(rating)?rating:1000;
  if (level==="random") return null;
  return Math.max(filter.min,Math.min(filter.max,base+(level==="easier"?-200:20)));
}
function choosePuzzle(entries,filter,level) {
  const data=puzzleProgress(), stats=puzzleThemeStats(data), target=puzzleTarget(filter,level);
  const packed=new Set();
  for (const [id] of puzzleResultList(data)) packed.add(id);
  const pool=entries.filter(entry=>puzzleFilterMatch(entry,filter)&&!packed.has(entry[0])&&!puzzleSkipped.has(entry[0]));
  if (!pool.length) return null;
  // "Your level" is not a harder class: a little above the rating at most, while there are puzzles there.
  if (level==="tutor"&&target!==null) {
    const near=pool.filter(entry=>entry[2]<=Math.max(filter.min,target)+60);
    if (near.length) pool.splice(0,pool.length,...near);
  }
  const weights=pool.map(entry=>{
    const theme=entry[5]||"mate", item=stats[theme]??{n:0,missed:0};
    const need=level==="random"?1:.6+2.4*(item.missed+.7)/(item.n+2);
    const near=target===null?1:Math.exp(-(((entry[2]-target)/170)**2))+.002;
    return need*near*(puzzleRecentThemes.includes(theme)&&filter.theme==="all"?.25:1);
  });
  let ticket=Math.random()*weights.reduce((sum,value)=>sum+value,0);
  for (let index=0;index<pool.length;index++) if ((ticket-=weights[index])<=0) return pool[index];
  return pool.at(-1);
}
const puzzleSkipped=new Set(), puzzleRecentThemes=[];
function puzzleNotice(text,values) {
  if (puzzle||!$("#puzzleFilterStatus")) openLearn("puzzles");
  const status=$("#puzzleFilterStatus");
  if (status) status.textContent=uiText(text,values);
}
function pickPuzzle(level,trainingTheme) {
  learnPick=level;
  // The tutor's theme is only for this sequence and does not change the filters on screen.
  const [low,high]=PUZZLE_LEVEL_RANGE[level]??PUZZLE_LEVEL_RANGE.random;
  const filter=trainingTheme?{min:low,max:high,theme:trainingTheme,main:trainingTheme!=="all",length:0,collection:"all"}:puzzleFilter(level);
  if (!filter) return puzzleNotice("Informe uma faixa válida de rating, entre 100 e 4000.");
  const request=++puzzlePick, token=TK, base=[...puzzleBaseEntries(filter.collection).values()], target=puzzleTarget(filter,level);
  const bands=puzzleFilterBands(filter);
  if (target===null) bands.sort(()=>Math.random()-.5);
  else {
    const near=puzzleRatingBand(target);
    bands.sort((a,b)=>Math.abs(a-near)-Math.abs(b-near)||a-b);
  }
  const start=entry=>{
    const [id,fen,rating,total,tree,theme="mate",themes]=entry;
    lastPuzzle=id; puzzleSkipped.add(id);
    puzzleRecentThemes.push(theme); if (puzzleRecentThemes.length>2) puzzleRecentThemes.shift();
    startPuzzle({id,fen,rating,total,tree,theme,themes,trainingTheme});
  };
  const attempt=index=>{
    if (index>=bands.length) {
      const entry=choosePuzzle(base,filter,level);
      if (entry) return start(entry);
      if (puzzleSkipped.size) {puzzleSkipped.clear();return pickPuzzle(level,trainingTheme);}
      const any=base.some(item=>puzzleFilterMatch(item,filter))||bands.some(band=>[...(puzzleBands.get(band)?.values()??[])].some(item=>puzzleFilterMatch(item,filter)));
      return puzzleNotice(any?"Você já fez todos os puzzles destes filtros. As revisões aparecem na data certa.":"Nenhum puzzle com estes filtros.");
    }
    const band=bands[index], ready=entries=>{
      const near=base.filter(entry=>puzzleRatingBand(entry[2])===band);
      const entry=choosePuzzle([...near,...entries.values()],filter,level);
      return entry?start(entry):attempt(index+1);
    };
    if (puzzleBands.has(band)) return ready(puzzleBands.get(band));
    const waiting=$("#puzzleFilterStatus");
    if (waiting) waiting.textContent=uiText("Preparando o puzzle…");
    const current=()=>request===puzzlePick&&token===TK&&tab==="aprender";
    return loadPuzzleBand(band).then(entries=>{if (current()) ready(entries);},()=>{if (current()) attempt(index+1);});
  };
  return attempt(0);
}
function preparePuzzles() {
  const rating=puzzleProgress().rating;
  void loadPuzzleBand(puzzleRatingBand(Number.isFinite(rating)?rating:1000)).catch(()=>{});
}
function updatePuzzleFilterStatus() {
  if ($("#puzzleFilterUsed")) $("#puzzleFilterUsed").textContent=puzzleFiltersUsed()||uiText("Todos os temas");
  const status=$("#puzzleFilterStatus"); if (!status) return;
  const filter=puzzleFilter();
  if (!filter) {status.textContent=uiText("Informe uma faixa válida de rating, entre 100 e 4000.");return;}
  const bands=puzzleFilterBands(filter), missing=bands.filter(band=>!puzzleBands.has(band));
  const untouched=puzzleTheme==="all"&&!puzzleLength&&filter.min===100&&filter.max===4000;
  const base=[...puzzleBaseEntries(filter.collection).values()].filter(entry=>puzzleFilterMatch(entry,filter)).length;
  const show=count=>{status.textContent=count?uiText(count===1?"1 puzzle disponível com estes filtros.":"{count} puzzles disponíveis com estes filtros.",{count:count.toLocaleString(uiLanguage)}):uiText("Nenhum puzzle com estes filtros.");};
  if (untouched) return show(base+(bands.length?PUZZLE_LIBRARY_COUNT:0));
  const count=()=>base+bands.reduce((sum,band)=>sum+[...(puzzleBands.get(band)?.values()??[])].filter(entry=>puzzleFilterMatch(entry,filter)).length,0);
  if (!missing.length) return show(count());
  status.textContent=uiText("Contando os puzzles…");
  const request=updatePuzzleFilterStatus.request=(updatePuzzleFilterStatus.request||0)+1;
  Promise.allSettled(missing.map(loadPuzzleBand)).then(()=>{if (status.isConnected&&request===updatePuzzleFilterStatus.request) show(count());});
}
const puzzleThemeOptions=()=>PUZZLE_THEME_GROUPS.map(([name,ids])=>'<optgroup label="'+uiText(name)+'">'+
  ids.map(id=>'<option value="'+id+'">'+uiText(PUZZLE_THEMES[id][0])+'</option>').join("")+'</optgroup>').join("");
