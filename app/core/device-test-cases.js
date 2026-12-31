/* SPDX-License-Identifier: AGPL-3.0-only */
/* Loaded only inside the isolated test frame. Each case drives the app through its own controls and
 * fails with a short technical reason; the texts people read live in device-tests.js. */
window.lanceDeviceCases=(()=>{
  class Reason extends Error {}
  // WebViewVersion.MINIMUM: older versions show broken screens.
  const OLDEST_WEBVIEW=111;
  const need=(value,reason)=>{if(!value)throw new Reason(reason);return value;};
  const pause=ms=>new Promise(done=>setTimeout(done,ms));
  let token=0;
  const alive=mine=>{if(mine!==token)throw new Reason("cancelled");};
  async function until(read,reason,ms=8000) {
    const mine=token,limit=performance.now()+ms;
    for(;;){
      alive(mine);
      const value=await read();
      if(value)return value;
      need(performance.now()<limit,"timeout: "+reason);
      await pause(25);
    }
  }
  const find=(target,root=document)=>typeof target==="string"?root.querySelector(target):target;
  const shown=node=>Boolean(node&&node.getClientRects().length&&getComputedStyle(node).visibility!=="hidden");
  // A press as a finger would do it: the control must be visible, inside the window and on top.
  async function tap(target,root) {
    alive(token);
    const node=need(find(target,root),"missing control "+target),name=node.id||node.dataset.t||node.dataset.square||node.textContent.trim().slice(0,30);
    need(shown(node),"hidden control "+name);need(!node.disabled,"disabled control "+name);
    let box=node.getBoundingClientRect();
    const covered=()=>{
      box=node.getBoundingClientRect();
      const x=box.left+box.width/2,y=box.top+box.height/2,page=node.ownerDocument;
      if(x<0||y<0||x>innerWidth||y>innerHeight)return "off the screen";
      const hit=page.elementFromPoint(x,y);
      return hit&&(node.contains(hit)||hit.contains(node)&&hit.closest("button,label,a")===node.closest("button,label,a")&&hit.closest("button,label,a"))?"":"covered by "+(hit?.id||hit?.className||"nothing");
    };
    let issue=covered();
    if(issue){node.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"});await pause(30);issue=covered();}
    if(issue){await pause(350);issue=covered();}
    // The card of the end stands over the page until the person closes it: the same is done here, by its X.
    if(issue&&["game","lesson"].includes(boardCard.key)){$("#boardCard .board-card-close").click();await pause(60);node.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"});await pause(30);issue=covered();}
    need(!issue,"control "+name+" "+issue);
    node.click();await pause(0);
    return node;
  }
  const square=name=>tap('#board [data-square="'+name+'"]');
  async function move(from,to,promotion) {
    await square(from);await square(to);
    if(promotion){await until(()=>shown($('#promotion [data-piece="'+promotion+'"]')),"promotion choice");await tap('#promotion [data-piece="'+promotion+'"]');}
  }
  async function moveSan(san) {
    const found=need(g.moves({verbose:true}).find(item=>item.san===san),"move not available "+san);
    await move(found.from,found.to,found.promotion);
  }
  function closeAll() {for(const dialog of $$("dialog[open]"))dialog.close();}
  async function goTo(name) {
    closeAll();
    if(matchOpen){leaveGame();matchOpen=false;}
    const open=document.body.dataset.workspaceMenu;
    if(document.body.dataset.focusView&&document.body.dataset.focusView!=="game"&&!shown($('#appNav [data-t="'+name+'"]'))&&shown($("#workspaceOptions"))&&open!=="open")await tap("#workspaceOptions");
    const button=$('#appNav [data-t="'+name+'"]');
    if(tab===name&&name!=="aprender")return;
    if(shown(button))await tap(button);else openShellDestination(name);
    if(shown($("#confirmLeave")))await tap("#confirmLeave");
    await until(()=>tab===name,"page "+name);
  }
  async function learn(section) {
    await goTo("aprender");
    openLearn(section);
    await until(()=>learnSection===section,"section "+section);
  }
  async function playPage() {await goTo("jogar");gameOptions();await until(()=>shown($("#playSetup")),"game choices");}
  // Text cut inside a control, a control outside the window, or a page wider than the window.
  function layout(where) {
    const issues=[],main=$("#appMain");
    if(document.documentElement.scrollWidth-innerWidth>1)issues.push("page wider than the window");
    if(main.scrollWidth-main.clientWidth>1&&getComputedStyle(main).overflowX!=="visible")issues.push("content wider than the page");
    for(const node of $$("#appMain button,#appMain select,#appMain input,#appMain h1,#appMain h2,#appNav button,dialog[open] button")){
      if(!shown(node))continue;
      const box=node.getBoundingClientRect();
      if(box.width<=2||box.height<=2)continue; // Read aloud only.
      const label=node.id||node.dataset.t||node.textContent.trim().slice(0,24)||node.tagName;
      let scroller=node.parentElement;
      while(scroller&&scroller!==document.body&&!/(auto|scroll)/.test(getComputedStyle(scroller).overflowX))scroller=scroller.parentElement;
      if((!scroller||scroller===document.body||scroller===main)&&(box.right>innerWidth+1||box.left<-1))issues.push("outside: "+label);
      if(/^(BUTTON|H1|H2)$/.test(node.tagName)&&!node.closest("#appNav")&&node.scrollWidth-node.clientWidth>2&&getComputedStyle(node).overflow!=="visible"&&getComputedStyle(node).textOverflow!=="ellipsis")issues.push("cut text: "+label);
    }
    need(!issues.length,where+": "+[...new Set(issues)].slice(0,4).join("; "));
  }
  // The English course, where the person uses it: inside the app, with the top and the menu of the app.
  // The review opens in the tutor or in "my analysis", as the player left it; the button to analyze is in the tutor's one.
  async function analyzeOpened() {
    if(R.self)await tap("#engineReview");
    await tap("#runAnalysis");
  }

  async function english(work,data) {
    const kept=area.local.get("lcCourse"),before=bigSaved.get("lcEnglish");
    const page={
      get win() {return $("#englishFrame").contentWindow;},get doc() {return $("#englishFrame").contentDocument;},
      one:target=>page.doc.querySelector(target),
      tab:async part=>{await tap(await until(()=>[...$$("#appNav [data-part]")].find(node=>node.dataset.part===part&&shown(node)),"menu "+part));await until(()=>$("#appNav [data-part="+part+"][aria-current=page]"),"English page "+part);},
      press:async(name,extra="")=>{await tap(await until(()=>page.one("[data-a="+name+"]"+extra),"button "+name),page.doc);await until(()=>!page.one("[aria-busy=true]"),"answer to "+name);},
      saved:()=>JSON.parse(bigSaved.get("lcEnglish")||"null"),
      async open(value) {
        if(tab==="english"){while(appShell.full())appShell.back();} else {openShellDestination("english");if(shown($("#confirmLeave")))await tap("#confirmLeave");}
        await until(()=>appShell.ready(),"English course",15000);
        const old=page.win;appShell.freeze();
        if(value===null)bigSaved.set({lcEnglish:null});else if(value)bigSaved.set({lcEnglish:JSON.stringify(value)});
        old.lcTestOld=true;appShell.reload();
        await until(()=>!page.win.lcTestOld&&page.win.lanceTestArea&&appShell.ready()&&page.doc.readyState==="complete"&&page.one(".en-hero,.en-starts"),"English course",15000);
        appShell.show("aprender");
        const unit=page.saved()?.unit; // The first screen has no unit yet.
        if(!page.one(".en-starts"))await until(()=>page.win.EnglishPoints.units.some(({id})=>id===unit),"unit "+unit,15000);await pause(50);
      },
      async exercise(items,more={}) {
        await page.open({v:2,began:true,unit:"c5",steps:{c5:6},mode:"escrever",modes:{c5:"escrever"},ses:{title:"Teste",items,i:0,hit:{},add:0,res:[],st:"ask",try:0},...more});
        await page.press("focus");
      },
      async write(text) {const field=await until(()=>page.one("#ans"),"answer field");field.value=text;field.dispatchEvent(new page.win.Event("input",{bubbles:true}));await page.press("check");return until(()=>page.saved().ses?.fb,"answer checked");},
      layout(where) {
        const issues=[],main=page.one(".en-main");
        if(page.doc.documentElement.scrollWidth-innerWidth>1||main.scrollWidth-main.clientWidth>1)issues.push("page wider than the window");
        for(const node of page.doc.querySelectorAll("button,input,textarea,h1,h2")){
          const box=node.getBoundingClientRect(),label=node.dataset.a||node.textContent.trim().slice(0,24)||node.tagName;
          if(!shown(node)||box.width<=2||box.height<=2)continue;
          if(box.right>innerWidth+1||box.left<-1)issues.push("outside: "+label);
          if(/^(BUTTON|H1|H2)$/.test(node.tagName)&&node.scrollWidth-node.clientWidth>2&&getComputedStyle(node).overflow!=="visible")issues.push("cut text: "+label);
        }
        need(!issues.length,"English "+where+": "+[...new Set(issues)].slice(0,4).join("; "));
      }
    };
    try{await page.open(data??null);return await work(page);}
    finally{
      while(appShell.full()&&appShell.back());
      bigSaved.set({lcEnglish:before});if(kept===undefined)area.local.delete("lcCourse");else area.local.set("lcCourse",kept);
      appShell.reload();appShell.setCourse("chess");await goTo("aprender");
    }
  }
  const ENGLISH_HOME={v:2,began:true,unit:"c1"};
  async function englishScreens(page,label="") {
    for(const name of ["aprender","cartoes","tutor"]){await page.tab(name);await pause(20);page.layout((label+" "+name).trim());}
    // "Mais" and the settings are the same pages of the app. The side menu of a wide screen has no "Mais": the settings are there.
    for(const [button,name] of shown($("#appNav [data-t=more]"))?[["#appNav [data-t=more]","more"],["#moreSettings","config"]]:[["#appNav [data-t=config]","config"]]){await tap(button);await until(()=>tab===name,"page "+name);need(appShell.course()==="english","the course changed on opening "+name);layout((label+" English "+name).trim());}
    settingsPages.open("settingsEnglish");await until(()=>shown($("#englishSize")),"English section of the settings");await page.tab("aprender");
  }
  const englishScript=(page,name)=>new Promise((done,fail)=>{const script=page.doc.createElement("script");script.src=name;script.onload=done;script.onerror=()=>fail(new Reason(name+" missing"));page.doc.head.append(script);});
  async function englishUnits(page) {
    for(const {id} of page.win.EnglishIndex)await Promise.all([englishScript(page,"english-lesson-"+id+".js"),englishScript(page,"english-art-"+id+".js")]);
    const units=page.win.EnglishPoints.units,count=new Set(units.map(unit=>unit.id)).size;
    need(count===page.win.EnglishIndex.length&&count>=24,"English units: "+count);
    for(const unit of units)need(unit.S.length>=100&&unit.W.length>=25&&unit.T,"English unit "+unit.id+" is incomplete");
    return units;
  }
  const json=async name=>{
    const response=await fetch("./raw/"+name+".json");
    need(response.ok,name+".json status "+response.status);
    try{return await response.json();}catch(_){throw new Reason(name+".json is damaged");}
  };
  const picture=source=>new Promise((done,fail)=>{const image=new Image();image.onload=()=>done(image);image.onerror=()=>fail(new Reason("image "+source.slice(0,60)));image.src=source;});
  function perft(board,depth) {
    if(!depth)return 1;
    let total=0;
    for(const item of board.moves()){board.move(item);total+=perft(board,depth-1);board.undo();}
    return total;
  }
  async function foolsMate() {
    await playPage();
    await tap('#playSetup [data-m="2p"]');
    await tap('#playSetup [data-group="'+TIME_CONTROLS.findIndex(group=>!group.options[0][0])+'"]');
    await until(()=>matchOpen,"game open");
    const before=H.length;
    for(const [from,to] of [["f2","f3"],["e7","e5"],["g2","g4"],["d8","h4"]])await move(from,to);
    await until(()=>outcome,"end of the game");
    need(g.in_checkmate(),"no mate on the board");
    await until(()=>H.length===before+1,"game saved");
    await savedGames();
    return H[0];
  }
  const savedGames=()=>requireSavedHistory();
  const lessonIds=()=>STUDY_LESSONS.map(item=>item.id);
  async function walkLesson(id) {
    await learn("curriculum");openCurriculumStage(id,"example");
    const lesson=CURRICULUM_LESSONS[id],earlier=curriculumProgress(id).practiceAt,next=()=>tap("#curriculumContinue");
    for(let step=0;step<lesson.example.moves.length;step++)await next();
    need(g.history().join(" ")===lesson.example.moves.map(([san])=>san).join(" "),id+": example line");
    await next();need(studio.stage==="contrast",id+": explanation");
    await next();need(studio.stage==="practice",id+": practice");
    const wrong=g.moves({verbose:true}).find(item=>!lesson.practice.solutions.includes(item.san)&&!item.promotion);
    const start=g.fen();
    await move(wrong.from,wrong.to);await until(()=>!studio?.saving,"answer saved");
    need(g.fen()===start&&curriculumProgress(id).practiceAt===earlier,id+": wrong move accepted "+wrong.san);
    await moveSan(lesson.practice.solutions[0]);await until(()=>!studio?.saving,"answer saved");
    need(curriculumProgress(id).practiceAt&&studio.stage==="practice",id+": right move refused");
    await next();need(studio.stage==="transfer",id+": second exercise");
    await moveSan(lesson.transfer.solutions[0]);await until(()=>!studio?.saving,"answer saved");
    need(curriculumProgress(id).transfer===true,id+": second answer refused");
  }
  async function walkGuide(kind,id,limit=99) {
    need(await openGuide(kind,id,{card:0}),id+": not opened");
    for(let card=0;card<studio.guide.cards.length&&card<limit;card++){
      const data=studio.guide.cards[card],text=$("#msg").textContent;
      need(studio.guide.index===card,id+": page "+card);
      need(text.trim().length>10&&!/[{}]|undefined/.test(text),id+": text of page "+card);
      if(data.k==="ask"){
        const wrong=g.moves({verbose:true}).find(item=>!data.ok[item.san]&&!item.promotion),start=g.fen();
        if(wrong){await move(wrong.from,wrong.to);need(g.fen()===start&&!studio.guide.solved,id+": wrong move accepted "+wrong.san);}
        await moveSan(Object.keys(data.ok)[0]);need(studio.guide.solved,id+": right move refused");
        await tap("#guideNext");
      }else if(data.k==="play"){
        if(card+1>=studio.guide.cards.length)return;
        guideCard(card+1);
      }else{
        for(let step=0;step<(data.moves??[]).length;step++)await tap("#guideNext");
        need(studio.guide.ply===(data.moves??[]).length,id+": moves of page "+card);
        await tap("#guideNext");
      }
    }
  }
  async function choose(selector,value) {
    const select=need($(selector),"missing "+selector);
    need([...select.options].some(option=>option.value===value),"missing option "+value);
    select.value=value;select.dispatchEvent(new Event("input",{bubbles:true}));select.dispatchEvent(new Event("change",{bubbles:true}));await pause(20);
  }
  async function pickFile(name,content,type) {
    const input=need($("#localImport"),"file control"),list=new DataTransfer();
    list.items.add(new File([content],name,{type}));input.files=list.files;input.dispatchEvent(new Event("change",{bubbles:true}));
  }
  const area=window.lanceTestArea;

  const cases={
    async "files.open"() {
      need(document.documentElement.dataset.startup===undefined,"start screen still visible");
      need(!area.errors.length,"errors on opening: "+area.errors.slice(0,3).join("; "));
      for(const name of ["aprender","jogar","analysis","more"]){await goTo(name);need($("#appMain").textContent.trim().length>20,"empty page "+name);}
      openSettings();need(shown($("#settings [data-settings-target]")),"empty settings");for(const id of settingsIds()){openSettings(id);need($("#settings").innerText.length>40,"empty settings "+id);}
    },
    async "files.webview"() {
      // The same minimum as WebViewVersion.java. The features are the ones the screens cannot do without.
      const version=Number(/Chrom(?:e|ium)\/(\d+)/.exec(navigator.userAgent)?.[1]);
      need(!version||version>=OLDEST_WEBVIEW,"screen component "+version+", needs "+OLDEST_WEBVIEW);
      for(const [name,value] of [["selector",":has(a)"],["color","color-mix(in srgb,red,blue)"]])need(CSS.supports(name==="selector"?"selector("+value+")":"color:"+value),"missing "+value);
      need(CSS.supports("container-type:inline-size"),"missing container-type");
    },
    async "files.share"() {
      await goTo("more");await tap("#moreShare");
      const dialog=await until(()=>$("#shareApp[open]"),"sharing sheet"),code=dialog.querySelector(".share-qr"),box=code.getBoundingClientRect();
      need(dialog.querySelector(".share-address").textContent===SHARE_URL&&/^https:\/\/[\w.-]+\/[\w./-]*$/.test(SHARE_URL),"address "+SHARE_URL);
      need(box.width>=180&&Math.abs(box.width-box.height)<2&&SHARE_QR.size>=21&&SHARE_QR.path.length>500,"code of "+Math.round(box.width)+" px");
      layout("sharing sheet");
      const parts=[...dialog.querySelectorAll("button,h2,.share-qr")].map(part=>part.getBoundingClientRect());
      need(!parts.some((a,index)=>parts.slice(index+1).some(b=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)),"the code covers a button");
      // Android only lets a finger copy, so here the button has to answer, and the address stays written on the screen.
      await tap("#shareCopy");
      need([uiText("Link copiado."),uiText("Não foi possível copiar. O endereço está escrito acima.")].includes(await until(()=>$("#shareStatus").textContent,"answer of the copy button")),"the copy button did not answer");
      await tap("#shareBack");await until(()=>!$("#shareApp"),"sheet closed");
    },
    async "files.data"() {
      need(Object.keys(await json("openings")).length>1000,"few openings");
      need((await json("opening-guides")).length>=20,"opening lessons");
      need((await json("endings")).length>=30,"endings");
      need((await json("games")).length>=10,"annotated games");
      for(let index=1;index<=6;index++)need((await json("book-"+index)),"book "+index);
      let total=0;
      for(let band=0;band<PUZZLE_BANDS.length;band++)total+=(await loadPuzzleBand(band)).size;
      need(total===PUZZLE_LIBRARY_COUNT,"puzzles in the files: "+total+" of "+PUZZLE_LIBRARY_COUNT);
    },
    async "files.pictures"() {
      for(const set of ["atelier","geometrico"])for(const color of "wb")for(const piece of "kqrbnp")await picture("./raw/"+set+"-"+color+piece+".svg");
      for(const item of RECOGNITION_CATALOG)for(const metal of item.levels?["","-silver","-gold"]:[""])await picture("./raw/achievement-art/"+item.id+metal+".svg");
      await picture("./raw/lancemate-monogram.svg");
      await document.fonts.ready;
      need([...document.fonts].every(font=>font.status!=="error"),"letters of the app");
    },
    async "board.rules"() {
      need(perft(new Chess(),2)===400,"move count from the start");
      need(perft(new Chess("r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1"),1)===48,"move count with castling and en passant");
      need(perft(new Chess("r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1"),2)===264,"move count with promotion");
      need(new Chess("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1").in_stalemate(),"stalemate");
      need(new Chess("8/8/8/4k3/8/8/4K1N1/8 w - - 0 1").insufficient_material(),"insufficient material");
      const repeated=new Chess();for(const san of ["Nf3","Nf6","Ng1","Ng8","Nf3","Nf6","Ng1","Ng8"])repeated.move(san);
      need(repeated.in_threefold_repetition(),"repetition");
    },
    async "board.rules-deep"(progress) {
      const board=new Chess(),moves=board.moves();let total=0;
      for(const [index,san] of moves.entries()){progress(index/moves.length);board.move(san);total+=perft(board,2);board.undo();await pause(0);}
      need(total===8902,"move count from the start: "+total);
      need(perft(new Chess("r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1"),2)===2039,"move count with castling and en passant");
    },
    async "board.squares"() {
      await learn("lab");openStudio();await until(()=>$$("#board [data-square]").length===64,"64 squares");
      const color=name=>getComputedStyle($('#board [data-square="'+name+'"]')).backgroundColor+getComputedStyle($('#board [data-square="'+name+'"]')).backgroundImage;
      need(color("a1")!==color("h1")&&color("a1")===color("h8")&&color("h1")===color("a8")&&color("a1")===color("c1"),"square colours");
      need([...$$("#board [data-square] .pc")].filter(shown).length===32,"pieces on the board");
      const box=$("#board").getBoundingClientRect();
      need(Math.abs(box.width-box.height)<=1&&box.width>=144,"board size "+Math.round(box.width)+"x"+Math.round(box.height));
      need(box.right<=innerWidth+1&&box.left>=-1,"board outside the window");
    },
    async "board.special"() {
      const load=async fen=>{await learn("lab");openStudio(null,fen);await until(()=>g.fen()===fen,"position open");};
      await load("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1");await move("e1","g1");need(g.get("f1")?.type==="r","castling");
      await load("4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2");await move("e5","d6");need(!g.get("d5"),"en passant");
      await load("4k3/P7/8/8/8/8/8/4K3 w - - 0 1");await move("a7","a8","n");need(g.get("a8")?.type==="n","promotion");
    },
    async "board.editor"() {
      await learn("lab");openStudio();await tap("#studioEditor");
      need([...$$("#learnActivity button")].filter(shown).length>3,"position editor");
      layout("editor");
    },
    async "engines.stockfish"() {
      const mate=await evalFen("6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1","rapid");
      need(mate,"no answer");need(mate.best==="d1d8"&&mate.mate===1,"mate in one not found: "+mate.best);
    },
    async "engines.judgement"() {
      const ahead=await evalFen("4k3/pppppppp/8/8/8/8/PPPPPPPP/3QK3 w - - 0 1","rapid");
      need(ahead?.cp>400||ahead?.mate>0,"extra queen seen as "+ahead?.cp);
      const start=await evalFen(new Chess().fen(),"rapid");need(Math.abs(start?.cp)<120,"start position seen as "+start?.cp);
    },
    async "engines.maia"() {
      const board=new Chess(),moves=board.moves({verbose:true}),seen=new Set();
      for(const rating of [1000,1800]){const chosen=await maiaMove(board.fen(),moves,rating,rating,"balanced");need(moves.some(item=>item.san===chosen?.san),"illegal answer");seen.add(chosen.san);}
      need(seen.size>=1,"no answer");
    },
    async "learn.puzzle"() {
      await learn("puzzles");startPuzzleEntry(PUZZLES[0]);await until(()=>puzzle,"puzzle open");
      const code=Object.keys(puzzle.node)[0],wrong=g.moves({verbose:true}).find(item=>moveCode(item)!==code&&!item.san.includes("#")&&!item.promotion);
      const start=g.fen();
      await move(wrong.from,wrong.to);await until(()=>!puzzle.verification,"wrong answer checked",20000);
      need(puzzle.marks[0]==="retry"&&g.fen()===start,"wrong move accepted: "+wrong.san);
      await move(code.slice(0,2),code.slice(2,4));await until(()=>puzzle.done,"right move refused: "+code);
      need(g.in_checkmate(),"no mate after the solution");
    },
    async "learn.puzzle-list"() {
      for(const level of ["beginner","intermediate","advanced"]){
        await learn("puzzles");await tap('#learnMenu [data-level="'+level+'"]');await until(()=>puzzle,"puzzle "+level,15000);
        need(puzzleTier(puzzle.rating)===level,"level "+level);
        // Every stored solution must be a legal sequence in its own position.
        const board=new Chess(puzzle.fen);let node=puzzle.node;
        while(node){const code=Object.keys(node)[0];need(board.move(U(code)),"solution of "+puzzle.id);const reply=node[code];if(!reply)break;need(board.move(U(reply[0])),"reply of "+puzzle.id);node=reply[1];}
      }
    },
    async "learn.lesson"() {await walkLesson(lessonIds()[0]);},
    async "learn.lessons-all"(progress) {
      const ids=lessonIds();
      for(const [index,id] of ids.entries()){progress(index/ids.length);await walkLesson(id);}
    },
    async "learn.ending"() {await learn("endings");await walkGuide("ending",STUDIES[0].id,4);},
    async "learn.endings-all"(progress) {
      await learn("endings");
      for(const [index,study] of STUDIES.entries()){progress(index/STUDIES.length);await walkGuide("ending",study.id);}
    },
    async "learn.opening"() {
      await learn("openings");
      const first=need($("#lib [data-opening]"),"list of openings");await tap(first);
      need($("#appMain").textContent.trim().length>80,"empty opening");
      const line=$("[data-opening-line]");if(shown(line))await tap(line);
      need(L.length>2,"no moves in the opening");
      const board=new Chess();for(const [san] of L)need(board.move(san),"illegal move "+san);
    },
    async "learn.openings-all"(progress) {
      for(let index=0;index<OP.length;index++){
        progress(index/OP.length);
        await learn("openings");openOp(index);
        need($("#appMain").textContent.trim().length>80,"empty opening "+index);
        for(let line=-1;line<CO.v.length;line++){openLine(line);const board=new Chess();for(const [san] of L)need(board.move(san),"illegal move "+san+" in opening "+index);}
      }
    },
    async "learn.book"() {await learn("book");const book=BOOKS[0];await walkGuide("book",bookChapterId(book,book.chapters[0]),5);},
    async "learn.books-all"(progress) {
      const chapters=BOOKS.flatMap(book=>book.chapters.map(chapter=>bookChapterId(book,chapter)));
      await learn("book");
      for(const [index,id] of chapters.entries()){progress(index/chapters.length);await walkGuide("book",id);}
    },
    async "learn.library"() {
      await learn("masters");const game=libraryGames()[0];openMaster(game);
      await until(()=>master?.game,"annotated game",10000);
      need(shown($("#board")),"board of the annotated game");
      const board=new Chess();for(const san of master.game.moves)need(board.move(san),"illegal move "+san);
    },
    async "learn.notebook"() {
      await learn("notebook");await tap("#notebookNew");const dialog=await until(()=>$("dialog[open]"),"form");
      const field=dialog.querySelector('input[type="text"],input:not([type])');need(field,"title field");field.value="Teste do aparelho";
      const before=notebookItems().length;
      await tap(dialog.querySelector('button[type="submit"],button.primary'));await until(()=>notebookItems().length===before+1,"position saved");
      await learn("notebook");need($("#learnMenu").textContent.includes("Teste do aparelho"),"saved position not shown");
    },
    async "learn.sections"() {
      for(const section of ["path","repertoire","collections","encyclopedia","training","lab"]){await learn(section);need($("#appMain").textContent.trim().length>60,"empty page "+section);layout(section);}
    },
    async "english.open"() {
      await english(async page=>{
        need(page.doc.querySelectorAll("[data-a=start]").length===3,"first choice of the English course");page.layout("first time");
        await page.press("start","[data-m=zero]");await until(()=>page.one(".en-hero"),"next step");
        await englishScreens(page);
      });
    },
    async "english.files"() {await english(async page=>{await englishUnits(page);await englishScript(page,"english-gloss.js");await englishScript(page,"english-senses.js");await englishScript(page,"english-senses-more.js");await englishScript(page,"english-level.js");need(page.win.EnglishGloss&&page.win.EnglishLevel,"meanings and level test");},ENGLISH_HOME);},
    async "english.answer"() {
      await english(async page=>{
        await page.exercise([{k:"new",id:"c5.A1"},{k:"new",id:"c5.A2"},{k:"new",id:"c5.A3"}]);
        const model=id=>page.win.EnglishPoints.units.flatMap(unit=>unit.S).find(item=>item.id===id).model;
        need((await page.write(model("c5.A1"))).state==="certa","right sentence refused");page.layout("right answer");await page.press("next");
        const wrong=await page.write(model("c5.A2").replace("lives","live"));
        need(wrong.state!=="certa","wrong sentence accepted");page.layout("wrong answer");
        need(page.saved().M.log?.length||Object.values(page.saved().M.pts).some(point=>point.ev.length),"mistake not remembered");
      });
    },
    async "english.cards"() {
      await english(async page=>{
        const [word]=page.win.EnglishIndex.find(unit=>unit.id==="c5").words,cards=()=>({cards:{[word]:{lv:2,due:1,n:2,err:0}}});
        await page.exercise([{k:"card",id:word},{k:"new",id:"c5.A1"}],cards());
        const right=page.win.EnglishPoints.units.flatMap(unit=>unit.W).find(item=>item.id===word).en;
        const answer=async text=>{const field=await until(()=>page.one("#ans"),"card field");field.value=text;field.dispatchEvent(new page.win.Event("input",{bubbles:true}));await page.press("checkcard");await until(()=>page.saved().ses?.fb,"card checked");return page.saved().cards[word];};
        need((await answer("banana")).err===1,"wrong card accepted");
        await page.exercise([{k:"card",id:word},{k:"new",id:"c5.A1"}],cards());
        const card=await answer(right);need(card.lv===3&&card.err===0,"right card refused");
      });
    },
    async "english.tutor"() {
      await english(async page=>{
        await page.open({...ENGLISH_HOME,unit:"c5",steps:{c5:6}});
        const T=page.win.EnglishCoach,data=page.win.EnglishStore.blank(),item=page.win.EnglishPoints.units.flatMap(unit=>unit.S).find(({id})=>id==="c5.A2"),text=item.model.replace("lives","live");
        // A sentence is offered only after its words were studied: this student knows the ones of the unit.
        const plan=page.win.EnglishPlan;
        for(const sentence of page.win.EnglishPoints.units.flatMap(unit=>unit.id==="c5"?unit.S:[]))for(const word of plan.words(sentence.id))data.cards[word]={lv:3,due:Date.now()+30*864e5,n:3,err:0};
        for(const days of [2.1,1.2,1.1])T.record(data.M,item,T.analyze(text,item),text,Date.now()-days*864e5);
        await page.open({...data,began:true,unit:"c5",steps:{c5:6}});
        need(/Aula curta/.test(page.one(".en-hero").textContent),"no lesson after the repeated mistake");
        await page.press("focus");await until(()=>page.saved().ses?.items[0]?.les,"lesson of the tutor");page.layout("lesson");
      });
    },
    async "english.listen"() {
      await english(async page=>{
        const count=area.files.length;await page.exercise([{k:"dit",id:"c5.A3"},{k:"new",id:"c5.A1"}]);
        await page.press("say",":not([data-v])"); // By itself it only speaks after a real touch.
        const said=await until(()=>area.files.slice(count).find(item=>item.format==="voice"),"request for the voice");
        const start=area.files.length;await page.press("say","[data-v]");need(area.files.length>start,"slow voice");
        need((await page.write(said.content)).state==="certa","what was said was refused");
      });
    },
    async "english.speech"() {
      await english(async page=>{
        const {SpeechCore,EnglishSpeech,Worker,EnglishPoints}=page.win;
        for(const {model} of EnglishPoints.units.flatMap(unit=>unit.S))need(SpeechCore.spoken(model).every(word=>word.said.length),"spoken words of: "+model);
        need(EnglishSpeech.tip("three")&&!EnglishSpeech.tip("hour"),"tip for a hard sound");
        // The package is optional: here the recogniser only has to load and refuse to work without it.
        const worker=new Worker("../core/english-speech-worker.js");
        try{const answer=await Promise.race([new Promise((done,fail)=>{worker.onmessage=event=>done(event.data);worker.onerror=()=>fail(new Reason("speech files missing"));worker.postMessage({id:1,type:"hear",samples:new Float32Array(16000),sentences:["one"]});}),pause(12000)]);need(answer&&answer.ok===false,"speech recogniser");}
        finally{worker.terminate();}
        if(!EnglishSpeech.can()){need(!page.one("[data-a=falar]"),"speaking offered without a microphone");return;}
        await page.press("falar");await until(()=>page.one("[data-a=falabaixa],[data-a=falagrava]"),"speaking screen");page.layout("speaking");
      },ENGLISH_HOME);
    },
    async "english.story"() {
      await english(async page=>{
        await page.press("ler");await until(()=>page.one(".en-story"),"story");page.layout("story");
        await page.press("word");await until(()=>page.one("[data-a=unword],[data-a=keep]"),"meaning of the word");
      },ENGLISH_HOME);
    },
    async "english.book"() {
      await english(async page=>{
        await page.press("learn",'[data-m="explore"]');page.layout("explore");
        await page.press("livro");await until(()=>page.one("[data-a=livrocap]"),"list of chapters");page.layout("book");
        const {BookCore,EnglishBooks,EnglishArt}=page.win,book=EnglishBooks.b1;
        book.chapters.forEach((chapter,index)=>{
          need(EnglishArt.has(chapter.art),"drawing of chapter "+(index+1));
          for(const sentence of BookCore.chapter(book,index).pars.flat())need(sentence.pt&&sentence.w.every(piece=>piece.x!==undefined||piece.pt),"meaning in: "+sentence.en);
        });
        await page.press("livrocap");await until(()=>page.one(".livro-par"),"chapter");page.layout("chapter");
        await page.press("livropal");await until(()=>page.one("[data-a=livrofecha]"),"meaning of the word");
      },ENGLISH_HOME);
    },
    async "english.series"() {
      await english(async page=>{
        await page.press("learn",'[data-m="explore"]');
        for(const {id} of [...page.win.EnglishSeries.LIST].reverse()){ // the first one stays open for the player below
          await page.press("serieabre",'[data-i="'+page.win.EnglishSeries.LIST.findIndex(item=>item.id===id)+'"]');await until(()=>page.one("[data-a=serieepi]"),"list of episodes");page.layout("series");
          const {BookCore,EnglishSeriesData,EnglishArt}=page.win,series=EnglishSeriesData[id];
          series.chapters.forEach((episode,index)=>{
            need(EnglishArt.has(episode.art),"drawing of "+id+", episode "+(index+1));
            for(const turn of BookCore.script(series,index).turns){need(series.cast[turn.who],"voice of "+turn.who);for(const line of turn.lines)need(line.pt&&line.w.every(piece=>piece.x!==undefined||piece.pt),"meaning in: "+line.en);}
          });
          if(id!==page.win.EnglishSeries.LIST[0].id){page.win.lanceNativeBack();await until(()=>page.one("[data-a=serieabre]"),"list of series");}
        }
        await page.press("serieepi");await until(()=>page.one("[data-a=serieperg]"),"episode");page.layout("episode");
        page.one('[data-a=serietexto][data-m="1"]')?.click();await until(()=>page.one(".serie-fala"),"text of the episode");
        await page.press("seriepal");await until(()=>page.one("[data-a=seriefecha]"),"meaning of the word");
      },ENGLISH_HOME);
    },
    async "english.switch"() {
      await english(async page=>{
        await page.exercise([{k:"new",id:"c5.A1"},{k:"new",id:"c5.A2"}]);await page.write("I live here.");
        const kept=JSON.stringify(page.saved().M.done);
        await page.open();need(JSON.stringify(page.saved().M.done)===kept&&/Continuar/.test(page.one(".en-hero").textContent),"answer lost on reopening");
        const course=async id=>{await tap("#courseSwitch");await tap(await until(()=>$("#courseSheet [data-course="+id+"]"),"choice of course"));};
        await course("chess");need(tab==="aprender"&&shown($("#appMain"))&&area.local.get("lcCourse")==='"chess"'&&JSON.stringify(page.saved().M.done)===kept,"chess after the switch");
        await course("english");await until(()=>tab==="english"&&shown($("#englishStage"))&&page.one(".en-hero"),"English after the switch",15000);
        need(JSON.stringify(page.saved().M.done)===kept,"progress after coming back");
      });
    },
    async "english.words-all"(progress) {
      await english(async page=>{
        const {EnglishMore,EnglishMoreSets,EnglishIndex,EnglishArt}=page.win,sets=EnglishMoreSets.map((_,index)=>"m"+(index+1)),units=new Set(EnglishIndex.map(({id})=>id));
        for(const [index,id] of sets.entries()){
          await englishScript(page,EnglishMore.file(id));if(EnglishMore.art(id))await englishScript(page,EnglishMore.art(id));
          const words=EnglishMore.words().filter(word=>word.unit===id);
          need(words.length===EnglishMoreSets[index][0]&&units.has(EnglishMoreSets[index][3]),"set "+id+" is incomplete or belongs to no unit");
          for(const word of words)need(word.re.test(word.s.model)&&word.pt&&(!EnglishArt.has(word.id)||!/undefined|NaN/.test(EnglishArt.svg(word.id,""))),"word "+word.id);
          progress((index+1)/sets.length*.9);
        }
        need(EnglishMore.words().length+EnglishIndex.flatMap(unit=>unit.words).length===5000,"5,000 words");
        await page.press("maisunidade");await until(()=>page.one(".en-names"),"set of the unit");page.layout("set of words");
        await page.press("maisnovas");await until(()=>page.saved().ses?.items[0]?.k==="card","first new word");page.layout("new word");
      },ENGLISH_HOME);
    },
    async "english.units-all"(progress) {
      await english(async page=>{
        const units=await englishUnits(page),T=page.win.EnglishCoach;
        for(const [index,unit] of units.entries()){
          progress(index/units.length);
          for(const item of unit.S)need(T.analyze(item.model,item).state==="certa","model refused "+item.id);
          await page.open({...ENGLISH_HOME,unit:unit.id});need(page.one("h1").textContent.trim()===page.win.EnglishIndex.find(({id})=>id===unit.id).title,"unit "+unit.id+" did not open");page.layout("unit "+unit.id);
        }
      },ENGLISH_HOME);
    },
    async "english.look-all"(progress) {
      const saved={...prefs};
      try{
        let done=0;
        for(const appearance of ["light","dark"])for(const textSize of ["normal","extra"])for(const navStyle of ["floating","classic"]){
          progress(done++/8);Object.assign(prefs,{appearance,textSize,navStyle});applyPrefs();
          await english(async page=>{const label=[appearance,textSize,navStyle].join(" "),look=page.doc.documentElement.dataset;await until(()=>look.theme===appearance&&look.navStyle===navStyle&&look.textSize===textSize,"appearance "+label);await englishScreens(page,label);await page.exercise([{k:"new",id:"c5.A1"},{k:"new",id:"c5.A2"}]);page.layout(label+" exercise");},ENGLISH_HOME);
        }
      }finally{Object.assign(prefs,saved);applyPrefs();}
    },
    async "tutor.advice"() {
      const game=await foolsMate();
      openHistoryGame(game);await analyzeOpened();
      await until(()=>game.an?.length===4,"analysis",60000);
      await learn("training");await until(()=>$("#learnMenu").textContent.trim().length>200,"plan",10000);
      need(tutorPaths(H),"study suggestions");
      const text=$("#learnMenu").textContent;need(!/undefined|NaN|\[object/.test(text),"broken text in the plan");
      need(shown($("#tutorNextStart")),"next step without a button");
    },
    async "tutor.explain"() {
      const game=await foolsMate();
      // A game for two does not say whose side was the player's, and the position to redo depends on it.
      await updateHistoryGame(game,{mine:"w"});
      openHistoryGame(game);await analyzeOpened();
      await until(()=>game.an?.length===4,"analysis",60000);
      go(3);await until(()=>R.an[2].sure===1,"careful look at the mistake",45000);
      await until(()=>shown($("#tutorSeeReply")),"explanation of the mistake");
      need(arrows.length>=2,"threat and better move are not on the board");
      need(/h4/.test($("#msg").textContent),"the explanation does not name the threat");
      await tap("#tutorSeeReply");need(R.demo,"move by move");await tap("#tutorDemoNext");
      need(g.in_checkmate(),"the threat is not played on the board");await tap("#tutorDemoEnd");
      await tap("#tutorRedo");await until(()=>R.exercise,"position to redo");
    },
    async "tutor.coach"() {
      await playPage();await tap('#playSetup [data-m="coached"]');await tap("#playSetup [data-level]");await until(()=>matchOpen&&coach.active(),"game with the tutor");
      // The same position every time: white is about to allow mate.
      TK++;BS.c="w";flip=false;g=validatedRecordMoves(["f3","e5"]);lock=false;st();draw();
      await move("g2","g4");await until(()=>boardCard.key==="tutor","warning",30000);
      need($("#boardCardText").textContent.includes("h4"),"the warning does not name the threat");
      await tap('#boardCard [data-value="back"]');
      need(g.history().length===2,"the move was played before the answer");
      await tap("#abandonGame");await tap("#confirmLeave");await until(()=>outcome||!matchOpen,"game left");if(matchOpen){await tap("#newOptions");await until(()=>!matchOpen,"back to the start");}
    },
    async "games.mate"() {
      const game=await foolsMate();
      need(game.mv.join(" ")==="f3 e5 g4 Qh4#","saved moves: "+game.mv.join(" "));
      need(game.finish?.reason==="Xeque-mate","reason of the end");
    },
    async "games.resume"() {
      await playPage();await tap('#playSetup [data-m="2p"]');
      await tap('#playSetup [data-group="'+TIME_CONTROLS.findIndex(group=>!group.options[0][0])+'"]');await until(()=>matchOpen,"game open");
      await move("e2","e4");await move("e7","e5");
      area.resume={id:"games.resume"};location.reload();
      await pause(20000);throw new Reason("the app did not reopen");
    },
    async "games.resume:resume"() {
      await goTo("jogar");const open=await until(()=>$('#openMatch [data-open-match="resume"]'),"game to continue",15000);
      await tap(open);await until(()=>matchOpen,"game open");
      need(g.history().join(" ")==="e4 e5","moves after reopening: "+g.history().join(" "));
      await move("g1","f3");need(g.history().length===3,"the game does not continue");
      await tap("#abandonGame");await tap("#confirmLeave");await until(()=>outcome||!matchOpen,"game left");if(matchOpen){await tap("#newOptions");await until(()=>!matchOpen,"back to the start");}
    },
    async "games.bot"() {
      await playPage();await tap('#playSetup [data-m="fixed"]');
      await tap("#playSetup [data-level]");await tap('#playSetup [data-group="'+TIME_CONTROLS.findIndex(group=>!group.options[0][0])+'"]');await until(()=>matchOpen,"game open");
      const start=g.history().length;
      await until(()=>!lock&&g.turn()===BS.c,"first turn",30000);
      const mine=g.moves({verbose:true}).find(item=>/^[de][2-7]$/.test(item.from)&&item.piece==="p")??g.moves({verbose:true})[0];
      const played=g.history().length;
      await move(mine.from,mine.to,mine.promotion);
      await until(()=>!lock&&g.history().length>=played+2,"answer of the computer",30000);
      need(g.history().length>start,"moves");
      await tap("#abandonGame");await tap("#confirmLeave");await until(()=>outcome||!matchOpen,"game left");if(matchOpen){await tap("#newOptions");await until(()=>!matchOpen,"back to the start");}
    },
    async "games.clock"() {
      await playPage();await tap('#playSetup [data-m="2p"]');await tap('#playSetup [data-group="1"]');
      await tap("#playSetup [data-option]");await tap("#startConfigured");await until(()=>matchOpen&&clock,"game with clock");
      await move("e2","e4");await move("e7","e5");
      const before=currentTime("w");await pause(400);need(currentTime("w")<before-200,"clock does not run");
      clock.stamp=performance.now()-clock.left.w-1000;tickClock();
      await until(()=>outcome,"end by time");
    },
    async "games.table-clock"() {
      await playPage();await tap("#openPhysicalClock");const dialog=await until(()=>$("#physicalClock[open]"),"clock open");
      await tap("#physicalClockSetup button[type=submit]");await tap("#physicalClockRun");
      const time=side=>dialog.querySelector('[data-clock-side="'+side+'"] time').textContent,first=time(0);
      await until(()=>time(0)!==first,"clock runs",4000);
      const pad=dialog.querySelector('[data-clock-side="0"]');pad.click();
      need(dialog.querySelector('[data-clock-side="1"]').getAttribute("aria-disabled")==="false","side does not change");
      await closePhysicalClock();
    },
    async "games.arena"() {
      await goTo("jogar");selectTab("arena");await until(()=>$("#arenaStart"),"arena");
      layout("arena");await tap("#arenaStart");await until(()=>arena.session,"boards open",10000);
      need($$("#arenaBoards > *").length>=2||arena.session.boards.length>=2,"boards");
      const stopped=arenaStop();await tap(".app-ask .main");await stopped;need(!arena.session,"the Arena did not end");
    },
    async "analysis.review"() {
      const game=await foolsMate();openHistoryGame(game);
      await analyzeOpened();await until(()=>game.an?.length===4,"analysis of the game",60000);
      need(game.an[2].cls>=5,"the losing move was classified as "+CL[game.an[2].cls]?.[1]);
      need(game.an[3].cls===1||game.an[3].cls===0,"the mate was classified as "+CL[game.an[3].cls]?.[1]);
      await savedGames();
    },
    async "analysis.history"() {
      if(!H.length)await foolsMate();
      await goTo("analysis");await tap("#analysisHistory");const row=await until(()=>$(".history-item"),"list of games");
      await tap(row.querySelector(".st"));await until(()=>H[0].fav,"favourite");
      const search=$("#historySearch");search.value="zzzz";search.dispatchEvent(new Event("input"));need($(".history-item").hidden,"search");search.value="";search.dispatchEvent(new Event("input"));
      const total=H.length;await tap(".history-dots");await tap("[data-delete-history]");await tap("#historyDeleteConfirm");await until(()=>H.length===total-1,"game deleted");
    },
    async "analysis.pgn"() {
      await importPGN('[Event "Teste"]\n[White "A"]\n[Black "B"]\n[Result "1-0"]\n\n1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0\n',()=>{});
      await until(()=>H.some(game=>game.mv?.at(-1)==="Qxf7#"),"imported game");
      const files=area.files.length;exportPGN(H.find(game=>game.mv.at(-1)==="Qxf7#"));
      await until(()=>area.files.length>files,"exported file");need(/Qxf7#/.test(area.files.at(-1).content),"content of the file");
    },
    async "analysis.profile"() {
      openPlayerProfile();await pause(50);need($("#appMain").textContent.trim().length>80,"empty profile");layout("profile");
      selectTab("achievements");await until(()=>$("#appMain").textContent.trim().length>200,"achievements");layout("achievements");
      selectTab("community");await until(()=>$("#communityPage button,#communityPage h2"),"community");layout("community");
    },
    async "data.save"() {
      const text="x".repeat(2000);
      try{localStorage.setItem("lcTeste",text);}catch(error){throw new Reason("settings cannot be saved: "+error.name);}
      need(localStorage.getItem("lcTeste")===text,"settings read back");localStorage.removeItem("lcTeste");
      writeSaved("lcTeste",{ok:1});need(readSaved("lcTeste",null)?.ok===1,"saved value");localStorage.removeItem("lcTeste");
      await importPGN('[Event "Gravar"]\n[Result "*"]\n\n1. d4 d5 *\n',()=>{});await savedGames();
      need((await savedHistory()).entries.some(entry=>(entry.game??entry).mv?.join(" ")==="d4 d5"),"game not found after saving");
    },
    async "data.pgn"() {
      const moves=text=>pgnEntry(text).mv.map(move=>Array.isArray(move)?move[0]:move).join(" ");
      need(moves('[Event "x"]\n\n1. e4 ; king pawn\n% escaped line\n1... e5 2. Nf3 Nc6 3. Bb5 Nf6 4. 0-0 Be7 *')==="e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Be7","comments and castling with zeros");
      need(moves("1. e2-e4 e7-e5 2. Ng1-f3 Nb8-c6 *")==="e4 e5 Nf3 Nc6","long notation");
      let stop="";try{pgnEntry("1. e4 e5 2. Nf3 Nc9 *");}catch(error){stop=errorText(error);}
      need(/2/.test(stop)&&/Nc9/.test(stop),"does not say where it stopped: "+stop);
    },
    async "data.online"() {
      // The answer of the site is prepared here: nothing goes out to the internet.
      const real=window.fetch,asked=[],text='[Event "Rated blitz game"]\n[Site "https://lichess.org/teste001"]\n[Date "2026.01.02"]\n[White "PessoaTeste"]\n[Black "Outra"]\n[Result "1-0"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# 1-0\n';
      window.fetch=(address,options)=>/lichess/.test(String(address))?(asked.push(String(address)),Promise.resolve(new Response(text))):real(address,options);
      try{
        openOnlineGames();const form=await until(()=>$("#onlineGames form"),"search by name");
        form.elements.name.value="x!";await tap("#onlineGames [type=submit]");need(!asked.length&&form.elements.name.getAttribute("aria-invalid")==="true","invalid name accepted");
        form.elements.name.value="PessoaTeste";await tap("#onlineGames [type=submit]");
        const game=await until(()=>H.find(item=>item.mv?.at(-1)==="Qxf7#"&&item.mv[2]==="Bc4"),"game found",15000);
        need(historyColor(game)==="w","does not know which side was yours");need(asked.length===1&&asked[0].includes("PessoaTeste"),"request");
      }finally{window.fetch=real;closeAll();}
    },
    async "data.backup"() {
      await importPGN('[Event "Copia"]\n[Result "*"]\n\n1. c4 c5 *\n',()=>{});await savedGames();
      const course={v:2,began:true,unit:"c3",cards:{building:{lv:3,due:1,n:3,err:0}}};bigSaved.set({lcEnglish:JSON.stringify(course)});
      openSettings("settingsAccount");const count=area.files.length;await tap("#backupExport");
      const file=await until(()=>area.files.slice(count).find(item=>/^json/.test(item.format)),"backup file",15000);
      const bytes=file.format==="json.gz"?Uint8Array.from(atob(file.content),letter=>letter.charCodeAt(0)):new TextEncoder().encode(file.content);
      const total=(await savedHistory()).entries.length;
      const game=H.find(item=>item.mv.join(" ")==="c4 c5");await removeHistoryGame(game);
      need((await savedHistory()).entries.length===total-1,"game removed before restoring");bigSaved.set({lcEnglish:null});
      openSettings("settingsAccount");await tap("#backupOpen").catch(()=>{});
      await pickFile(file.format==="json.gz"?"copia.json.gz":"copia.json",bytes,"application/gzip");
      const confirm=await until(()=>$('dialog[open] button[value="restore"]'),"restore question",20000);
      area.resume={id:"data.backup",total};
      confirm.click();
      await pause(20000);throw new Reason("the app did not reopen after restoring");
    },
    async "data.backup:resume"(progress,saved) {
      await historyReady;
      const entries=(await savedHistory()).entries;
      need(entries.length===saved.total,"games after restoring: "+entries.length+" of "+saved.total);
      need(entries.some(entry=>(entry.game??entry).mv?.join(" ")==="c4 c5"),"the removed game did not come back");
      const course=JSON.parse(bigSaved.get("lcEnglish")||"null");bigSaved.set({lcEnglish:null});need(course?.unit==="c3"&&course.cards.building?.lv===3,"the English course did not come back");
    },
    async "account.screen"() {
      selectTab("online",{account:true});await until(()=>$("#appMain").textContent.trim().length>40,"account page");
      need(!/undefined|TypeError|\[object/.test($("#appMain").textContent),"broken text");layout("account");
      if($("#roomLogin")){const email=$("#roomLogin [name=email]");need(email&&!$("#roomLogin").checkValidity(),"empty form accepted");}
    },
    async "account.panel"() {
      // The administration screens, with an invented team server. Nothing is sent.
      await adminLoadScreens();await goTo("aprender");
      const id=number=>"c0000000-0000-4000-8000-00000000000"+number,host=document.createElement("section"),sent=[];
      const row={case_id:id(1),reported:id(2),reported_name:"pessoa",category:"abuse",note:"Texto de teste",created_at:new Date().toISOString(),revision:0,decision:"open"};
      const answers={access:[{member_role:"owner",permissions:["reports.review"]}],pending:{reports:1,contributions:0,features:["queue"]},report_queue:[row],names:[],staff:[],audit:[],capacity:[]};
      $("#appMain").prepend(host);let panel;
      try{
        panel=createAdminPanel(host,{language:()=>uiLanguage,user:id(9),factors:[{id:id(8)}],confirmed:true,title(){},leave:null,lost(){},pending(){},tests:null,elevate:async()=>{},
          rpc:async(name,body)=>{sent.push([name,body]);if(name==="review_report"){answers.report_queue=[];answers.pending.reports=0;return 1;}return structuredClone(answers[name]??[]);}});
        await tap(await until(()=>[...host.querySelectorAll("button")].find(item=>item.textContent.includes(uiText("Denúncias"))),"list of areas"));
        await tap(await until(()=>host.querySelector('[data-answer="dismissed"]'),"report"));
        await tap(host.querySelector(".adm-chips button"));
        const decision=await until(()=>sent.find(([name])=>name==="review_report")?.[1],"decision");
        need(decision.target_case===row.case_id&&decision.resolution==="dismissed"&&decision.explanation,"decision of the report");
      }finally{panel?.close();host.remove();}
    },
    async "notices.inside"() {
      notifications.configure({quiet:false});
      const before=notifications.list().length;notifications.notify("study",{key:"teste:"+Date.now()});
      await until(()=>notifications.list().length===before+1,"notice recorded");
      notifications.openCenter();await until(()=>$("dialog[open]"),"list of notices");need($("dialog[open]").textContent.length>30,"empty list");closeAll();
      notifications.clear();need(!notifications.list().length,"list cleared");
    },
    async "update.button"() {
      openSettings("settingsAccount");const button=[...$$("#settings button")].find(item=>/update|atualiza/i.test(item.id));
      need(button,"update button");need(!button.disabled&&button.getClientRects().length,"update button hidden");
    },
    async "look.screens"(progress) {await screens(progress);},
    async "look.choices"() {
      const original=JSON.stringify(prefs);openSettings("settingsAccess");
      for(const [language,word] of [["en","Settings"],["es","Configuración"],["pt-BR","Configurações"]]){await choose('[data-pref="language"]',language);await until(()=>document.documentElement.lang===language,"language "+language);}
      openSettings("settingsLook");for(const theme of ["light","dark"]){await choose('[data-pref="appearance"]',theme);await until(()=>document.documentElement.dataset.theme===theme,"theme "+theme);}
      openSettings("settingsAccess");for(const size of ["extra","normal"]){await choose('[data-pref="textSize"]',size);await until(()=>document.documentElement.dataset.textSize===size,"letters "+size);}
      const looks=new Set();
      const sets=PIECE_SETS.filter(item=>!item.reward);
      for(const {id} of sets){prefs.pieces=id;applyPrefs();await learn("lab");openStudio();await pause(20);looks.add(getComputedStyle($("#board .pc")).backgroundImage+$("#board .pc").innerHTML);}
      need(looks.size===sets.length,"pieces do not change: "+looks.size+" of "+sets.length);
      Object.assign(prefs,JSON.parse(original));applyPrefs();
    },
    async "look.own"() {
      // The images are drawn here and go through the same field the player uses.
      const draw=(width,height,paint)=>{const c=document.createElement("canvas");c.width=width;c.height=height;paint(c.getContext("2d"));return new Promise(done=>c.toBlob(done,"image/png"));};
      const add=async(kind,blob)=>{
        openSettings("settingsLook");ownLook.open(kind);const dialog=await until(()=>$("dialog.own-look"),"own look screen"),input=dialog.querySelector("input[type=file]"),files=new DataTransfer();
        files.items.add(new File([blob],"a.png",{type:"image/png"}));input.files=files.files;input.dispatchEvent(new Event("change"));
        const use=dialog.querySelector("[data-own=use]");await until(()=>!use.disabled,"own image accepted: "+dialog.querySelector(".own-look-status").textContent);
        use.click();await until(()=>!$("dialog.own-look"),"own look closed");
      };
      try{
        await add("pieces",await draw(300,100,pen=>{for(let index=0;index<12;index++){pen.fillStyle=index<6?"#ffe0a0":"#203040";pen.fillRect(index%6*50+12,Math.floor(index/6)*50+8,26,36);}}));
        await add("board",await draw(256,256,pen=>{for(let index=0;index<64;index++){pen.fillStyle=(index%8+Math.floor(index/8))%2?"#604080":"#f0d9ff";pen.fillRect(index%8*32,Math.floor(index/8)*32,32,32);}}));
        await learn("lab");openStudio();await until(()=>$$("#board .pc img").length===32,"pieces on the board");
        need([...$$("#board .pc img")].every(img=>img.src.startsWith("data:image/")),"own pieces are not on the board");
        need(getComputedStyle($("#board")).backgroundImage.includes("data:image/"),"own board is not on screen");
      }finally{
        localStorage.removeItem("lcOwnLook");ownLook.load();Object.assign(prefs,{pieces:DEFAULT_PREFS.pieces,board:DEFAULT_PREFS.board});applyPrefs();
      }
      openStudio();await until(()=>[...$$("#board .pc img")].every(img=>img.src.includes("atelier")),"standard pieces return");
    },
    async "look.all"(progress) {
      const original=JSON.stringify(prefs),sets=[];
      for(const language of ["pt-BR","en","es"])for(const [appearance,textSize] of [["light","normal"],["dark","extra"]])sets.push({language,appearance,textSize});
      try{for(const [index,set] of sets.entries()){Object.assign(prefs,set);applyPrefs();draw();await screens(part=>progress((index+part)/sets.length),set.language+" "+set.textSize);}}
      finally{Object.assign(prefs,JSON.parse(original));applyPrefs();draw();}
    },
    async "touch.menu"() {
      await goTo("aprender");
      const buttons=[...$$("#appNav button[data-t]")].filter(shown);need(buttons.length>=4,"menu buttons");
      for(const button of buttons){
        const box=button.getBoundingClientRect(),name=button.dataset.t;
        need(box.width>=40&&box.height>=40,"small button "+name);
        for(const [x,y] of [[.5,.5],[.15,.5],[.85,.5],[.5,.15],[.5,.85]]){
          const hit=document.elementFromPoint(box.left+box.width*x,box.top+box.height*y);
          need(hit&&button.contains(hit),"button "+name+" does not answer at "+x+","+y);
        }
      }
      for(const name of ["jogar","analysis","more","aprender"]){if(!shown($('#appNav [data-t="'+name+'"]')))continue;await tap('#appNav [data-t="'+name+'"]');await until(()=>tab===name,"page "+name,1500);}
    },
    async "touch.glide"() {
      await goTo("more");
      const button=$('#appNav [data-t="jogar"]'),box=button.getBoundingClientRect(),x=box.left+box.width/2,y=box.top+box.height/2;
      const send=(type,dx)=>button.dispatchEvent(new PointerEvent(type,{pointerId:7,pointerType:"touch",isPrimary:true,bubbles:true,cancelable:true,clientX:x+dx,clientY:y,button:0,buttons:type==="pointerup"?0:1}));
      send("pointerdown",0);send("pointermove",6);send("pointerup",6);
      await until(()=>tab==="jogar","a trembling finger must still open the page",1500);
    }
  };
  async function screens(progress,label="") {
    const list=[["learn",()=>learn("home")],["lessons",()=>learn("curriculum")],["puzzles",()=>learn("puzzles")],["openings",()=>learn("openings")],["endings",()=>learn("endings")],
      ["books",()=>learn("book")],["library",()=>learn("masters")],["notebook",()=>learn("notebook")],["plan",()=>learn("training")],["board",async()=>{await learn("lab");openStudio();}],
      ["play",()=>goTo("jogar")],["analysis",()=>goTo("analysis")],["more",()=>goTo("more")],["settings",async()=>openSettings()],...settingsIds().map(id=>[id,async()=>openSettings(id)]),["profile",async()=>openPlayerProfile()]];
    for(const [index,[name,open]] of list.entries()){progress(index/list.length);await open();await pause(30);layout((label+" "+name).trim());}
  }
  // The list of subjects, or one of them by the id of its title.
  function openSettings(id) {closeAll();if(tab!=="config")openShellDestination("config");if(shown($("#confirmLeave")))$("#confirmLeave").click();if(id)settingsPages.open(id);else settingsPages.show("");}
  const settingsIds=()=>["settingsLook",appShell.course()==="english"?"settingsEnglish":"settingsPlay","settingsNotify","settingsAccess","settingsAccount","settingsHelp"];
  return {
    ids:Object.keys(cases),
    cancel() {token++;},
    async run(id,progress=()=>{},saved) {
      token++;
      const start=performance.now(),errors=area.errors.length;
      try{
        need(cases[id],"unknown test");
        await cases[id](progress,saved);
        need(area.errors.length===errors,"error in the app: "+area.errors.slice(errors).join("; ").slice(0,200));
        return {state:"passed",ms:performance.now()-start};
      }catch(error){
        const cancelled=error.message==="cancelled";
        return {state:cancelled?"cancelled":"failed",ms:performance.now()-start,detail:String(error instanceof Reason?error.message:error.name+": "+error.message).slice(0,240)};
      }finally{closeAll();}
    }
  };
})();
