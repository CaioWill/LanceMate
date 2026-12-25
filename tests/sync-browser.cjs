const {acceptQuestions,openSettings,openWorkspace}=require("./navigation-helpers.cjs");
/* SPDX-License-Identifier: AGPL-3.0-only */
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const {PGlite}=require("../online/node_modules/@electric-sql/pglite");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/";
const host="https://testlance.supabase.co";
const key="sb_publishable_test_only_0000000000000";

(async()=>{
  const {ana,bia,init}=await import("../online/db-fixture.mjs");
  const db=new PGlite();
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  const errors=[];
  const uploads=[];
  const reads=[];
  const segments=[];
  let interruptSegment=false;
  try {
    await init(db);
    async function device(id,name,moves,native=false,language="pt-BR",localAnalysis=false) {
      const ctx=await browser.newContext({serviceWorkers:"block"});
      const page=await ctx.newPage();
      page.on("pageerror",error=>errors.push(error));
      await acceptQuestions(page);
      await page.route("**/raw/online.json",route=>route.fulfill({json:{url:host,publishableKey:key}}));
      async function service(urlPath,action,token) {
        const url=new URL(urlPath,host);
        if (/\/rpc\/lance_admin_(?:entry|invited)$/.test(url.pathname)) return {status:200,json:[]};
        if (url.pathname==="/auth/v1/token") return {status:200,json:{access_token:id}};
        assert.equal(token,id);
        if (action.type==="matchState") return {status:200,json:{queue:"idle"}};
        if (action.type==="deleteAccount") {
          assert.equal(action.confirmation,"EXCLUIR");
          if (action.password!=="senha-apenas-no-teste") return {status:409,json:{error:"Não foi possível confirmar sua senha."}};
          await db.query("delete from auth.users where id=$1",[id]);
          return {status:200,json:{deleted:true}};
        }
        if (url.pathname==="/rest/v1/rpc/lance_my_measures") return {status:404,json:{}};
        assert.equal(url.searchParams.get("sync"),"1");
        if (interruptSegment&&action.type==="syncHistoryPut"&&action.part===1) {
          interruptSegment=false;
          return {status:503,json:{error:"Cópia na conta indisponível."}};
        }
        const incremental=action.type==="syncWriteHistoryDelta";
        const isSegment=action.type.startsWith("syncHistory");
        const reuse=["syncHistoryPlan","syncHistoryCommitReuse"].includes(action.type);
        const {rows:[{data}]}=await (reuse?
          db.query("select public.lance_sync_history_reuse($1,$2,$3,$4,$5) as data",
            [id,action.revision,action.upload??null,action.reused??null,action.changes??null]):isSegment?
          db.query("select public.lance_sync_history_segment($1,$2,$3,$4,$5,$6,$7,$8) as data",
            [id,action.type,action.revision??null,action.upload??null,action.part??null,action.parts??null,
              action.games??null,action.items??action.changes??null]):action.type==="syncReadSince"?
          db.query("select public.lance_sync_read_since($1,$2) as data",[id,action.revision]):incremental?
          db.query("select public.lance_sync_write_recorded($1,$2,$3,$4) as data",
            [id,action.revision,action.delta,action.changes]):
          db.query("select public.lance_sync($1,$2,$3,$4) as data",
            [id,action.type,action.revision??null,action.changes??null]));
        if (action.type.startsWith("syncWrite")) uploads.push({action,data});
        if (action.type.startsWith("syncRead")) reads.push({action,data});
        if (isSegment) segments.push({action,data});
        return {status:data.error?409:200,json:isSegment&&!reuse?data:
          {...data,historyDelta:1,historyReadDelta:1,historySegments:1,historyReuse:1,notebook:1}};
      }
      await page.route(host+"/**",async route=>{
        assert(!native,"O Android deve usar a ponte em vez de uma chamada direta.");
        return route.fulfill(await service(route.request().url(),route.request().postDataJSON(),
          route.request().headers().authorization?.replace(/^Bearer /,"")));
      });
      if (native) {
        await page.exposeFunction("mockSupabase",service);
        await page.addInitScript(()=>{
          const requests=new Map();
          window.LanceFiles={};
          window.nativeTransfers={sent:0,read:0};
          window.LanceOnline={
            begin(id,path,token) {requests.set(id,{path,token,bytes:[]});return true;},
            append(id,chunk) {
              requests.get(id).bytes.push(...Uint8Array.from(atob(chunk),char=>char.charCodeAt(0)));
              nativeTransfers.sent++;
              return true;
            },
            commit(id) {
              const task=requests.get(id);
              const message=JSON.parse(new TextDecoder().decode(Uint8Array.from(task.bytes)));
              mockSupabase(task.path,message,task.token).then(({status,json})=>{
                if (!requests.has(id)) return;
                task.response=new TextEncoder().encode(JSON.stringify(json));
                window.lanceOnlineReady(id,status,task.response.length);
              });
              return true;
            },
            readChunk(id,offset) {
              nativeTransfers.read++;
              return btoa(String.fromCharCode(...requests.get(id).response.subarray(offset,offset+12*1024)));
            },
            cancel(id) {requests.delete(id);}
          };
        });
      }
      await openWorkspace(page,base);
      await openSettings(page,"settingsAccess");
      await page.locator('[data-pref=language]').selectOption(language);
      await page.evaluate(async ([botName,mv,language,performance,localAnalysis])=>{
        writeSaved("lcPrefs",{botName,language,performance});
        if (localAnalysis) await addHistoryGame({m:"2p",r:"Empate",d:"Teste",mv:["e4","e5"],
          analysisLevel:"deep",av:ANALYSIS_VERSION,an:[{san:"e4"},{san:"e5"}]});
        await addHistoryGame({m:"2p",r:"Empate",d:"Teste",mv});
      },[name,moves,language,native?"light":"maximum",localAnalysis]);
      await page.locator('[data-t="jogar"]').click();
      await page.locator('[data-network="online"]').click(); await page.locator("#networkSetupRooms").click();
      await page.locator('#roomLogin [name=email]').fill("teste@example.org");
      await page.locator('#roomLogin [name=password]').fill("senha-apenas-no-teste");
      await page.locator("#roomLogin button[type=submit]").click();
      await page.locator("#roomSync").click();
      return page;
    }
    const a=await device(ana,"Tabuleiro A",["e4","e5"],false,"en");
    const b=await device(ana,"Tabuleiro B",["d4","d5"],true,"es",true);
    const c=await device(bia,"Outra conta",["c4"],true);
    assert.deepEqual(await b.evaluate(()=>{
      const original={m:"2p",d:"Teste",r:"Empate",mv:["e4","e5"]};
      const analyzed={...original,av:ANALYSIS_VERSION,an:[{san:"e4"},{san:"e5"}]};
      const duplicateLocal=[{...original}],duplicateRemote=[{...original},{...original}];
      retainLocalSyncAnalyses(duplicateLocal,[analyzed,original]);
      retainLocalSyncAnalyses(duplicateRemote,[analyzed]);
      return [...duplicateLocal,...duplicateRemote].map(game=>Object.hasOwn(game,"an"));
    }),[false,false,false]);
    const choose=(p,group)=>p.locator('[data-sync-group="'+group+'"]').check();
    await a.setViewportSize({width:360,height:740});
    const checkbox=await a.locator('[data-sync-group="notebook"]').boundingBox();
    const category=await a.locator('.sync-categories label').last().boundingBox();
    assert(checkbox.width<=24&&category.height>=44&&category.x+category.width<=360);
    const note={id:"a".repeat(32),fen:"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      title:"Posição de estudo",note:"Ver a coluna aberta",question:"Qual plano seguir?",updatedAt:3,resolvedAt:2};
    await a.evaluate(item=>writeSaved("lcNotebook",[item]),note);
    await a.evaluate(async()=>{
      writeSaved("lcLibrary",{study:{notes:{0:"♟ Réti ".repeat(4000)}}});
      recordTraining("endings");
      for (let index=0;index<60;index++) {
        await addHistoryGame({m:"2p",r:"Empate",d:"Teste de sincronização "+index,
          mv:["e4","e5"],notes:{0:"Uma anotação ♟ "+index}});
      }
    });
    await a.locator("#syncRefresh").click();
    await a.getByText("Copies compared.",{exact:true}).waitFor();
    await choose(a,"training");
    await choose(a,"history");
    await choose(a,"notebook");
    await a.locator("#syncUpload").click();
    await a.getByText("Copy uploaded.",{exact:true}).waitFor();
    assert(await b.evaluate(()=>nativeTransfers.sent>=2));
    await choose(b,"settings");
    await b.locator("#syncUpload").click();
    await b.getByText(/La copia cambió en otro dispositivo/).waitFor();
    await b.locator("#syncRefresh").click();
    await b.getByText("Copias comparadas.",{exact:true}).waitFor();
    assert(await b.evaluate(()=>nativeTransfers.read>=5));
    const initialUpload=uploads.find(({action})=>action.type==="syncWrite"&&action.changes.history);
    await a.evaluate(()=>addHistoryGame({m:"2p",r:"Empate",d:"Nova partida",mv:["e4","c5"]}));
    await a.locator("#syncRefresh").click();
    await a.getByText("Copies compared.",{exact:true}).waitFor();
    await choose(a,"history");
    await a.locator("#syncUpload").click();
    await a.getByText("Copy uploaded.",{exact:true}).waitFor();
    const incremental=uploads.at(-1);
    assert.equal(incremental.action.type,"syncWriteHistoryDelta");
    assert.deepEqual(incremental.action.delta,{start:0,remove:0,insert:[
      {m:"2p",r:"Empate",d:"Nova partida",mv:["e4","c5"]}
    ]});
    assert.equal(Object.hasOwn(incremental.data,"payload"),false);
    const cloud=(await db.query("select public.lance_sync($1,'syncRead',null,null) as data",[ana])).rows[0].data;
    assert.equal(cloud.payload.history.lch.length,62);
    assert.deepEqual(cloud.payload.history.lch.slice(1),initialUpload.action.changes.history.lch);
    const bytes=value=>Buffer.byteLength(JSON.stringify(value));
    const fullBytes=bytes({type:"syncWrite",revision:incremental.action.revision,changes:{history:cloud.payload.history}});
    const incrementalBytes=bytes(incremental.action);
    assert(incrementalBytes<fullBytes/10);
    assert.equal(await a.evaluate(()=>syncUploadAction({revision:1,payload:{history:{lch:[{mv:["d4"]}]}}},
      {history:{lch:[{mv:["e4"]},{mv:["d4"]}]}}).type),"syncWrite");
    console.log("Histórico de 62 partidas: "+incrementalBytes+" bytes no envio incremental, "+fullBytes+" no envio completo.");
    assert.equal(await a.locator('[data-sync-group="history"]').isDisabled(),true);
    await choose(b,"history");
    await b.locator("#syncDownload").click();
    await b.getByText(/Una de las copias cambió/).waitFor();
    assert.deepEqual(await b.evaluate(()=>H[0]?.mv),["d4","d5"]);
    await b.locator("#syncRefresh").click();
    await b.getByText("Copias comparadas.",{exact:true}).waitFor();
    const received=reads.at(-1).data;
    assert.equal(received.revision,cloud.revision);
    assert.deepEqual(received.patch.history,incremental.action.delta);
    assert.equal(Object.hasOwn(received,"payload"),false);
    assert(bytes(received)<bytes(cloud)/10);
    console.log("Comparação da cópia: "+bytes(received)+" bytes com trecho alterado, "+bytes(cloud)+" bytes com cópia integral.");
    await choose(b,"history");
    await choose(b,"training");
    await choose(b,"notebook");
    await b.locator("#syncDownload").click();
    await b.waitForFunction(()=>typeof H!=="undefined"&&H[0]?.mv[1]==="c5");
    assert.equal(reads.at(-1).data.unchanged,true);
    assert.equal(await b.evaluate(()=>prefs.botName),"Tabuleiro B");
    assert.equal(await b.evaluate(()=>trainingTotals().today.counts.endings),1);
    assert.deepEqual(await b.evaluate(()=>notebookItems()),[note]);
    const cached=await b.evaluate(async()=> (await savedHistory({includeAnalysis:true})).entries
      .map(({game})=>game).filter(game=>validAnalysis(game))
      .map(({d,mv,analysisLevel,an})=>({d,mv,analysisLevel,an})));
    assert.deepEqual(cached,[{d:"Teste",mv:["e4","e5"],analysisLevel:"deep",an:[{san:"e4"},{san:"e5"}]}]);
    await openSettings(b,"settingsAccount");
    await b.locator("#syncUndo").click();
    await b.waitForFunction(()=>typeof H!=="undefined"&&H[0]?.mv[0]==="d4");
    assert.equal(await b.evaluate(()=>trainingTotals().today.counts.endings),0);
    assert.deepEqual(await b.evaluate(()=>notebookItems()),[]);
    await c.locator("#syncRefresh").click();
    await c.getByText("Cópias comparadas.",{exact:true}).waitFor();
    assert.equal(await c.getByText(/cópias diferentes/).count(),0);
    assert.equal(await c.locator("#syncDelete").count(),0);
    await c.evaluate(()=>writeSaved("lcLibrary",{study:{notes:{0:"♟ Tática ".repeat(5000)}}}));
    await c.locator("#syncRefresh").click();
    await c.getByText("Cópias comparadas.",{exact:true}).waitFor();
    await choose(c,"training");
    const beforeUpload=await c.evaluate(()=>nativeTransfers.sent);
    await c.locator("#syncUpload").click();
    await c.getByText("Cópia enviada.",{exact:true}).waitFor();
    assert(await c.evaluate(before=>nativeTransfers.sent-before>=3,beforeUpload));
    await c.locator("[data-social-close]").click();
    await c.locator("#roomPrivacy").click();
    await c.locator(".account-delete [name=password]").fill("incorreta");
    await c.locator(".account-delete [name=confirmation]").fill("EXCLUIR");
    await c.getByRole("button",{name:"Excluir minha conta"}).click();
    await c.getByText("Não foi possível confirmar sua senha.",{exact:true}).waitFor();
    await c.locator(".account-delete [name=password]").fill("senha-apenas-no-teste");
    await c.getByRole("button",{name:"Excluir minha conta"}).click();
    await c.getByText("Conta excluída. Seus dados locais foram preservados.").waitFor();
    assert.equal(await c.evaluate(()=>H[0].mv[0]),"c4");
    assert.equal((await db.query("select id from auth.users where id=$1",[bia])).rows.length,0);
    await a.locator("#syncDelete").click();
    await a.getByText("Copy deleted from the account.",{exact:true}).waitFor();
    assert.equal(await a.evaluate(()=>H[0].mv[0]),"e4");
    await a.evaluate(async()=>{
      const games=Array.from({length:400},(_,i)=>({
        m:"2p",r:"Empate",d:"Jogo "+i,mv:["e4","c5"],notes:{0:"♟".repeat(580)+i}
      }));
      await historyStore.replace(games,await historyStore.revision());
    });
    await a.locator("#syncRefresh").click();
    await a.getByText("Copies compared.",{exact:true}).waitFor();
    await choose(a,"history");
    await choose(a,"settings");
    interruptSegment=true;
    await a.locator("#syncUpload").click();
    await a.getByText("The service is unavailable.",{exact:true}).waitFor();
    await a.locator(".social-content:not([inert])").waitFor();
    assert.equal((await db.query("select count(*)::int as count from public.account_history_snapshot")).rows[0].count,0);
    assert.deepEqual((await db.query("select public.lance_sync($1,'syncRead',null,null) as data",[ana])).rows[0].data.payload,{});
    await a.locator("#syncUpload").click();
    await a.getByText("Copy uploaded.",{exact:true}).waitFor();
    const committedUpload=segments.find(({action})=>action.type==="syncHistoryCommit");
    const staged=segments.filter(({action})=>action.type==="syncHistoryPut"&&action.upload===committedUpload.action.upload);
    assert(staged.length>1);
    assert(staged.every(({action})=>bytes(action)<512*1024));
    const committed=committedUpload.data;
    assert.equal(committed.payload.history.lch.games,400);
    assert.equal(committed.payload.settings.lcPrefs.botName,"Tabuleiro A");
    assert.equal(Object.hasOwn(committed.payload.settings.lcPrefs,"performance"),false);
    await db.query("select public.lance_sync($1,'syncWrite',$2,$3)",[ana,committed.revision,{
      settings:{...committed.payload.settings,lcPrefs:{...committed.payload.settings.lcPrefs,performance:"maximum"}}
    }]);
    const d=await device(ana,"Cópia local de ensaio",["Nf3"],true);
    const layout={style:"floating",positions:{portrait:[0,1]}};
    await d.evaluate(layout=>writeSaved("lcQuickPlayLayout",layout),layout);
    await d.getByText(/cópia segmentada na conta/).waitFor();
    await choose(d,"history");
    await choose(d,"settings");
    await d.locator("#syncDownload").click();
    await d.waitForFunction(()=>typeof H!=="undefined"&&H[0]?.d==="Jogo 0");
    assert.deepEqual(await d.evaluate(async()=>{
      const {entries}=await savedHistory();
      return [entries.length,entries.at(-1).game.d,entries.at(-1).game.notes[0].slice(-3),
        prefs.botName,prefs.performance,readSaved("lcQuickPlayLayout",null)];
    }),[400,"Jogo 399","399","Tabuleiro A","light",layout]);
    await openSettings(d,"settingsAccount");
    await d.locator("#syncUndo").click();
    await d.waitForFunction(()=>typeof H!=="undefined"&&H[0]?.mv.join()==="Nf3");
    assert.deepEqual(await d.evaluate(()=>[prefs.botName,prefs.performance,readSaved("lcQuickPlayLayout",null)]),
      ["Cópia local de ensaio","light",layout]);
    assert.equal(segments.filter(({action})=>action.type==="syncHistoryPart").length,staged.length);
    await a.evaluate(()=>addHistoryGame({m:"2p",r:"Empate",d:"Só uma nova",mv:["c4","e5"]}));
    await a.locator("#syncRefresh").click();
    await a.getByText("Copies compared.",{exact:true}).waitFor();
    await choose(a,"history");
    await a.locator("#syncUpload").click();
    await a.getByText("Copy uploaded.",{exact:true}).waitFor();
    const reused=segments.find(({action})=>action.type==="syncHistoryCommitReuse");
    assert.equal(reused.action.reused.length,staged.length);
    const sent=segments.filter(({action})=>action.type==="syncHistoryPut"&&action.upload===reused.action.upload);
    assert.equal(sent.length,1);
    assert.equal(sent[0].action.items[0].d,"Só uma nova");
    const beforeMerge=(await db.query("select public.lance_sync($1,'syncRead',null,null) as data",[ana])).rows[0].data;
    const remoteNotebook=(await db.query("select public.lance_sync($1,'syncWrite',$2,$3) as data",
      [ana,beforeMerge.revision,{notebook:{lcNotebook:[note]}}])).rows[0].data;
    const e=await device(ana,"Cópia local do Caderno",["c4"],true);
    const independent={...note,id:"b".repeat(32),title:"Anotação do aparelho",updatedAt:4};
    const conflict={...note,note:"Outra edição",updatedAt:5};
    await e.evaluate(items=>writeSaved("lcNotebook",items),[conflict,independent]);
    await e.locator("#syncRefresh").click();
    await e.locator("#syncMergeNotebook").click();
    await e.getByText(/Uma anotação tem duas versões/).waitFor();
    assert.deepEqual(await e.evaluate(()=>readSaved("lcNotebook",[])),[conflict,independent]);
    assert.deepEqual(await e.evaluate(()=>notebookItems()),[conflict,independent],"with the account open the notebook of the device stays in view");
    await e.evaluate(item=>writeSaved("lcNotebook",[item]),independent);
    await e.locator("#syncRefresh").click();
    await e.getByText("Cópias comparadas.",{exact:true}).waitFor();
    await e.evaluate(()=>{window.originalNotebookSession=onlineRoom.session;});
    await e.locator("#syncMergeNotebook").click();
    await e.getByText("Caderno atualizado neste aparelho.").waitFor();
    assert.deepEqual(await e.evaluate(()=>readSaved("lcNotebook",[])),[independent,note]);
    assert.deepEqual(await e.evaluate(()=>notebookItems()),[independent,note],"with the account open the notebook of the device stays in view");
    assert.equal(await e.evaluate(()=>!!onlineRoom.session&&onlineRoom.session===window.originalNotebookSession),true);
    assert.deepEqual((await db.query("select public.lance_sync($1,'syncRead',null,null) as data",[ana])).rows[0].data,remoteNotebook);
    await e.locator("[data-social-close]").click();
    await openSettings(e,"settingsAccount");
    await e.locator("#syncUndo").click();
    await e.getByText("Caderno recuperado neste aparelho.").waitFor();
    assert.deepEqual(await e.evaluate(()=>readSaved("lcNotebook",[])),[independent]);
    assert.deepEqual(await e.evaluate(()=>notebookItems()),[independent],"with the account open the notebook of the device stays in view");
    assert.equal(await e.evaluate(()=>!!onlineRoom.session&&onlineRoom.session===window.originalNotebookSession),true);
    console.log("Reenvio segmentado: "+bytes(sent[0].action)+" bytes para a parte nova, com "+reused.action.reused.length+" partes reutilizadas.");
    console.log("Histórico de "+bytes(staged.flatMap(({action})=>action.items))+" bytes enviado em "+staged.length+" partes.");
    assert.deepEqual(errors,[]);
    console.log("Sincronização: três sessões, conflito de revisão, recebimento parcial, recuperação offline, exclusão da cópia e transporte Android simulado em blocos UTF-8 e exclusão de conta descartável.");
  } finally {await browser.close();await db.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
