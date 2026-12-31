// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Botões fixos do inglês com o dedo de verdade (toque por CDP): página deslizando, dedo tremendo, borda da tela e sempre uma ação só por toque.
require("./silencio.cjs");
const {inCourse}=require("./english-page.cjs");
const assert=require("node:assert/strict");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const base=process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/",EN=base+"raw/english.html",ok=t=>console.log("ok "+t);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const blank={v:2,tab:"cartoes",filter:"todas",unit:"1"};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]}),bad=[];
  const check=(good,t)=>{if(!good){bad.push(t);console.log("FALHA "+t);}return good;};
  try{
    for(const [w,h] of [[360,780],[844,390],[800,1280]]){
      const tag=w+"x"+h,c=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,serviceWorkers:"block"});
      await c.addInitScript(()=>{
        localStorage.setItem("lcCourse",'"english"');const s=sessionStorage.getItem("seed");if(s){sessionStorage.removeItem("seed");indexedDB.deleteDatabase("lance-certo-history");localStorage.setItem("lcEnglish",s);}
        window.acoes=[];addEventListener("click",e=>{const b=e.target.closest?.("[data-a],#appNav [data-t]");window.acoes.push(b?b.dataset.a?b.dataset.a+(b.dataset.t?":"+b.dataset.t:""):"tab:"+(b.dataset.part||"mais"):"fora");});
      });
      const p=inCourse(await c.newPage());p.setDefaultTimeout(8000);p.on("pageerror",e=>bad.push(tag+": "+e.message));
      const cdp=await c.newCDPSession(p.app),touch=(type,x,y)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:type==="touchEnd"||type==="touchCancel"?[]:[{x,y}]});
      const open=async d=>{await p.goto(EN);await p.evaluate(s=>sessionStorage.setItem("seed",s),JSON.stringify(d));await p.reload();await p.locator(".en-main .en-page").waitFor();await wait(150);};
      const mid=async q=>{const b=await p.locator(q).first().boundingBox();return [b.x+b.width/2,b.y+b.height/2,b];};
      const tap=async(x,y,moves=[],hold=30)=>{await touch("touchStart",x,y);for(const [dx,dy] of moves)await touch("touchMove",x+dx,y+dy);await wait(hold);await touch("touchEnd");await wait(140);};
      const top=()=>p.evaluate(()=>document.querySelector(".en-main").scrollTop);
      const glide=async()=>{                      // solta o dedo com velocidade: a página continua andando
        await p.evaluate(()=>{document.querySelector(".en-main").scrollTop=0;});await wait(60);
        const x=w*.5,y0=h*.72,step=Math.min(70,h*.56/7);
        await touch("touchStart",x,y0);for(let i=1;i<=7;i++){await touch("touchMove",x,y0-i*step);await wait(8);}await touch("touchEnd");
        const a=await top();await wait(30);const b=await top();assert(b!==a,tag+": a página precisa estar deslizando ("+a+" → "+b+")");
      };
      const acts=async()=>{const read=()=>window.acoes.splice(0);return [...await p.evaluate(read),...await p.app.evaluate(read)];};
      const tab=()=>p.app.evaluate(()=>{const b=document.querySelector("#appNav [aria-current=page]");return b?.dataset.part||b&&"mais";});   // o menu é do app

      /* menu com a página deslizando */
      let hits=0;for(let i=0;i<6;i++){
        await open(blank);const [x,y]=await mid(".en-nav [data-t=tutor]");await glide();await acts();await tap(x,y);
        const l=await acts();if(await tab()==="tutor"&&l.join()==="tab:tutor")hits++;
      }
      check(hits===6,`${tag} menu com a página deslizando: ${hits} de 6`);
      /* menu com a página parada, dedo tremendo e toque longo */
      for(const [nome,moves,hold] of [["parada",[],30],["tremendo 8 px",[[3,2],[8,1],[5,-2]],30],["andando 20 px",[[6,2],[14,3],[20,2]],30],["toque longo",[],700]]){
        await open(blank);const [x,y]=await mid(".en-nav [data-t=mais]");await acts();await tap(x-8,y,moves,hold);
        const l=await acts();check(await tab()==="mais"&&l.join()==="tab:mais",`${tag} menu, ${nome}: ${l.join()||"nada"}`);
      }
      /* a faixa até o fim da tela também é do botão; nada atrás recebe o toque */
      await open(blank);{const [x,mid_y,b]=await mid(".en-nav [data-t=aprender]"),bar=await p.app.locator("#appNav").boundingBox(),side=bar.height>bar.width&&bar.x>w/2;
        // with the menu at the side, the strip that belongs to the button is the one up to the right edge, and the bottom edge is of the last button
        for(const [tx,ty,to] of side?[[x,b.y+b.height+4,"aprender"],[w-2,mid_y,"aprender"],[x,h-2,"mais"]]:[[x,b.y+b.height+4,"aprender"],[x,h-2,"aprender"]]){
        await p.app.evaluate(()=>{document.querySelector("#appNav [data-part=cartoes]").click();window.acoes.length=0;});await tap(tx,ty);const l=await acts();
        check(await tab()===to&&l.join()==="tab:"+to,`${tag} toque a ${Math.round(w-tx)} e ${Math.round(h-ty)} px do fim: ${l.join()||"nada"}`);}}
      /* começar em um botão e soltar em outro não faz nada; dois toques rápidos são duas ações */
      await open(blank);{const [x,y]=await mid(".en-nav [data-t=tutor]"),[x2,y2]=await mid(".en-nav [data-t=mais]");await acts();
        await tap(x,y,[[(x2-x)/2,(y2-y)/2],[x2-x,y2-y]]);let l=await acts();check(await tab()==="cartoes"&&!l.length,`${tag} soltar em outro botão: ${l.join()||"nada"}`);
        await touch("touchStart",x,y);await touch("touchEnd");await touch("touchStart",x2,y2);await touch("touchEnd");await wait(200);l=await acts();check(l.join()==="tab:tutor,tab:mais",`${tag} dois toques rápidos: ${l.join()}`);
        const mark=await p.app.evaluate(()=>[...document.querySelectorAll("#appNav button")].filter(b=>b.matches(":active")||parseFloat(getComputedStyle(b).outlineWidth)>0&&getComputedStyle(b).outlineStyle!=="none").length);check(mark===0,`${tag} nada realçado depois de soltar`);}
      /* rodapé e X do exercício com a tela deslizando */
      const deep={...blank,tab:"aprender",unit:"1",steps:{1:2}};
      for(const [a,want] of [["tnext","3"],["exit","2"]]){
        let n=0;for(let i=0;i<4;i++){
          await open(deep);await p.evaluate(()=>document.querySelector("[data-a=teoria]").click());await p.locator("[data-a=tnext]").waitFor();
          const [x,y]=await mid(`[data-a=${a}]`);if(await p.evaluate(()=>{const m=document.querySelector(".en-main");return m.scrollHeight>m.clientHeight+40;}))await glide();else assert(h>1000,"só no tablet a teoria cabe inteira");await acts();await tap(x,y);const l=await acts(),s=await p.evaluate(()=>JSON.parse(top.bigSaved.get("lcEnglish")).steps["1"]);
          if(l.join()===a&&String(s)===want)n++;
        }
        check(n===4,`${tag} exercício, ${a} com a tela deslizando: ${n} de 4`);
      }
      /* o passo anterior fica no fim da página, com o resto do texto */
      await open(deep);await p.evaluate(()=>document.querySelector("[data-a=teoria]").click());await p.locator("[data-a=tback]").scrollIntoViewIfNeeded();await wait(120);{const [x,y]=await mid("[data-a=tback]");await acts();await tap(x,y);const l=await acts(),s=await p.evaluate(()=>JSON.parse(top.bigSaved.get("lcEnglish")).steps["1"]);check(l.join()==="tback"&&s===1,`${tag} passo anterior: ${l.join()} ${s}`);}
      /* dentro da área que rola, o toque que para a página não aciona o que está embaixo */
      await open(blank);await glide();await acts();await tap(w*.5,h*.45);check((await acts()).every(x=>x==="fora"),`${tag} toque que para a rolagem não abre cartão`);
      /* conferir uma vez só: o botão seguinte aparece no mesmo lugar */
      await open({...blank,tab:"aprender",ses:{title:"t",items:[{k:"new",id:"1.A1"},{k:"new",id:"1.A2"}],i:0,hit:{},add:0,res:[],st:"ask",try:0}});
      await p.evaluate(()=>document.querySelector("[data-a=focus]").click());await p.fill("#ans","The man who lives downstairs is a plumber");
      {const [x,y]=await mid("[data-a=check]");await acts();await tap(x,y);const l=await acts();check(l.join()==="check"&&/^(Correto|Isso mesmo|Muito bem)!$/.test(await p.locator(".en-res h1").innerText()),`${tag} Conferir faz uma ação só: ${l.join()}`);}
      /* mouse e teclado continuam iguais */
      await open(blank);await acts();await p.mouse.click(...(await mid(".en-nav [data-t=tutor]")).slice(0,2));check((await acts()).join()==="tab:tutor",`${tag} mouse`);
      await p.locator(".en-nav [data-t=mais]").focus();await p.keyboard.press("Enter");check((await acts()).join()==="tab:mais",`${tag} teclado`);
      await c.close();ok(tag);
    }
    /* caneta no tablet, como o Caio pediu em 30/12: o campo fica no meio da tela, sobe quando o teclado abre, continua à vista e volta quando
       o teclado fecha. Até a 1.4.3 ele não se mexia: no tablet de verdade, a letra escrita logo depois podia cair fora. */
    for(const [w,h,k] of [[880,1363,926],[1408,835,439]]){
      const tag="caneta "+w+"x"+h,c=await browser.newContext({viewport:{width:w,height:h},screen:{width:w,height:h},hasTouch:true,isMobile:true,serviceWorkers:"block"});
      await c.addInitScript(()=>{window.LanceVoice={disponivel:()=>true,falar(){},parar(){}};localStorage.setItem("lcCourse",'"english"');const s=sessionStorage.getItem("seed");if(s){sessionStorage.removeItem("seed");indexedDB.deleteDatabase("lance-certo-history");localStorage.setItem("lcEnglish",s);}});
      const p=inCourse(await c.newPage());p.setDefaultTimeout(8000);p.on("pageerror",e=>bad.push(tag+": "+e.message));const cdp=await c.newCDPSession(p.app);
      const size=y=>cdp.send("Emulation.setDeviceMetricsOverride",{width:w,height:y,screenWidth:w,screenHeight:h,deviceScaleFactor:1.5,mobile:true});   // o teclado encolhe a página, não a tela
      const place=()=>p.evaluate(()=>{const b=document.querySelector("#ans").getBoundingClientRect(),f=document.querySelector(".en-foot").getBoundingClientRect();return {t:b.top,h:b.height,ok:b.top>=0&&b.bottom<=f.top};});
      const word=await(async()=>{await p.goto(EN);return p.evaluate(()=>EnglishIndex.find(u=>u.id==="c5").words[0]);})();
      for(const [nome,it] of [["frase",{k:"new",id:"c5.A1"}],["corrigir",{k:"fix",id:"c5.A2",p:"s3.s",old:"She live in a small house."}],["lacuna",{k:"gap",id:"c5.A2",p:"s3.s",les:1}],["ditado",{k:"dit",id:"c5.A3"}],["cartão",{k:"card",id:word}]]){
        await size(h);await p.evaluate(([it,word])=>sessionStorage.setItem("seed",JSON.stringify({v:2,began:true,unit:"c5",steps:{c5:6},mode:"escrever",modes:{c5:"escrever"},pen:0,cards:{[word]:{lv:2,due:1,n:2,err:0}},ses:{title:"t",items:[it,{k:"new",id:"c5.A4"}],i:0,hit:{},add:0,res:[],st:"ask",try:0}})),[it,word]);await p.reload();
        await p.locator(".en-hero").waitFor();await p.evaluate(()=>document.querySelector("[data-a=focus]").click());await p.locator("#ans").waitFor().catch(async()=>{throw Error(tag+" "+nome+" sem campo: "+(await p.locator("body").innerText()).slice(0,200));});
        const b=await p.locator("#ans").boundingBox();await cdp.send("Input.dispatchMouseEvent",{type:"mouseMoved",x:b.x+30,y:b.y+20,pointerType:"pen"});await wait(60);
        check(await p.evaluate(()=>"pen" in document.documentElement.dataset),`${tag} ${nome}: a tela sabe que há uma caneta`);
        await p.evaluate(()=>document.querySelector("#ans").focus());await wait(120);
        const A=await place();await size(k);await wait(200);const B=await place();await size(h);await wait(200);const C=await place();
        check(A.ok&&B.ok&&B.t<A.t-1&&Math.abs(A.h-B.h)<1&&Math.abs(A.t-C.t)<1,`${tag} ${nome}: o campo sobe com o teclado e volta ${JSON.stringify([A,B,C])}`);
      }
      await c.close();ok(tag);
    }
    /* celular deitado: o menu fica de lado, e o botão principal aparece inteiro, sem passar por baixo dele */
    for(const [w,h] of [[800,339],[844,390]])for(const size of ["normal","extra"]){
      const c=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,serviceWorkers:"block"}),p=inCourse(await c.newPage());
      await c.addInitScript(size=>{localStorage.setItem("lcPrefs",JSON.stringify({textSize:size}));localStorage.setItem("lcEnglish",JSON.stringify({v:2,began:true,unit:"c5",steps:{c5:6}}));},size);await p.goto(EN);
      for(const t of ["aprender","cartoes","tutor"]){await p.app.evaluate(t=>document.querySelector(`#appNav [data-part=${t}]`).click(),t);await wait(120);const go=await p.locator(".en-hero .en-go").first().boundingBox(),menu=await p.app.locator("#appNav").boundingBox();check(menu.height>menu.width?go.y>=0&&go.y+go.height<=h&&(go.x+go.width<=menu.x||go.x>=menu.x+menu.width):go.y+go.height<=menu.y,`deitado ${w}x${h} ${size} ${t}: o menu cobre o botão principal`);}
      await c.close();
    }
    ok("botão principal inteiro e fora do menu, deitado");
    /* celular deitado com o teclado aberto: sobram uns 131 pontos (visto no celular de verdade), e a frase, o campo e Conferir cabem */
    for(const [w,k,size] of [[768,131,"normal"],[768,131,"extra"],[640,160,"large"]]){
      const tag="teclado deitado "+w+"x"+k+" "+size,c=await browser.newContext({viewport:{width:w,height:k},hasTouch:true,isMobile:true,serviceWorkers:"block"}),p=inCourse(await c.newPage());p.setDefaultTimeout(8000);p.on("pageerror",e=>bad.push(tag+": "+e.message));
      await p.goto(EN);const word=await p.evaluate(()=>EnglishIndex.find(u=>u.id==="c5").words[0]);
      await c.addInitScript(size=>{window.LanceVoice={disponivel:()=>true,falar(){},parar(){}};localStorage.setItem("lcCourse",'"english"');localStorage.setItem("lcPrefs",JSON.stringify({textSize:size}));const s=sessionStorage.getItem("seed");if(s){sessionStorage.removeItem("seed");indexedDB.deleteDatabase("lance-certo-history");localStorage.setItem("lcEnglish",s);}},size);
      for(const [nome,it,see] of [["frase",{k:"new",id:"c5.A8"},".en-pt"],["corrigir",{k:"fix",id:"c5.A2",p:"s3.s",old:"She live in a small house."},".en-pt"],["lacuna",{k:"gap",id:"c5.A2",p:"s3.s",les:1},".en-pt"],["ditado",{k:"dit",id:"c5.A3"},"[data-a=say]"],["cartão",{k:"card",id:word},".en-page"]]){
        await p.evaluate(([it,word])=>sessionStorage.setItem("seed",JSON.stringify({v:2,began:true,unit:"c5",steps:{c5:6},mode:"escrever",modes:{c5:"escrever"},cards:{[word]:{lv:3,due:1,n:2,err:0}},ses:{title:"t",items:[it,{k:"new",id:"c5.A4"}],i:0,hit:{},add:0,res:[],st:"ask",try:0}})),[it,word]);
        await p.reload();await p.waitForFunction(()=>document.querySelector("[data-a=focus]"));await p.evaluate(()=>document.querySelector("[data-a=focus]").click());await p.locator("#ans").waitFor();
        const out=await p.evaluate(see=>[see,"#ans","#enNext"].filter(q=>{const b=document.querySelector(q)?.getBoundingClientRect();return !b||!b.width||b.top<-1||b.bottom>innerHeight+1||b.right>innerWidth+1;}),see);
        check(!out.length,`${tag} ${nome}: fora da vista ${out}`);
      }
      await c.close();ok(tag);
    }
  }finally{await browser.close();}
  assert.equal(bad.length,0,bad.length+" falhas");console.log("Toque nos botões fixos do inglês: aprovado.");
})().catch(e=>{console.error(e.message);process.exit(1);});
