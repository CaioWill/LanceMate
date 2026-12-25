// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// O tutor do inglês: habilidades, explicações, memória e o que ele decide. Sem tela.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const T=require("../app/core/english-tutor.js"),B=require("../app/raw/english-points.js"),raw=path.join(__dirname,"../app/raw");
for(const f of fs.readdirSync(raw).filter(f=>/^english-lesson-c?\d+\.js$/.test(f)))require(path.join(raw,f));
require("../app/raw/english-skills.js");require("../app/core/english-coach.js");const X=require("../app/core/english-store.js");
const {K,ORDER}=globalThis.EnglishSkills,S=B.units.flatMap(B.sentences),all=[...S,...B.R],old=require("./english-old.cjs"),by=Object.fromEntries([...all,...old].map(s=>[s.id,s])),W=Object.fromEntries(B.words.map(w=>[w.id,w]));
T.setup(B.words,all);
const DAY=864e5,t0=new Date(2026,0,5,10).getTime(),ok=t=>console.log("ok "+t);

/* 1. cada habilidade: nome, onde olhar, base mais fácil, três explicações diferentes, exemplos que mostram o erro certo */
const its=x=>[...x.matchAll(/\*([^*]+)\*/g)].map(m=>m[1]);
for(const p of ORDER){
  const k=K[p];assert(k.n&&k.w&&k.v.length>1&&(k.v.some(t=>t.includes("*"))||p==="prep.gen"||p==="order.gen"),p+": falta parte");
  assert(k.x.length===3&&new Set(k.x).size===3&&k.x.every(x=>x.length>30&&x.length<260),p+": três explicações, curtas");
  // a regra, a comparação com o português e a situação: ângulos diferentes, não a mesma frase mexida
  const sig=x=>new Set(x.toLowerCase().replace(/\*[^*]+\*/g," ").replace(/[^a-zà-ú ]/g," ").split(" ").filter(w=>w.length>3));
  for(const [a,b] of [[0,1],[0,2],[1,2]]){const x=sig(k.x[a]),y=sig(k.x[b]),same=[...x].filter(w=>y.has(w)).length;assert(same/(x.size+y.size-same)<.4,`${p}: explicações ${a} e ${b} quase iguais`);}
  assert(!/sujeito|advérbio|adjetivo|pronome|substantivo|gerúndio|infinitivo|conjuga/i.test(k.x.join(" ")+k.w+k.n),p+": termo técnico");
  if(k.base)assert(K[k.base]&&T.rank(K[k.base].u)<=T.rank(k.u),p+": a base vem depois");
  assert(k.ex.length>=2,p+": poucos exemplos");
  for(const [pt,bad,good] of k.ex){assert(pt&&bad!==good,p);const s={id:k.u+".X1",unit:k.u,en:good,model:good,pt,w:[]};assert.notEqual(T.analyze(bad,s).state,"certa",p+": o exemplo errado passa por certo: "+bad);assert(T.change(bad,good)||p,p);}
  assert(all.filter(s=>T.tests(s)[p]).length>=(/^(plan)$/.test(p)?3:/^let$/.test(p)?1:5),p+": poucas frases para treinar");
}
ok(ORDER.length+" habilidades, cada uma com três explicações");

/* 2. nenhuma explicação usa inglês que a unidade ainda não ensinou, em nenhuma das unidades */
const seen={},acc=new Set(),add=x=>{for(const w of T.tokens(String(x||"")))if(/^[a-z']+$/.test(w))acc.add(w);};
for(const u of B.units){
  for(const w of u.W)add(w.en);for(const s of B.sentences(u))for(const v of T.expand(s.en))add(v);
  JSON.stringify(u.TH,(k,v)=>{if(typeof v==="string")its(v).forEach(add);return v;});for(const c of u.CHECK){its(c.why).forEach(add);its(c.q).forEach(add);add(c.f);}for(const h of u.H)add(h.o[0]);
  seen[u.id]=new Set(acc);
}
// letras e finais citados na regra, um nome de gente, e formas erradas mostradas como erradas ("não existe *goed*")
const CITED=new Set("n r e t s z d y ing ed er est mans goed childs peoples foots no and or a an sh ch x o ies 've 's more than haves cans buyed sayed runned nina laura".split(" "));
const early=[];
for(const p of ORDER){const k=K[p],v=seen[k.u];assert(v,p+": unidade que não existe");
  for(const w of [...k.x,k.w,k.n].flatMap(its).flatMap(T.tokens).concat(k.ex.flatMap(e=>T.tokens(e[2])),k.v.flatMap(x=>T.tokens(x.replace(/\*/g,"")))))if(/^[a-z']+$/.test(w)&&!v.has(w)&&!CITED.has(w))early.push(p+" ("+k.u+"): "+w);}
assert.deepEqual([...new Set(early)],[],"inglês ainda não ensinado");
ok("nenhuma explicação usa inglês que ainda não foi ensinado");

/* 3. erros conhecidos de todas as unidades: a habilidade nunca é de uma unidade à frente, e a mensagem fala do assunto dela */
let n=0,none=0;const high=[],off=[];
for(const f of fs.readdirSync(__dirname).filter(f=>/^english-errors-/.test(f))){
  const u=f.match(/errors-(\w+)/)[1];
  for(const [id,r] of require("./"+f)){const s=by[/\./.test(id)?id:u+"."+id];if(!s)continue;
    for(const c of T.causes(s,T.analyze(r,s))){n++;if(!c.sk){none++;continue;}if(!K[c.sk])continue;
      if(T.rank(K[c.sk].u)>T.levelOf(s))high.push(s.id+" "+c.sk);
      if(/^(quest\.be|neg\.be|be\.)/.test(c.sk)&&/use \*do not\*|pergunta precisa de \*do/.test(c.msg))off.push(s.id+" "+r+" "+c.msg);
      if(T.levelOf(s)<10&&/\*(did|was|were)\b/.test(c.msg)&&!/\b(did|was|were)\b/i.test(r+T.analyze(r,s).right))off.push(s.id+" "+r+" "+c.msg);}}
}
assert.deepEqual([high,off],[[],[]]);assert(none<n*.012,"causas sem habilidade: "+none+" de "+n);
const sk=(id,r)=>T.causes(by[id],T.analyze(r,by[id])).map(c=>c.sk);
{const s=S.find(s=>s.unit==="c1"&&/^Is he your friend/.test(s.model)),c=T.causes(s,T.analyze("He is your friend?",s))[0];assert.equal(c.sk,"quest.be");assert(!/\bdo\b|does/.test(c.msg+K[c.sk].x.join(" ").replace(/\bdo (que|português|inglês|nome|verbo|lugar)\b/g,"")),"He is your friend? não recebe do/does");}
/* comentários que já foram falsos, achados ao ler respostas escritas às cegas */
{const all=B.units.flatMap(B.sentences).concat(B.R,old),say=(id,r)=>{const x=all.find(x=>x.id===id);return T.causes(x,T.analyze(r,x)).slice(0,2).map(c=>c.sk+": "+c.msg).join(" // ");};
for(const [id,r,yes,no] of [
  ["c1.E14","Do you are happy here?",/quest\.be: Com \*are\* a pergunta não leva \*do\*/,/já tem verbo/],["c1.B15","Does the teacher is married?",/quest\.be/,/Marry/],["c1.E14","Does are you happy here?",/quest\.be/,/auxiliar/],
  ["c2.D8","The book are not in the bag.",/mais de um, então vai no plural: \*books\*/,/verbo/],["c6.E5","Your mother needs of you",/prep\.like/,/poss/],["c7.A8","The hospital is on the right.",/esquerda/,/sair/],
  ["c3.E16v","The bus is at one hour.",/daqui|\*in\*/,/o'clock/],["c8.C20","Your legs are long.",/\*Your\* é “seu, de você”/,/Antes de um nome/],["c6.B11","Are you always play soccer?",/\. Aqui vai \*do\*/,/\. vai/]])
  {const m=say(id,r);assert.match(m,yes,r);assert.doesNotMatch(m,no,r);}}
ok(n+" erros conhecidos: habilidade no nível e mensagem do mesmo assunto; "+none+" sem habilidade");

/* 4. acerto só conta para a habilidade que a frase testa */
{const M=T.fresh(),s=S.find(s=>/ on Monday/.test(s.model));T.record(M,s,T.analyze(s.model,s),s.model,t0);assert(M.pts["prep.day"].opp===1&&!M.pts["prep.hour"]&&!M.pts["s3.has"]&&!M.pts["passive"]);}
ok("acerto conta só onde a frase testa");

/* um aluno que acerta ou erra de propósito a mesma habilidade */
const daily=S.filter(s=>T.tests(s)["prep.day"]&&/ on /.test(s.model));
const say=(M,s,r,t,p,h)=>T.record(M,s,T.analyze(r,s),r,t,p,h),bad=(M,s,t)=>say(M,s,s.model.replace(/ on (\w+day)/," in $1"),t),good=(M,s,t)=>say(M,s,s.model,t);
/* 5. dois dias de erro pedem aula; depois de aprender, sai do foco e só volta para revisão */
{
  const M=T.fresh(),p="prep.day";let r=bad(M,daily[0],t0);assert.deepEqual(r.bad,[p]);assert.equal(T.lessons(M,t0).length,0,"um erro não vira aula");
  bad(M,daily[1],t0+6e4);assert.equal(T.lessons(M,t0+7e4).length,0,"nem dois no mesmo dia");
  {const Q=JSON.parse(JSON.stringify(M));bad(Q,daily[2],t0+12e4);assert.equal(T.lessons(Q,t0+13e4).length,0);bad(Q,daily[3],t0+18e4);assert.deepEqual(T.lessons(Q,t0+19e4),[p],"quatro vezes no mesmo dia: aula hoje mesmo");}
  bad(M,daily[2],t0+DAY);assert.deepEqual(T.lessons(M,t0+DAY),[p],"dois dias: aula");assert.equal(T.status(M.pts[p]),"foco");
  M.pts[p].les={n:1,ts:t0+DAY};assert.deepEqual(T.lessons(M,t0+DAY+36e5),[],"uma aula por dia basta");
  const N=JSON.parse(JSON.stringify(M));bad(N,daily[3],t0+2*DAY);assert.deepEqual(T.lessons(N,t0+2*DAY+6e4),[p],"falhou depois da aula: outra aula, por outro caminho");
  for(let i=0;i<10;i++)good(M,daily[i%daily.length],t0+DAY+(i+1)*72e6);
  assert.equal(T.status(M.pts[p]),"firme");assert.deepEqual(T.lessons(M,t0+40*DAY),[]);assert(M.pts[p].due>t0+9*DAY,"volta só para revisão, cada vez mais longe");
  assert(T.due(M,M.pts[p].due+1).includes(p),"e volta mesmo");
}
/* 6. "não sei" e tradução errada: falta de conhecimento, separada de erro; a frase volta em 1, 3 e 7 dias */
{
  const M=T.fresh(),s=daily[0],p=T.dunno(M,s,t0);assert(p.length&&M.pts[p[0]].dk===1&&M.pts[p[0]].err===0&&M.pts[p[0]].ev.length===0);
  assert.deepEqual([T.owed(M,t0),T.owed(M,t0+DAY)],[[],[s.id]]);let t=t0+DAY+1;for(const d of [1,3,7]){assert.deepEqual(T.owed(M,t),[s.id]);good(M,s,t);assert.deepEqual(T.owed(M,t),[]);t+=d===7?0:({1:3,3:7})[d]*DAY+1;}
  assert.equal(M.back[s.id],undefined,"saiu três vezes: fica livre");
  const L=B.units.find(u=>u.id==="c1").S,a=L.find(s=>s.w.length),b=L.find(s=>s.w.length&&!s.w.some(w=>a.w.includes(w))),q=T.wrongChoice(M,a,b,t0,new Set(B.words.map(w=>w.id)));
  assert(q.every(x=>x.startsWith("w:")&&M.pts[x].dk===1&&!M.pts[x].err),"tradução errada ensina a palavra");assert(M.back[a.id]);
}
/* 7. deslize: erro em algo que acerta quase sempre não vira aula nem foco */
{
  const M=T.fresh(),p="prep.day";for(let i=0;i<12;i++)good(M,daily[i%daily.length],t0+i*6e4);
  const r=bad(M,daily[0],t0+DAY);assert.deepEqual(r.slips,[p]);assert.notEqual(T.status(M.pts[p]),"foco");assert(M.pts[p].due>=t0+3*DAY-1);
}
/* 8. "pode estar certa" repetido: oferta, nunca erro */
{
  const M=T.fresh();let p;const l=fs.readFileSync(path.join(__dirname,"english-right-c.txt"),"utf8").trim().split("\n").map(l=>[by[l.slice(0,l.indexOf("|"))],l.slice(l.indexOf("|")+1)]),[s,r]=l.find(([s,r])=>s&&T.analyze(r,s).state==="talvez"&&T.doubt(s,r,T.analyze(r,s).right)),x=T.analyze(r,s);
  for(let i=0;i<3;i++)p=T.record(M,s,x,r,t0+i*DAY).maybe;assert(p&&K[p]);assert.deepEqual(T.offers(M,t0+3*DAY),[p]);assert.equal(M.pts[p].err,0);assert.deepEqual(T.lessons(M,t0+3*DAY),[]);
}
/* 9. as três explicações se revezam; com dica que entrega a regra, o acerto não é prova */
{
  const M=T.fresh(),l=[];for(let i=0;i<9;i++)l.push(T.explain(M,"prep.day"));for(let i=0;i<9;i+=3)assert.equal(new Set(l.slice(i,i+3)).size,3);
  say(M,daily[0],daily[0].model,t0,undefined,true);assert.equal(M.pts["prep.day"].opp,0);
}
/* 10. evolução: só diz que melhorou com tentativas suficientes */
{
  const M=T.fresh(),p="prep.day";for(let i=0;i<8;i++)(i%2?bad:good)(M,daily[i%daily.length],t0+i*6e4);assert.equal(T.growth(M.pts[p]),null);
  for(let i=0;i<4;i++)good(M,daily[i],t0+DAY+i*6e4);assert.equal(T.growth(M.pts[p]),null,"quatro acertos ainda não provam");
  for(let i=0;i<6;i++)good(M,daily[i%daily.length],t0+2*DAY+i*6e4);const g=T.growth(M.pts[p]);assert(g&&g.now[0]===0&&g.now[1]===10&&g.was[0]>=3,JSON.stringify(g));
}
/* 11. regra sempre certa também volta, com intervalo crescente */
{
  const M=T.fresh();good(M,daily[0],t0);const d1=M.pts["prep.day"].due-t0;assert(d1>=3*DAY&&!T.firm(M,t0+DAY).includes("prep.day")&&T.firm(M,t0+4*DAY).includes("prep.day"));
  good(M,daily[1],t0+4*DAY);assert(M.pts["prep.day"].due-t0-4*DAY>d1,"o intervalo cresce");
}
ok("memória: aula, revisão, não sei, deslize, talvez, explicações, evolução");

/* 12. quem já usava: pontos largos viram habilidades, nada se perde, e a segunda abertura não muda nada */
{
  const old=X.blank();old.M={pts:{prep:{opp:234,err:3,days:["2026-1-3","2026-1-4"],step:-1,due:t0,run:0,lesson:0,ev:[{ts:t0-DAY,id:daily[0].id,resp:daily[0].model.replace(/ on /," in "),right:daily[0].model,msg:"Aqui a preposição é *on*."}]},relwhat:{opp:9,err:2,days:["2026-1-3"],step:1,due:t0+DAY,run:1,lesson:0,ev:[]},s3:{opp:30,err:0,days:[],step:3,due:t0,run:9,lesson:0,ev:[]},"w:rent":{opp:4,err:1,days:["2026-1-3"],step:0,due:t0,run:1,lesson:0,ev:[]}},
    done:{[daily[0].id]:{ok:false,ts:t0-DAY,times:1},[daily[1].id]:{ok:true,ts:t0,times:1}},log:[{id:daily[1].id,ok:true,state:"certa",resp:daily[1].model,right:daily[1].model,p:[],ts:t0},{id:daily[0].id,ok:false,state:"errada",resp:daily[0].model.replace(/ on /," in "),right:daily[0].model,p:["prep"],ts:t0-DAY}],hist:{},n:2};
  old.cards={rent:{lv:3,due:t0,n:4,err:1}};old.steps={"1":6};
  const d=X.clean(JSON.parse(JSON.stringify(old)));
  assert.equal(d.M.pts["prep.day"].err,1);assert.equal(d.M.pts["prep.day"].ev[0].resp,old.M.pts.prep.ev[0].resp);assert(!d.M.pts.prep&&d.M.old.prep.opp===234,"o número antigo fica guardado");
  assert.deepEqual([d.M.pts.relwhat.opp,d.M.pts.relwhat.err,d.M.pts["w:rent"].err],[9,2,1]);assert.deepEqual(d.M.done,old.M.done);assert.deepEqual([d.cards.rent.lv,d.steps["1"],d.M.log.length],[3,6,2]);
  const again=X.clean(JSON.parse(JSON.stringify(d)));assert.deepEqual(again.M,d.M);
  assert.equal(X.clean({v:2,M:{pts:{prep:"x"},log:[null,{id:1}]}}).M.v,2,"progresso estragado não derruba");
}
ok("progresso antigo vira habilidade sem perder nada");
console.log("Tutor do inglês: aprovado.");
