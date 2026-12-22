/* SPDX-License-Identifier: AGPL-3.0-only
 * Original teaching material: CC BY-SA 4.0.
 */
const STUDIES = [
  {id:"dama",title:"Mate de dama e rei",fen:"7k/8/8/8/8/3Q4/4K3/8 w - - 0 1",goal:"mate",
    text:"Use a dama para limitar o rei adversário. Aproxime seu rei para proteger as casas de fuga. Quando o rei adversário estiver no canto, deixe uma casa legal até estar pronto para dar mate. A dama sozinha pode afogar o rei."},
  {id:"torre",title:"Mate de torre e rei",fen:"6k1/8/8/8/8/2K5/R7/8 w - - 0 1",goal:"mate",
    text:"Corte uma fileira com a torre, traga o rei e empurre o adversário para a borda. O xeque decisivo ocorre quando seu rei cobre as casas de fuga da fileira seguinte."},
  {id:"bispos",title:"Mate com dois bispos",fen:"7k/8/8/8/3KB3/3B4/8/8 w - - 0 1",goal:"mate",
    text:"Os bispos controlam duas diagonais de cores diferentes. Aproxime seu rei para tirar casas de fuga e use os dois bispos para apertar o espaço em direção ao canto."},
  {id:"cavalo",title:"Mate com bispo e cavalo",fen:"6k1/8/8/8/8/2KBN3/8/8 w - - 0 1",goal:"mate",
    text:"Conduza o rei adversário a um canto da cor do bispo. O bispo de d3 se move pelas casas claras, como a8 e h1. Use o cavalo para controlar casas escuras e guiar o rei até um desses cantos."},
  {id:"cavalo-canto",title:"Bispo e cavalo · O mate no canto",fen:"8/8/8/8/8/3N4/2K5/k1B5 w - - 0 1",
    text:"Dê mate em dois. O rei preto está em a1, um canto escuro. Dê xeque com o bispo e observe para onde o rei ainda pode fugir.",
    steps:[
      {move:"Bb2+",reply:"Ka2",text:"O bispo cobre a1 e a3. Seu rei cobre b1, b2 e b3. Encontre um xeque de cavalo contra o rei em a2."},
      {move:"Nb4#",text:"Cb4 é mate. O cavalo dá xeque e as fugas continuam cobertas pelo bispo e pelo rei.",
        alternatives:{"Nc1#":"Cc1 também é mate. O cavalo ataca a2 a partir de c1, e as fugas continuam cobertas pelo bispo e pelo rei."}}
    ]},
  {id:"lucena",title:"Final de torres · A ponte",fen:"1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1",goal:"promotion",
    curriculum:{id:LUCENA_ID,button:"studioLucena",label:"Estudar a ponte no currículo"},
    text:"Seu rei ocupa a casa de promoção e a torre adversária pode dar xeques laterais. Afaste o rei preto com Td1+, prepare a torre para interpor-se aos xeques e, só então, tire seu rei de b8. Procure construir a ponte na quarta fileira."},
  {id:"philidor",title:"Final de torres · Defesa de Philidor",fen:"4k3/7R/r7/4PK2/8/8/8/8 b - - 0 1",
    curriculum:{id:PHILIDOR_ID,button:"studioPhilidor",label:"Estudar a defesa no currículo"},
    text:"Você defende com as pretas. Nesta posição, já é possível preparar xeques por trás com …Ta1, embora o peão ainda esteja em e5. A lição do currículo compara essa ideia com a espera na sexta fileira.",
    steps:[
      {move:"Ra1",reply:"Kf6",text:"O rei branco entrou em f6. Dê xeque por trás, na coluna f."},
      {move:"Rf1+",reply:"Ke6",text:"A torre branca ainda ameaça na sétima fileira. Preserve o empate levando o rei preto a f8."},
      {move:"Kf8",text:"Sequência concluída em posição de empate com defesa correta. Antes do avanço do peão, a torre corta o rei. Depois do avanço, a distância permite xeques por trás. A retirada do rei a f8 funciona nesta posição concreta."}
    ]},
  {id:"oposicao",title:"Oposição e promoção",fen:"8/4k3/8/4K3/4P3/8/8/8 w - - 0 1",goal:"promotion",
    text:"Quando os reis ficam na mesma coluna com uma casa entre eles, quem tem a vez precisa ceder espaço ou evitar o confronto. Encontre as casas de avanço para o rei antes de empurrar o peão."},
  {id:"bispo-canto",title:"Bispo e peão de torre · Defesa do canto",fen:"6k1/8/5K1P/8/8/8/8/3B4 b - - 0 1",
    text:"Você defende com as pretas. O peão branco quer promover em h8, uma casa escura. O bispo branco está em uma casa clara. Leve seu rei ao canto que o bispo não pode atacar.",
    steps:[
      {move:"Kh8",reply:"Kg6",text:"O rei branco se aproximou para proteger h7. Encontre a única casa legal para o rei preto."},
      {move:"Kg8",reply:"h7+",text:"O peão deu xeque ao subir para h7. Volte para a casa de promoção."},
      {move:"Kh8",text:"Defesa concluída. O rei preto ocupa h8 e o bispo não consegue expulsá-lo. Se as brancas fecharem as últimas fugas com Rh6, a posição fica afogada. Se retirarem a proteção de h7, o rei preto pode capturar o peão."}
    ]},
  {id:"bispos-opostos",title:"Bispos de cores opostas · Bloqueio",fen:"5k2/8/4P3/5K2/8/2b5/2B5/8 b - - 0 1",
    text:"Defenda com as pretas. Leve seu bispo a uma casa de onde ele controle e7, a casa escura que o peão precisa atravessar para promover.",
    steps:[
      {move:"Bb4",reply:"e7+",text:"O peão avançou com xeque. De b4, seu bispo alcança e7 pela diagonal b4–c5–d6–e7."},
      {move:"Bxe7",text:"A captura elimina o último peão e mantém o empate teórico. Aqui o bispo branco, de casas claras, não pode disputar e7."}
    ]},
  {id:"cavalo-sacrificio",title:"Cavalo contra peão · Sacrifício para empatar",fen:"2n5/PK6/8/8/8/8/8/7k b - - 0 1",
    text:"Defenda com as pretas. O peão de a7 ameaça promover e o rei branco pode tomar seu cavalo. Encontre a jogada que encerra o perigo imediatamente.",
    steps:[
      {move:"Nxa7",text:"Empate por material insuficiente. Sem o peão, ficaram apenas dois reis e um cavalo. Antes de tentar salvar uma peça, confira se entregá-la elimina o último recurso de vitória do adversário."}
    ]},
];
const CONCEPTS = [
  {title:"Afogamento",study:"dama",text:"Se o jogador da vez não tem nenhum lance legal e seu rei não está em xeque, a partida é empatada. Teste como a dama pode limitar casas sem deixar o rei adversário sem jogada."},
  {title:"Oposição",study:"oposicao",text:"Na oposição direta, uma casa separa os reis em uma fileira ou coluna. É um recurso dos finais de peão. A utilidade depende das casas disponíveis e de quem deve jogar."},
  {title:"Interposição",study:"lucena",text:"Interpor uma peça entre o rei e a peça que dá xeque funciona contra damas, torres e bispos. No final de Lucena, a torre pode interromper a sequência de xeques e proteger o peão passado."},
  {title:"Peão passado",study:"oposicao",text:"Um peão é passado quando não há peões inimigos na sua coluna nem nas colunas adjacentes que possam impedi-lo de avançar. Peças e reis ainda podem bloqueá-lo."},
  {title:"Rede de mate",study:"torre",text:"Peças coordenadas retiram as casas de fuga. O xeque-mate exige que o rei esteja em xeque e que captura, bloqueio e fuga sejam impossíveis."},
  {title:"Bispo da cor errada",study:"bispo-canto",text:"Num final de rei, bispo e peão de torre contra rei, o defensor pode empatar se alcançar o canto de promoção de cor oposta à do bispo. Observe como o peão e os reis limitam as fugas."},
  {title:"Xeques por trás",study:"philidor",text:"Em finais de torre, dê xeque por trás quando houver distância e o peão limitar o movimento do rei adversário. Na defesa de Philidor, a torre muda de função depois do avanço do peão."},
  {title:"Bispos de cores opostas",study:"bispos-opostos",text:"Cada bispo atua em casas de uma só cor. O defensor pode bloquear um peão passado na cor do próprio bispo, se o rei e os demais peões do adversário não conseguirem romper o bloqueio."},
  {title:"Material insuficiente",study:"cavalo-sacrificio",text:"Se nenhuma sequência de lances legais pode levar a xeque-mate, a posição está morta e termina empatada. Rei e cavalo contra rei é um exemplo."},
];
const GAME_CHAPTERS = [
  [{ply:0,text:"Em Paris, Morphy jogou de brancas contra o duque de Brunswick e o conde Isouard. Observe a disputa pelo centro e conte quais peças de cada lado saem de suas casas iniciais."},
   {ply:15,text:"As brancas ameaçam f7 e já podem seguir com desenvolvimento. As pretas tentam expulsar o bispo e ganhar tempo com ...b5, mas isso abre linhas próximas ao próprio rei."},
   {ply:28,text:"A coluna d aberta conecta as duas torres brancas ao rei preto. As peças pretas acabam obrigadas a bloquear a coluna em sequência, e Morphy troca material por acesso a d8."}],
  [{ply:0,text:"Anderssen e Kieseritzky disputaram esta partida em Londres, em 1851. O Gambito do Rei cria assimetria: as brancas abrem linhas e aceitam riscos; as pretas podem consolidar o material se ganharem tempo."},
   {ply:18,text:"Os cavalos brancos miram as casas próximas ao rei. As pretas avançam com a dama e ameaçam as torres, mas suas peças de defesa têm pouco espaço."},
   {ply:39,text:"Compare o material com a capacidade de dar xeques. As brancas precisam de uma sequência forçada. As capturas pretas ganharam material, mas não libertaram o rei."}],
  [{ply:0,text:"Donald Byrne enfrentou Bobby Fischer no Torneio Rosenwald de 1956. Fischer tinha 13 anos. As pretas fianquetam o bispo e pressionam o centro com ...d5, preparando jogo nas diagonais."},
   {ply:20,text:"O rei branco perde a chance de rocar com segurança. Fischer começa a calcular ataques às peças centrais antes de se preocupar com a própria dama."},
   {ply:34,text:"O bispo entra em e6 e deixa a dama exposta de propósito. As peças pretas coordenam xeques na diagonal e na coluna e, criando uma iniciativa que dura muito além do sacrifício."}]
];
const LIBRARY_LESSONS = [
  {ply:30,question:"Que xeque obriga o cavalo a abandonar a coluna d?",
    moves:["Qb8+","Nxb8","Rd8#"],
    comments:["Db8+ dá xeque pela oitava fileira e oferece a dama ao cavalo de d7.",
      "O cavalo captura em b8. A coluna d fica aberta até d8.",
      "A torre dá mate em d8, protegida na diagonal pelo bispo de g5."],
    feedback:"O cavalo em d7 impede a entrada da torre. Db8+ força a captura em b8. Agora Td8 é mate porque o bispo de g5 protege d8.",
    takeaway:"Quando a única defesa é uma peça bloqueadora, calcule se pode atraí-la com xeque. Morphy construiu essa situação ao dobrar as torres na coluna d.",
    terms:["Desvio","Coluna aberta"]},
  {ply:42,question:"Que xeque desvia o cavalo de g8 e libera e7?",
    moves:["Qf6+","Nxf6","Be7#"],
    comments:["A dama dá xeque pela diagonal f6–e7–d8.",
      "Na partida, o cavalo de g8 captura em f6. Ao sair de g8, deixa de atacar e7.",
      "O bispo entra em e7 protegido pelo cavalo de d5. O cavalo de g7 cobre e8, e o de d5 também cobre c7."],
    feedback:"Em f6, a dama dá xeque. Na partida, o cavalo toma em f6 e o bispo chega a e7 com a proteção do cavalo de d5. O cavalo de g7 cobre e8. Se as pretas bloquearem com …Ce7, Bxe7 também é mate.",
    takeaway:"Antes de sacrificar, identifique a peça que protege a casa do mate e conte as fugas do rei na posição resultante.",
    terms:["Desvio","Rede de mate"]},
  {ply:35,question:"Se as brancas já aceitaram o sacrifício da dama, como as pretas começam a sequência de xeques?",
    moves:["Bxc4+","Kg1","Ne2+","Kf1","Nxd4+"],
    comments:["O bispo captura em c4 e dá xeque pela diagonal que termina em f1.",
      "O rei vai a g1. O cavalo preto pode abrir outro xeque sem perder a iniciativa.",
      "De e2, o cavalo ataca g1. As brancas precisam tirar o rei do xeque.",
      "O rei volta a f1, na diagonal que o cavalo em e2 ainda bloqueia.",
      "O cavalo toma o peão de d4 e libera o xeque do bispo de c4."],
    feedback:"Em c4, o bispo dá xeque pela diagonal c4–d3–e2–f1. Depois de Rg1, Ce2+ devolve o rei a f1 e permite Cxd4+, um xeque descoberto que ganha o peão de d4.",
    takeaway:"Calcule a posição depois de aceitar o sacrifício. Aqui bispo, cavalo e torre ganham tempos com xeques consecutivos, recuperam material e levam a vantagem até o final.",
    terms:["Xeque descoberto","Rede de mate"]}
];
const LIBRARY_TERMS={
  "Desvio":"Atrair uma peça para longe da tarefa de defesa que ela cumpre.",
  "Coluna aberta":"Coluna sem peões, por onde as torres podem penetrar na posição adversária.",
  "Rede de mate":"Coordenação de peças que cobre as casas de fuga e impede as defesas contra o mate.",
  "Xeque descoberto":"Uma peça se move e revela a linha de ataque de outra peça contra o rei.",
  "Peão passado":"Peão que não tem peões adversários à frente na mesma coluna nem nas colunas vizinhas para detê-lo.",
  "Torre na sétima":"Torre que penetra na fileira inicial dos peões adversários. Pode atacar vários alvos pela mesma fileira e limitar o rei na última."
};

const LIBRARY_VARIATIONS = [
  {ply:14,title:"O peão de b7 e a troca de damas",
    intro:"Compare a captura em b7 com Cc3, o lance da partida. Nesta linha, as pretas oferecem a troca de damas com xeque.",
    steps:[
      ["Qxb7","A dama ganha o peão e ameaça a torre de a8. As pretas podem reagir com um xeque antes de defender a torre."],
      ["Qb4+","O xeque em b4 oferece a troca. O bispo de f8 protege a dama pela diagonal que o avanço do peão d abriu."],
      ["Qxb4","As brancas aceitam a troca. O material ganho fica no tabuleiro, mas as damas já não participam do ataque."],
      ["Bxb4+","O bispo recaptura com xeque pela diagonal b4–e1. O rei branco precisa responder antes de desenvolver as outras peças."],
      ["Ke2","Nesta linha, o rei sai do xeque e perde o roque. Volte à partida para comparar com a torre em d1 após o roque grande de Morphy."]
    ]},
  {ply:36,title:"Recuperar o bispo em vez de manter a rede",
    intro:"Na partida, Anderssen jogou e5 para cortar a diagonal da dama. Compare com a alternativa que prepara a captura do bispo de g1.",
    steps:[
      ["Re1","A última torre sai de a1, que a dama preta ataca de b2, e passa a atuar na coluna e."],
      ["Bb7","O bispo de c8 entra na diagonal b7–h1 e passa a atacar o cavalo de d5, peça importante na rede de mate."],
      ["Kxg1","O rei captura o bispo de g1. Compare esse ganho de material com a posição da partida, na qual o rei branco ainda estava em f1 quando a dama tomou a torre."],
      ["Na6","As pretas desenvolvem o cavalo. A dama preta continua em b2 e ainda pode entrar na defesa pelas casas claras."],
      ["Qg3","A dama branca muda de diagonal. A partida seguiu por um ataque diferente, no qual a dama foi sacrificada em f6."]
    ]},
  {ply:34,title:"Trocar as damas e evitar os xeques da partida",
    intro:"Depois de ...Be6, Byrne tomou a dama em b6. Com Dxc3, as brancas podem seguir por uma troca de peças em vez de entrar na sequência histórica de xeques.",
    steps:[
      ["Qxc3","A dama branca toma o cavalo em c3. O bispo de c5 ainda pode ser capturado pela dama adversária."],
      ["Qxc5","A dama preta entra em c5 e captura o bispo. Agora as brancas podem trocar as damas com o peão de d4."],
      ["dxc5","O peão recaptura e sai da coluna d. A dama branca continua exposta em c3."],
      ["Bxc3","O bispo de g7 percorre a diagonal longa e captura a dama. A troca das damas se completa."],
      ["Bxe6","O bispo branco de e7 toma o de e6. O rei em f1 já não enfrenta a rede de xeques da partida, mas as pretas mantêm peças ativas."],
      ["Rxe6","A torre recaptura em e6 e continua ativa na coluna aberta. Compare as peças restantes com as da linha histórica após ...Bxc4+."]
    ]}
];

function libraryExerciseMove(move) {
  const {game,exercise}=master;
  const lesson=libraryLesson(game);
  if (!exercise||exercise.answered||!playerStudy.personalCurrent(master.studyAuthority)) return;
  recognitionTouch(exercise.recognition);
  exercise.answered=true;
  exercise.tried=move.san;
  exercise.correct=move.san===lesson.moves[0];
  learningMessage(uiText("Você escolheu {move}.",{move:localizedNotation(move.san)}));
  void saveLibraryAttempt(master,exercise);
}
async function saveLibraryAttempt(activity,exercise,retry=false){
  const {game,studyAuthority:authority}=activity;
  const active=()=>master===activity&&master.exercise===exercise&&playerStudy.personalCurrent(authority);
  if(!active()||!exercise.answered||exercise.saving||(retry&&exercise.saveIssue!=="retry"))return;
  exercise.saving=true;
  exercise.saveIssue=null;
  try{
    const pending=persistChapter(game,{},{authority,exercise:exercise.correct});
    if(pending){draw();await pending;}
  }catch(error){
    exercise.saveIssue=error?.message==="STUDY_SCOPE_CONCURRENT"?"changed":"retry";
  }
  exercise.saving=false;
  if(!exercise.saveIssue&&exercise.correct&&playerStudy.personalCurrent(authority)){
    if(playerStudy.personalMode(authority)==="device")recordTraining("library");
    void recognitionFinish(exercise.recognition,["biblioteca"],{correct:true,source:"library-exercise"});
  }
  if(!active())return;
  draw();
  if(retry)$(exercise.saveIssue==="retry"?"#retryLibrarySave":"#watchSolution")?.focus();
}
let studio=null;
const libraryState=readSaved("lcLibrary",{});
const LIBRARY_TOPICS={
  attack:"Ataque",defense:"Defesa",position:"Xadrez posicional",endgames:"Finais",
  masters:"Grandes mestres",classics:"Partidas clássicas",mistakes:"Aprendizado com erros"
};
let libraryTopic="all";
function libraryGames() { return [...MASTER_GAMES,...collectionItems("games")]; }
function libraryLesson(game) { return game.exercise||LIBRARY_LESSONS[MASTER_GAMES.indexOf(game)]; }
function libraryTranslation(game) {
  return LIBRARY_TRANSLATIONS[libraryKey(game)]?.[uiLanguage];
}
function libraryName(game) {
  return libraryTranslation(game)?.name??game.name;
}
function libraryVariations(game) {
  if (game.variations) return game.variations;
  const line=LIBRARY_VARIATIONS[MASTER_GAMES.indexOf(game)];
  return line?[line]:[];
}
function libraryVariationTranslation(game,line) {
  if (line.lang) return null;
  return libraryTranslation(game)?.variations?.[line.ply];
}
function libraryPassage(original,translation) {
  return {text:translation??original,lang:translation==null?"pt-BR":uiLanguage};
}
function libraryPassageHTML({text,lang}) {
  return '<span lang="'+lang+'">'+escapeHTML(text)+'</span>';
}
function libraryTopics(game) {
  return game.topics||(game.id==="xadrez-classico-v1/reti-tartakower-1910"
    ?["attack","masters","classics","mistakes"]:["classics"]);
}
function dueLibraryGames(games=libraryGames(),now=Date.now()) {
  return games.flatMap(game=>{
    const {answered,review}=savedChapter(game);
    if (!libraryLesson(game)||(!review&&!answered)) return [];
    const due=Number.isFinite(review?.due)?review.due:0;
    return due<=now?[{game,due}]:[];
  }).sort((a,b)=>a.due-b.due).map(({game})=>game);
}
/* Catalog composition from library2() in the approved entrega (proposta2.js). */
function libraryCatalogStatus(game,due) {
  const saved=savedChapter(game), labels=[];
  if (Number.isInteger(saved.bookmark)) labels.push(uiText("Posição marcada"));
  if (saved.last>0) labels.push(uiText("Leitura em andamento"));
  if (due.includes(game)) labels.push(uiText("Revisão disponível."));
  return labels.length?'<small class="library-card-status">'+escapeHTML(labels.join(" · "))+'</small>':"";
}
function libraryCatalogTitle(game) {
  const event=libraryTranslation(game)?.event??game.event;
  const parts=event.split(" · ");
  return (game===MASTER_GAMES[0]||game===MASTER_GAMES[1])&&parts.length>1?parts.at(-1):libraryName(game);
}
function renderLibraryMenu(menu) {
  const games=libraryGames(), due=dueLibraryGames(games);
  const topics=Object.entries(LIBRARY_TOPICS).filter(([topic])=>games.some(game=>libraryTopics(game).includes(topic)));
  if (libraryTopic!=="all"&&!topics.some(([topic])=>topic===libraryTopic)) libraryTopic="all";
  const available=games.map((game,index)=>({game,index}))
    .filter(({game})=>libraryTopic==="all"||libraryTopics(game).includes(libraryTopic));
  const featured=[...available].sort((a,b)=>{
    const x=savedChapter(a.game), y=savedChapter(b.game);
    const opened=item=>Number.isFinite(item.openedAt)?item.openedAt:0;
    return opened(y)-opened(x)||Number(y.last>0)-Number(x.last>0)||a.index-b.index;
  })[0];
  const rest=available.filter(item=>item!==featured);
  const bookInfo=game=>{
    const chapters=game.chapters||GAME_CHAPTERS[MASTER_GAMES.indexOf(game)]||[];
    return uiText(chapters.length===1?"Livro interativo · 1 capítulo":"Livro interativo · {count} capítulos",{count:chapters.length});
  };
  const feature=featured?(()=>{
    const {game,index}=featured, translated=libraryTranslation(game), saved=savedChapter(game);
    const title=libraryCatalogTitle(game), year=game.event.match(/\b\d{4}\b/)?.[0];
    const action=uiText(saved.last>0||Number.isFinite(saved.openedAt)?"Continuar leitura":"Começar leitura");
    return '<article class="bookcover" aria-labelledby="libraryFeatureTitle"><div class="cover-art" aria-hidden="true">'+
      '<span>'+escapeHTML(uiText("Clássicos do xadrez"))+'</span><strong>♞</strong><small>'+String(index+1).padStart(2,"0")+
      (year?' · '+year:'')+'</small></div><div class="library-feature-content"><div class="eyebrow">'+escapeHTML(bookInfo(game))+'</div>'+
      '<h2 id="libraryFeatureTitle">'+escapeHTML(title)+'</h2><p>'+escapeHTML(libraryName(game))+' · '+
      libraryPassageHTML(libraryPassage(game.theme,translated?.theme))+'</p>'+libraryCatalogStatus(game,due)+
      '<button class="primary library-read" type="button" data-master="'+index+'" aria-label="'+escapeHTML(action+' — '+libraryName(game))+'">'+
      learnIcon("arrow",true)+escapeHTML(action)+'</button></div></article>';
  })():"";
  const shortcuts=[['note','Enciclopédia','Consulte regras e conceitos com exemplos.','encyclopedia'],
    ['note','Caderno de estudos','Guarde posições, anotações e dúvidas para estudar com o tutor.','notebook'],
    ['download','Coleções opcionais','Instale puzzles e partidas comentadas para usar offline.','collections'],
    ['board','Meu repertório','Treine linhas próprias e importe ou exporte PGN.','repertoire'],
    ['board','Estudos de posição','Veja a posição, pense e depois confira a explicação.','studies']];
  menu.insertAdjacentHTML("beforeend",'<header class="learnhead library-catalog-head"><div><div class="eyebrow">'+uiText("Acervo de formação")+'</div><h1>'+uiText("Biblioteca")+'</h1></div>'+
    '<button class="quiet" type="button" id="libraryImport" title="'+escapeHTML(uiText("Importar PGN para o histórico"))+'">'+learnIcon("download",true)+uiText("Importar PGN")+'</button></header>'+
    '<div class="library-shelf">'+(due.length?'<section class="settings-card library-review-card"><h2>'+uiText("Revisão da Biblioteca")+'</h2>'+
    '<p>'+uiText(due.length===1?"{count} exercício disponível.":"{count} exercícios disponíveis.",{count:due.length})+'</p>'+
    '<button class="primary" id="libraryReview">'+escapeHTML(uiText("Revisar {game}",{game:libraryName(due[0])}))+'</button></section>':"")+
    '<section aria-labelledby="libraryShelfHeading"><div class="library-shelf-header">'+
    '<h2 id="libraryShelfHeading">'+uiText("Partidas comentadas")+'</h2>'+
    '<label>'+uiText("Tema")+' <select id="libraryTopic"><option value="all">'+uiText("Todos os temas")+'</option>'+
    topics.map(([topic,label])=>'<option value="'+topic+'">'+escapeHTML(uiText(label))+'</option>').join("")+'</select></label></div>'+feature+
    '<div class="explorelist library-books">'+rest.map(({game,index})=>{
      const translated=libraryTranslation(game);
      return '<button type="button" class="task" data-master="'+index+'"><span class="taskicon">'+learnIcon("library")+'</span><span class="tasktext"><strong>'+escapeHTML(libraryName(game))+'</strong>'+
        libraryPassageHTML(libraryPassage(game.event,translated?.event))+
        libraryPassageHTML(libraryPassage(game.theme,translated?.theme))+libraryCatalogStatus(game,due)+
        '</span>'+learnIcon("chevron",true)+'</button>';
    }).join("")+'</div></section><section class="library-resources" aria-labelledby="libraryResourcesHeading"><h2 id="libraryResourcesHeading">'+uiText("Ferramentas de estudo")+'</h2><div class="explorelist library-shortcuts">'+
    shortcuts.map(([icon,title,description,section])=>learnTask(icon,title,description,"","library:"+section)).join("")+'</div></section></div>');
  const heading=menu.querySelector(".library-catalog-head"), back=menu.querySelector("#learnHome");
  back.setAttribute("aria-label",uiText("‹ Aprender"));
  back.innerHTML=learnIcon("back",true);
  heading.prepend(back);
  placeQuickPlayConventional(heading);
  const filter=$("#libraryTopic");
  filter.value=libraryTopic;
  filter.onchange=()=>{
    libraryTopic=filter.value;
    renderLearnMenu();
    $("#libraryTopic").focus({preventScroll:true});
  };
  $("#libraryImport").onclick=()=>{selectTab("config");$("#pgnOpen")?.focus();$("#pgnOpen")?.click();};
  if (due.length) $("#libraryReview").onclick=()=>openMaster(due[0],true);
  menu.querySelectorAll("[data-master]").forEach(button=>button.onclick=()=>openMaster(games[button.dataset.master]));
  menu.querySelectorAll('[data-learn-action^="library:"]').forEach(button=>button.onclick=()=>openLearn(button.dataset.learnAction.slice(8)));
}

function libraryKey(game) { return game.id||String(MASTER_GAMES.indexOf(game)); }
function savedChapter(game) {
  const state=playerStudy.personalMode()==="device"?libraryState:playerStudy.personalValue("library",{});
  const item=state[libraryKey(game)];
  return record(item)?item:{};
}
function persistChapter(game,changes,{authority=master?.studyAuthority??playerStudy.capture(),note=null,exercise=null}={}) {
  if(!playerIdentity.reportCurrent(authority))return Promise.reject(Error("STUDY_SCOPE_UNAVAILABLE"));
  const id=libraryKey(game);
  const changedChapter=prev=>{
    if(note&&((prev.notes?.[note.index]??"")!==note.previous))throw Error("STUDY_SCOPE_CONCURRENT");
    const next={...prev,...changes};
    if(note)next.notes={...prev.notes,[note.index]:note.value};
    if(exercise!==null){
      const review=prev.review;
      if(!Number.isFinite(review?.due)||review.due<=Date.now())next.review=nextPracticeReview(review,exercise);
      if(exercise){next.answered=true;next.answeredAt=prev.answeredAt??Date.now();}
    }
    return next;
  };
  if(playerStudy.personalMode(authority)==="device"){
    // Preserve other chapters from disk and refuse to overwrite a changed one.
    const live=JSON.parse(localStorage.getItem("lcLibrary")??"{}");
    if(!record(live)||!record(libraryState)||(live[id]!==undefined&&!record(live[id]))||
       JSON.stringify(live[id])!==JSON.stringify(libraryState[id]))throw Error("STUDY_SCOPE_CONCURRENT");
    const next=changedChapter(live[id]??{});
    writeSaved("lcLibrary",{...live,[id]:next});
    libraryState[id]=next;
    return;
  }
  return playerStudy.mutatePersonal(authority,data=>{
    data.library??={};
    data.library[id]=changedChapter(data.library[id]??{});
    if(exercise===true)data.training=nextTrainingDays(data.training,"library");
  },{merge:true});
}
function saveChapterProgress(game,changes,options){
  try{const pending=persistChapter(game,changes,options);if(pending)pending.catch(()=>{const status=$("#libraryStatus");if(status&&master?.game===game)status.textContent=uiText("Não foi possível salvar o progresso da aula. Tente novamente.");});}
  catch(_){const status=$("#libraryStatus");if(status)status.textContent=uiText("Não foi possível salvar o progresso da aula. Tente novamente.");}
}
function showLibraryVariation(line,cursor) {
  const board=new Chess();
  let move=null;
  for (const san of [...master.game.moves.slice(0,line.ply),...line.steps.slice(0,cursor).map(([san])=>san)]) {
    move=board.move(san);
    if (!move) return;
  }
  if (master.index!==line.ply) saveChapterProgress(master.game,{last:line.ply});
  master.index=line.ply; master.branch=false; master.exercise=null;
  master.variant={line,cursor};
  g=board; sel=null;hint=null;AN=move&&cursor?{from:move.from,to:move.to}:null;
  const next=board.moves({verbose:true}).find(candidate=>candidate.san===line.steps[cursor]?.[0]);
  arrows=next?[[next.from,next.to,"#1F9D55"]]:[];
  const translation=libraryVariationTranslation(master.game,line);
  const original=cursor?line.steps[cursor-1]?.[1]:line.intro;
  const passage=libraryPassage(original,cursor?translation?.comments[cursor-1]:translation?.intro);
  if (line.lang) passage.lang=line.lang;
  msg((cursor?"<b>"+localizedNotation(move.san)+"</b>"+(passage.text?" · ":""):"")+
    (passage.text?libraryPassageHTML(passage):""),false,passage);
  draw();
}
function playFromLibrary() {
  if (g.game_over()) return;
  const position=validatedRecordMoves(g.history());
  const origin={master,g,flip,AN,arrows,hint,scroll:$("main").scrollTop,message:$("#msg").innerHTML};
  selectTab("jogar");
  studyReturn=origin;
  mode="historical";
  timeChoice=[0,0];
  newGame(null,position);
  $("#returnLibrary").focus();
}
async function returnLibrary() {
  const origin=studyReturn;
  if (!origin) return;
  selectTab("aprender");const epoch=TK;
  await playerStudy.ensure();
  if(TK!==epoch||tab!=="aprender")return;
  const authority=playerStudy.capture();
  if(origin.master.studyAuthority&&!playerStudy.returnAllowed(origin.master.studyAuthority,authority))return;
  origin.master.studyAuthority=authority;
  learnSection="masters";
  ({master,g,flip,AN,arrows,hint}=origin);
  $("#msg").innerHTML=origin.message;
  draw();
  $("main").scrollTop=origin.scroll;
  $("#libraryPlay")?.focus({preventScroll:true});
}
function libraryTools() {
  const {game,index,branch,exercise,variant}=master;
  const store=savedChapter(game);
  const gameIndex=MASTER_GAMES.indexOf(game), chapters=game.chapters||GAME_CHAPTERS[gameIndex]||[];
  const lesson=libraryLesson(game);
  const lines=libraryVariations(game);
  const displayedLine=variant?.line;
  const chapter=[...chapters].reverse().find(item=>item.ply<=index);
  const translation=libraryTranslation(game);
  const chapterText=chapter&&libraryPassage(chapter.text,translation?.chapters[chapter.ply]?.[1]);
  const chapterTitle=(item,n)=>item.title?libraryPassageHTML(libraryPassage(item.title,translation?.chapters[item.ply]?.[0])):
    escapeHTML(uiText("Capítulo {number}",{number:n+1}));
  const exerciseText=translation?.exercise;
  const saveNotice=exercise?.saving?"Salvando revisão…":
    exercise?.saveIssue==="changed"?"A Biblioteca mudou. Reabra o aplicativo para conferir a revisão.":
    exercise?.saveIssue?"Não foi possível salvar a resposta. Tente novamente.":"";
  const variationTitle=line=>libraryPassage(line.title,libraryVariationTranslation(game,line)?.title);
  const showReading=!exercise||exercise.answered;
  const panel=$("#learnActivity");
  if (chapter&&showReading) {
    $("#libraryChapterTitle").innerHTML=chapterTitle(chapter,chapters.indexOf(chapter));
    $("#libraryChapterTitle").insertAdjacentHTML("afterend",'<details id="libraryChapters"'+(master.chaptersOpen?' open':'')+'>'+
      '<summary>'+learnIcon("learn",true)+escapeHTML(uiText("Capítulos"))+'</summary>'+
      '<div class="library-reader-index" role="group" aria-label="'+escapeHTML(uiText("Capítulos"))+'">'+
      chapters.map((item,n)=>'<button type="button" data-chapter="'+item.ply+'"'+(item===chapter?' aria-current="location"':'')+'>'+
        chapterTitle(item,n)+'</button>').join("")+'</div></details>');
    $("#libraryChapters").ontoggle=event=>{
      if (event.target.isConnected) master.chaptersOpen=event.target.open;
    };
    const chapterCount=document.createElement("span");
    chapterCount.className="book-chapter-count";
    chapterCount.textContent=(chapters.indexOf(chapter)+1)+" / "+chapters.length;
    chapterCount.setAttribute("aria-label",uiText("Capítulo {number}",{number:chapters.indexOf(chapter)+1})+" / "+chapters.length);
    $(".library-reader-meta").append(chapterCount);
  }
  panel.insertAdjacentHTML("beforeend",
    (showReading&&chapterText?'<section class="study-tools bookchapter"><article class="library-reader-chapter"><h3>'+
     uiText("Sobre o capítulo")+'</h3><p>'+libraryPassageHTML(chapterText)+'</p>'+
     '<div class="action-grid"><button id="readChapter">'+uiText("Ouvir capítulo")+'</button></div></article></section>':"")+
    '<section class="study-tools bookcontext3">'+
    (variant?'<div id="bookVariantSteps" class="booknav3">'+
        '<button type="button" class="secondary" id="guidedPrevious"'+(variant.cursor===0?' disabled':'')+'>'+learnIcon("back",true)+uiText("Anterior na variante")+'</button>'+
        '<button type="button" class="primary" id="guidedNext"'+(variant.cursor===displayedLine.steps.length?' disabled':'')+'>'+learnIcon("chevron",true)+uiText("Próximo na variante")+'</button></div>':
      (showReading?lines:[]).map((line,n)=>'<section class="study-guide">'+
        '<h3>'+libraryPassageHTML(variationTitle(line))+'</h3><div class="action-grid action-grid-adaptive"><button '+(n===0?'id="guidedOpen" ':'')+'data-library-variation="'+n+
        '" aria-label="'+escapeHTML(uiText("Abrir variante comentada")+": "+variationTitle(line).text)+'">'+uiText("Abrir variante comentada")+'</button></div></section>').join(""))+
    '<div class="bookextras3"><button id="studyBranch">'+uiText(variant?.line.returnExercise?"Voltar ao exercício":branch||variant?"Voltar à partida":"Explorar variante")+'</button>'+
    '<button id="studyEval">'+uiText("Analisar posição")+'</button><button id="studyBookmark">'+uiText("Marcar posição")+'</button>'+
    (!exercise&&!g.game_over()?'<button id="libraryPlay">'+uiText("Jogar daqui contra o Maia")+'</button>':"")+
    (Number.isInteger(store.bookmark)?'<button id="studyJumpBookmark">'+uiText("Ir ao marcador")+'</button>':"")+'</div>'+
    '<label for="libraryNote">'+uiText("Minhas notas")+'</label><textarea id="libraryNote" rows="2" maxlength="1000"></textarea>'+
    '<p id="libraryStatus" role="status">'+(branch?uiText("Explorando uma variante independente."):"")+'</p></section>'+
    (lesson?'<section class="study-tools bookexercise'+(exercise?' insight':'')+'">'+
      '<h3 id="libraryQuestion" tabindex="-1">'+uiText("O que você jogaria?")+'</h3>'+
      (exercise?'<p>'+libraryPassageHTML(libraryPassage(lesson.question,exerciseText?.question))+'</p>':'<p>'+uiText("Encontre o lance decisivo nesta partida.")+'</p>')+
      (exercise?.answered?'<p role="status">'+escapeHTML(exercise.correct?uiText("Você encontrou o lance da partida."):
        uiText("{move} é outra ideia. Compare com o lance da partida.",{move:localizedNotation(exercise.tried)}))+
        ' '+libraryPassageHTML(libraryPassage(lesson.feedback,exerciseText?.feedback))+'</p>':"")+
      (saveNotice?'<p role="status" id="librarySaveStatus">'+uiText(saveNotice)+'</p>':"")+
      '<div class="action-grid action-grid-adaptive">'+
      (exercise?.saveIssue==="retry"?'<button type="button" id="retryLibrarySave">'+uiText("Tentar salvar novamente")+'</button>':"")+
      (exercise?.answered?'<button id="watchSolution">'+uiText("Ver sequência no tabuleiro")+'</button>':"")+
      '<button id="libraryExercise">'+uiText(exercise?"Recomeçar exercício":store.review||store.answered?"Revisar exercício":"Iniciar exercício")+'</button></div>'+
      (!saveNotice&&Number.isFinite(store.review?.due)?'<p>'+ escapeHTML(store.review.due<=Date.now()?uiText("Revisão disponível."):
        uiText("Próxima revisão em {time}.",{time:new Date(store.review.due).toLocaleString(uiLanguage)}))+'</p>':"")+
      (!exercise||exercise.answered?'<details><summary>'+uiText("Ensinamento da partida e glossário")+'</summary><p>'+
        libraryPassageHTML(libraryPassage(lesson.takeaway,exerciseText?.takeaway))+'</p><dl>'+
        lesson.terms.map(term=>'<dt>'+escapeHTML(uiText(term))+'</dt><dd>'+escapeHTML(uiText(LIBRARY_TERMS[term]))+'</dd>').join("")+'</dl></details>':"")+
      '</section>':""));
  if ($("#readChapter")) {
    $("#readChapter").disabled=!VOZ||!window.speechSynthesis;
    $("#readChapter").onclick=()=>speak(chapterText.text,chapterText.lang);
  }
  if($("#retryLibrarySave")){
    const activity=master;
    $("#retryLibrarySave").onclick=()=>saveLibraryAttempt(activity,exercise,true);
  }
  if ($("#libraryExercise")) $("#libraryExercise").onclick=()=>{
    showMaster(lesson.ply,true);
    $("#appMain").scrollTop=0;
    $("#libraryQuestion").focus({preventScroll:true});
  };
  if ($("#watchSolution")) $("#watchSolution").onclick=()=>{
    const material=exerciseText||lesson;
    const steps=lesson.moves.map((move,i)=>[move,[
      material.comments?.[i]||(i===0?material.feedback:""),
      i===lesson.moves.length-1?material.takeaway:""
    ].filter(Boolean).join(" ")]);
    showLibraryVariation({title:uiText("Solução do exercício"),lang:exerciseText?uiLanguage:"pt-BR",intro:material.question,ply:lesson.ply,steps,
      exerciseSource:lesson,returnExercise:master.tutorOrigin?exercise:null},0);
    $("#appMain").scrollTop=0;
    $("#guidedNext")?.focus({preventScroll:true});
  };
  if ($("#libraryPlay")) $("#libraryPlay").onclick=playFromLibrary;
  panel.querySelectorAll("[data-chapter]").forEach(button=>button.onclick=()=>{
    const ply=Number(button.dataset.chapter);
    master.chaptersOpen=true;
    showMaster(ply);
    $('[data-chapter="'+ply+'"]')?.focus({preventScroll:true});
  });
  panel.querySelectorAll("[data-library-variation]").forEach(button=>button.onclick=()=>{
    showLibraryVariation(lines[Number(button.dataset.libraryVariation)],0);
    $("#appMain").scrollTop=0;
    $("#guidedNext")?.focus({preventScroll:true});
  });
  if (variant) {
    const navigate=(selector,cursor)=>{
      showLibraryVariation(variant.line,cursor);
      ($(selector+":enabled")||$("#studyBranch")).focus({preventScroll:true});
    };
    $("#guidedPrevious").onclick=()=>navigate("#guidedPrevious",variant.cursor-1);
    $("#guidedNext").onclick=()=>navigate("#guidedNext",variant.cursor+1);
  }
  $("#studyBranch").onclick=()=>{
    if (master.variant) {
      if(variant.line.returnExercise){
        showMaster(index,true,variant.line.returnExercise);
        $("#watchSolution")?.focus();
        return;
      }
      showMaster(index);
      const guidedIndex=lines.indexOf(variant.line);
      $(guidedIndex===-1?"#libraryExercise":'[data-library-variation="'+guidedIndex+'"]')?.focus();
    } else if (master.branch) {
      showMaster(index);
      $("#studyBranch")?.focus({preventScroll:true});
    } else {
      master.exercise=null; master.branch=true;
      msg(uiText("Explore lances no tabuleiro. A partida original continua disponível.")); draw();
      $("#appMain").scrollTop=0;
      $("#studyBranch")?.focus({preventScroll:true});
    }
  };
  $("#studyBookmark").onclick=async()=>{const activity=master;try{await persistChapter(game,{bookmark:index});if(master!==activity)return;draw();$("#libraryStatus").textContent=uiText("Posição marcada.");}catch(_){if(master===activity&&$("#libraryStatus"))$("#libraryStatus").textContent=uiText("Não foi possível salvar o progresso da aula. Tente novamente.");}};
  if ($("#studyJumpBookmark")) $("#studyJumpBookmark").onclick=()=>showMaster(store.bookmark);
  const field=$("#libraryNote"),noteStatus=$("#libraryStatus"),activity=master;
  let previous=typeof store.notes?.[index]==="string"?store.notes[index]:"";
  field.value=previous;
  field.onchange=async()=>{
    if(!field.isConnected||master!==activity||!playerStudy.personalCurrent(activity.studyAuthority))return;
    const value=field.value.trim();
    try{
      await persistChapter(game,{},{authority:activity.studyAuthority,note:{index,previous,value}});
      previous=value;
      if(field.isConnected&&field.value.trim()===value)noteStatus.textContent=uiText("Nota salva.");
    }catch(error){
      if(field.isConnected&&field.value.trim()===value)noteStatus.textContent=uiText(error?.message==="STUDY_SCOPE_CONCURRENT"?
        "A nota não foi salva. Copie seu texto antes de sair e confira as alterações em outra aba.":
        "Não foi possível salvar a nota. Copie o texto antes de sair.");
    }
  };
  const showLibraryReport=()=>{
    const report=master.boardEvaluation;
    if(report?.fen!==g.fen()||!report.result)return;
    const result=report.result,pv=result.pv?.length?line(report.fen,result.pv,5,localizedNotation).s.join(" "):"";
    $("#libraryStatus").textContent=[uiText(result.source),result.provisional?uiText("Provisória"):"",pv].filter(Boolean).join(" · ");
  };
  showLibraryReport();
  $("#studyEval").onclick=async()=>{
    const fen=g.fen(), marker=master;
    const request={fen};marker.boardEvaluation=request;renderBoardEvaluation();
    $("#libraryStatus").textContent=uiText("Analisando esta posição…");
    const result=await evalFen(fen);
    if (tab!=="aprender"||master!==marker||marker.boardEvaluation!==request||g.fen()!==fen||!$("#libraryStatus")) return;
    request.result=result;renderBoardEvaluation();
    if(result){showLibraryReport();revealBoardEvaluation("studyEval");}else $("#libraryStatus").textContent=uiText("Avaliação indisponível.");
  };
}

function libraryScore(panel,game,index) {
  const pairs=[];
  for (let start=0;start<game.moves.length;start+=2) {
    const moves=game.moves.slice(start,start+2).map((san,offset)=>{
      const ply=start+offset+1;
      const notation=localizedNotation(san);
      const label=(start/2+1)+(offset?'… ':'. ')+notation;
      return '<button type="button" data-library-ply="'+ply+'"'+(ply===index?' aria-current="step"':'')+'>'+
        '<span class="sr-only">'+escapeHTML(label)+'</span><span aria-hidden="true">'+escapeHTML(notation)+'</span></button>';
    }).join("");
    pairs.push('<li><span>'+(start/2+1)+'.</span>'+moves+'</li>');
  }
  panel.querySelector(".master-controls").insertAdjacentHTML("afterend",
    '<details class="library-reader-score"'+(master.scoreOpen?' open':'')+'><summary>'+uiText("Lances da partida")+
    '</summary><ol>'+pairs.join("")+'</ol></details>');
  const score=panel.querySelector(".library-reader-score"), list=score.querySelector("ol");
  const active=list.querySelector('[aria-current="step"]');
  const reveal=()=>{
    if (score.open&&active) list.scrollTop=Math.max(0,active.offsetTop-list.clientHeight/2);
  };
  score.ontoggle=()=>{
    if (!score.isConnected||!master) return; // toggle is asynchronous; the reader may be closed.
    master.scoreOpen=score.open;
    reveal();
  };
  list.onclick=event=>{
    const move=event.target.closest("[data-library-ply]");
    if (!move) return;
    master.scoreOpen=score.open;
    showMaster(Number(move.dataset.libraryPly));
    panel.querySelector('[data-library-ply="'+move.dataset.libraryPly+'"]')?.focus({preventScroll:true});
  };
  reveal();
}

function fenPosition(fen) {
  const value=fen.trim().replace(/\s+/g," "), validator=new Chess();
  if (!validator.validate_fen(value).valid||!validator.load(value)) throw new Error("FEN inválida.");
  const pieces=validator.board().flat().filter(Boolean);
  if (["b","w"].some(color=>pieces.filter(p=>p.type==="k"&&p.color===color).length!==1)||
    validator.board()[0].concat(validator.board()[7]).some(p=>p?.type==="p")) {
    throw new Error("A posição deve ter dois reis e nenhum peão na primeira ou oitava fileira.");
  }
  const reverse=value.split(" ");
  reverse[1]=reverse[1]==="w"?"b":"w";
  reverse[3]="-";
  if (new Chess(reverse.join(" ")).in_check()) throw new Error("O lado que acabou de jogar está em xeque.");
  return validator;
}
function learningMessage(message,error=false) {
  const text=uiText(message);
  msg('<span lang="'+uiLanguage+'">'+escapeHTML(text)+'</span>',error,{text,lang:uiLanguage});
}
/* FEN imports use the same position and metadata validation as the real editor. */
function validateLabFen(value) {
  const fields=value.trim().split(/\s+/);
  if(fields.length!==6||!/^[prnbqkPRNBQK1-8/]+$/.test(fields[0])) throw new Error("FEN inválida.");
  if(!fields.slice(4).every(n=>/^\d+$/.test(n)&&Number.isSafeInteger(Number(n)))||Number(fields[5])<1) throw new Error("Informe um contador de meios-lances a partir de zero e um número de lance a partir de um.");
  const position=fenPosition(value), editor=editorState(position);
  const rights=fields[2];
  if(rights!=="-"&&[...rights].some(right=>!editorRights(editor).includes(right))) throw new Error("Direitos de roque incompatíveis com as peças da posição.");
  return editorPosition(editor);
}
function cancelLabAnalysis() {
  if(studio?.labAnalysis?.controller) studio.labAnalysis.controller.abort();
  if(studio) studio.labAnalysis=null;
  cancelNotebookAnalysis();
}
function renderLabAnalysis() {
  const status=$("#labAnalysisStatus"), run=$("#labAnalyze"), cancel=$("#labCancelAnalysis");
  if(!status||!run||!cancel) return;
  const report=studio.labAnalysis?.fen===g.fen()?studio.labAnalysis:null;
  const moveFocus=report?.controller?document.activeElement===run:document.activeElement===cancel;
  run.disabled=Boolean(report?.controller);cancel.hidden=!report?.controller;
  if(moveFocus) (report?.controller?cancel:run).focus({preventScroll:true});
  renderBoardEvaluation();
  status.textContent=report?.controller?uiText("Analisando esta posição…"):report?.cancelled?uiText("Operação cancelada."):report?.result?[
    uiText(report.result.source),report.result.provisional?uiText("Provisória"):null,
    report.result.pv?.length?line(report.fen,report.result.pv,6,localizedNotation).s.join(" "):null
  ].filter(Boolean).join(" · "):report?uiText("Avaliação indisponível."):"";
}
async function analyzeLabPosition() {
  const activity=studio,fen=g.fen(),controller=new AbortController();
  cancelLabAnalysis();
  const report={fen,controller};activity.labAnalysis=report;renderLabAnalysis();
  const result=await evalFen(fen,"deep",controller.signal);
  if(studio!==activity||activity.labAnalysis!==report||g.fen()!==fen||activity.editor||tab!=="aprender") return;
  report.controller=null;report.result=result;report.cancelled=controller.signal.aborted;renderLabAnalysis();if(result&&!report.cancelled)revealBoardEvaluation("labAnalyze");contentReportRefresh("lab");
}
// A presentation uses the open lab board. Its first ply is also the limit for going back.
function labPresentation(panel) {
  const activity=studio, demo=activity.labDemo, board=g;
  const current=()=>tab==="aprender"&&learnSection==="lab"&&studio===activity&&studio.labDemo===demo&&g===board;
  const moves=board.history().slice(demo.start);
  const line=moves.map((move,i)=>{
    const ply=i+demo.black;
    const number=demo.number+Math.floor(ply/2);
    const prefix=ply%2===0?number+". ":i===0?number+"… ":"";
    return prefix+localizedNotation(move);
  }).join(" ");
  panel.innerHTML='<article class="fen-lab"><header class="unit-intro"><div class="eyebrow">'+uiText("Laboratório FEN")+'</div>'+
    '<h2 tabindex="-1">'+uiText("Demonstração")+'</h2><p class="lede">'+
    uiText(pen?"Marque a origem e o destino da seta.":"Jogue pelos dois lados ou use setas.")+'</p></header>'+
    '<section class="fen-card"><div class="action-grid">'+
    '<button type="button" id="demoArrows" aria-pressed="'+pen+'">'+uiText("Setas")+'</button>'+
    '<button type="button" id="studioFlip" aria-pressed="'+flip+'">'+uiText("Inverter tabuleiro")+'</button>'+
    '<button type="button" id="demoUndo">'+uiText("Voltar um lance")+'</button>'+
    '<button type="button" id="studioReset">'+uiText("Recomeçar")+'</button></div></section>'+
    (line?'<section class="fen-card"><h3>'+uiText("Lances da demonstração")+'</h3><p id="demoMoves" dir="ltr">'+escapeHTML(line)+'</p></section>':"")+
    '<button type="button" id="studioBack" class="learn-back" hidden>'+uiText("Voltar")+'</button></article>';
  const refocus=id=>$(id)?.focus({preventScroll:true});
  function clearMarks() {
    sel=null; pf=null; pen=false; arrows=[]; hint=null; AN=null;
  }
  function rewind(all) {
    if(!current()||!moves.length) return;
    for(let i=0;i<(all?moves.length:1);i++)board.undo();
    clearMarks();st();draw();
    refocus(moves.length>1&&!all?"#demoUndo":"#demoArrows");
  }
  $("#demoUndo").disabled=$("#studioReset").disabled=!moves.length;
  $("#demoUndo").onclick=()=>rewind(false);
  $("#studioReset").onclick=()=>rewind(true);
  $("#demoArrows").onclick=()=>{
    if(!current())return;
    sel=null;$("#pen").click();refocus("#demoArrows");
  };
  $("#studioFlip").onclick=()=>{
    if(!current())return;
    flip=!flip;sel=null;pf=null;draw();refocus("#studioFlip");
  };
  $("#studioBack").onclick=()=>{
    if(!current())return;
    clearMarks();delete activity.labDemo;draw();
    $("#studioDemo").focus();
  };
}
function labPanel() {
  const panel=$("#learnActivity");
  if(studio.labDemo)return labPresentation(panel);
  panel.innerHTML='<article class="fen-lab"><header class="unit-intro"><div class="eyebrow">'+uiText("Ferramentas de análise")+'</div><h2 tabindex="-1">'+uiText("Laboratório FEN")+'</h2><p class="lede">'+uiText("Jogue pelos dois lados para explorar a posição.")+'</p></header><section class="fen-card"><label for="studioFen">'+uiText("Posição FEN")+'</label><textarea id="studioFen" rows="2" spellcheck="false" autocapitalize="none"></textarea><p id="labFenStatus" role="status"></p><div class="action-grid"><button class="primary" id="studioLoad">'+uiText("Carregar posição")+'</button><button id="studioEditor">'+uiText("Editar tabuleiro")+'</button></div></section><section class="fen-card"><h3>'+uiText("Ferramentas")+'</h3><div class="action-grid"><button id="studioReset">'+uiText("Recomeçar")+'</button><button id="studioFlip" aria-pressed="'+flip+'">'+uiText("Inverter tabuleiro")+'</button><button id="studioNotebook">'+uiText("Salvar no caderno")+'</button></div></section>'+
    (!window.LanceDesktopEngine?'<section class="fen-card"><h3>'+uiText("Análise da posição")+'</h3><div class="action-grid"><button id="labAnalyze">'+uiText("Analisar com Lite")+'</button><button id="labCancelAnalysis" hidden>'+uiText("Cancelar")+'</button></div><p role="status" id="labAnalysisStatus"></p></section>':"")+
    '<button type="button" class="learn-back" id="studioBack" hidden>'+uiText("Voltar")+'</button></article>';
  const field=$("#studioFen");field.value=studio.fenDraft??g.fen();
  const demo=document.createElement("button");
  demo.id="studioDemo";demo.type="button";demo.textContent=uiText("Demonstrar posição");
  $("#studioNotebook").after(demo);
  demo.onclick=()=>{
    if(!demo.isConnected||tab!=="aprender"||learnSection!=="lab"||!studio||studio.editor||studio.notebook||studio.study)return;
    if(studio.desktopOperation||field.value.trim()!==g.fen()){
      $("#labFenStatus").textContent=uiText(studio.desktopOperation?
        "Aguarde o fim da operação ou cancele antes de demonstrar.":"Carregue a posição editada antes de demonstrar.");
      $("#labFenStatus").scrollIntoView({block:"nearest"});
      return;
    }
    cancelLabAnalysis();
    studio.labDemo={start:g.history().length,black:Number(g.turn()==="b"),number:Number(g.fen().split(" ")[5])};
    sel=null;pf=null;pen=false;arrows=[];hint=null;AN=null;
    if(g.game_over())learningMessage(g.in_checkmate()?"Xeque-mate.":"Empate.");
    else st();
    draw();$("#appMain").scrollTop=0;
    $("#fenWorkspaceHeading h2")?.focus({preventScroll:true});
  };
  field.oninput=()=>{studio.fenDraft=field.value;field.removeAttribute("aria-invalid");$("#labFenStatus").textContent="";};
  $("#studioLoad").onclick=()=>{try{openStudio(null,validateLabFen(field.value).fen());$("#studioFen").focus({preventScroll:true});}catch(error){$("#labFenStatus").textContent=uiText(error.message);field.setAttribute("aria-invalid","true");field.setAttribute("aria-describedby","labFenStatus");field.focus();}};
  $("#studioEditor").onclick=beginEditor;
  $("#studioBack").onclick=()=>{openLearn(learnSection);$("#openStudio")?.focus({preventScroll:true});};
  $("#studioReset").onclick=()=>{openStudio(null,studio.fen);$("#studioReset").focus({preventScroll:true});};
  $("#studioFlip").onclick=()=>{flip=!flip;sel=null;draw();$("#studioFlip").focus({preventScroll:true});};
  $("#studioNotebook").onclick=()=>editNotebook(null,g.fen());
  if($("#labAnalyze")) {$("#labAnalyze").onclick=analyzeLabPosition;$("#labCancelAnalysis").onclick=()=>{studio.labAnalysis?.controller?.abort();};renderLabAnalysis();}
  if(window.LanceDesktopEngine) bindDesktopAnalysis(panel,studio);
}
function openStudio(study=null,fen=new Chess().fen(),notebook=null) {
  if(notebook&&onlineRoom.session&&!notebookItems().some(item=>item.id===notebook.id&&item.updatedAt===notebook.updatedAt))return;
  const position=fenPosition(study?.fen||fen);
  cancelLabAnalysis();
  TK++; lock=false; sel=null; arrows=[]; hint=null; AN=null;
  g=position;
  studio={study,notebook,fen:g.fen(),side:g.turn(),done:false,step:0,...((notebook||study)?{studyAuthority:playerStudy.capture()}: {})};
  flip=g.turn()==="b";
  learningMessage(study?study.text:"Jogue pelos dois lados para explorar a posição.");
  draw(); $("main").scrollTop=0;
  if (notebook) $("#studyPositionHeading h2, #learnActivity h2")?.focus({preventScroll:true});
}
/* Endgame exercise surface: use the approved focuswork/unit-practice structure.
   Study definitions, moves, engine replies and training records remain authoritative. */
function endgameMode(study) {
  return study.steps?"Sequência guiada":study.goal==="promotion"?"Promoção contra o motor":"Mate contra o motor";
}
function endgamePanel() {
  const {study,step,done,outcome}=studio, lesson=study.curriculum;
  const phase=uiText(endgameMode(study)), status=uiText(outcome==="completed"?"Atividade concluída":done?"Atividade encerrada":lock?"Buscando a resposta da defesa…":"Em andamento");
  $("#curriculumSessionStage").textContent=uiText("Finais")+" · "+phase;
  $("#curriculumSessionTurn").textContent=done?status:uiText(g.turn()==="w"?"Brancas jogam":"Pretas jogam");
  const panel=$("#learnActivity");
  panel.innerHTML='<article class="endgame-work unit-practice"><header class="unit-intro"><div class="eyebrow">'+escapeHTML(phase)+'</div><h2 tabindex="-1">'+escapeHTML(uiText(study.title))+'</h2><p class="lede">'+uiText(studio.side==="w"?"Você joga de brancas":"Você joga de pretas")+'</p></header><div class="endgame-status"><strong>'+escapeHTML(status)+'</strong>'+
    (study.steps?'<p>'+uiText("Etapas concluídas: {count} de {total}",{count:step,total:study.steps.length})+'</p><progress value="'+step+'" max="'+study.steps.length+'" aria-label="'+escapeHTML(uiText("Etapas concluídas"))+'"></progress>':"")+'</div>'+
    '<div class="action-grid endgame-actions"><button type="button" id="studioReset">'+uiText("Recomeçar")+'</button><button type="button" id="studioFlip" aria-pressed="'+flip+'">'+uiText("Inverter tabuleiro")+'</button>'+
    (lesson?'<button class="primary" id="'+lesson.button+'">'+uiText(lesson.label)+'</button>':"")+'</div><button type="button" class="learn-back quiet" id="studioBack">'+uiText(learnSection==="encyclopedia"?"Voltar à enciclopédia":"Voltar aos finais")+'</button></article>';
  $("#studioBack").onclick=()=>{const id=study.id;openLearn(learnSection);$('[data-study="'+id+'"]')?.focus({preventScroll:true});};
  $("#studioReset").onclick=()=>{openStudio(study,studio.fen);$("#studioReset").focus({preventScroll:true});};
  $("#studioFlip").onclick=()=>{flip=!flip;sel=null;draw();$("#studioFlip").focus({preventScroll:true});};
  if(lesson) $("#"+lesson.button).onclick=()=>{openLearn("curriculum");openCurriculumStage(lesson.id,"example");$("#curriculumContinue").focus();};
}
function studioPanel() {
  if (studio.editor) return renderEditor($("#learnActivity"));
  if (studio.curriculum) return curriculumPanel();
  if (studio.diagnostic) return diagnosticPanel();
  if (studio.study) return endgamePanel();
  if (studio.notebook) return notebookPanel();
  if (learnSection==="lab") return labPanel();
  const lesson=studio.study?.curriculum;
  const notebook=studio.notebook;
  const name=notebook?.title??uiText(studio.study?.title||"Laboratório FEN");
  $("#learnActivity").innerHTML='<button class="learn-back" id="studioBack">'+uiText("‹ Voltar")+'</button><h2 tabindex="-1">'+
    escapeHTML(name)+'</h2>'+
    '<div class="row"><button id="studioReset">'+uiText("Recomeçar")+'</button><button id="studioFlip">'+uiText("Inverter tabuleiro")+'</button></div>'+
    (!studio.study?'<button id="studioNotebook">'+uiText("Salvar no caderno")+'</button>':"")+
    (notebook?'<section class="study-tools">'+
      (notebook.note?'<p>'+escapeHTML(notebook.note)+'</p>':"")+
      (notebook.question?'<p>'+uiText(notebook.resolvedAt?"Dúvida resolvida":"Minha dúvida")+' · '+escapeHTML(notebook.question)+'</p>'+
        '<button id="notebookQuestionToggle">'+uiText(notebook.resolvedAt?"Reabrir dúvida":"Marcar dúvida como resolvida")+'</button>'+
        '<p role="status" id="notebookQuestionStatus"></p>':"")+
      '<button id="notebookAnalyze">'+uiText("Analisar posição com o tutor")+'</button>'+
      '<p role="status" id="notebookAnalysisStatus">'+escapeHTML(
        studio.notebookAnalysis?.fen===g.fen()?studio.notebookAnalysis.text:"")+'</p></section>':"")+
    (lesson?'<button id="'+lesson.button+'">'+uiText(lesson.label)+'</button>':"")+
    (!studio.study?'<label for="studioFen">'+uiText("Posição FEN")+'</label><input id="studioFen" type="text">'+
      '<button id="studioLoad">'+uiText("Carregar posição")+'</button><button id="studioEditor">'+uiText("Editar tabuleiro")+'</button>':"");
  $("#studioBack").onclick=()=>openLearn(learnSection);
  $("#studioReset").onclick=()=>openStudio(studio.study,studio.fen,studio.notebook);
  $("#studioFlip").onclick=()=>{flip=!flip;sel=null;draw();};
  if ($("#studioNotebook")) $("#studioNotebook").onclick=()=>editNotebook(null,g.fen());
  if ($("#notebookAnalyze")) $("#notebookAnalyze").onclick=tutorNotebookPosition;
  if ($("#notebookQuestionToggle")) $("#notebookQuestionToggle").onclick=toggleNotebookQuestion;
  if (lesson) $("#"+lesson.button).onclick=()=>{
    openLearn("curriculum");
    openCurriculumStage(lesson.id,"example");
    $("#curriculumContinue").focus();
  };
  if ($("#studioFen")) {
    $("#studioEditor").onclick=beginEditor;
    $("#studioFen").value=g.fen();
    $("#studioLoad").onclick=()=>{
      try { openStudio(null,$("#studioFen").value); }
      catch (error) { learningMessage(error.message,true); }
    };
    if (window.LanceDesktopEngine&&!notebook) bindDesktopAnalysis($("#learnActivity"),studio);
  }
}

async function bindDesktopAnalysis(panel,activity) {
  const engine=window.LanceDesktopEngine;
  const state=await engine.status().catch(()=>null);
  if (!state?.supported||studio!==activity||!panel.querySelector("#studioFen")||panel.querySelector("#desktopAnalysis")) return;
  const fen=g.fen();
  panel.insertAdjacentHTML("beforeend",'<section class="study-tools" id="desktopAnalysis"><h3>'+uiText("Análise da posição")+'</h3>'+
    '<p>'+uiText("O Stockfish completo é opcional. O download usa 81,4 MB e a análise pode usar mais memória que o Lite.")+'</p>'+
    '<div class="row"><button data-desktop-engine="lite">'+uiText("Analisar com Lite")+'</button>'+
    '<button data-desktop-engine="'+(state.installed?"native":"install")+'">'+
      uiText(state.installed?"Analisar com Stockfish completo":"Baixar Stockfish completo")+'</button>'+
    '<button id="desktopEngineCancel">'+uiText("Cancelar")+'</button></div><p id="desktopEngineStatus" role="status"></p></section>');
  const area=panel.querySelector("#desktopAnalysis");
  if(activity.desktopReport?.result&&activity.desktopReport.fen===g.fen())contentReportRefresh("lab");
  const status=area.querySelector("#desktopEngineStatus");
  const buttons=area.querySelectorAll("[data-desktop-engine]");
  const cancel=area.querySelector("#desktopEngineCancel");
  const operation=activity.desktopOperation;
  cancel.hidden=!operation||operation==="lite";
  cancel.onclick=()=>engine.cancel().catch(()=>{});
  status.textContent=operation?uiText(operation==="install"?"Baixando o motor…":"Analisando esta posição…"):
    activity.desktopReport?.fen===fen?activity.desktopReport.text:"";
  for (const button of buttons) {
    button.disabled=Boolean(operation);
    button.onclick=async()=>{
      const action=button.dataset.desktopEngine;
      if (activity.desktopOperation) return;
      activity.desktopOperation=action;activity.desktopReport=null;renderBoardEvaluation();
      for (const control of buttons) control.disabled=true;
      cancel.hidden=action==="lite";
      status.textContent=uiText(action==="install"?"Baixando o motor…":"Analisando esta posição…");
      const timer=action==="install"?setInterval(async()=>{
        const update=await engine.status().catch(()=>null);
        const display=activity===studio?$("#desktopEngineStatus"):null;
        if (display&&activity.desktopOperation==="install"&&Number.isFinite(update?.progress)) {
          display.textContent=uiText("Download do motor: {percent}%",{percent:update.progress});
        }
      },500):null;
      let text=uiText("Avaliação indisponível."),evaluation=null;
      try {
        if (action==="install") {
          const result=await engine.install(uiLanguage);
          text=uiText(result.ok?"Stockfish completo instalado.":result.cancelled?"Operação cancelada.":"Não foi possível instalar o motor.");
        } else {
          let result=action==="native"?await evalDesktopFen(fen):await evalFen(fen,"deep");
          if (!result&&action==="native"&&activity===studio&&g.fen()===fen) result=await evalFen(fen,"deep");
          if (result) {
            evaluation=result;
            const pv=result.pv?.length?line(fen,result.pv,5,localizedNotation).s.join(" "):"";
            text=[uiText(result.source),result.provisional?uiText("Provisória"):null,pv].filter(Boolean).join(" · ");
          }
        }
      } catch (error) {
        if (error.name==="AbortError") text=uiText("Operação cancelada.");
      } finally {
        clearInterval(timer);
        activity.desktopOperation=null;
        activity.desktopReport={fen,text,result:evaluation};
        if(activity===studio)renderBoardEvaluation();
        if (activity===studio&&$("#desktopAnalysis")) {
          $("#desktopAnalysis").remove();
          void bindDesktopAnalysis(panel,activity);
        }
      }
    };
  }
}

async function studioMove(m) {
  if (!studio||studio.done) return;
  if (studio.curriculum) return curriculumMove(m);
  if (studio.diagnostic) return diagnosticSubmit(m);
  const token=TK, activity=studio;
  const step=activity.study?.steps?.[activity.step];
  const feedback=step?.move===m.san?step.text:step?.alternatives?.[m.san];
  if (step&&!feedback) {
    learningMessage("Tente um lance que execute o plano deste exercício.",true); draw(); return;
  }
  if (!play(m)) return;
  arrows=[]; hint=null;
  if (!activity.study) {
    cancelLabAnalysis();delete activity.fenDraft;
    if(activity.labDemo&&g.game_over())learningMessage(g.in_checkmate()?"Xeque-mate.":"Empate.");
    else st();
    draw(); return;
  }
  if (step) {
    if (step.reply) play(g.moves({verbose:true}).find(candidate=>candidate.san===step.reply));
    activity.step++;
    activity.done=activity.step===activity.study.steps.length;
    if (activity.done) {activity.outcome="completed";recordOwnedTraining("endings",activity.studyAuthority);}
    learningMessage(feedback); draw(); return;
  }
  if (g.in_checkmate() || m.promotion&&activity.study.goal==="promotion") {
    recordOwnedTraining("endings",activity.studyAuthority);
    activity.done=true; activity.outcome="completed"; learningMessage(g.in_checkmate()?"Xeque-mate. Exercício concluído.":"Peão promovido. Exercício concluído."); draw(); return;
  }
  if (g.game_over()) { activity.done=true;learningMessage("A posição terminou empatada. Recomece e procure outro plano.");draw();return; }
  lock=true; learningMessage("Buscando a resposta da defesa…"); draw();
  const result=await evalFen(g.fen());
  if (token!==TK||studio!==activity) return;
  const reply=g.moves({verbose:true}).find(candidate=>moveCode(candidate)===result?.best);
  if (!reply) { lock=false; activity.done=true; learningMessage("Defesa indisponível. Recomece para tentar novamente.",true); draw(); return; }
  play(reply);
  lock=false;
  if (g.game_over()) {
    activity.done=true;
    learningMessage(g.in_checkmate()?"O defensor deu mate. Recomece e proteja seu rei.":"A posição terminou empatada. Recomece para tentar outra sequência.");
  }
  else st();
  draw();
}
/* The approved prototype has only illustrative links for these sections.
   Reuse its learnhead, explorelist and readingpage with the complete real catalogue. */
function studyCatalog(menu,section) {
  const endings=section==="endings", heading=document.createElement("header");
  heading.className="learnhead study-catalog-head";
  heading.innerHTML='<div><div class="eyebrow">'+uiText(endings?"Formação individual":"Acervo de formação")+'</div><h1>'+uiText(endings?"Finais":"Enciclopédia")+'</h1><p class="lede">'+uiText(endings?"Estude e pratique posições reais de finais.":"Conceitos e definições")+'</p></div>';
  const back=menu.querySelector("#learnHome");back.setAttribute("aria-label",uiText("‹ Aprender"));back.innerHTML=learnIcon("back",true);heading.prepend(back);menu.append(heading);placeQuickPlayConventional(heading);
  if(endings){
    const groups=[["Técnicas de mate",["dama","torre","bispos","cavalo","cavalo-canto"]],["Finais de peões e torres",["lucena","oposicao","philidor"]],["Defesas e bloqueios",["bispo-canto","bispos-opostos","cavalo-sacrificio"]]];
    for(const [name,ids] of groups){
      const list=document.createElement("section");list.className="explorelist endgame-list";
      list.innerHTML='<h2>'+uiText(name)+'</h2>'+ids.map(id=>{const study=STUDIES.find(item=>item.id===id);return '<button type="button" class="task" data-study="'+id+'"><span class="taskicon">'+learnIcon("board")+'</span><span class="tasktext"><strong>'+escapeHTML(uiText(study.title))+'</strong><span>'+escapeHTML(uiText(endgameMode(study)))+' · '+uiText(study.fen.split(" ")[1]==="w"?"Brancas":"Pretas")+'</span></span>'+learnIcon("chevron",true)+'</button>';}).join("");menu.append(list);
    }
  } else {
    const list=document.createElement("div");list.className="readingpage encyclopedia-list";
    list.innerHTML=CONCEPTS.map(term=>'<section class="concept-entry"><div class="eyebrow">'+uiText("Conceito")+'</div><h2>'+escapeHTML(uiText(term.title))+'</h2><p>'+escapeHTML(uiText(term.text))+'</p><button class="secondary" data-study="'+term.study+'">'+learnIcon("board",true)+uiText("Ver no tabuleiro")+'</button></section>').join("");menu.append(list);
    [...list.querySelectorAll(".concept-entry")].forEach((entry,index)=>contentReportAction(entry,()=>tab==="aprender"&&learnSection==="encyclopedia"&&entry.isConnected?crContext("study",CONCEPTS[index].study,"encyclopedia-entry-"+index):null));
  }
}
function learnMore(menu,section) {
  if (section==="endings"||section==="encyclopedia") studyCatalog(menu,section);
  if(section==="lab") {
    const heading=document.createElement("header");heading.className="learnhead lab-catalog-head";
    heading.innerHTML='<div><div class="eyebrow">'+uiText("Ferramentas de análise")+'</div><h1>'+uiText("Laboratório FEN")+'</h1><p class="lede">'+uiText("Monte uma posição, importe FEN ou limpe o tabuleiro.")+'</p></div>';
    const back=menu.querySelector("#learnHome");back.setAttribute("aria-label",uiText("‹ Aprender"));back.innerHTML=learnIcon("back",true);heading.prepend(back);menu.append(heading);placeQuickPlayConventional(heading);
    menu.insertAdjacentHTML("beforeend",'<section class="explorelist"><button class="task" id="openStudio"><span class="taskicon">'+learnIcon("board")+'</span><span class="tasktext"><strong>'+uiText("Abrir laboratório")+'</strong><span>'+uiText("Posição FEN")+' · '+uiText("Editor de tabuleiro")+'</span></span>'+learnIcon("chevron",true)+'</button></section>');
  }
  menu.querySelectorAll("[data-study]").forEach(button=>button.onclick=()=>{
    const study=STUDIES.find(item=>item.id===button.dataset.study);
    openStudio(study);
    $("#studyPositionHeading h2, #learnActivity h2")?.focus({preventScroll:true});
  });
  if ($("#openStudio")) $("#openStudio").onclick=()=>{openStudio();$("#studioFen")?.focus({preventScroll:true});};
}
