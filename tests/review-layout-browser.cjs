// SPDX-License-Identifier: AGPL-3.0-only
// The review of a game: the list of moves in pairs, the current move in sight and the list still while the analysis advances;
// the description of the position in columns, the way to stop the analysis, and the tutor's card with two straight edges.
const assert=require("node:assert/strict"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {openWorkspace}=require("./navigation-helpers.cjs"),url=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {for (const [width,height,language,size] of [[384,780,"pt-BR","normal"],[320,640,"es","extra"],[844,390,"en","normal"],[800,1280,"pt-BR","extra"]]) {
    const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,serviceWorkers:"block"}),page=await context.newPage(),errors=[],where=[width,height,language,size].join(" ");
    page.on("pageerror",error=>errors.push(error.message));page.setDefaultTimeout(9000);await openWorkspace(page,url);
    await page.evaluate(({language,size})=>{
      prefs.autoAnalysis="off";prefs.language=language;prefs.textSize=size;applyPrefs();applyUILanguage(language);
      window.frame=()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
      window.keep=async(moves,initialFen)=>{const board=initialFen?new Chess(initialFen):new Chess(),an=moves.map((san,index)=>{const move=board.move(san),cls=index%8===5?4:index%8;
        return {san,from:move.from,to:move.to,b:{from:move.from,to:move.to,san:pt(san)},cls,acc:90,drop:cls>3?100:0,theme:"position",change:0,gain:0,actual:[],bestLine:[pt(san)],depth:[12,12],provisional:false,before:20,after:20,source:STOCKFISH_SOURCE,sure:1};});
        const game={m:"bot",variant:"bot",c:"w",r:"Empate",time:"10+0",d:"26/12/2026, 10:07",playedAt:Date.now(),mv:moves,av:ANALYSIS_VERSION,an,...(initialFen?{initialFen}:{})};await addHistoryGame(game);return game;};
      window.review=async(game,ply=0)=>{openHistoryGame(game);R.self=false;R.tutor=true;go(ply);document.querySelector("#reviewMoves").open=true;await frame();};
      window.inSight=()=>{const list=document.querySelector("#ml").getBoundingClientRect(),row=document.querySelector("#ml .cur").getBoundingClientRect();return row.top>=list.top-1&&row.bottom<=list.bottom+1;};
    },{language,size});
    const pairs=await page.evaluate(async()=>{
      const long=["e4","e5"];for (let turn=0;turn<54;turn++) long.push("Nf3","Nf6","Ng1","Ng8");
      const games=[[["e4"]],["e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7".split(" ")],["Ke7 Ke2 Kd6".split(" "),"4k3/8/8/8/8/8/8/4K2R b - - 0 40"],["a8=Q+ Kh7 b8=N g6 Qb7+".split(" "),"7k/PP4p1/8/8/8/8/8/K7 w - - 0 120"],[long]],bad=[];
      for (const [moves,fen] of games) {
        const game=await keep(moves,fen);await review(game);const rows=new Map();
        for (const button of document.querySelectorAll("#ml button")) {
          const box=button.getBoundingClientRect(),ply=Number(button.dataset.reviewPly)-1,text=button.textContent;rows.set(Math.round(box.top),[...(rows.get(Math.round(box.top))??[]),button]);
          if (!text.startsWith(recordMoveNumber(game,ply))||box.height<44||button.scrollWidth>button.clientWidth+1) bad.push([text,box.height]);
        }
        for (const row of rows.values()) {const [white,black]=row,number=node=>node.textContent.match(/^\d+/)[0];
          if (row.length>2||black&&(number(white)!==number(black)||!black.textContent.includes("…")||Math.abs(white.getBoundingClientRect().width-black.getBoundingClientRect().width)>1)) bad.push(row.map(node=>node.textContent));}
        if (document.querySelectorAll("#ml button").length!==moves.length) bad.push(["count",moves.length]);
      }
      return bad;
    });
    assert.deepEqual(pairs,[],where);
    const follow=await page.evaluate(async()=>{
      const list=document.querySelector("#ml"),out={};
      go(150);await frame();out.jump=inSight();for (let step=0;step<14;step++) go(R.idx+1);await frame();out.steps=inSight();
      const page=document.querySelector("#appMain").scrollTop;go(20);await frame();out.back=inSight();out.pageStill=document.querySelector("#appMain").scrollTop===page;
      list.scrollTop=1500;await frame();const left=list.scrollTop;R.an=R.an.map((row,index)=>index>90?{...row,cls:null,provisional:true}:row);show();await frame();out.leftAlone=Math.abs(list.scrollTop-left)<=1;
      go(0);await frame();out.start=list.scrollTop===0;
      document.querySelector("#reviewMoves").open=false;await frame();go(120);await frame();document.querySelector("#reviewMoves").open=true;await frame();await frame();out.opened=inSight();
      return out;
    });
    assert.deepEqual(follow,{jump:true,steps:true,back:true,pageStill:true,leftAlone:true,start:true,opened:true},where);
    const position=await page.evaluate(async()=>{
      const names=language=>({"pt-BR":["Rei","Dama","Torres"],en:["King","Queen","Rooks"],es:["Rey","Dama","Torres"]})[language],bad=[],box=node=>node.getBoundingClientRect();
      const look=async(moves,fen)=>{const game=await keep(moves,fen);await review(game);document.querySelector("#boardDescription").open=true;await frame();
        for (const id of ["White","Black"]) {const side=document.querySelector("#boardDescription"+id),card=box(side.closest("section")),columns=[];
          for (const row of side.querySelectorAll("dd")) [...row.children].forEach((square,index)=>{const at=box(square),text=document.createRange();text.selectNodeContents(square.firstChild);const ink=text.getBoundingClientRect();
            if (ink.right>card.right-1||ink.left<card.left||!/^[a-h][1-8]$/.test(square.firstChild.data)) bad.push(square.textContent);
            const wide=getComputedStyle(row).gridTemplateColumns.split(" ").length;(columns[index%wide]??=at.left);if (Math.abs(columns[index%wide]-at.left)>1) bad.push(["column",square.textContent]);});
          if (side.scrollWidth>side.clientWidth+1) bad.push(["wide",id]);
        }
        const count=[...document.querySelectorAll("#boardDescription dd > span")].length,pieces=g.board().flat().filter(Boolean).length;if (count!==pieces) bad.push([count,pieces]);
        return [...document.querySelectorAll("#boardDescriptionWhite dt")].map(node=>node.textContent);};
      const first=await look(["e4"]),heard=document.querySelector("#boardDescriptionWhite dl").textContent;
      if (first.slice(0,3).join()!==names(prefs.language).join()) bad.push(first);
      if (!heard.includes("a1, h1.")) bad.push(heard);
      await look(["Kf1"],"7k/8/8/8/8/8/NNNNNNNN/N3K3 w - - 0 1");const alone=await look(["Kd2"],"4k3/8/8/8/8/8/8/3K4 w - - 0 1");if (alone.length!==1) bad.push(alone);
      const details=document.querySelector("#boardDescription"),title=()=>{const text=document.createRange();text.selectNodeContents(details.querySelector("summary").firstChild);return [text.getBoundingClientRect().left-box(details).left,box(details.querySelector("summary")).right-box(details).right];};
      const opened=title();details.open=false;await frame();const closed=title();if (opened[0]<0||opened[1]>1||Math.abs(opened[0]-closed[0])>1) bad.push(["title",opened,closed]);return bad;
    });
    assert.deepEqual(position,[],where);
    const stop=await page.evaluate(async()=>{
      R.loading=true;document.querySelector("#analysisStatus").innerHTML="";renderAnalysisControls();await frame();
      const box=node=>node.getBoundingClientRect(),button=box(document.querySelector("#stopAnalysis")),text=box(document.querySelector("#analysisProgress")),holder=box(document.querySelector(".analysis-running"));
      const out={half:Math.abs(button.width-text.width)<=1,edge:Math.abs(holder.right-button.right)<=1,touch:button.height>=44};R.loading=false;show();return out;
    });
    assert.deepEqual(stop,{half:true,edge:true,touch:true},where);
    const card=await page.evaluate(async()=>{
      const moves="e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#".split(" ");
      const game=await keep(moves);game.c="b";game.r="Brancas venceram";game.an.forEach((row,index)=>{row.cls=1;row.drop=0;if ([11,17,19].includes(index)) Object.assign(row,{cls:index===11?5:6,drop:400,before:-100,after:-500,theme:"material",change:-300,actual:["Cxb5"],bestLine:["b6"],b:{from:"b7",to:"b6",san:"b6"}});});
      const box=node=>node.getBoundingClientRect(),bad=[],near=(a,b)=>Math.abs(a-b)<=1;
      const lines=node=>{const walk=document.createTreeWalker(node,4),rows=[];let text;while (text=walk.nextNode()) for (const word of text.data.matchAll(/\S+/g)) {const range=document.createRange();range.setStart(text,word.index);range.setEnd(text,word.index+word[0].length);
        for (const at of range.getClientRects()) {let row=rows.find(row=>Math.abs(row.top-at.top)<8);if (!row) rows.push(row={top:at.top,bottom:at.bottom,left:at.left,right:at.right});row.left=Math.min(row.left,at.left);row.right=Math.max(row.right,at.right);}}return rows;};
      const straight=()=>{let seen=0;const speaker=box(document.querySelector("#msg .av"));for (const text of document.querySelectorAll("#msg :is(.bb,.review-body) :is(.tutor-after p,.reading-prose > p)")) {if (!text.checkVisibility()) continue;const edge=box(text),rows=lines(text);
        rows.forEach((row,index)=>{if (!near(row.left,edge.left)) bad.push(["left",text.textContent]);if (index===rows.length-1||row.top<speaker.bottom+12&&row.bottom>speaker.top) return;seen++;if (!near(row.right,edge.right)) bad.push(["right",row.right-edge.right,text.textContent]);});}return seen;};
      await review(game);const inner=box(document.querySelector("#msg .review-body")),buttons=[...document.querySelectorAll("#msg .review-body :is(.tutor-after,.review-jumps) button")];
      for (const button of buttons) {const at=box(button);if (!near(at.left,inner.left)||!near(at.right,inner.right)||at.height<44) bad.push(["button",button.textContent,at.left-inner.left,inner.right-at.right]);}
      const numbers=[...document.querySelectorAll("#msg table.sm tr")].map(row=>[...row.children].slice(1).map(cell=>{const range=document.createRange();range.selectNodeContents(cell);return range.getBoundingClientRect().right;}));
      for (const row of numbers) row.forEach((right,index)=>{if (!near(right,numbers[0][index])) bad.push(["column",index,right]);});
      const table=document.querySelector("#msg table.sm");if (!near(numbers[0].at(-1),inner.right)||table.scrollWidth>table.clientWidth+1) bad.push(["table",inner.right-numbers[0].at(-1)]);
      const seen=straight();go(18);await frame();return {bad,buttons:buttons.length>=3,rows:numbers.length>5,straight:seen+straight()>0};
    });
    assert.deepEqual(card.bad,[],where+" "+JSON.stringify(card.bad));assert.deepEqual(card,{bad:[],buttons:true,rows:true,straight:true},where);
    assert.deepEqual(errors,[]);await context.close();console.log("ok",where);
  }} finally {await browser.close();}
  console.log("Revisão da partida: pares certos, lance atual à vista e lista parada enquanto a análise avança; descrição, cancelar e cartão do tutor alinhados.");
})().catch(error=>{console.error(error);process.exitCode=1;});
