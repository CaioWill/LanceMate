// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Dois aparelhos usam o curso de verdade (tutor e cartões reais), se separam e se juntam: nada feito some, juntar de novo não muda nada,
// a ordem não importa, e o curso inteiro cabe na conta.
const assert=require("node:assert/strict");
const T=require("../app/core/english-tutor.js");require("../app/raw/english-points.js");require("../app/raw/english-skills.js");require("../app/core/english-coach.js");
const store=require("../app/core/english-store.js"),{pack,size,LIMIT,open,mend,merge:join}=require("../app/core/english-merge.js"),merge=(a,b)=>join(a,b,clock);
let seed=7,clock=Date.UTC(2026,11,1,12);const rnd=n=>{seed=(seed*1103515245+12345)%2147483648;return seed%n;};
const copy=x=>JSON.parse(JSON.stringify(x));store.now=()=>clock;
const RULES=globalThis.EnglishSkills.ORDER.slice(0,12);
const use=(state,steps,ids)=>{
  store.data=copy(state);const D=store.data;D.began=true;
  for(let k=0;k<steps;k++){
    clock+=6e4+rnd(9e5);const id=ids+(1+rnd(400)),w="w"+ids+rnd(200),good=rnd(4)>0;
    D.M.done[id]={ok:good,ts:clock,times:(D.M.done[id]?.times||0)+1};D.M.n++;D.M.log.unshift({id,ok:good,resp:"She go to work",right:"She goes to work",p:["s3"],ts:clock});D.M.log.length=Math.min(300,D.M.log.length);
    const rule=RULES[rnd(RULES.length)];if(good)T.praise(D.M,rule,clock);else{T.lapse(D.M,rule,{id,resp:"x",right:"y"},clock);T.owe(D.M,id,clock);}
    store.grade(w,good);D.steps[ids+rnd(9)]=rnd(7);D.quiz[ids+rnd(9)+"q"+rnd(4)]=rnd(3);
  }
  return copy(store.data);
};
const start=store.clean({...store.blank(),began:true}),shared=use(start,300,"1.A");
let worst=0;
for(let round=0;round<40;round++){
  const a=use(shared,60+rnd(80),"1.A"),b=use(shared,60+rnd(80),round%2?"2.B":"1.A"),ab=merge(copy(a),copy(b)),ba=merge(copy(b),copy(a));
  for(const x of [a,b]){
    for(const [id,d] of Object.entries(x.M.done)){assert(ab.M.done[id],"frase feita sumiu: "+id);assert(ab.M.done[id].times>=d.times&&ab.M.done[id].ts>=d.ts);}
    for(const [id,c] of Object.entries(x.cards)){const m=ab.cards[id],other=(x===a?b:a).cards[id];assert(m,"cartão sumiu");assert(m.err>=c.err&&m.n>=c.n);if(!other||other.err<=c.err)assert(m.lv>=c.lv,"cartão perdeu nível sem erro novo");}
    for(const [p,o] of Object.entries(x.M.pts)){const m=ab.M.pts[p];assert(m.opp>=o.opp&&m.err>=o.err);if(o.tr.length<20)for(const t of o.tr.slice(-10))assert(m.tr.some(z=>z[0]===t[0]),"tentativa sumiu");assert(m.tr.every((t,i,l)=>!i||l[i-1][0]<=t[0]),"fora de ordem");}
    for(const [u,n] of Object.entries(x.steps))assert(ab.steps[u]>=n);
  }
  assert.deepEqual(pack(ab),{...pack(ba)},"a ordem importa");
  assert.deepEqual(pack(merge(copy(ab),pack(ab))),pack(ab),"juntar de novo mudou");assert.deepEqual(pack(merge(copy(a),pack(ab))),pack(ab),"o aparelho antigo não chega ao mesmo lugar");
  // Três aparelhos, em qualquer ordem
  const c=use(shared,40,"3.C"),x=merge(merge(copy(a),b),c),y=merge(merge(copy(c),a),b);assert.deepEqual(Object.keys(x.M.done).sort(),Object.keys(y.M.done).sort());
  assert.deepEqual(store.clean(copy(ab)).M.done,ab.M.done,"o curso recusou o resultado");worst=Math.max(worst,size(pack(ab)));
}
// O que é do aparelho fica nele; quem nunca começou segue de onde estava
const old={...copy(shared),unit:"7",slow:2,ses:{items:[{k:"new",id:"1.A1"}],i:0,res:[],hit:{}},reports:[{id:"r"}],steps:{1:4,mudo1:1}};
assert.deepEqual(["ses","reports","slow","tab","size"].filter(k=>k in pack(old)),[]);assert.equal(pack(old).steps.mudo1,undefined);
const newPhone=merge(store.blank(),pack(old));assert.equal(newPhone.unit,"7");assert.equal(newPhone.began,true);assert.equal(merge({...copy(shared),unit:"2"},pack(old)).unit,"2");assert.equal(merge(old,{}).ses,old.ses);
// Erro novo em um aparelho vale mais que o nível antigo do outro
const lv=(lv,err,last,due=0)=>({lv,err,last,due,n:3}),one=(a,b)=>merge({v:2,cards:{w:a}},{v:2,cards:{w:b}}).cards.w.lv;
assert.equal(one(lv(4,0,100),lv(2,1,200)),2);assert.equal(one(lv(4,0,300),lv(1,0,100)),4);assert.equal(one(lv(1,0,300),lv(4,0,100)),4,"rever no aparelho novo não apaga o nível");
// Livro e fala
const read=merge({v:2,book:{b1:{c:2,p:3,done:{0:{ok:2},1:{ok:4}},seen:1}},fala:{done:{a:5},w:{x:{bad:1,run:2,due:9}},q:{}}},{v:2,book:{b1:{c:4,p:0,done:{0:{ok:3},3:{ok:1}}},b2:{c:1,p:0,done:{}}},fala:{done:{a:7,b:1},w:{x:{bad:3,run:0,due:4}},q:{}}});
assert.deepEqual([read.book.b1.c,Object.keys(read.book.b1.done).join(),read.book.b1.done[0].ok,read.book.b2.c],[4,"0,1,3",3,1]);assert.deepEqual([read.fala.done.a,read.fala.done.b,read.fala.w.x.bad,read.fala.w.x.due],[7,1,3,4]);
// Contestar uma resposta depois de juntar não apaga o que veio da conta
{const a=copy(shared);a.ses={items:[],undo:JSON.stringify({M:a.M,cards:a.cards})};const m=merge(a,pack({v:2,M:{done:{"9.Z":{ok:true,ts:5,times:1}}},cards:{so:{lv:2}}})),o=JSON.parse(m.ses.undo);assert(o.M.done["9.Z"].ok&&o.cards.so.lv===2);}
// Dado estragado não derruba a junção
for(const bad of [null,[],"x",{},{v:2,M:null,cards:[]},{v:2,M:{pts:null,done:null,log:"x"}}])assert(merge(copy(shared),bad).M.done);
// O curso inteiro, contado pelo próprio programa: toda frase feita, todo cartão e toda regra e palavra com histórico cheio
const fs=require("node:fs"),raw=__dirname+"/../app/raw/",B=require(raw+"english-points.js");for(const f of fs.readdirSync(raw).filter(f=>/^english-lesson-c?\d+\.js$/.test(f)))require(raw+f);
// e, junto, as mil palavras mais usadas, com a frase de cada uma
globalThis.EnglishMoreSets=new Function(fs.readFileSync(raw+"english-more-index.js","utf8")+";return EnglishMoreSets;")();const more=require("../app/core/english-more.js");globalThis.EnglishMoreSets.forEach((_,i)=>new Function("EnglishMore",fs.readFileSync(raw+`english-more-${i+1}.js`,"utf8"))(more));
const ids=[...B.units.flatMap(B.sentences),...B.R,...more.sentences()].map(x=>x.id),words=[...B.words,...more.words()].map(w=>w.id||w[0]);assert(ids.length>7000&&words.length>=2450);
let full=store.blank();full.began=true;ids.forEach((id,i)=>full.M.done[id]={ok:i%9>0,ts:clock-i*61e3,times:1+i%4});for(const w of words)full.cards[w]={lv:4,due:clock,n:12,err:3,run:3,last:clock};
const heavy=()=>({opp:40,err:9,days:["2026-12-1","2026-12-2","2026-12-13"],step:-1,due:clock,run:3,ev:Array.from({length:6},(_,k)=>({ts:clock-k,id:"12.D"+k,resp:"She has been waiting for the bus since morning.",right:"She has been waiting for the bus since this morning."})),lesson:1,dk:2,kd:["2026-11-30"],mb:[clock-5,clock],tr:Array.from({length:40},(_,k)=>[clock-4e6+k*1e5,k%3])});
for(const p of [...Object.keys(B.P),...words.map(w=>"w:"+w)])full.M.pts[p]=heavy();
for(let i=0;i<300;i++)full.M.log.push({id:"12.D"+i,ok:false,state:"errada",resp:"She has been waiting for the bus since morning.",right:"She has been waiting for the bus since this morning.",p:["perfcont"],ts:clock-i});
// As 5.000 palavras, no pior caso, não cabem na cópia que a 1.3.5 lê: ela não é cortada, e o progresso inteiro vai para os arquivos da conta (vault.js).
const all=full,Format=require("../app/core/vault-format.js");assert(words.length>=5000,"palavras: "+words.length);assert.equal(pack(all),null,"cortou o que não cabe em vez de dizer");
const inFile=(async()=>{const now=globalThis.EnglishMerge?.full??require("../app/core/english-merge.js").full,every=now(all),file=await Format.encode(every),back=await Format.decode(file);assert.deepEqual(back,every,"o arquivo não guardou tudo");
  assert.equal(Object.keys(back.cards).length,words.length);assert.equal(Object.keys(back.M.done).length,ids.length);assert(file.length<4e6,"o arquivo passa do limite de 4 MB");return file.length;})();
// Com o tanto da versão de 3.000 palavras, ela ainda cabe, e nada do que a pessoa fez sai.
const FIRST=3000,DONE=8649,kept=new Set(words.slice(0,FIRST)),some=o=>Object.fromEntries(Object.entries(o).filter(([p])=>!p.startsWith("w:")||kept.has(p.slice(2))));
full={...all,cards:Object.fromEntries(Object.entries(all.cards).filter(([w])=>kept.has(w))),M:{...all.M,done:Object.fromEntries(Object.entries(all.M.done).slice(0,DONE)),pts:some(all.M.pts)}};
const loose=pack(full,Infinity),whole=size(loose),sent=pack(full),got=open(sent);
assert(sent&&size(sent)<=LIMIT,"o curso inteiro não cabe");
// escrito curto e lido de volta, nada muda: nem frase, nem cartão, nem regra
{const back=open(copy(loose));assert.deepEqual(back.M.done,full.M.done);assert.deepEqual(back.cards,full.cards);assert.deepEqual(back.M.pts,full.M.pts);assert.deepEqual(pack(loose,Infinity),loose,"escrever de novo mudou a cópia");assert.deepEqual(pack(sent),sent);}
assert.deepEqual(got.M.done,full.M.done);assert.deepEqual(got.cards,full.cards);assert.equal(Object.keys(got.M.pts).length,Object.keys(full.M.pts).length);
// campo que o jeito curto não conhece, ou número quebrado, viaja como está
{const odd={v:2,cards:{a:{lv:1.5,due:3},b:{lv:2,due:4,novo:"x"},c:"4"},M:{done:{"9.A1":{ok:true,ts:5,times:2},"x y":{ok:false,ts:7,times:1}},pts:{s:{...heavy(),les:{n:1,ts:5},tr:[[5,"a"]],days:["ontem"]},w:{opp:2.5}}}},back=open(copy(pack(odd)));
assert.deepEqual([back.cards.a,back.cards.b,back.M.done,back.M.pts.s.les,back.M.pts.s.tr,back.M.pts.s.days,back.M.pts.w.opp],[odd.cards.a,odd.cards.b,odd.M.done,{n:1,ts:5},[[5,"a"]],["ontem"],2.5]);}
// a cópia do jeito antigo, com [certo, quando, vezes], ainda é lida
assert.deepEqual(merge(store.blank(),{v:2,M:{done:{"9.A1":[1,55,2]}},cards:{w:{lv:2,due:1,n:1,err:0}}}).M.done["9.A1"],{ok:true,ts:55,times:2});
{const back=merge(copy(full),copy(sent));assert.deepEqual(back.M.pts["w:"+words[1]].tr,full.M.pts["w:"+words[1]].tr,"o corte para a conta apagou o histórico do aparelho");}assert.equal(pack({v:2,cards:{x:{a:"x".repeat(LIMIT)}}}),null);
// data do aparelho um ano adiantada e depois certa: o que foi estudado volta em dias, e não em um ano; com a data certa ou atrasada nada muda
{const DAY=864e5,today=Date.UTC(2027,0,10,12),real=clock;clock=today;const right=use(start,120,"1.A");clock=today;const kept=copy(right);assert.equal(mend(kept,clock),0);assert.deepEqual(kept,right,"com a data certa, mexeu");
  assert.equal(mend(copy(right),Date.UTC(2000,0,1)),0,"com a data atrasada, mexeu");
  const wrong=use(right,120,"2.B");clock=today+400*DAY;const ahead=use(wrong,120,"3.C");clock=today;
  const far=x=>[...Object.values(x.cards),...Object.values(x.M.pts),...Object.values(x.M.back)].filter(o=>o.due>today+62*DAY).length;
  assert(far(ahead)>20);const fixed=copy(ahead);assert(mend(fixed,today)>0);assert.equal(far(fixed),0,"revisão a um ano daqui");assert.equal(mend(fixed,today),0,"arrumar de novo mudou");
  for(const [id,c] of Object.entries(ahead.cards)){assert.equal(fixed.cards[id].lv,c.lv);assert.equal(fixed.cards[id].n,c.n);}assert.equal(Object.keys(fixed.M.done).length,Object.keys(ahead.M.done).length,"frase feita sumiu");
  const soon=Object.values(fixed.cards).filter(c=>c.due<=today).length;assert(soon<Object.keys(fixed.cards).length*.7,"voltou tudo de uma vez: "+soon);
  assert.equal(far(merge(copy(right),copy(ahead))),0,"a conta trouxe a data errada de volta");clock=real;}
// tirada dos cartões em um aparelho: some no outro, na mesma ordem ou na contrária, e só volta se a palavra foi estudada depois
{const one={v:2,cards:{w:{lv:3,due:9,n:4,err:1,last:50}}},off={v:2,cards:{w:{lv:0,due:0,n:0,err:0,last:60,off:60}}},later={v:2,cards:{w:{lv:1,due:9,n:1,err:0,last:70}}},of=(a,b)=>merge(copy(a),copy(pack(b,Infinity))).cards.w;
  for(const [a,b] of [[one,off],[off,one]])assert.equal(of(a,b).lv,0,"a palavra tirada voltou");for(const [a,b] of [[later,off],[off,later]])assert.equal(of(a,b).lv,1,"a palavra estudada depois sumiu");}
inFile.then(bytes=>console.log("ok junção do inglês: 40 separações, três aparelhos, dado estragado; cópia comum "+Math.round(worst/1024)+" KiB; "+DONE+" frases e "+FIRST+" palavras: "+Math.round(whole/1024)+" KiB, enviado com "+Math.round(size(sent)/1024)+" KiB; curso inteiro ("+ids.length+" frases, "+words.length+" palavras) no arquivo da conta: "+Math.round(bytes/1024)+" KiB")).catch(error=>{console.error(error);process.exit(1);});
