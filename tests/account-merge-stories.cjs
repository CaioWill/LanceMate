// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// Histórias ao acaso com três aparelhos, escritas por quem não fez a junção. Ao lado anda um caderno à parte, que anota o que cada pessoa fez
// e o que ela mesma apagou ou trocou sabendo. No fim, o que está nos aparelhos tem de ser o que está nele.
const assert=require("node:assert/strict"),{Device,cloud,settle,equal,tick,plain,id,M,tools,rng}=require("./account-devices.cjs");
const HOUR=36e5,DAY=24*HOUR,STORIES=+process.env.LANCE_STORIES||300;
let kinds={};
for(let story=1;story<=STORIES;story++){
  const next=rng(story*7919),rnd=n=>Math.floor(next()*n),account=cloud(),skews=[0,[0,-400*DAY,60*DAY,-3*HOUR][rnd(4)],[0,20*DAY,-HOUR][rnd(3)]];
  const all=["a","b","c"].map((name,i)=>new Device(name,skews[i])),games=new Map(),texts=new Map(),points={chess:0,puzzles:0};let serial=0,puzzle=0,played=0;
  const say=(what)=>{kinds[what]=(kinds[what]??0)+1;return what;},trace=[];
  try{
    settle(account,all); // na primeira junção vale o rating de quem jogou mais, por regra; daí em diante cada resultado conta uma vez
    for(let step=0;step<90;step++){
      tick(1+rnd(5*HOUR));const d=all[rnd(3)],mine=[...d.doc.games],one=mine[rnd(mine.length)],kind=rnd(100);
      if(kind<18){const p=rnd(17)-8,g=d.play(p);points.chess+=p;played++;games.set(g,{gone:false,touched:false});trace.push(d.name+" joga "+g.slice(0,3));say("partida");}
      else if(kind<25&&one){const g=M.gameId(one);d.drop(g);games.get(g).gone=true;
        for(const [t,x] of texts)if(x.at===g&&Object.values(one.notes??{}).some(n=>String(n).includes(t)))x.gone=true;trace.push(d.name+" apaga partida "+g.slice(0,3));say("partida apagada");}
      else if(kind<37&&one){const g=M.gameId(one),ply=1+rnd(2),t="n"+ ++serial+"!",was=d.game(g).notes?.[ply]??"";
        for(const [k,x] of texts)if(x.at===g&&String(was).includes(k))x.gone=true;d.note(g,ply,t);texts.set(t,{at:g,gone:false});games.get(g).touched=true;trace.push(d.name+" anota "+g.slice(0,3)+"/"+ply+" "+t);say("nota de partida");}
      else if(kind<46){const p=rnd(21)-10;d.puzzle("p"+ ++puzzle,rnd(2)===1,p);points.puzzles+=p;trace.push(d.name+" puzzle");say("puzzle");}
      else if(kind<60){const n=id(1+rnd(6)),t="t"+ ++serial+"!",was=d.doc.notebook.find(x=>x.id===n)?.note??"";for(const [k,x] of texts)if(x.at==="caderno"&&was.includes(k))x.gone=true;d.write(n,t);texts.set(t,{at:"caderno",gone:false});trace.push(d.name+" escreve "+n.slice(-1));say("nota");}
      else if(kind<65){const x=d.doc.notebook[rnd(d.doc.notebook.length)];if(!x)continue;for(const [k,v] of texts)if(v.at==="caderno"&&x.note.includes(k))v.gone=true;d.erase(x.id);trace.push(d.name+" apaga nota");say("nota apagada");}
      else if(kind<70){d.choose("cor",rnd(9));say("ajuste");}
      else{const fall=["","","","answer","send"][rnd(5)];
        if(rnd(12)===0){const got=d.merge(plain(account.doc)),before=d.seen;d.keep(got);
          if(got.moved.games||got.moved.rest.length)d.seen=before; // o que a conta sabe só se anota depois que ela confirma: antes, uma nota juntada aqui sumiria na vez seguinte
          trace.push(d.name+" junta e fecha antes de gravar na conta");say("fecha no meio");}
        else{d.sync(account,fall||undefined);trace.push(d.name+" sincroniza "+fall);say("sincroniza "+(fall||"inteiro"));}}
    }
    const rounds=settle(account,all,12);assert(rounds<=8);equal(...all);
    const have=new Set(all[0].doc.games.map(M.gameId));
    for(const [g,x] of games)if(!x.gone)assert(have.has(g),"uma partida sumiu");else if(!x.touched)assert(!have.has(g),"uma partida apagada voltou");
    assert.equal(all[0].doc.games.length,have.size,"partida repetida");
    const written=JSON.stringify([all[0].doc.games.map(g=>g.notes),all[0].doc.notebook.map(n=>n.note)]);
    for(const [t,x] of texts)if(!x.gone)assert(written.includes(t),"um texto sumiu: "+t+" ("+x.at.slice(0,3)+")");
    assert.equal(all[0].doc.chess?.n??0,played,"número de partidas do rating");if(played)assert.equal(all[0].doc.chess.me,500+points.chess,"rating local");
    assert.equal([...tools.list(all[0].doc.puzzles)].length,puzzle,"puzzle sumiu");if(puzzle)assert.equal(all[0].doc.puzzles.rating,1000+points.puzzles,"rating de puzzles");
    const revision=account.revision;for(const d of all)d.sync(account);assert.equal(account.revision,revision,"sem nada novo, alguém gravou");
    const fresh=new Device("novo");fresh.sync(account);equal(all[0],fresh);assert.equal(account.revision,revision,"o aparelho novo, vazio, mudou a conta");
  }catch(error){console.error("FALHOU na história "+story+", relógios "+skews.map(x=>x/HOUR+"h")+"\n  "+trace.slice(-40).join("; "));throw error;}
}
console.log("ok junção do xadrez: "+STORIES+" histórias com três aparelhos, "+Object.entries(kinds).map(([k,n])=>n+" "+k).join(", "));
