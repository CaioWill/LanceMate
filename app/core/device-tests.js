/* SPDX-License-Identifier: AGPL-3.0-only */
/* Tests of the app on this device. Loaded only when the owner or an administrator opens the screen.
 * The app under test runs in an isolated frame (test-area.js); nothing here writes a game, a rating,
 * a preference or progress. When a run ends, app-faults.js tells the team what failed. */
const deviceTests=(()=>{
  const RESULTS_KEY="lcDeviceTests",RUNNING_KEY="lcTestArea",PREFIX="teste-lancemate:",KEEP=10;
  const AREAS=[["files","Abertura e arquivos"],["board","Tabuleiro e regras"],["engines","Motores"],["learn","Aprender"],["tutor","Tutor"],["english","Inglês"],
    ["games","Partidas e relógio"],["analysis","Análise e histórico"],["data","Dados e backup"],["account","Conta e servidor"],["notices","Avisos"],
    ["update","Atualização"],["look","Aparência e idiomas"],["touch","Toque"]];
  // id, name, smallest test that includes it, weight in seconds on a slow phone, what a failure means, what to do.
  const again="Teste só isso de novo. Se repetir, exporte o relatório.",files="Reinstale o app por cima. Seus dados continuam.",
    engine="Feche outros apps e teste de novo. Se repetir, reinstale o app por cima.",space="Libere espaço no aparelho e teste de novo. Exporte um backup antes de mexer no app.";
  const TESTS=[
    ["files.open","O app abre e as páginas aparecem","quick",2,"Alguma página principal não abriu.",files],
    ["files.webview","Componente do Android que mostra as telas","quick",1,"O componente que mostra as telas está desatualizado.","Atualize o Android System WebView na loja de aplicativos e abra o app de novo."],
    ["files.data","Aulas, livros e puzzles estão no aparelho","quick",3,"Falta conteúdo de estudo no aparelho.",files],
    ["files.pictures","Peças, medalhas e letras","focal",2,"Alguma imagem ou letra não carregou.",files],
    ["files.share","Compartilhar o app","focal",1,"A folha de compartilhar não abriu direito.",again],
    ["files.offline","Uso sem internet","focal",2,"O app pode não abrir sem internet.","Abra o app com internet uma vez e teste de novo."],
    ["board.rules","Regras do xadrez","quick",2,"O app errou uma regra do xadrez.",files],
    ["board.squares","Tabuleiro na tela","quick",1,"O tabuleiro não apareceu direito.",again],
    ["board.special","Roque, en passant e promoção","focal",2,"Um lance especial não funcionou.",again],
    ["board.editor","Montar posição","focal",1,"A montagem de posição não abriu direito.",again],
    ["board.rules-deep","Regras do xadrez, conferência longa","full",20,"O app errou uma regra do xadrez.",files],
    ["engines.stockfish","Motor de análise","quick",4,"O motor de análise não respondeu direito.",engine],
    ["engines.judgement","Avaliação das posições","focal",3,"O motor avaliou mal uma posição simples.",engine],
    ["engines.maia","Bot de estilo humano","focal",6,"O bot não respondeu.",engine],
    ["learn.puzzle","Puzzle: erro e acerto","quick",2,"O puzzle não reconheceu a resposta.",files],
    ["learn.puzzle-list","Puzzles por nível","focal",2,"Um nível de puzzles não abriu.",files],
    ["learn.lesson","Uma aula, com erro e acerto","focal",3,"A aula não reconheceu a resposta.",files],
    ["learn.ending","Um final","focal",2,"O final não abriu direito.",files],
    ["learn.opening","Uma abertura","focal",1,"A abertura não abriu direito.",files],
    ["learn.book","Um capítulo de livro","focal",2,"O capítulo não abriu direito.",files],
    ["learn.library","Partida comentada","focal",1,"A partida comentada não abriu.",files],
    ["learn.notebook","Caderno de estudos","focal",1,"A posição não ficou no caderno.",space],
    ["learn.sections","Outras páginas de estudo","focal",1,"Alguma página de estudo não abriu direito.",again],
    ["learn.lessons-all","Todas as aulas","full",25,"Uma das aulas não funcionou.",files],
    ["learn.endings-all","Todos os finais","full",35,"Um dos finais não funcionou.",files],
    ["learn.openings-all","Todas as aberturas","full",12,"Uma das aberturas não funcionou.",files],
    ["learn.books-all","Todos os livros","full",90,"Um dos capítulos não funcionou.",files],
    ["tutor.advice","Sugestões do tutor","focal",6,"O tutor não montou a sugestão.",again],
    ["tutor.explain","Explicação do erro no tabuleiro","focal",6,"O tutor não mostrou o erro no tabuleiro.",again],
    ["tutor.coach","Partida com tutor","focal",3,"O tutor não avisou antes do erro.",engine],
    ["english.open","O curso de inglês abre","quick",3,"O curso de inglês não abriu direito.",files],
    ["english.files","Unidades, histórias e desenhos do inglês","quick",3,"Falta conteúdo do inglês no aparelho.",files],
    ["english.answer","Inglês: frase certa e frase errada","quick",2,"O inglês não reconheceu a resposta.",files],
    ["english.voice","Voz em inglês do aparelho","focal",1,"O aparelho não respondeu sobre a voz.",again],
    ["english.cards","Cartões do inglês","focal",2,"O cartão não reconheceu a resposta.",files],
    ["english.tutor","Tutor do inglês","focal",2,"O tutor do inglês não montou a aula do erro.",again],
    ["english.listen","Ouvir e escrever","focal",2,"O inglês não pediu a voz.",again],
    ["english.speech","Falar em inglês, sem abrir o microfone","focal",2,"O treino de fala não abriu direito.",files],
    ["english.story","História em inglês","focal",2,"A história não abriu direito.",files],
    ["english.book","Livro em inglês","focal",3,"O livro não abriu direito.",files],
    ["english.series","Série para ouvir em inglês","focal",3,"A série não abriu direito.",files],
    ["english.switch","Trocar entre xadrez e inglês","focal",6,"A troca de curso não funcionou ou perdeu progresso.",again],
    ["english.units-all","Todas as unidades e frases do inglês","full",40,"Uma das unidades do inglês não funcionou.",files],
    ["english.words-all","Todas as palavras extras do inglês","full",30,"Um dos conjuntos de palavras não funcionou.",files],
    ["english.look-all","Telas do inglês em todos os visuais","full",20,"Há texto cortado ou botão fora da tela.",again],
    ["games.mate","Partida até o mate","quick",2,"A partida não terminou ou não foi salva.",space],
    ["games.resume","Continuar uma partida fechada","focal",3,"A partida não voltou como estava.",space],
    ["games.bot","Partida contra o bot","focal",8,"O bot não respondeu ao lance.",engine],
    ["games.clock","Relógio da partida","focal",2,"O relógio não marcou o tempo.",again],
    ["games.table-clock","Relógio de mesa","focal",3,"O relógio de mesa não funcionou.",again],
    ["games.arena","Vários tabuleiros","focal",2,"A arena não abriu os tabuleiros.",again],
    ["analysis.review","Análise e classificação dos lances","quick",8,"A análise não terminou ou classificou mal.",engine],
    ["analysis.history","Lista de partidas","focal",2,"A lista de partidas não respondeu.",space],
    ["analysis.pgn","Importar e exportar partida","focal",1,"O arquivo de partida não funcionou.",again],
    ["analysis.profile","Perfil e conquistas","focal",1,"O perfil não abriu direito.",again],
    ["data.save","Gravar no aparelho","quick",1,"O aparelho não deixou gravar.",space],
    ["data.backup","Backup: exportar e restaurar","focal",6,"O backup não voltou igual.",space],
    ["data.pgn","Abrir partidas de outros programas","focal",1,"O app recusou uma partida válida de outro programa.",again],
    ["data.online","Buscar partidas pelo nome","focal",1,"A partida encontrada não foi guardada.",again],
    ["data.untouched","Seus dados continuam iguais","quick",2,"Algo mudou nos seus dados durante o teste.","Exporte o relatório e um backup antes de continuar."],
    ["account.screen","Tela da conta","focal",1,"A tela da conta não abriu direito.",again],
    ["account.server","Resposta do servidor","quick",1,"O servidor não respondeu.","Confira a internet e entre de novo na conta."],
    ["account.panel","Telas da administração","focal",1,"A tela da administração não respondeu.",files],
    ["notices.inside","Avisos dentro do app","focal",1,"O aviso não entrou na lista.",again],
    ["notices.device","Permissão de avisos no aparelho","quick",1,"O aparelho está segurando os avisos.","Abra Configurações, Notificações e toque em resolver."],
    ["update.button","Botão de atualização","focal",1,"O botão de atualização não está disponível.",files],
    ["look.screens","Telas no tamanho deste aparelho","quick",4,"Há texto cortado ou botão fora da tela.",again],
    ["look.choices","Idioma, tema, letra e peças","focal",4,"Uma escolha de aparência não mudou o app.",again],
    ["look.own","Peças e tabuleiro próprios","focal",2,"O app não usou uma imagem sua como peça ou tabuleiro.","Volte às peças do app em Configurações, Aparência."],
    ["look.all","Todas as telas em três idiomas e dois temas","full",30,"Há texto cortado ou botão fora da tela.",again],
    ["touch.menu","Barra de menu","quick",1,"Um botão do menu não responde.",again],
    ["touch.glide","Toque com o dedo tremendo","focal",1,"Um toque tremido se perdeu.",again]
  ].map(([id,name,mode,weight,broken,todo])=>({id,area:id.split(".")[0],name,mode,weight,broken,todo}));
  const HANDS=[
    ["menu","Toque no menu com a página ainda deslizando."],["drag","Arraste uma peça até outra casa."],["sound","Ouça o som de um lance.","sound"],
    ["vibration","Sinta a vibração.","vibration"],["bar","Veja um aviso na barra do aparelho.","notice"],["rotate","Gire o aparelho e volte."],
    ["keyboard","Abra um campo de texto e veja se o teclado não cobre o campo."],["back","Use o botão ou gesto de voltar do aparelho."],
    ["reader","Com o leitor de tela ligado, ouça o nome dos botões."],["pen","Toque e arraste com a caneta, se houver."]
  ];
  const LIMITS=[
    ["Instalar uma atualização","Quando houver versão nova, atualize e veja se suas partidas continuam."],
    ["Desligar e ligar o aparelho","Marque um lembrete, reinicie e espere o horário."],
    ["Ouvir o leitor de tela","Ligue o leitor de tela e percorra uma partida."],
    ["Gasto de bateria","Jogue por meia hora e olhe o uso de bateria do aparelho."],
    ["Partida entre duas pessoas","Convide outra pessoa e joguem alguns lances."],
    ["Muita gente ao mesmo tempo","Só dá para saber com muitas pessoas usando."]
  ];
  const STATES={passed:"Passou",failed:"Falhou",skipped:"Pulado",absent:"Não se aplica a este aparelho",unsure:"Inconclusivo",cancelled:"Cancelado"};
  const MODES={quick:["Teste rápido","Confere o essencial."],focal:["Teste por área","Você escolhe o que conferir."],full:["Teste completo","Passa por todas as funções que o app consegue conferir sozinho."]};
  const byId=new Map(TESTS.map(test=>[test.id,test]));
  const node=(tag,text)=>{const item=document.createElement(tag);if(text!==undefined)item.textContent=text;return item;};
  const pressable=(text,action)=>{const item=node("button",uiText(text));item.type="button";item.onclick=action;return item;};
  const sleep=ms=>new Promise(done=>setTimeout(done,ms));
  let running=null,release={version:"",areas:[]},chosen=null;

  function store() {
    const saved=readSaved(RESULTS_KEY,[]);
    return Array.isArray(saved)?saved.filter(run=>record(run)&&Array.isArray(run.results)&&run.results.every(item=>byId.has(item.id)||typeof item.id==="string")):[];
  }
  function keep(run) {
    const runs=store().filter(item=>item.at!==run.at);
    try{writeSaved(RESULTS_KEY,[run,...runs].slice(0,KEEP));return true;}catch(_){return false;}
  }
  function device() {
    let state={};
    try{state=JSON.parse(window.LanceFiles?.deviceState?.()||"{}");}catch(_){}
    return state;
  }
  async function resources() {
    const state=device();
    if(!window.LanceFiles&&navigator.getBattery){try{const battery=await navigator.getBattery();state.battery=Math.round(battery.level*100);state.charging=battery.charging;}catch(_){}}
    if(state.lowMemory)return "O aparelho está com pouca memória livre. Feche outros apps e tente de novo.";
    if(state.hot)return "O aparelho está muito quente. Deixe esfriar e tente de novo.";
    if(Number.isFinite(state.battery)&&state.battery>=0&&state.battery<15&&!state.charging)return "A bateria está baixa. Carregue o aparelho e tente de novo.";
    return "";
  }
  function busy() {
    if(running)return "Já existe um teste em andamento.";
    if(matchOpen||onlineRoom.room||arena.session||puzzle||studio||master||$("#physicalClock")?.open||updateFileOperations)
      return "Termine ou saia da partida, do relógio ou do estudo antes de testar.";
    return "";
  }

  // Everything kept on the device, except what belongs to these tests, the session keys and the list of notices.
  async function digest() {
    // The last two are what the widgets show, worked out by the app itself.
    const own=[RESULTS_KEY,RUNNING_KEY,"lcNotices","lcFaults","lcFaultSender","lcNextStep","lcDailyPuzzles"];
    let sum=new Uint8Array(32);
    const add=async text=>{
      const bytes=new TextEncoder().encode(text),joined=new Uint8Array(32+bytes.length);
      joined.set(sum);joined.set(bytes,32);sum=new Uint8Array(await crypto.subtle.digest("SHA-256",joined));
    };
    await add(JSON.stringify(Object.keys(localStorage).filter(key=>!own.includes(key)).sort().map(key=>[key,localStorage.getItem(key)])));
    const done=request=>new Promise((ok,fail)=>{request.onsuccess=()=>ok(request.result);request.onerror=()=>fail(request.error);});
    const names=(await indexedDB.databases()).map(item=>item.name).filter(name=>!name.startsWith(PREFIX)&&name!=="lancemate-account").sort();
    for(const name of names){
      const database=await done(indexedDB.open(name));
      try{
        for(const store of [...database.objectStoreNames].sort()){
          let from=null;
          for(;;){
            const view=database.transaction(store).objectStore(store),range=from===null?null:IDBKeyRange.lowerBound(from,true);
            const [keys,values]=await Promise.all([done(view.getAllKeys(range,200)),done(view.getAll(range,200))]);
            if(!keys.length)break;
            await add(name+store+JSON.stringify([keys,values]));from=keys.at(-1);
          }
        }
      }finally{database.close();}
    }
    return [...sum].map(value=>value.toString(16).padStart(2,"0")).join("");
  }
  async function sweep() {
    for(const {name} of await indexedDB.databases())if(name.startsWith(PREFIX))indexedDB.deleteDatabase(name);
  }

  function openFrame(seed) {
    const frame=document.createElement("iframe");
    frame.className="device-test-frame";frame.title=uiText("Área de teste");
    const area=frame.lanceTestArea={local:new Map(Object.entries(seed)),session:new Map(),databases:new Set(),prefix:PREFIX,files:[],errors:[],fault:null};
    return {frame,area};
  }
  async function ready({frame},signal) {
    const limit=performance.now()+45000;
    for(;;){
      signal?.throwIfAborted();
      const page=frame.contentDocument;
      if(page?.readyState==="complete"&&frame.contentWindow.lanceTestArea&&page.documentElement.dataset.startup===undefined)break;
      if(page?.documentElement?.dataset.startup==="failed"||performance.now()>limit)throw new Error("the app did not open in the test area");
      await sleep(60);
    }
    await new Promise((ok,fail)=>{
      const script=frame.contentDocument.createElement("script");
      script.src="./core/device-test-cases.js";script.onload=ok;script.onerror=()=>fail(new Error("test file missing"));
      frame.contentDocument.head.append(script);
    });
  }
  async function boot(session,signal) {
    session.frame.src="about:blank";await sleep(30);
    for(const name of session.area.databases)await new Promise(done=>{const request=indexedDB.deleteDatabase(name);request.onsuccess=request.onerror=request.onblocked=done;});
    session.area.local.clear();for(const [key,value] of Object.entries(session.seed))session.area.local.set(key,value);
    session.area.session.clear();session.area.errors.length=0;session.area.resume=null;
    session.frame.src="./index.html";
    await sleep(60);await ready(session,signal);
  }

  // Checks that need the real app or the device itself: they only read.
  const outside={
    async "files.offline"() {
      if(window.LanceFiles||window.LanceDesktop)return {state:"passed"};
      if(!("serviceWorker" in navigator)||!navigator.serviceWorker.controller)return {state:"failed",detail:"offline copy not active"};
      const name=(await caches.keys()).find(key=>key.startsWith("lance-certo-")),copy=name&&await caches.open(name);
      const kept=copy?(await copy.keys()).length:0;
      return kept>100?{state:"passed"}:{state:"failed",detail:"files in the offline copy: "+kept};
    },
    async "english.voice"() {
      const has=()=>{try{return window.LanceVoice?LanceVoice.disponivel():Boolean(window.speechSynthesis?.getVoices().some(voice=>/^en/i.test(voice.lang)));}catch(_){return false;}};
      for(let wait=0;wait<15&&!has();wait++)await sleep(100);
      return has()?{state:"passed"}:{state:"absent",detail:"no English voice on this device"};
    },
    async "account.server"(view) {return view.session?.adminConfirmed?{state:"passed",detail:"confirmed on opening this screen"}:{state:"skipped"};},
    async "notices.device"() {
      if(window.LanceNotify){
        const state=JSON.parse(LanceNotify.state?.()||"{}");
        if(!notifications.settings().system)return {state:"skipped",detail:"device notices are off in the app"};
        const refused=LanceNotify.permission?.()!=="granted";
        if(refused||state.blocked?.length||state.restricted)return {state:"failed",detail:"blocked: "+[refused&&"permission",...(state.blocked||[]),state.restricted&&"background"].filter(Boolean).join(", ")};
        return {state:"passed",detail:state.dnd?"do not disturb is on":""};
      }
      if(!("Notification" in window))return {state:"absent"};
      return Notification.permission==="denied"?{state:"failed",detail:"denied"}:Notification.permission==="granted"?{state:"passed"}:{state:"skipped",detail:"not asked yet"};
    }
  };

  const speed=()=>{
    const past=store().find(run=>run.ms>3000&&!run.cancelled&&run.weight);
    return past?Math.min(3,Math.max(.1,past.ms/1000/past.weight)):navigator.hardwareConcurrency>=8&&!window.LanceFiles?.5:1;
  };
  const length=seconds=>seconds<90?uiText("cerca de {seconds} segundos",{seconds:Math.max(10,Math.ceil(seconds/10)*10)}):uiText("cerca de {minutes} minutos",{minutes:Math.round(seconds/60)});
  const estimate=tests=>length(tests.reduce((sum,test)=>sum+test.weight,8)*speed());
  const took=ms=>ms<60000?uiText("{seconds} segundos",{seconds:Math.max(1,Math.round(ms/1000))}):uiText("{minutes} min {seconds} s",{minutes:Math.floor(ms/60000),seconds:Math.round(ms/1000)%60});
  function plan(mode,areas) {
    const always=TESTS.filter(test=>test.id==="data.untouched");
    const picked=TESTS.filter(test=>test.id!=="data.untouched"&&(mode==="full"||mode==="quick"&&test.mode==="quick"||mode==="focal"&&areas.includes(test.area)&&test.mode!=="full"));
    // The long version already walks through the short one.
    const longer=new Map([["learn.lesson","learn.lessons-all"],["learn.ending","learn.endings-all"],["learn.opening","learn.openings-all"],["learn.book","learn.books-all"],["look.screens","look.all"],["board.rules","board.rules-deep"]]);
    const ids=new Set(picked.map(test=>test.id));
    return [...picked.filter(test=>!ids.has(longer.get(test.id))||test.mode==="quick"),...always];
  }

  async function run(view,mode,tests) {
    const reason=busy()||await resources();
    if(reason){view.status.textContent=uiText(reason);return;}
    const dialog=node("dialog"),stop=new AbortController(),text=prefsSeed();
    dialog.className="device-test-dialog";dialog.dataset.outside="off";dialog.setAttribute("aria-labelledby","deviceTestTitle");
    const panel=node("section"),title=node("h2",uiText(MODES[mode]?.[0]||"Testar de novo")),now=node("p"),bar=node("progress"),count=node("p"),cancel=pressable("Parar teste",()=>{cancel.disabled=true;stop.abort("user");});
    title.id="deviceTestTitle";title.tabIndex=-1;now.setAttribute("role","status");bar.max=tests.length;bar.value=0;bar.setAttribute("aria-labelledby","deviceTestTitle");
    panel.className="device-test-panel";panel.append(title,node("p",uiText("O app está sendo usado sozinho numa área separada. Suas partidas e seu progresso não são usados.")),bar,count,now,cancel);
    const session={...openFrame(text),seed:text};
    dialog.append(session.frame,panel);document.body.append(dialog);
    dialog.addEventListener("cancel",event=>{event.preventDefault();stop.abort("user");});
    const hidden=()=>{if(document.hidden)stop.abort("hidden");};
    document.addEventListener("visibilitychange",hidden);
    dialog.showModal();title.focus({preventScroll:true});
    running={stop};
    const facts=device(),started=performance.now(),result={at:Date.now(),mode,version:facts.version||release.version,build:facts.build||null,
      weight:tests.reduce((sum,test)=>sum+test.weight,8),window:innerWidth+"x"+innerHeight,language:uiLanguage,results:[],manual:{},
      device:{model:facts.model||"",android:facts.android||"",browser:/Chrome\/([\d.]+)/.exec(navigator.userAgent)?.[1]||""}};
    let before=null,opened=false,failure="";
    try{
      try{writeSaved(RUNNING_KEY,{at:result.at,mode});}catch(_){}
      now.textContent=uiText("Preparando…");
      before=await digest();
      for(const [index,test] of tests.entries()){
        if(stop.signal.aborted)break;
        bar.value=index;count.textContent=uiText("{done} de {total}",{done:index,total:tests.length});now.textContent=uiText(test.name);
        const low=index&&index%4===0?await resources():"";
        if(low){failure=low;stop.abort("resources");break;}
        const from=performance.now();let answer;
        if(test.id==="data.untouched"){await historyIdle();answer=await digest()===before?{state:"passed"}:{state:"failed",detail:"saved data differs"};}
        else if(outside[test.id]){try{answer=await outside[test.id](view);}catch(error){answer={state:"failed",detail:String(error.message)};}}
        else{
          try{
            if(!opened){await boot(session,stop.signal);opened=true;}
            answer=await inside(session,test,stop.signal,part=>{bar.value=index+Math.min(.98,part);});
          }catch(error){
            answer=stop.signal.aborted?{state:"cancelled"}:{state:test.id.startsWith("files.")||!opened?"failed":"unsure",detail:String(error.message).slice(0,240)};
            opened=false;
          }
          if(answer.state!=="passed")opened=false;
        }
        result.results.push({id:test.id,state:answer.state,ms:Math.round(performance.now()-from),...(answer.detail&&{detail:answer.detail})});
      }
    }catch(error){failure=String(error.message);result.results.push({id:"files.open",state:"unsure",ms:0,detail:failure});}
    finally{
      document.removeEventListener("visibilitychange",hidden);
      result.cancelled=stop.signal.aborted;
      result.reason=stop.signal.aborted?{user:"Você parou o teste.",hidden:"O app saiu da tela durante o teste."}[stop.signal.reason]||failure:"";
      const seen=new Set(result.results.map(item=>item.id));
      for(const test of tests)if(!seen.has(test.id))result.results.push({id:test.id,state:"cancelled",ms:0});
      if(stop.signal.reason==="hidden")for(const item of result.results)if(item.state==="failed")item.state="unsure";
      result.ms=Math.round(performance.now()-started);
      session.frame.src="about:blank";await sleep(30);session.frame.remove();
      await sweep().catch(()=>{});
      localStorage.removeItem(RUNNING_KEY);
      running=null;dialog.close();dialog.remove();
    }
    const stored=keep(result);
    if(!result.cancelled){
      const counted=result.results.filter(item=>["passed","failed","unsure"].includes(item.state));
      appFaults.run(counted.filter(item=>item.state==="passed").length,counted.length,counted.filter(item=>item.state!=="passed").map(item=>({id:item.id,area:item.state==="unsure"?"não concluiu":"falhou",detail:item.detail||""})));
    }
    if(view===adminView&&view.panel?.area==="tests"){
      if(!stored)view.status.textContent=uiText("O resultado não pôde ser guardado neste aparelho.");
      show(view,result);
    }
  }
  const historyIdle=()=>historyWrites;
  function prefsSeed() {
    const seed={lcFirstAccess:localStorage.getItem("lcFirstAccess")||'"done"',lcv:"0"};
    const {language,appearance,palette,board,pieces,textSize,navStyle,performance:power}=prefs;
    seed.lcPrefs=JSON.stringify({language,appearance,palette,board,pieces,textSize,navStyle,performance:power});
    return seed;
  }
  async function inside(session,test,signal,progress) {
    const {frame,area}=session,limit=Math.max(60000,test.weight*8000);
    let timer,stop;
    const bounded=new Promise((_,fail)=>{timer=setTimeout(()=>fail(new Error("no answer in "+Math.round(limit/1000)+" s")),limit);
      stop=()=>{try{frame.contentWindow.lanceDeviceCases.cancel();}catch(_){}fail(new Error("cancelled"));};signal.addEventListener("abort",stop,{once:true});});
    const reopened=new Promise((done,fail)=>{
      // Restoring a backup reopens the app; the second half of that test continues in the new page.
      frame.onload=async()=>{
        if(!area.resume)return;
        const saved=area.resume;area.resume=null;
        try{await ready(session,signal);done(await frame.contentWindow.lanceDeviceCases.run(saved.id+":resume",progress,saved));}catch(error){fail(error);}
      };
    });
    try{
      const first=frame.contentWindow.lanceDeviceCases.run(test.id,progress).then(answer=>area.resume?new Promise(()=>{}):answer);
      return await Promise.race([first,reopened,bounded]);
    }finally{clearTimeout(timer);signal.removeEventListener("abort",stop);frame.onload=null;}
  }

  const problems=run=>run.results.filter(item=>item.state==="failed");
  function headline(run) {
    const count=problems(run).length;
    if(count)return count===1?uiText("1 problema encontrado"):uiText("{count} problemas encontrados",{count});
    if(run.cancelled)return uiText("Teste cancelado");
    if(run.results.some(item=>item.state==="unsure"))return uiText("Não deu para concluir");
    return uiText("Tudo certo neste aparelho");
  }
  function workedBefore(run,id) {
    const earlier=store().find(item=>item.at<run.at&&item.version!==run.version&&item.results.some(result=>result.id===id&&result.state==="passed"));
    return earlier?.version||"";
  }
  const day=value=>new Date(value).toLocaleString(uiLanguage,{dateStyle:"short",timeStyle:"short"});

  function report(run) {
    const line=(label,value)=>value?uiText(label)+": "+value:"";
    return ["LanceMate",headline(run),run.reason?uiText(run.reason):"",line("Teste",uiText(MODES[run.mode]?.[0]||"Testar de novo")),line("Data",day(run.at)),
      line("Versão do app",[run.version,run.build].filter(Boolean).join(" · ")),line("Aparelho",run.device.model),line("Android",run.device.android),line("Navegador interno",run.device.browser),
      line("Tamanho da janela",run.window),line("Duração",took(run.ms)),"",
      ...run.results.map(item=>uiText(STATES[item.state])+" · "+uiText(byId.get(item.id)?.name||item.id)+" · "+(item.ms/1000).toFixed(1)+" s"+(item.detail?" · "+item.detail:"")),
      ...(Object.keys(run.manual||{}).length?["",uiText("Testes à mão"),...Object.entries(run.manual).map(([id,answer])=>uiText(answer)+" · "+uiText(HANDS.find(([key])=>key===id)?.[1]||id))]:[])
    ].filter((text,index,all)=>text||all[index-1]).join("\n");
  }

  function results(view,run) {
    const holder=node("section");holder.className="adm-card device-test-result";
    const failed=problems(run),title=node("h2",headline(run));title.tabIndex=-1;holder.dataset.state=failed.length?"failed":run.cancelled||run.results.some(item=>item.state==="unsure")?"unsure":"passed";
    holder.append(title,node("p",[uiText(MODES[run.mode]?.[0]||"Testar de novo"),day(run.at),took(run.ms),run.version&&uiText("versão {version}",{version:run.version})].filter(Boolean).join(" · ")));
    if(run.reason)holder.append(node("p",uiText(run.reason)));
    for(const item of failed){
      const test=byId.get(item.id),entry=node("article"),before=workedBefore(run,item.id);
      entry.className="device-test-problem";
      entry.append(node("h3",uiText(test?.name||item.id)),node("p",uiText(test?.broken||"Não funcionou.")),node("p",uiText(test?.todo||again)));
      if(before)entry.append(node("p",uiText("Isto funcionava na versão {version}.",{version:before})));
      const detail=node("details"),summary=node("summary",uiText("Detalhe técnico"));detail.append(summary,node("p",item.id+" · "+(item.detail||"")));entry.append(detail);
      holder.append(entry);
    }
    const repeat=run.results.filter(item=>["failed","unsure"].includes(item.state)&&byId.has(item.id)).map(item=>byId.get(item.id));
    const actions=node("div");actions.className="adm-actions";
    if(repeat.length)actions.append(pressable("Testar só isso de novo",()=>runTests(view,run.mode,[...repeat.filter(test=>test.id!=="data.untouched"),byId.get("data.untouched")])));
    const status=node("p");status.setAttribute("role","status");
    actions.append(pressable("Exportar relatório",()=>{try{exportText(report(run),"report.txt");}catch(error){status.textContent=errorText(error);}}),
      pressable("Copiar resumo",async()=>{try{await navigator.clipboard.writeText(report(run));status.textContent=uiText("Resumo copiado.");}catch(_){status.textContent=uiText("Não foi possível copiar. Use Exportar relatório.");}}));
    holder.append(actions,status);
    const all=node("details");all.append(node("summary",uiText("Ver os {count} testes",{count:run.results.length})));
    const list=node("ul");list.className="device-test-list";
    for(const item of run.results){const row=node("li"),state=node("strong",uiText(STATES[item.state]));row.dataset.state=item.state;row.append(node("span",uiText(byId.get(item.id)?.name||item.id)),state);list.append(row);}
    all.append(list);holder.append(all);
    return holder;
  }

  function hands(run) {
    const box=node("details"),list=node("div");box.className="adm-card device-test-hands";
    box.append(node("summary",uiText("Testes à mão")),node("p",uiText("O app não consegue sentir isto sozinho. Faça e marque o que aconteceu.")),list);
    for(const [id,label,action] of HANDS){
      const row=node("div");row.className="device-test-hand";row.setAttribute("role","group");row.setAttribute("aria-label",uiText(label));
      row.append(node("p",uiText(label)));
      if(action)row.append(pressable({sound:"Tocar som",vibration:"Vibrar",notice:"Mandar aviso"}[action],()=>demonstrate(action,row)));
      const options=node("div");options.className="device-test-answers";
      for(const answer of ["Funcionou","Não funcionou","Pular"]){
        const button=pressable(answer,()=>{
          run.manual={...run.manual,[id]:answer};keep(run);
          for(const other of options.children)other.setAttribute("aria-pressed",String(other===button));
        });
        button.setAttribute("aria-pressed",String(run.manual?.[id]===answer));options.append(button);
      }
      row.append(options);list.append(row);
    }
    return box;
  }
  function demonstrate(action,row) {
    let done=true;
    if(action==="sound")try{const audio=new (window.AudioContext||window.webkitAudioContext)(),tone=audio.createOscillator(),level=audio.createGain();
      level.gain.setValueAtTime(.2,audio.currentTime);level.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.5);tone.frequency.value=520;tone.connect(level).connect(audio.destination);tone.start();tone.stop(audio.currentTime+.5);tone.onended=()=>audio.close();}catch(_){done=false;}
    if(action==="vibration")done=Boolean(navigator.vibrate?.(300));
    if(action==="notice"){done=window.LanceNotify?.permission?.()==="granted";if(done)LanceNotify.test(uiText("Aviso de teste"),uiText("Os avisos do LanceMate estão chegando neste aparelho."));}
    if(!done){let note=row.querySelector("small");if(!note){note=node("small");note.setAttribute("role","status");row.append(note);}note.textContent=uiText("Este aparelho não oferece isto aqui.");}
  }

  function limits() {
    const box=node("details"),list=node("ul");box.className="adm-card";
    box.append(node("summary",uiText("O que este teste não vê")),list);
    for(const [what,how] of LIMITS){const row=node("li");row.append(node("strong",uiText(what)+". "),document.createTextNode(uiText(how)));list.append(row);}
    return box;
  }
  function history(view,current) {
    const runs=store().filter(run=>run.at!==current?.at);
    if(!runs.length)return null;
    const box=node("details");box.className="adm-card";box.append(node("summary",uiText("Testes anteriores")));
    for(const run of runs){const button=pressable("Ver",()=>show(view,run));button.textContent=headline(run)+" · "+day(run.at)+(run.version?" · "+run.version:"");box.append(button);}
    return box;
  }
  const runTests=(view,mode,tests)=>run(view,mode,tests).catch(error=>{running=null;console.error("device tests",error);view.status.textContent=uiText("Não foi possível concluir a operação.");});

  function newcomer() {
    const reason=busy();
    if(reason){adminView.status.textContent=uiText(reason);return;}
    const dialog=node("dialog"),banner=node("div"),label=node("strong",uiText("Modo de teste")),seed={};
    const session={...openFrame(seed),seed};
    dialog.className="device-test-dialog device-test-newcomer";dialog.dataset.outside="off";dialog.setAttribute("aria-label",uiText("O app como usuário novo"));
    const leave=async()=>{session.frame.src="about:blank";await sleep(30);session.frame.remove();await sweep().catch(()=>{});localStorage.removeItem(RUNNING_KEY);running=null;dialog.close();dialog.remove();};
    banner.className="device-test-banner";banner.append(label,pressable("Sair do modo de teste",leave));
    dialog.append(banner,session.frame);document.body.append(dialog);
    dialog.addEventListener("cancel",event=>{event.preventDefault();void leave();});
    running={};try{writeSaved(RUNNING_KEY,{at:Date.now(),mode:"newcomer"});}catch(_){}
    dialog.showModal();session.frame.src="./index.html";
  }

  function show(view,last=null) {
    if(last)view.status.textContent="";
    view.queue.replaceChildren(node("p",uiText("O app se confere sozinho neste aparelho. No fim, a equipe recebe o que passou e o que falhou.")));
    if(last)view.queue.append(results(view,last));
    const grid=node("div");grid.className="device-test-modes";
    for(const mode of ["quick","focal","full"]){
      const card=node("article"),tests=()=>plan(mode,[...chosen]);card.className="adm-card device-test-mode";
      const time=node("p",uiText("Tempo previsto: {time}",{time:mode==="focal"?estimate(tests()):estimate(tests())}));time.className="device-test-time";
      card.append(node("h3",uiText(MODES[mode][0])),node("p",uiText(MODES[mode][1])),time);
      const start=pressable("Começar",()=>runTests(view,mode,tests()));start.setAttribute("aria-label",uiText(MODES[mode][0])+": "+uiText("Começar"));start.dataset.testMode=mode;
      if(mode==="quick")start.className="adm-primary";
      if(mode==="focal"){
        const areas=node("fieldset"),legend=node("legend",uiText("Áreas"));areas.append(legend);
        for(const [id,label] of AREAS){
          const row=node("label"),box=node("input");box.type="checkbox";box.value=id;box.checked=chosen.has(id);
          box.onchange=()=>{if(box.checked)chosen.add(id);else chosen.delete(id);start.disabled=!chosen.size;time.textContent=uiText("Tempo previsto: {time}",{time:estimate(tests())});};
          row.append(box,document.createTextNode(uiText(label)));if(release.areas.includes(id))row.append(node("small",uiText("mudou nesta versão")));areas.append(row);
        }
        start.disabled=!chosen.size;card.append(areas);
      }
      card.append(start);grid.append(card);
    }
    view.queue.append(grid);
    const recent=last||store()[0],past=history(view,last);
    if(recent)view.queue.append(hands(recent));
    const fresh=node("section");fresh.className="adm-card";
    fresh.append(node("h3",uiText("Ver o app como usuário novo")),node("p",uiText("Abre o app vazio, sem conta, numa área separada. Ao sair, tudo dela é apagado.")),pressable("Abrir como usuário novo",newcomer));
    view.queue.append(fresh);if(past)view.queue.append(past);view.queue.append(limits());
    (last?view.queue.querySelector(".device-test-result h2"):null)?.focus({preventScroll:false});
  }
  async function open(view) {
    if(view!==adminView||!view.panel?.allowed.includes("tests"))return;
    try{release=await (await fetch("./raw/test-areas.json")).json();}catch(_){release={version:"",areas:[]};}
    if(view!==adminView)return;
    chosen??=new Set(AREAS.map(([id])=>id).filter(id=>release.areas.includes(id)));
    const left=readSaved(RUNNING_KEY,null);
    if(left&&!running){
      // The app closed in the middle: the test area is erased and the run counts as cancelled, never as approved.
      localStorage.removeItem(RUNNING_KEY);await sweep().catch(()=>{});
      if(MODES[left.mode])keep({at:left.at,mode:left.mode,version:release.version,window:"",ms:0,results:[],manual:{},device:{},cancelled:true,reason:"O app fechou durante o teste."});
    }
    view.status.textContent="";
    show(view);
  }
  return Object.freeze({open,TESTS,AREAS,HANDS,store,report,plan,digest,get running() {return Boolean(running);}});
})();
Object.assign(UI_MESSAGES,{
  "Compartilhar o app":["Share the app","Compartir la app"],
  "A folha de compartilhar não abriu direito.":["The sharing sheet did not open properly.","La hoja de compartir no se abrió bien."],
  "O curso de inglês abre":["The English course opens","El curso de inglés se abre"],
  "O curso de inglês não abriu direito.":["The English course did not open properly.","El curso de inglés no se abrió bien."],
  "Unidades, histórias e desenhos do inglês":["Units, stories and drawings of the English course","Unidades, historias y dibujos del inglés"],
  "Falta conteúdo do inglês no aparelho.":["English content is missing on the device.","Falta contenido de inglés en el dispositivo."],
  "Inglês: frase certa e frase errada":["English: right and wrong sentence","Inglés: frase correcta y frase incorrecta"],
  "O inglês não reconheceu a resposta.":["The English course did not recognise the answer.","El inglés no reconoció la respuesta."],
  "Voz em inglês do aparelho":["English voice of the device","Voz en inglés del dispositivo"],
  "O aparelho não respondeu sobre a voz.":["The device did not answer about the voice.","El dispositivo no respondió sobre la voz."],
  "Cartões do inglês":["English flashcards","Tarjetas de inglés"],
  "O cartão não reconheceu a resposta.":["The flashcard did not recognise the answer.","La tarjeta no reconoció la respuesta."],
  "Tutor do inglês":["English tutor","Tutor de inglés"],
  "O tutor do inglês não montou a aula do erro.":["The English tutor did not prepare the lesson for the mistake.","El tutor de inglés no preparó la lección del error."],
  "Ouvir e escrever":["Listen and write","Escuchar y escribir"],
  "O inglês não pediu a voz.":["The English course did not ask for the voice.","El inglés no pidió la voz."],
  "Livro em inglês":["English book","Libro en inglés"],
  "Série para ouvir em inglês":["English audio series","Serie en inglés para escuchar"],
  "A série não abriu direito.":["The series did not open properly.","La serie no se abrió bien."],
  "O livro não abriu direito.":["The book did not open properly.","El libro no se abrió bien."],
  "Falar em inglês, sem abrir o microfone":["Speaking English, without opening the microphone","Hablar en inglés, sin abrir el micrófono"],
  "O treino de fala não abriu direito.":["The speaking practice did not open properly.","La práctica de habla no se abrió bien."],
  "História em inglês":["English story","Historia en inglés"],
  "A história não abriu direito.":["The story did not open properly.","La historia no se abrió bien."],
  "Trocar entre xadrez e inglês":["Switch between chess and English","Cambiar entre ajedrez e inglés"],
  "A troca de curso não funcionou ou perdeu progresso.":["Switching courses did not work or lost progress.","El cambio de curso no funcionó o perdió progreso."],
  "Todas as unidades e frases do inglês":["Every English unit and sentence","Todas las unidades y frases de inglés"],
  "Uma das unidades do inglês não funcionou.":["One of the English units did not work.","Una de las unidades de inglés no funcionó."],
  "Telas do inglês em todos os visuais":["English screens in every look","Pantallas de inglés en todos los estilos"],
  "Abertura e arquivos":["Opening and files","Apertura y archivos"],
  "Tabuleiro e regras":["Board and rules","Tablero y reglas"],
  "Motores":["Engines","Motores"],
  "Tutor":["Tutor","Tutor"],
  "Partidas e relógio":["Games and clock","Partidas y reloj"],
  "Análise e histórico":["Analysis and history","Análisis e historial"],
  "Dados e backup":["Data and backup","Datos y copia de seguridad"],
  "Conta e servidor":["Account and server","Cuenta y servidor"],
  "Avisos":["Notices","Avisos"],
  "Atualização":["Update","Actualización"],
  "Aparência e idiomas":["Appearance and languages","Apariencia e idiomas"],
  "Toque":["Touch","Toque"],
  "Teste só isso de novo. Se repetir, exporte o relatório.":["Test only this again. If it repeats, export the report.","Prueba solo esto otra vez. Si se repite, exporta el informe."],
  "Reinstale o app por cima. Seus dados continuam.":["Reinstall the app over this one. Your data stays.","Reinstala la aplicación encima. Tus datos continúan."],
  "Feche outros apps e teste de novo. Se repetir, reinstale o app por cima.":["Close other apps and test again. If it repeats, reinstall the app over this one.","Cierra otras aplicaciones y prueba de nuevo. Si se repite, reinstala la aplicación encima."],
  "Libere espaço no aparelho e teste de novo. Exporte um backup antes de mexer no app.":["Free some space on the device and test again. Export a backup before changing the app.","Libera espacio en el dispositivo y prueba de nuevo. Exporta una copia antes de tocar la aplicación."],
  "O app abre e as páginas aparecem":["The app opens and its pages appear","La aplicación abre y sus páginas aparecen"],
  "Alguma página principal não abriu.":["One of the main pages did not open.","Alguna página principal no abrió."],
  "Aulas, livros e puzzles estão no aparelho":["Lessons, books and puzzles are on the device","Lecciones, libros y puzzles están en el dispositivo"],
  "Falta conteúdo de estudo no aparelho.":["Study content is missing on the device.","Falta contenido de estudio en el dispositivo."],
  "Peças, medalhas e letras":["Pieces, medals and letters","Piezas, medallas y letras"],
  "Alguma imagem ou letra não carregou.":["A picture or letter did not load.","Alguna imagen o letra no cargó."],
  "Uso sem internet":["Use without internet","Uso sin internet"],
  "O app pode não abrir sem internet.":["The app may not open without internet.","La aplicación puede no abrir sin internet."],
  "Abra o app com internet uma vez e teste de novo.":["Open the app once with internet and test again.","Abre la aplicación una vez con internet y prueba de nuevo."],
  "Regras do xadrez":["Chess rules","Reglas del ajedrez"],
  "O app errou uma regra do xadrez.":["The app got a chess rule wrong.","La aplicación falló en una regla del ajedrez."],
  "Tabuleiro na tela":["Board on the screen","Tablero en la pantalla"],
  "O tabuleiro não apareceu direito.":["The board did not appear correctly.","El tablero no apareció bien."],
  "Roque, en passant e promoção":["Castling, en passant and promotion","Enroque, al paso y promoción"],
  "Um lance especial não funcionou.":["A special move did not work.","Una jugada especial no funcionó."],
  "Montar posição":["Set up a position","Montar posición"],
  "A montagem de posição não abriu direito.":["The position editor did not open correctly.","El editor de posición no abrió bien."],
  "Regras do xadrez, conferência longa":["Chess rules, long check","Reglas del ajedrez, revisión larga"],
  "Motor de análise":["Analysis engine","Motor de análisis"],
  "O motor de análise não respondeu direito.":["The analysis engine did not answer correctly.","El motor de análisis no respondió bien."],
  "Avaliação das posições":["Evaluation of positions","Evaluación de posiciones"],
  "O motor avaliou mal uma posição simples.":["The engine misjudged a simple position.","El motor evaluó mal una posición sencilla."],
  "Bot de estilo humano":["Bot with a human style","Bot de estilo humano"],
  "O bot não respondeu.":["The bot did not answer.","El bot no respondió."],
  "Puzzle: erro e acerto":["Puzzle: wrong and right","Puzzle: error y acierto"],
  "O puzzle não reconheceu a resposta.":["The puzzle did not recognise the answer.","El puzzle no reconoció la respuesta."],
  "Puzzles por nível":["Puzzles by level","Puzzles por nivel"],
  "Um nível de puzzles não abriu.":["A puzzle level did not open.","Un nivel de puzzles no abrió."],
  "Uma aula, com erro e acerto":["One lesson, wrong and right","Una lección, con error y acierto"],
  "A aula não reconheceu a resposta.":["The lesson did not recognise the answer.","La lección no reconoció la respuesta."],
  "Um final":["One endgame","Un final"],
  "O final não abriu direito.":["The endgame did not open correctly.","El final no abrió bien."],
  "Uma abertura":["One opening","Una apertura"],
  "A abertura não abriu direito.":["The opening did not open correctly.","La apertura no abrió bien."],
  "Um capítulo de livro":["One book chapter","Un capítulo de libro"],
  "O capítulo não abriu direito.":["The chapter did not open correctly.","El capítulo no abrió bien."],
  "A partida comentada não abriu.":["The annotated game did not open.","La partida comentada no abrió."],
  "A posição não ficou no caderno.":["The position was not kept in the notebook.","La posición no quedó en el cuaderno."],
  "Outras páginas de estudo":["Other study pages","Otras páginas de estudio"],
  "Alguma página de estudo não abriu direito.":["A study page did not open correctly.","Alguna página de estudio no abrió bien."],
  "Todas as aulas":["All lessons","Todas las lecciones"],
  "Uma das aulas não funcionou.":["One of the lessons did not work.","Una de las lecciones no funcionó."],
  "Todos os finais":["All endgames","Todos los finales"],
  "Um dos finais não funcionou.":["One of the endgames did not work.","Uno de los finales no funcionó."],
  "Todas as aberturas":["All openings","Todas las aperturas"],
  "Uma das aberturas não funcionou.":["One of the openings did not work.","Una de las aperturas no funcionó."],
  "Todos os livros":["All books","Todos los libros"],
  "Um dos capítulos não funcionou.":["One of the chapters did not work.","Uno de los capítulos no funcionó."],
  "Explicação do erro no tabuleiro":["Mistake explained on the board","Explicación del error en el tablero"],"O tutor não mostrou o erro no tabuleiro.":["The tutor did not show the mistake on the board.","El tutor no mostró el error en el tablero."],
  "O tutor não avisou antes do erro.":["The tutor did not warn before the mistake.","El tutor no avisó antes del error."],
  "Continuar uma partida fechada":["Continue a closed game","Continuar una partida cerrada"],"A partida não voltou como estava.":["The game did not come back as it was.","La partida no volvió como estaba."],
  "Buscar partidas pelo nome":["Find games by username","Buscar partidas por nombre"],"A partida encontrada não foi guardada.":["The game found was not saved.","La partida encontrada no se guardó."],
  "Telas da administração":["Administration screens","Pantallas de administración"],"A tela da administração não respondeu.":["The administration screen did not respond.","La pantalla de administración no respondió."],
  "Sugestões do tutor":["Tutor suggestions","Sugerencias del tutor"],
  "O tutor não montou a sugestão.":["The tutor did not build a suggestion.","El tutor no armó la sugerencia."],
  "Partida até o mate":["Game until checkmate","Partida hasta el mate"],
  "A partida não terminou ou não foi salva.":["The game did not finish or was not saved.","La partida no terminó o no se guardó."],
  "Partida contra o bot":["Game against the bot","Partida contra el bot"],
  "O bot não respondeu ao lance.":["The bot did not answer the move.","El bot no respondió a la jugada."],
  "Relógio da partida":["Game clock","Reloj de la partida"],
  "O relógio não marcou o tempo.":["The clock did not count the time.","El reloj no marcó el tiempo."],
  "Relógio de mesa":["Table clock","Reloj de mesa"],
  "O relógio de mesa não funcionou.":["The table clock did not work.","El reloj de mesa no funcionó."],
  "Vários tabuleiros":["Several boards","Varios tableros"],
  "A arena não abriu os tabuleiros.":["The arena did not open the boards.","La arena no abrió los tableros."],
  "Análise e classificação dos lances":["Analysis and rating of the moves","Análisis y clasificación de las jugadas"],
  "A análise não terminou ou classificou mal.":["The analysis did not finish or rated a move badly.","El análisis no terminó o clasificó mal."],
  "Lista de partidas":["List of games","Lista de partidas"],
  "A lista de partidas não respondeu.":["The list of games did not respond.","La lista de partidas no respondió."],
  "Importar e exportar partida":["Import and export a game","Importar y exportar partida"],
  "O arquivo de partida não funcionou.":["The game file did not work.","El archivo de partida no funcionó."],
  "Perfil e conquistas":["Profile and achievements","Perfil y logros"],
  "O perfil não abriu direito.":["The profile did not open correctly.","El perfil no abrió bien."],
  "Gravar no aparelho":["Save on the device","Guardar en el dispositivo"],
  "O aparelho não deixou gravar.":["The device did not allow saving.","El dispositivo no dejó guardar."],
  "Backup: exportar e restaurar":["Backup: export and restore","Copia: exportar y restaurar"],
  "O backup não voltou igual.":["The backup did not come back the same.","La copia no volvió igual."],
  "Seus dados continuam iguais":["Your data is still the same","Tus datos siguen iguales"],
  "Algo mudou nos seus dados durante o teste.":["Something changed in your data during the test.","Algo cambió en tus datos durante la prueba."],
  "Exporte o relatório e um backup antes de continuar.":["Export the report and a backup before going on.","Exporta el informe y una copia antes de seguir."],
  "Tela da conta":["Account screen","Pantalla de la cuenta"],
  "A tela da conta não abriu direito.":["The account screen did not open correctly.","La pantalla de la cuenta no abrió bien."],
  "Resposta do servidor":["Answer from the server","Respuesta del servidor"],
  "O servidor não respondeu.":["The server did not answer.","El servidor no respondió."],
  "Confira a internet e entre de novo na conta.":["Check the internet and sign in again.","Revisa internet y entra de nuevo en la cuenta."],
  "Avisos dentro do app":["Notices inside the app","Avisos dentro de la aplicación"],
  "O aviso não entrou na lista.":["The notice did not reach the list.","El aviso no entró en la lista."],
  "Permissão de avisos no aparelho":["Permission for notices on the device","Permiso de avisos en el dispositivo"],
  "O aparelho está segurando os avisos.":["The device is holding the notices back.","El dispositivo está reteniendo los avisos."],
  "Abra Configurações, Notificações e toque em resolver.":["Open Settings, Notifications and tap fix.","Abre Configuración, Notificaciones y toca resolver."],
  "Botão de atualização":["Update button","Botón de actualización"],
  "O botão de atualização não está disponível.":["The update button is not available.","El botón de actualización no está disponible."],
  "Telas no tamanho deste aparelho":["Screens at the size of this device","Pantallas en el tamaño de este dispositivo"],
  "Há texto cortado ou botão fora da tela.":["There is cut text or a button outside the screen.","Hay texto cortado o un botón fuera de la pantalla."],
  "Idioma, tema, letra e peças":["Language, theme, letters and pieces","Idioma, tema, letra y piezas"],
  "Componente do Android que mostra as telas":["Android component that shows the screens","Componente de Android que muestra las pantallas"],
  "O componente que mostra as telas está desatualizado.":["The component that shows the screens is out of date.","El componente que muestra las pantallas está desactualizado."],
  "Atualize o Android System WebView na loja de aplicativos e abra o app de novo.":["Update Android System WebView in your app store and open the app again.","Actualiza Android System WebView en la tienda de aplicaciones y abre la aplicación de nuevo."],
  "Abrir partidas de outros programas":["Open games from other programs","Abrir partidas de otros programas"],
  "O app recusou uma partida válida de outro programa.":["The app refused a valid game from another program.","La aplicación rechazó una partida válida de otro programa."],
  "Peças e tabuleiro próprios":["Your own pieces and board","Piezas y tablero propios"],
  "O app não usou uma imagem sua como peça ou tabuleiro.":["The app did not use a picture of yours as a piece or board.","La aplicación no usó una imagen tuya como pieza o tablero."],
  "Volte às peças do app em Configurações, Aparência.":["Go back to the app's pieces in Settings, Appearance.","Vuelve a las piezas de la aplicación en Configuración, Apariencia."],
  "Uma escolha de aparência não mudou o app.":["A choice of appearance did not change the app.","Una elección de apariencia no cambió la aplicación."],
  "Todas as telas em três idiomas e dois temas":["Every screen in three languages and two themes","Todas las pantallas en tres idiomas y dos temas"],
  "Barra de menu":["Menu bar","Barra de menú"],
  "Um botão do menu não responde.":["A menu button does not respond.","Un botón del menú no responde."],
  "Toque com o dedo tremendo":["Touch with a trembling finger","Toque con el dedo temblando"],
  "Um toque tremido se perdeu.":["A trembling touch was lost.","Se perdió un toque tembloroso."],
  "Toque no menu com a página ainda deslizando.":["Touch the menu while the page is still gliding.","Toca el menú con la página todavía deslizándose."],
  "Arraste uma peça até outra casa.":["Drag a piece to another square.","Arrastra una pieza hasta otra casilla."],
  "Ouça o som de um lance.":["Listen to the sound of a move.","Escucha el sonido de una jugada."],
  "Sinta a vibração.":["Feel the vibration.","Siente la vibración."],
  "Veja um aviso na barra do aparelho.":["See a notice in the bar of the device.","Mira un aviso en la barra del dispositivo."],
  "Gire o aparelho e volte.":["Rotate the device and turn it back.","Gira el dispositivo y vuelve."],
  "Abra um campo de texto e veja se o teclado não cobre o campo.":["Open a text field and see that the keyboard does not cover it.","Abre un campo de texto y mira si el teclado no lo tapa."],
  "Use o botão ou gesto de voltar do aparelho.":["Use the back button or gesture of the device.","Usa el botón o gesto de volver del dispositivo."],
  "Com o leitor de tela ligado, ouça o nome dos botões.":["With the screen reader on, listen to the names of the buttons.","Con el lector de pantalla activado, escucha el nombre de los botones."],
  "Toque e arraste com a caneta, se houver.":["Tap and drag with the pen, if there is one.","Toca y arrastra con el lápiz, si hay uno."],
  "Instalar uma atualização":["Install an update","Instalar una actualización"],
  "Quando houver versão nova, atualize e veja se suas partidas continuam.":["When there is a new version, update and see that your games are still there.","Cuando haya versión nueva, actualiza y mira si tus partidas continúan."],
  "Desligar e ligar o aparelho":["Turn the device off and on","Apagar y encender el dispositivo"],
  "Marque um lembrete, reinicie e espere o horário.":["Set a reminder, restart and wait for the time.","Marca un recordatorio, reinicia y espera la hora."],
  "Ouvir o leitor de tela":["Listen to the screen reader","Escuchar el lector de pantalla"],
  "Ligue o leitor de tela e percorra uma partida.":["Turn on the screen reader and go through a game.","Activa el lector de pantalla y recorre una partida."],
  "Gasto de bateria":["Battery use","Gasto de batería"],
  "Jogue por meia hora e olhe o uso de bateria do aparelho.":["Play for half an hour and look at the battery use of the device.","Juega media hora y mira el uso de batería del dispositivo."],
  "Partida entre duas pessoas":["Game between two people","Partida entre dos personas"],
  "Convide outra pessoa e joguem alguns lances.":["Invite someone and play a few moves.","Invita a otra persona y jueguen algunas jugadas."],
  "Muita gente ao mesmo tempo":["Many people at the same time","Mucha gente al mismo tiempo"],
  "Só dá para saber com muitas pessoas usando.":["It can only be known with many people using it.","Solo se puede saber con muchas personas usándola."],
  "Passou":["Passed","Pasó"],
  "Falhou":["Failed","Falló"],
  "Pulado":["Skipped","Omitido"],
  "Não se aplica a este aparelho":["Does not apply to this device","No se aplica a este dispositivo"],
  "Inconclusivo":["Inconclusive","No concluyente"],
  "Cancelado":["Cancelled","Cancelado"],
  "Teste rápido":["Quick test","Prueba rápida"],
  "Confere o essencial.":["Checks the essentials.","Revisa lo esencial."],
  "Teste por área":["Test by area","Prueba por área"],
  "Você escolhe o que conferir.":["You choose what to check.","Tú eliges qué revisar."],
  "Teste completo":["Complete test","Prueba completa"],
  "Passa por todas as funções que o app consegue conferir sozinho.":["Goes through every function the app can check by itself.","Recorre todas las funciones que la aplicación puede revisar sola."],
  "O aparelho está com pouca memória livre. Feche outros apps e tente de novo.":["The device is short of free memory. Close other apps and try again.","El dispositivo tiene poca memoria libre. Cierra otras aplicaciones e inténtalo de nuevo."],
  "O aparelho está muito quente. Deixe esfriar e tente de novo.":["The device is very hot. Let it cool down and try again.","El dispositivo está muy caliente. Deja que se enfríe e inténtalo de nuevo."],
  "A bateria está baixa. Carregue o aparelho e tente de novo.":["The battery is low. Charge the device and try again.","La batería está baja. Carga el dispositivo e inténtalo de nuevo."],
  "Já existe um teste em andamento.":["A test is already running.","Ya hay una prueba en curso."],
  "Termine ou saia da partida, do relógio ou do estudo antes de testar.":["Finish or leave the game, the clock or the study before testing.","Termina o sal de la partida, del reloj o del estudio antes de probar."],
  "Área de teste":["Test area","Área de prueba"],
  "{seconds} segundos":["{seconds} seconds","{seconds} segundos"],
  "{minutes} min {seconds} s":["{minutes} min {seconds} s","{minutes} min {seconds} s"],
  "Testar de novo":["Test again","Probar de nuevo"],
  "Parar teste":["Stop test","Detener prueba"],
  "O app está sendo usado sozinho numa área separada. Suas partidas e seu progresso não são usados.":["The app is being used by itself in a separate area. Your games and progress are not used.","La aplicación se está usando sola en un área separada. No se usan tus partidas ni tu progreso."],
  "Preparando…":["Preparing…","Preparando…"],
  "Você parou o teste.":["You stopped the test.","Detuviste la prueba."],
  "O app saiu da tela durante o teste.":["The app left the screen during the test.","La aplicación salió de la pantalla durante la prueba."],
  "O resultado não pôde ser guardado neste aparelho.":["The result could not be kept on this device.","El resultado no se pudo guardar en este dispositivo."],
  "1 problema encontrado":["1 problem found","1 problema encontrado"],
  "{count} problemas encontrados":["{count} problems found","{count} problemas encontrados"],
  "Teste cancelado":["Test cancelled","Prueba cancelada"],
  "Não deu para concluir":["It was not possible to conclude","No se pudo concluir"],
  "Tudo certo neste aparelho":["All good on this device","Todo bien en este dispositivo"],
  "Data":["Date","Fecha"],
  "Versão do app":["App version","Versión de la aplicación"],
  "Aparelho":["Device","Dispositivo"],
  "Android":["Android","Android"],
  "Navegador interno":["Internal browser","Navegador interno"],
  "Tamanho da janela":["Window size","Tamaño de la ventana"],
  "Duração":["Duration","Duración"],
  "Testes à mão":["Tests by hand","Pruebas a mano"],
  "versão {version}":["version {version}","versión {version}"],
  "Não funcionou.":["It did not work.","No funcionó."],
  "Isto funcionava na versão {version}.":["This worked in version {version}.","Esto funcionaba en la versión {version}."],
  "Detalhe técnico":["Technical detail","Detalle técnico"],
  "Testar só isso de novo":["Test only this again","Probar solo esto otra vez"],
  "Exportar relatório":["Export report","Exportar informe"],
  "Não foi possível copiar. Use Exportar relatório.":["It could not be copied. Use Export report.","No se pudo copiar. Usa Exportar informe."],
  "Ver os {count} testes":["See the {count} tests","Ver las {count} pruebas"],
  "O app não consegue sentir isto sozinho. Faça e marque o que aconteceu.":["The app cannot feel this by itself. Do it and mark what happened.","La aplicación no puede sentir esto sola. Hazlo y marca lo que pasó."],
  "Tocar som":["Play sound","Reproducir sonido"],
  "Vibrar":["Vibrate","Vibrar"],
  "Mandar aviso":["Send notice","Enviar aviso"],
  "Funcionou":["It worked","Funcionó"],
  "Não funcionou":["It did not work","No funcionó"],
  "Pular":["Skip","Omitir"],
  "Este aparelho não oferece isto aqui.":["This device does not offer this here.","Este dispositivo no ofrece esto aquí."],
  "O que este teste não vê":["What this test does not see","Lo que esta prueba no ve"],
  "Testes anteriores":["Earlier tests","Pruebas anteriores"],
  "Modo de teste":["Test mode","Modo de prueba"],
  "O app como usuário novo":["The app as a new user","La aplicación como usuario nuevo"],
  "Sair do modo de teste":["Leave test mode","Salir del modo de prueba"],
  "Tempo previsto: {time}":["Expected time: {time}","Tiempo previsto: {time}"],
  "Áreas":["Areas","Áreas"],
  "mudou nesta versão":["changed in this version","cambió en esta versión"],
  "Ver o app como usuário novo":["See the app as a new user","Ver la aplicación como usuario nuevo"],
  "Abre o app vazio, sem conta, numa área separada. Ao sair, tudo dela é apagado.":["Opens the empty app, without an account, in a separate area. On leaving, all of it is erased.","Abre la aplicación vacía, sin cuenta, en un área separada. Al salir, se borra todo lo de ella."],
  "Abrir como usuário novo":["Open as a new user","Abrir como usuario nuevo"],
  "O app fechou durante o teste.":["The app closed during the test.","La aplicación se cerró durante la prueba."],
  "cerca de {seconds} segundos":["about {seconds} seconds","unos {seconds} segundos"],
  "cerca de {minutes} minutos":["about {minutes} minutes","unos {minutes} minutos"]
});
