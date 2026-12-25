// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Dois ou três aparelhos e uma conta, sem rede e sem tela: ninguém perde nada, ninguém soma duas vezes, e tudo para igual.
const assert=require("node:assert/strict"),{M,tools,plain,rng,id,blank,cloud,Device,settle,view,equal,tick,now}=require("./account-devices.cjs");
let done=0;const test=(name,work)=>{try{work();done++;}catch(error){console.error("FALHOU "+name);throw error;}};

test("partidas dos dois, sem repetir, e aparelho novo recebe tudo",()=>{
  const c=cloud(),a=new Device("a"),b=new Device("b");settle(c,[a,b]);a.play(10);tick();b.play(-5);tick();a.play(7);settle(c,[a,b]);equal(a,b);assert.equal(a.doc.games.length,3);
  assert.deepEqual(a.doc.chess,{n:3,me:512});const n=new Device("n");settle(c,[n,a,b]);equal(a,b,n);assert.deepEqual(n.doc.chess,{n:3,me:512});
  assert.deepEqual(n.doc.games.map(g=>g.playedAt),[...n.doc.games.map(g=>g.playedAt)].sort((x,y)=>y-x));
});
test("partida apagada some nos dois, não volta, e escrita no outro fica",()=>{
  const c=cloud(),a=new Device("a"),b=new Device("b"),x=a.play(1);tick();const y=a.play(2);settle(c,[a,b]);
  a.drop(x);a.drop(y);tick();b.note(y,1,"minha nota");settle(c,[b,a]);equal(a,b);assert.equal(a.doc.games.length,1);assert.equal(a.game(y).notes[1],"minha nota");
  assert.deepEqual(a.doc.chess,{n:2,me:503},"apagar a partida não mexe no rating");
});
test("a 1.3.0 troca a cópia da conta: ninguém perde, e o apagado continua apagado",()=>{
  const c=cloud(),a=new Device("a"),b=new Device("b"),x=a.play(1);tick();a.play(2);a.write(id(1),"um");a.write(id(2),"dois");a.doc.lessons={"guide.x":{at:0,doneAt:now()+1e12*0,lastAt:now()}};settle(c,[a,b]);a.drop(x);a.erase(id(2));settle(c,[a,b]);
  const old=c.doc,{marks,rates,times,lessons,...rest}=plain(old);c.doc={...blank(),...rest,games:[plain(b.doc.games[0]),{playedAt:now()-9e6,m:"bot",mv:["d4"],c:"b",r:"Empate",variant:"bot"}],notebook:[]};c.revision++;
  settle(c,[b,a]);equal(a,b);assert.equal(a.doc.games.length,2);assert(!a.game(x));assert.deepEqual(a.doc.notebook.map(n=>n.note),["um"]);assert(a.doc.lessons["guide.x"]);assert(Object.keys(c.doc.marks.g).length===1&&Object.keys(c.doc.lessons).length===1,"marcas e aulas voltam para a conta");
});
test("nota da partida: um lado muda, os dois mudam, um apaga",()=>{
  const c=cloud(),a=new Device("a"),b=new Device("b"),x=a.play(0);a.note(x,3,"base");settle(c,[a,b]);
  a.note(x,3,"nova");settle(c,[b,a]);equal(a,b);assert.equal(b.game(x).notes[3],"nova");
  a.note(x,3,"do a");b.note(x,3,"do b");settle(c,[a,b]);equal(a,b);assert.match(a.game(x).notes[3],/do a/);assert.match(a.game(x).notes[3],/do b/);const once=a.game(x).notes[3];settle(c,[b,a]);assert.equal(b.game(x).notes[3],once);
  a.note(x,3,"");settle(c,[a,b]);equal(a,b);assert.equal(b.game(x).notes?.[3],undefined);b.note(x,3,"de novo");settle(c,[a,b]);assert.equal(a.game(x).notes[3],"de novo");
});
test("Caderno: os dois mudam, ficam as duas, uma vez só; apagar e mudar, fica",()=>{
  for(const skew of [0,-4e11,4e11]){
    const c=cloud(),a=new Device("a"),b=new Device("b",skew);b.language="en";a.write(id(1),"base");a.write(id(2),"outra");settle(c,[a,b]);tick();
    a.write(id(1),"do a");b.write(id(1),"do b");settle(c,[a,b]);equal(a,b);assert.deepEqual(a.doc.notebook.map(n=>n.note).sort(),["do a","do b","outra"]);
    settle(c,[b,a]);assert.equal(a.doc.notebook.length,3);tick();
    a.erase(id(2));b.write(id(2),"mudei");settle(c,[a,b]);equal(a,b);assert(a.doc.notebook.some(n=>n.note==="mudei"));
    for(const n of [...a.doc.notebook])a.erase(n.id);settle(c,[a,b]);equal(a,b);assert.equal(b.doc.notebook.length,0);
  }
});
test("relógio errado: escrever por cima do que já se viu sempre vale",()=>{
  const c=cloud(),a=new Device("a",3e11),b=new Device("b",-3e11);a.write(id(1),"futuro");a.choose("board","azul");settle(c,[a,b]);b.write(id(1),"depois");b.choose("board","verde");settle(c,[a,b]);equal(a,b);assert.equal(a.doc.notebook[0].note,"depois");assert.equal(a.doc.choices.board,"verde");
});
test("queda depois de gravar e antes da resposta: nada soma duas vezes",()=>{
  const c=cloud(),a=new Device("a"),b=new Device("b");a.play(10);a.puzzle("AAAA1",true,12);settle(c,[a,b]);
  a.play(8);a.puzzle("AAAA2",true,9);a.sync(c,"answer");a.sync(c,"answer");b.play(5);b.puzzle("AAAA3",false,-7);b.sync(c);a.sync(c);settle(c,[a,b]);equal(a,b);
  assert.deepEqual(a.doc.chess,{n:3,me:523});assert.equal(a.doc.puzzles.rating,1014);
});
test("no meio de uma lição só envia: a conta fica com tudo e o aparelho recebe depois",()=>{
  const c=cloud(),a=new Device("a"),b=new Device("b");a.write(id(1),"x");settle(c,[a,b]);a.write(id(1),"y");a.play(3);a.sync(c);b.play(4);b.sync(c,"send");assert.equal(c.doc.games.length,2);assert.equal(b.doc.games.length,1);assert.equal(c.doc.notebook[0].note,"y");b.play(1);b.sync(c,"send");b.sync(c);settle(c,[a,b]);equal(a,b);assert.equal(a.doc.games.length,3);assert.deepEqual(a.doc.chess,{n:3,me:508});
});
test("aparelhos da 1.3.0 que já tinham copiado o mesmo rating não somam em dobro, e vale o de quem tem mais partidas",()=>{
  const c=cloud(),a=new Device("a"),b=new Device("b");for(let i=0;i<5;i++){a.play(10);tick();}b.doc=plain(a.doc);a.play(3);tick();b.play(-4);b.play(6);settle(c,[a,b]);equal(a,b);assert.deepEqual(a.doc.chess,{n:7,me:552});
  const d=new Device("d");d.play(20);settle(c,[d,a,b]);equal(a,b,d);assert.deepEqual(d.doc.chess,{n:7,me:552});
});
test("aulas, biblioteca, aberturas e treino: concluído continua concluído",()=>{
  const c=cloud(),a=new Device("a"),b=new Device("b"),T=now();
  a.doc.lessons={"guide.fim":{at:0,doneAt:T-5e6,lastAt:T-5e6,box:1,due:T}};b.doc.lessons={"guide.fim":{at:4,lastAt:T},"guide.b":{at:2,lastAt:T}};
  a.doc.library={g1:{last:9,openedAt:T,answered:true,answeredAt:T,notes:{2:"a"}}};b.doc.library={g1:{last:3,bookmark:1,openedAt:T-1e6,notes:{2:"b",4:"c"}},g2:{openedAt:T}};
  a.doc.lc={ver:0,pr:0,pv:0,it:{ver:1,pr:2,pv:0},$training:{"2026-12-24":{puzzles:3}}};b.doc.lc={ver:0,pr:0,pv:0,it:{ver:1,pr:1,pv:1},$training:{"2026-12-24":{puzzles:2,endings:1}}};
  settle(c,[a,b]);equal(a,b);assert.equal(a.doc.lessons["guide.fim"].doneAt,T-5e6);assert.equal(a.doc.lessons["guide.fim"].at,4);assert.equal(a.doc.library.g1.answered,true);assert.equal(a.doc.library.g1.last,9);assert.match(a.doc.library.g1.notes[2],/a[\s\S]*b/);assert.deepEqual(a.doc.lc.it,{ver:1,pr:2,pv:1});assert.deepEqual(a.doc.lc.$training["2026-12-24"],{puzzles:3,endings:1});
});
test("repertórios: união por linha, apagado some, e mais de 30 não quebra",()=>{
  const rep=(n,lines)=>({id:"rep-"+String(n).padStart(24,"0"),title:"R"+n,color:"w",lines:lines.map(l=>({id:"rep-"+String(l).padStart(24,"0"),title:"L"+l,moves:["e4"]}))});
  const c=cloud(),a=new Device("a"),b=new Device("b");a.doc.repertoire=[rep(1,[11,12])];settle(c,[a,b]);a.doc.repertoire[0].lines.push(rep(0,[13]).lines[0]);b.doc.repertoire[0].lines.push(rep(0,[14]).lines[0]);settle(c,[a,b]);equal(a,b);assert.equal(a.doc.repertoire[0].lines.length,4);
  const gone=a.doc.repertoire[0].lines[0];a.doc.repertoire[0].lines.shift();a.doc.marks.i={...a.doc.marks.i,[gone.id]:[now(),M.mark(gone)]};settle(c,[a,b]);equal(a,b);assert.equal(b.doc.repertoire[0].lines.length,3);
  // apagado inteiro em um, com linha nova no outro: fica inteiro; sem linha nova, some
  const each=g=>[(({lines,...h})=>h)(g),...g.lines],erase=d=>{for(const x of d.doc.repertoire.flatMap(each))d.doc.marks.i={...d.doc.marks.i,[x.id]:[M.after(d.doc.marks.i?.[x.id]?.[0],now()),M.mark(x)]};d.doc.repertoire=[];};
  erase(a);b.doc.repertoire[0].lines.push(rep(0,[15]).lines[0]);settle(c,[a,b]);equal(a,b);assert.equal(a.doc.repertoire[0].lines.length,4);
  const n=new Device("n");settle(c,[n]);erase(n);settle(c,[n,a,b]);equal(a,b);assert.equal(a.doc.repertoire.length,0);a.doc.repertoire=[rep(1,[11,12])];a.doc.marks.i={};
  a.doc.repertoire=[...a.doc.repertoire,...Array.from({length:25},(_,i)=>rep(100+i,[1000+i]))];b.doc.repertoire=[...b.doc.repertoire,...Array.from({length:25},(_,i)=>rep(200+i,[2000+i]))];settle(c,[a,b]);assert.equal(c.doc.repertoire.length,30);for(const d of [a,b])assert(d.doc.repertoire.length===30);assert(a.doc.repertoire.filter(r=>/^R1\d\d$/.test(r.title)).length===25&&b.doc.repertoire.filter(r=>/^R2\d\d$/.test(r.title)).length===25,"cada aparelho continua com os seus");
});
test("puzzles guardados em curto, mais de mil, nos dois aparelhos",()=>{
  const c=cloud(),a=new Device("a"),b=new Device("b"),name=n=>n.toString(36).padStart(5,"0");for(let i=0;i<1100;i++){a.puzzle(name(i),i%3>0,1);tick(1000);}for(let i=900;i<1500;i++){b.puzzle(name(i),true,-1);tick(1000);}
  settle(c,[a,b]);equal(a,b);assert.equal([...tools.list(a.doc.puzzles)].length,1500);assert.equal(a.doc.puzzles.rating,b.doc.puzzles.rating);
});
test("quinhentas histórias sorteadas, com relógio errado, queda e envio sem receber",()=>{
  for(let seed=1;seed<=500;seed++){
    const r=rng(seed),pick=x=>x[Math.floor(r()*x.length)],c=cloud(),ds=[new Device("a"),new Device("b",r()<.3?-3e10:0),new Device("c",r()<.3?3e10:0)].slice(0,r()<.5?2:3);
    const born=new Set(),gone=new Set(),texts=new Map();let points=0,n=0,puzzles=0,tried=new Set();
    try{
      settle(c,ds);
      for(let step=0;step<40;step++){
        tick(1+Math.floor(r()*1e7));const d=pick(ds),what=r();
        if(what<.18){const p=Math.floor(r()*30)-15;born.add(d.play(p));points+=p;n++;}
        else if(what<.26&&d.doc.games.length){const g=pick(d.doc.games);d.note(M.gameId(g),1+Math.floor(r()*3),"t"+seed+"."+step);}
        else if(what<.32&&d.doc.games.length){const x=M.gameId(pick(d.doc.games));d.drop(x);gone.add(x);}
        else if(what<.46){const nid=id(1+Math.floor(r()*4)),t="n"+seed+"."+step;d.write(nid,t);texts.set(t,nid);}
        else if(what<.5&&d.doc.notebook.length)d.erase(pick(d.doc.notebook).id);
        else if(what<.6){const pid="P"+String(step).padStart(4,"0");d.puzzle(pid,r()<.6,3);puzzles++;tried.add(pid);}
        else if(what<.66)d.choose(pick(["board","pieces","language"]),"v"+step);
        else if(what<.72)d.doc.lessons["guide.l"+Math.floor(r()*3)]={...d.doc.lessons["guide.l"+Math.floor(r()*3)],lastAt:d.now(),at:step};
        else d.sync(c,r()<.15?"answer":r()<.2?"send":undefined);
      }
      settle(c,ds);equal(...ds);
      for(const x of born)if(!gone.has(x))assert(ds[0].game(x),"partida perdida");
      if(n)assert.deepEqual({n:ds[0].doc.chess.n,points:ds[0].doc.chess.me-500},{n,points},"rating");
      assert.equal([...tools.list(ds[0].doc.puzzles)].length,tried.size);
    }catch(error){console.error("história "+seed);throw error;}
  }
});
test("duas mil partidas: tempo",()=>{
  const c=cloud(),a=new Device("a"),b=new Device("b");for(let i=0;i<2000;i++){a.play(0,{mv:Array.from({length:80},(_,k)=>"Nf"+(k%8+1))});tick();}
  settle(c,[a,b]);a.play(1);const t=performance.now();a.merge(plain(c.doc));const ms=performance.now()-t;assert.equal(b.doc.games.length,2000);console.log("2.001 partidas juntadas em "+Math.round(ms)+" ms");assert(ms<1500);
});
// O Android grava o banco na hora e o resto alguns segundos depois: fechado à força, o aparelho abre com um caderno mais velho do que a conta já tem.
test("o aparelho que volta no tempo não troca o novo da conta pelo velho dele",()=>{
  for(let seed=1;seed<=400;seed++){
    const r=rng(seed*7919),pick=n=>Math.floor(r()*n),account=cloud(),a=new Device("a",pick(3)?0:-3e8),b=new Device("b");let text=0;const act=d=>{tick(1000+pick(9e4));const k=pick(6);if(k<2)d.play(pick(21)-10);else if(k===2)d.puzzle("p"+pick(9),pick(2)===1,pick(9)-4);else if(k===3&&d.doc.notebook.length>2)d.erase(d.doc.notebook[pick(d.doc.notebook.length)].id);else if(k===4&&d.doc.games.length)d.note(M.gameId(d.doc.games[pick(d.doc.games.length)]),pick(3),"g"+(++text));else{const n=id(pick(9));if(!d.doc.marks.i?.[n]?.[1])d.write(n,"t"+(++text));}};
    for(let i=0;i<4;i++){act(a);act(b);}settle(account,[a,b]);
    let {games,...old}=plain(a.doc);for(let i=0;i<1+pick(5);i++){act(a);if(pick(3)===0){({games,...old}=plain(a.doc));}}
    a.sync(account);a.sync(account);const good=plain(account.doc);
    // volta: as partidas e o que era conhecido ficam, o resto é de antes; ao abrir, o que há aqui vale como já conhecido
    a.doc={...plain(old),games:a.doc.games};a.seen={...M.join(plain(a.doc),{...plain(a.doc),marks:{},rates:{}},{},{now:now(),device:"a",language:"pt-BR",tools}).seen,a:a.seen.a};
    const after=pick(4);if(after&1)act(b);if(after&2)act(a);settle(account,[a,b]);equal(a,b);
    if(after)continue;
    assert.deepEqual(plain(a.doc.notebook.map(x=>[x.id,x.note])).sort(),good.notebook.map(x=>[x.id,x.note]).sort(),"história "+seed);assert.deepEqual([a.doc.chess.n,a.doc.chess.me],[good.chess.n,good.chess.me],"rating, história "+seed);
  }
});
console.log("PASS account-merge: "+done+" casos");
