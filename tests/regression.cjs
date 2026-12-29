const {chooseQuickCorner,goToAppTab,openSettings,openSettingsSection,openWorkspace,closeLessonCards,openLearnSection}=require("./navigation-helpers.cjs");
const assert = require('node:assert/strict');
const { chromium } = require(process.env.LANCE_PLAYWRIGHT_PATH || 'playwright');
const url = process.env.LANCE_TEST_URL || 'http://127.0.0.1:3762/Lance_Certo.html';
const visible = async (p,q) => assert(await p.locator(q).isVisible(),q);
const hidden = async (p,q) => assert(!(await p.locator(q).isVisible()),q);
const ready = p => p.waitForFunction(()=>typeof historyReady!=="undefined"&&!document.querySelector("main").inert);
const square = (p,s) => p.locator(`#board [aria-label="${s}"],#board [aria-label^="${s} "]`);
const clickMove = async (p,uci) => {
  await square(p,uci.slice(0,2)).click();
  await square(p,uci.slice(2,4)).click();
  if (uci[4]) {
    const dialog=p.getByRole('dialog',{name:'Promover peão para'});
    await dialog.locator(`[data-piece="${uci[4]}"]`).click();
  }
};
const unlocked = p => p.waitForFunction('!lock');
async function exam(p, opening, deviation, translation) {
  await goToAppTab(p,"aprender");
  await openLearnSection(p,"openings");
  await p.locator('#lib .task').filter({hasText: opening}).first().click();
  await p.locator('#lib .task').first().click();
  const color = await p.evaluate(()=>SIDE);
  const before = await p.evaluate(()=>JSON.stringify(RT));
  const line = await p.evaluate(()=>L.map(([san])=>san));
  await p.locator('[data-p=prova]').click();
  await unlocked(p);
  if (translation) assert.match(await p.locator('#examPanel').textContent(),translation.instructions);
  assert.equal(await p.evaluate(()=>g.turn()),color);
  if (color==='b') assert.deepEqual(await p.evaluate(()=>g.history()),[line[0]]);
  for (const [i,san] of line.entries()) {
    if ((i%2===0)!==(color==='w')) continue;
    const u=await p.evaluate(([san,deviation])=>moveCode(g.moves({verbose:true}).find(x=>deviation?x.san!==san:x.san===san)),[san,deviation]);
    const expectedLength=i+1;
    await clickMove(p,u); await unlocked(p);
    assert(await p.evaluate(()=>g.history().length)>=expectedLength);
    if (deviation) break;
  }
  assert.equal(await p.evaluate(()=>exam.passed), !deviation);
  assert.equal(Boolean(await p.evaluate(()=>exam.missed)),deviation);
  await hidden(p,"#back");
  assert(await p.evaluate(()=>{
    const state=()=>JSON.stringify([g.fen(),g.history(),clock,outcome,exam,pp(exam.key)]);
    const before=state();
    back(); step(); go(0);
    return state()===before;
  }));
  if (translation) assert.match(await p.locator('#examPanel').textContent(),translation.feedback);
  if (!deviation) {
    const snapshot=await p.evaluate(()=>({progress:pp(exam.key), history:g.history()}));
    assert.equal(snapshot.progress.pv,1);
    assert.deepEqual(snapshot.history.slice(0,line.length),line);
    assert.equal(await p.evaluate(()=>outcome),null);
    const move=await p.evaluate(()=>moveCode(g.moves({verbose:true})[0]));
    await clickMove(p,move); await unlocked(p);
    assert(await p.evaluate(()=>g.history().length)>line.length);
  }
  await p.locator('#abandonGame').click();
  await visible(p,'#leaveDialog');
  await p.locator('#cancelLeave').click();
  await visible(p,'#examPanel');
  await p.locator('#abandonGame').click();
  await p.locator('#confirmLeave').click();
  await visible(p,'#lesson');
  assert.equal(await p.evaluate(()=>JSON.stringify(RT)),before);
  assert.equal(await p.evaluate(()=>H[0].openingPassed),!deviation);
}
async function openingTranslations(p) {
  await p.evaluate(()=>loadOpeningComments());
  assert.deepEqual(await p.evaluate(()=>OP.flatMap(opening=>{
    const passages=[opening.nome,opening.d];
    const issues=[];
    for (const lesson of [opening.b,...opening.v]) {
      passages.push(lesson.n,lesson.d,...lesson.mv.map(([,text])=>text));
      const board=new Chess(), moves=lesson===opening.b?lesson.mv:opening.b.mv.slice(0,lesson.f).concat(lesson.mv);
      for (const [san] of moves) if (!board.move(san)) {issues.push(opening.id+': '+san);break;}
    }
    return issues.concat(passages.filter(text=>{
      const translation=Array.isArray(text)?text.slice(1):OPENING_TRANSLATIONS[text];
      return (text||text==='')&&!(translation?.length===2&&translation.every(Boolean));
    }));
  })),[]);

  await openSettings(p,"settingsAccess");
  await p.locator('[data-pref=language]').selectOption('en');
  await goToAppTab(p,"aprender");
  await openLearnSection(p,"openings");
  await p.getByLabel('My side').selectOption('b');
  await p.getByLabel('Study difficulty').selectOption('advanced');
  assert.equal(await p.locator('#openingResults [data-opening]').count(),4);
  const search=p.getByRole('searchbox',{name:'Opening or variation'});
  await search.fill('India de rey cuatro péones');
  assert.match(await p.locator('#openingResultCount').textContent(),/1 opening found/);
  const indian=p.getByRole('button',{name:/King’s Indian Defense.*Matching variations: Four Pawns/});
  await indian.click();
  assert.equal(await p.locator('#lib .locked-opening').count(),1);
  assert.match(await p.locator('#lib .locked-opening').textContent(),/Four Pawns.*Unlocks after/);
  await p.getByRole('button',{name:'Show all variations'}).click();
  assert.equal(await p.locator('#lib .locked-opening').count(),4);
  await p.locator('#openingsBack').click();
  assert.equal(await search.inputValue(),'India de rey cuatro péones');
  assert.equal(await indian.evaluate(button=>button===document.activeElement),true);
  await search.fill('no matching opening');
  assert.match(await p.locator('#openingResultCount').textContent(),/No openings match/);
  await p.getByRole('button',{name:'Clear filters'}).click();
  assert.equal(await search.evaluate(input=>input===document.activeElement),true);
  assert.equal(await p.locator('#openingResults [data-opening]').count(),25);
  await p.getByRole('button',{name:/Sicilian Defense/}).click();
  await p.getByRole('button',{name:/Open Sicilian/}).click();
  assert.match(await p.locator('#sub').textContent(),/Open Sicilian.*Black/);
  const voice=await p.evaluate(()=>{
    const enabled=VOZ, speak=speechSynthesis.speak;
    let language;
    try {
      VOZ=1;
      speechSynthesis.speak=utterance=>{language=utterance.lang;};
      document.querySelector('#next').click();
      return language;
    } finally {
      VOZ=enabled;
      speechSynthesis.speak=speak;
    }
  });
  assert.equal(voice,'en');
  assert.equal(await p.locator('#msg .bb [lang]').getAttribute('lang'),'en');
  assert.match(await p.locator('#msg .bb').textContent(),/Opponent: 1\. e4.*White takes the center/);
  await p.getByRole('button',{name:'Practice',exact:true}).click();
  await unlocked(p);
  await clickMove(p,'e7e5');
  assert.match(await p.locator('#msg .bb').textContent(),/Try again/);
  await p.locator('#lessonHint').click();
  assert.match(await p.locator('#msg .bb').textContent(),/watch d4 with the c-pawn/);
  for (const move of ['c7c5','d7d6','c5d4','g8f6']) {
    await clickMove(p,move);
    await unlocked(p);
  }
  assert.match(await p.locator('#msg .bb').textContent(),/Practice completed/);
  await exam(p,'Sicilian Defense',false,{
    instructions:/The result does not affect your exam grade/,
    feedback:/Next review in \d+ days?/
  });
  await openSettings(p,"settingsAccess");
  await p.locator('[data-pref=language]').selectOption('es');
  await exam(p,'Apertura española',true,{
    instructions:/El resultado no afecta la nota de la prueba/,
    feedback:/Te saliste de la línea estudiada.*La idea de la lección era e4/
  });
  await p.locator('#next').click();
  assert.equal(await p.locator('#msg .bb [lang]').getAttribute('lang'),'es');
  assert.match(await p.locator('#msg .bb').textContent(),/Centro y líneas abiertas/);

  await goToAppTab(p,"aprender");
  await openLearnSection(p,"openings");
  await p.getByRole('button',{name:/^Mi repertorio/}).click();
  await p.locator('#repCreate').getByLabel('Nombre',{exact:true}).fill('Centro <personal>');
  await p.locator('#repCreate').getByLabel('Mi color').selectOption('b');
  await p.getByRole('button',{name:'Crear repertorio'}).click();
  await p.getByLabel('Nombre de la línea').fill('Respuesta 1…e5');
  await p.getByLabel('Jugadas en PGN').fill('1. e4 Qh8');
  await p.getByRole('button',{name:'Guardar línea'}).click();
  assert.match(await p.locator('#repStatus').textContent(),/jugada 1 de las negras: Qh8/);
  await p.getByLabel('Jugadas en PGN').fill('1. e4 e5');
  await p.getByRole('button',{name:'Guardar línea'}).click();
  assert.match(await p.locator('#repLines article').textContent(),/Respuesta 1…e5.*1 jugada.*Por estudiar/);
  const before=await p.evaluate(()=>repertoires.at(-1).lines[0]);
  await p.getByRole('button',{name:'Editar',exact:true}).click();
  await p.getByLabel('Nombre de la línea').fill('Respuesta al centro');
  await p.getByRole('button',{name:'Guardar línea'}).click();
  const after=await p.evaluate(()=>JSON.parse(localStorage.getItem(REPERTOIRE_KEY)).at(-1).lines[0]);
  assert.deepEqual(after,{...before,title:'Respuesta al centro'});
  await p.getByRole('button',{name:'Estudiar',exact:true}).click();
  assert.equal(await p.locator('#ttl').textContent(),'Centro <personal>');
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:['--no-sandbox']});
  try {
    for (const viewport of [{width:360,height:740},{width:800,height:1200},{width:1180,height:780}]) {
      const context=await browser.newContext({viewport,hasTouch:true,serviceWorkers:'allow'});
      const p=await context.newPage(), errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      await openWorkspace(p,url);await closeLessonCards(p);
      await ready(p);
      assert.equal(await p.locator('#ttl').innerText(),'Aprender');
      await visible(p,'#appProfile');
      assert(!await p.locator('#appNav [data-t="hist"],#appNav [data-t="arena"],#appNav [data-t="broadcast"]').count());
      if (viewport.width<1100) {
        const labels=await p.locator('#appNav button[data-t]:visible').allTextContents();
        assert.deepEqual(labels,['Aprender','Jogar','Analisar','Mais']);
        assert(await p.locator('#appNav button[data-t]:visible span').evaluateAll(
          elements=>elements.every(element=>getComputedStyle(element).whiteSpace==='nowrap')));
        await visible(p,'#appHeaderBrand');
      } else {
        await visible(p,'#appNavBrand');
        await visible(p,'#settingsNav');
      }
      await p.locator('#appProfile').click();
      await visible(p,'#profileHistory');
      await goToAppTab(p,"analysis");
      await visible(p,'#analysisHistory');
      await goToAppTab(p,"aprender");
      await hidden(p,'.board-column');
      await chooseQuickCorner(p);
      const quick=await p.locator('#quickPlay').boundingBox();
      const nav=await p.locator('nav').boundingBox();
      // Revisão 25.1: 24 px inset on tablet/desktop, 16 px on phones.
      const safeBounds=await p.evaluate(()=>quickPlayBounds());
      assert(Math.abs(quick.x-safeBounds.left-safeBounds.width)<=1 && (viewport.width>=1100 ? nav.width===220 : quick.y+quick.height<nav.y));
      await openLearnSection(p,"puzzles");
      assert.equal(await p.locator('[data-level]').count(),5);
      for (const id of ['beginner','intermediate','advanced','random']) {
        await p.locator(`[data-level=${id}]`).click();
        await p.waitForFunction(()=>puzzle);
        assert.equal(await p.locator('.puzzle-dot').count(),await p.evaluate(()=>puzzle.total));
        assert(await p.evaluate(id=>id==='random'||puzzleTier(puzzle.rating)===id,id));
        await p.evaluate(()=>window.lanceNativeBack());
      }
      await p.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:60000});
      await context.setOffline(true);
      await goToAppTab(p,"aprender");
      await openLearnSection(p,"openings");
      await p.getByRole('button',{name:/Defesa Siciliana/}).press('Enter');
      assert.equal(await p.locator('#openingsBack').evaluate(node=>node===document.activeElement),true);
      await p.getByRole('button',{name:/Siciliana Aberta/}).press('Space');
      assert.equal(await p.locator('#sub').evaluate(node=>node===document.activeElement),true);
      const grid=p.getByRole('grid',{name:'Tabuleiro de xadrez'});
      assert.equal(await grid.getByRole('row').count(),8);
      assert.equal(await grid.getByRole('gridcell').count(),64);
      await square(p,'e2').focus();
      await p.keyboard.press('Control+Home');
      assert.equal(await p.locator('#board :focus').getAttribute('data-square'),'h1');
      await p.keyboard.press('Control+End');
      assert.equal(await p.locator('#board :focus').getAttribute('data-square'),'a8');
      assert.match(await p.locator('#boardOrientation').textContent(),/Pretas na parte inferior/);
      await p.locator('#next').press('Enter');
      await p.getByText('Descrição da posição',{exact:true}).click();
      // B35.6.5 separates the color heading from the piece groups.
      await p.locator('#boardDescriptionWhite .position-piece-group').first().waitFor();
      assert.equal(await p.locator('#boardDescriptionWhite').locator('..').getByRole('heading').innerText(),'Brancas');
      assert.equal(await p.locator('#boardDescriptionBlack').locator('..').getByRole('heading').innerText(),'Pretas');
      assert.equal(await p.locator('#boardDescriptionWhite .position-piece-group').first().textContent(),'Reie1.');
      assert.equal(await p.locator('#boardDescriptionWhite .position-piece-group').last().textContent(),'Peõesa2, b2, c2, d2, e4, f2, g2, h2.');
      assert.match(await p.locator('#boardDescriptionArrows').textContent(),/Dica de e2 para e4|Seta de e2 para e4/);
      await p.getByText('Descrição da posição',{exact:true}).click();
      await goToAppTab(p,"aprender");
      await openLearnSection(p,"puzzles");
      // Explicitly exercise a four-move puzzle with promotions by both sides.
      await p.evaluate(()=>{
        const [id,fen,rating,total,tree]=PUZZLES.find(x=>x[0]==='0HWft');
        startPuzzle({id,fen,rating,total,tree});
      });
      const wrong=await p.evaluate(()=>moveCode(g.moves({verbose:true}).find(m=>!puzzle.node[moveCode(m)])));
      const initial=await p.evaluate(()=>g.fen());
      await clickMove(p,wrong);
      await unlocked(p);
      await visible(p,'.puzzle-dot.retry');
      assert.equal(await p.evaluate(()=>g.fen()),initial);
      await clickMove(p,wrong);
      await unlocked(p);
      await visible(p,'.puzzle-dot.revealed');
      await visible(p,'#showPuzzleMove');
      await p.locator('#showPuzzleMove').click();
      await unlocked(p);
      while (!await p.evaluate(()=>puzzle.done)) {
        await clickMove(p,await p.evaluate(()=>Object.keys(puzzle.node)[0]));
        await unlocked(p);
      }
      assert.equal(await p.locator('.puzzle-dot.correct').count(),3);
      assert(await p.evaluate(()=>g.in_checkmate()));
      await p.locator('#retryPuzzle').click();
      while (!await p.evaluate(()=>puzzle.done)) {
        await clickMove(p,await p.evaluate(()=>Object.keys(puzzle.node)[0]));
        await unlocked(p);
      }
      assert.match(await p.locator('#learnActivity').innerText(),/Perfeito/);
      await p.locator('#nextPuzzle').click();
      await p.waitForFunction(()=>!puzzle.done);
      assert.notEqual(await p.evaluate(()=>puzzle.id),'0HWft');
      // Walk the full solution trees through the bundled browser chess rules.
      assert.equal(await p.evaluate(()=>{
        function check(c,node,n) {
          return Object.entries(node).length>0&&Object.entries(node).every(([u,reply])=>{
            const q=new Chess(c.fen());
            return !!q.move(U(u))&&(reply?!!q.move(U(reply[0]))&&check(q,reply[1],n-1):n===1&&q.in_checkmate());
          });
        }
        return PUZZLES.filter(([,fen,,n,node])=>check(new Chess(fen),node,n)).length;
      }),21);
      await goToAppTab(p,"aprender");
      await openLearnSection(p,"masters");
      const books=p.locator('[data-master]');
      assert.equal(await p.getByRole('region',{name:'Partidas comentadas'}).locator('[data-master]').count(),20);
      assert.equal(await books.count(),20);
      for (let n=0;n<20;n++) {
        await books.nth(n).click();
        if (n===0) {
          const score=p.locator(".library-reader-score");
          await score.locator("summary").click();
          const lateMove=score.locator('[data-library-ply="24"]');
          await lateMove.press("Enter");
          assert.equal(await p.evaluate(()=>master.index),24);
          assert.equal(await lateMove.getAttribute("aria-current"),"step");
          assert(await lateMove.evaluate(button=>button===document.activeElement));
          assert(await score.locator('ol').evaluate(list=>list.scrollTop>0));
          await p.locator("#libraryChapters summary").press("Enter");
          const chapter=p.locator('[data-chapter="18"]');
          await chapter.click();
          assert.equal(await chapter.getAttribute("aria-current"),"location");
          assert(await chapter.evaluate(button=>button===document.activeElement));
          assert(await score.evaluate(details=>details.open&&details.scrollWidth===details.clientWidth));
        }
        const positions=await p.locator('#masterJump option').count();
        assert(positions>7);
        await p.locator('#masterJump').selectOption({index:2});
        await p.locator('[data-step=next]').click();
        await p.locator('[data-step=end]').click();
        assert(await p.evaluate(()=>master.game.id==="capablanca-tartakower-1924"
          ? g.fen()==="6k1/2R3P1/1pKP4/8/r7/8/8/8 b - - 0 52"
          : g.history().length===master.game.moves.length));
        await p.locator('[data-step=start]').click();
        assert.equal(await p.evaluate(()=>g.history().length),0);
        await p.evaluate(()=>window.lanceNativeBack());
      }
      await exam(p,'Defesa Siciliana',false);
      await exam(p,'Abertura Espanhola',true);
      await p.locator('#next').click();
      const board=await p.locator('#board').boundingBox(), arrows=await p.locator('#arr').boundingBox();
      assert.deepEqual(arrows,board);
      const original=await p.locator('#ag polyline').first().getAttribute('points');
      await p.locator('#pen').click();
      await square(p,'g1').click();
      await square(p,'f3').click();
      await square(p,'a1').click();
      await square(p,'a3').click();
      assert.equal(await p.locator('#ag polygon').count(),3);
      assert.equal(await p.locator('#ag polyline').first().getAttribute('points').then(s=>s.split(' ').length),3);
      await p.locator('#pen').click();
      assert.equal(await p.locator('#ag polygon').count(),1);
      assert.equal(await p.locator('#ag polyline').first().getAttribute('points'),original);
      await hidden(p,'#quickPlay');
      await goToAppTab(p,"jogar");
      assert.equal(await p.getByRole('region',{name:'Nova partida'}).locator('[data-m]').count(),5);
      const playLinks=p.getByRole('region',{name:'Outras formas de jogar'});
      for (const label of ['Arena e simultâneas Vários tabuleiros · bots ou pessoas','Torneios Rodadas e classificação','Ao vivo Partidas profissionais','Relógio presencial Dois mostradores em tela cheia']) {
        assert(await playLinks.getByRole('button',{name:label,exact:true}).isVisible());
      }
      assert.equal(await p.locator('#openRooms,#quickOnline').count(),0);
      await p.locator('[data-network="online"]').click();
      assert.equal(await p.evaluate(()=>tab),'online');
      await p.evaluate(()=>window.lanceNativeBack());
      assert.equal(await p.evaluate(()=>tab),'jogar');
      await chooseQuickCorner(p);
      await p.locator('#quickPlay').click();
      await unlocked(p);
      await visible(p,'#match');
      const originalViewport=p.viewportSize();
      await p.setViewportSize({width:960,height:906});
      const actions=await p.locator('#gameTools').evaluate(group=>{
        const arrows=group.querySelector('#pen').getBoundingClientRect();
        const abandon=group.querySelector('#abandonGame').getBoundingClientRect();
        return [arrows.left===abandon.left,arrows.width===abandon.width,arrows.bottom<=abandon.top,group.scrollWidth===group.clientWidth];
      });
      assert.deepEqual(actions,[true,true,true,true]);
      await p.setViewportSize(originalViewport);
      assert.match(await p.locator('#playerBottom').textContent(),/Você.*Brancas/);
      await hidden(p,'#clockTop');
      await visible(p,'#clockBottom');
      assert.equal(await p.locator('#board :focus').getAttribute('data-square'),'e2');
      assert.equal(await p.evaluate(()=>clock.left[BS.c]),900000);
      await hidden(p,'#appNav');
      if (await p.locator('#workspaceOptions').isVisible()) { // the options of the game, not the main menu
        await p.locator('#workspaceOptions').click();
        await visible(p,'.game-menu [data-for="flipGame"]');
        await hidden(p,'#appNav');
        await p.keyboard.press('Escape');
        assert.equal(await p.locator('.game-menu[open]').count(),0);
        assert.equal(await p.locator('#workspaceOptions:focus').count(),1);
      } else await visible(p,'#flipGame');
      const beforeExit=await p.evaluate(()=>g.fen());
      await p.locator('#gameFocusBack').click();
      await visible(p,'#leaveDialog');
      await p.locator('#cancelLeave').click();
      assert.equal(await p.evaluate(()=>g.fen()),beforeExit);
      assert.equal(await p.locator('#board [tabindex="0"]').count(),1);
      await square(p,'e2').focus();
      await p.keyboard.press('Space');
      assert.match(await square(p,'e4').getAttribute('aria-label'),/destino legal/);
      assert.equal(await square(p,'e2').locator('..').getAttribute('aria-selected'),'true');
      await p.keyboard.press('Escape');
      assert.equal(await p.evaluate(()=>sel),null);
      assert.equal(await square(p,'e2').evaluate(node=>node===document.activeElement),true);
      await p.keyboard.press('Enter');
      assert.equal(await p.evaluate(()=>sel),'e2');
      await p.keyboard.press('ArrowUp');
      await p.keyboard.press('ArrowUp');
      await p.keyboard.press('Enter');
      await unlocked(p);
      assert.equal(await p.evaluate(()=>g.history()[0]),'e4');
      assert.match(await p.locator('#board :focus').getAttribute('aria-label'),/^e4/);
      assert.match(await p.locator('#boardStatus').textContent(),/Último lance: .+ de [a-h][1-8] para [a-h][1-8].*Brancas jogam/);
      if (await p.evaluate(()=>boardFlat.on)) await hidden(p,'#focusBoard'); // lying down, the board already takes the whole height
      else {
        await require('./navigation-helpers.cjs').gameTool(p,'#focusBoard');
        await hidden(p,'#sidePanel');
        await visible(p,'#board');
        await p.locator('#focusBoard').click();
        await visible(p,'#sidePanel');
      }
      const gameState=()=>p.evaluate(()=>JSON.stringify([g.fen(),g.history(),clock.left,clock.side,outcome,matchOpen]));
      const stateBeforeMoves=await gameState();
      if (!await p.evaluate(()=>boardFlat.on)) await p.locator('#gameScore summary').click();
      const liveMoves=p.getByRole('table',{name:'Lances da partida'});
      assert.equal(await liveMoves.locator('tbody tr td').first().textContent(),'e4');
      assert.equal(await liveMoves.locator('button,a').count(),0);
      if (!await p.evaluate(()=>boardFlat.on)) await p.locator('#gameScore summary').click();
      assert.equal(await gameState(),stateBeforeMoves);
      assert.equal(await p.locator('.clock:visible').count(),1);
      await require('./navigation-helpers.cjs').giveUpGame(p);
      await visible(p,'#playSetup');
      await openSettings(p,"settingsAccess");
      await p.locator('[data-pref=textSize]').selectOption('extra');
      await openSettingsSection(p,'settingsPlay');
      await p.locator('[data-pref=performance]').selectOption('light');
      await p.reload();
      await ready(p);
      assert.equal(await p.locator('html').getAttribute('data-text-size'),'extra');
      await openSettings(p,"settingsPlay");
      assert.equal(await p.locator('[data-pref=performance]').inputValue(),'light');
      if (viewport.width===360) {
        const analyze=()=>p.evaluate(async()=>{
          const result=await evalFen(new Chess().fen());
          return {source:result?.source, best:result?.best, hash:stockfish.hash};
        });
        const light=await analyze();
        assert.equal(light.source,'Stockfish 19 Lite');
        assert.match(light.best,/^[a-h][1-8][a-h][1-8]$/);
        assert.equal(light.hash,8);
        await p.locator('[data-pref=performance]').selectOption('maximum');
        const maximum=await analyze();
        assert.equal(maximum.source,'Stockfish 19 Lite');
        assert.equal(maximum.hash,32);
      }
      await openSettingsSection(p,'settingsAccess');
      await p.locator('[data-pref=language]').selectOption('es');
      await goToAppTab(p,"aprender");
      await openLearnSection(p,"lab");
      await p.locator('#studioEditor').click();
      await p.locator('#learnActivity details summary').click();
      assert(await p.locator('#learnActivity').evaluate(panel=>panel.scrollWidth<=panel.clientWidth+1),
        'Los campos del editor deben caber dentro del panel.');
      assert(await p.locator('main').evaluate(main=>main.scrollWidth<=main.clientWidth+1),
        'El editor no debe provocar desplazamiento horizontal.');
      if (viewport.width===360) await openingTranslations(p);
      assert.deepEqual(errors,[]);
      console.log(`${viewport.width}×${viewport.height}: menu, puzzles offline, quatro partidas, prova, setas, partida rápida e editor`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1});
