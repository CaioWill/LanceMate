// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Envio dos relatos do inglês à equipe, com a proposta 030 num banco local: avisa antes, manda, espera sem internet,
// respeita os cinco do dia somados aos do xadrez, diz até quando vai a pausa e não manda nada quando o envio está desligado.
require("./silencio.cjs");
const assert=require("node:assert/strict"),{inCourse}=require("./english-page.cjs");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",EN=base+"raw/english.html",ok=t=>console.log("ok "+t);
const HOST="https://testlance.supabase.co",KEY="sb_publishable_test_only_0000000000000",WRONG="The man what lives downstairs is a plumber";
(async()=>{
  const {database,file}=await import("../online/reports-fixture.mjs"),{db,rows,guest}=await database();await db.exec(await file("optional","030_content_reports.sql"));
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),errors=[];
  const open=async({reports=true,saved=[],answer}={})=>{
    const c=await browser.newContext({viewport:{width:384,height:832},hasTouch:true,serviceWorkers:"block",reducedMotion:"reduce"}),sent=[],net={down:false,answer};
    await c.route("**/raw/online.json",r=>r.fulfill({json:{url:HOST,publishableKey:KEY,...(reports&&{reports:true})}}));
    await c.route(HOST+"/**",async r=>{
      const q=r.request(),headers={"access-control-allow-origin":"*","access-control-allow-headers":"*"};
      if(q.method()==="OPTIONS")return r.fulfill({status:204,headers});if(net.down)return r.abort();
      assert.match(q.url(),/\/rpc\/lance_report_content$/);const body=q.postDataJSON();sent.push({body,auth:q.headers().authorization});if(net.answer)return r.fulfill({headers,json:net.answer});
      await guest();try{const [row]=await rows("select public.lance_report_content($1,$2) as r",[body.sender_code,JSON.stringify(body.report)]);return r.fulfill({headers,json:row.r});}catch(e){return r.fulfill({status:400,headers,json:{code:e.code}});}
    });
    await c.addInitScript(saved=>{if(localStorage.lcCourse)return;localStorage.lcCourse='"english"';if(saved.length)localStorage.lcContentReports=JSON.stringify(saved);
      localStorage.lcEnglish=JSON.stringify({v:2,began:true,unit:"1",steps:{1:6},mode:"escrever",ses:{title:"t",items:[{k:"new",id:"1.A1"},{k:"new",id:"1.A2"}],i:0,hit:{},add:0,res:[],st:"ask",try:0}});},saved);
    const p=inCourse(await c.newPage());p.setDefaultTimeout(10000);p.on("pageerror",e=>errors.push(e.message));await p.goto(EN);await p.locator(".en-nav").waitFor();return {p,c,sent,net};
  };
  const tap=(p,a)=>p.locator(`[data-a=${a}]`).first().click(),W=p=>p.app.locator(".content-report-dialog"),R=p=>p.evaluate(()=>JSON.parse(localStorage.lcContentReports||"[]")),
    shut=async p=>{await W(p).locator(".content-report-header form button").click();await W(p).waitFor({state:"detached"});},
    write=async(p,kind,text="")=>{await tap(p,"relatar");await W(p).waitFor();await W(p).locator(`[data-kind=${kind}]`).click();if(text)await W(p).locator("textarea").fill(text);},
    send=p=>W(p).getByRole("button",{name:"Enviar relato"}).click();
  try{
    /* 1. avisa antes, manda uma vez, sem conta e sem a resposta, e a frase continua onde estava */
    let {p,c,sent,net}=await open();await tap(p,"focus");await p.fill("#ans",WRONG);await tap(p,"relatar");
    await W(p).getByText("Mande só problemas de verdade. Quem usar para brincadeira ou ofensa pode ser bloqueado.").waitFor();assert.equal(sent.length,0,"abrir não manda nada");await shut(p);
    await write(p,"portugues","falta uma vírgula");await send(p);await W(p).getByText("Obrigado! A equipe vai olhar.").waitFor();await shut(p);
    assert.equal(sent.length,1);assert.equal(sent[0].auth,undefined,"a conta não vai junto");const r=sent[0].body.report;
    assert.deepEqual([r.curso,r.unidade,r.item,r.categoria,r.texto,"resposta" in r,"estado" in r,"data" in r,"lugar" in r],["ingles","1","1.A1","portugues","falta uma vírgula",false,false,false,false]);
    assert.equal(await p.inputValue("#ans"),WRONG,"o que estava escrito continua");ok("avisa, manda uma vez e volta à frase");
    /* 2. a resposta só vai quando a pessoa diz que estava certa */
    await tap(p,"check");await p.locator(".en-res").waitFor();await write(p,"resposta");await W(p).getByText("Sua resposta vai junto.").waitFor();await send(p);await W(p).getByText("Relato enviado").waitFor();await shut(p);
    assert.equal(sent[1].body.report.resposta,WRONG);ok("a resposta só vai com permissão");
    /* 3. sem internet: espera, e vai sozinho quando a conexão volta, uma vez */
    net.down=true;await write(p,"ingles");await send(p);await W(p).getByText(/Ele vai quando a conexão voltar\./).waitFor();await shut(p);assert.equal((await R(p)).at(-1).estado,"fila");
    net.down=false;await p.app.evaluate(()=>{localStorage.removeItem("lcReportPause");dispatchEvent(new Event("online"));});await p.app.waitForFunction(()=>JSON.parse(localStorage.lcContentReports).every(x=>x.estado==="enviado"));assert.equal(sent.length,3);
    ok("sem internet, espera e vai depois");
    /* 4. os cinco do dia valem para os dois cursos juntos; o sexto fica guardado, e a pessoa fica sabendo */
    await p.app.evaluate(async()=>{crSave([...crList(),{...contentReportMake(crContext("puzzle","00a1","material",{origin:"third-party",source:"lichess"}),"posicao","","Mate em 2"),estado:"fila"}]);await contentReportFlush(true);});
    await write(p,"outro","quinto");await send(p);await W(p).getByText("Relato enviado").waitFor();await shut(p);
    await write(p,"outro","sexto");await send(p);await W(p).getByText(/Você já mandou 5 hoje\. Este fica guardado e vai amanhã\./).waitFor();await shut(p);
    assert.deepEqual((await R(p)).map(x=>x.estado),["enviado","enviado","enviado","enviado","enviado","fila"]);await db.exec("reset role");
    assert.deepEqual(await rows("select course,count(*)::int total from lance_admin.content_reports group by 1 order by 1"),[{course:"ingles",total:4},{course:"xadrez",total:1}]);await c.close();ok("o sexto do dia fica guardado");
    /* 5. guardados de antes do envio: nada sai sem um toque */
    const old=(id,estado)=>({v:1,id,curso:"ingles",unidade:"1",item:"1.A1",parte:"frase",categoria:"portugues",trecho:"Eu sou.",esperado:"I am.",texto:"",versao:"1.2.0",idioma:"pt-BR",data:"2026-12-20T10:00:00.000Z",estado});
    ({p,c,sent}=await open({saved:[old("a".repeat(16),"guardado"),old("b".repeat(16),"enviado")]}));await p.waitForTimeout(4600);assert.equal(sent.length,0,"o que foi guardado só sai com um toque");await c.close();ok("guardado de antes não sai sozinho");
    /* 6. pausa da equipe: diz até quando */
    ({p,c}=await open({answer:{status:"blocked",until:"2027-01-05T12:00:00Z"}}));await tap(p,"focus");await write(p,"outro");await send(p);await W(p).getByText(/pausado até 05\/01\/2027/).waitFor();await c.close();ok("pausa: diz até quando");
    /* 7. envio desligado: guarda no aparelho e nada sai */
    ({p,c,sent}=await open({reports:false}));await tap(p,"focus");await write(p,"outro");await W(p).getByText("O relato fica neste aparelho.").waitFor();await W(p).getByRole("button",{name:"Guardar relato"}).click();await W(p).getByText("Relato guardado").waitFor();
    assert.equal((await R(p))[0].estado,"guardado");assert.equal(sent.length,0);await c.close();ok("desligado, nada sai do aparelho");
    assert.deepEqual(errors,[]);console.log("Envio dos relatos do inglês: aprovado.");
  }finally{await browser.close();await db.close();}
})().catch(e=>{console.error(e);process.exit(1);});
