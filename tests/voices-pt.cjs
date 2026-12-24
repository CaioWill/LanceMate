// SPDX-License-Identifier: AGPL-3.0-only
// Vozes em português: a lista, o pacote, as amostras e o texto que chega à voz.
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const app=path.join(__dirname,"../app"),{VOICES,PACK,FILES,moves,spelled,pieces,number}=require(app+"/core/voices-pt-core.js");require(app+"/core/packs-list.js");
const same=(got,want)=>assert.equal(got,want);

/* lances em palavras, para qualquer voz */
same(moves("Cf3 ataca, Bxe5+ e Dxf7#"),"cavalo f3 ataca, bispo toma e5, xeque e dama toma f7, xeque-mate");
same(moves("O-O-O+ ou O-O"),"roque grande, xeque ou roque");
same(moves("Cbd2, T1e2, Tad1 e exd5"),"cavalo d2, torre e2, torre d1 e peão toma d5");
same(moves("e8=D+ e dxc1=C#"),"e8 e vira dama, xeque e peão toma c1 e vira cavalo, xeque-mate");
same(moves("vantagem de +1.5 para as brancas"),"vantagem de +1.5 para as brancas","o mais de um número não é xeque");
same(moves("Tudo certo. Dados. Bom."),"Tudo certo. Dados. Bom.");

/* a grafia que a voz do pacote lê certo */
same(spelled("O cavalo em f3 defende a1 e h8."),"O cavalo em éfe três defende á um e agá oito.");
same(spelled("Xeque! Depois, xeque-mate. Procure xeques."),"Cheque! Depois, cheque mate. Procure cheques.");
same(spelled("A captura en passant na coluna e."),"A captura an passã na coluna ê.");
same(spelled("As colunas d e e estão abertas; a coluna h, não."),"As colunas dê e ê estão abertas; a coluna agá, não.");
same(spelled("O peão e a torre"),"O peão e a torre","as palavras e, a não viram casa");
same(spelled("A avaliação passou de 0.5 para -1,25."),"A avaliação passou de zero vírgula cinco para menos um vírgula vinte e cinco.");
same(spelled("Seu rating é 1250, 80% de acerto."),"Seu rating é mil duzentos e cinquenta, oitenta por cento de acerto.");
same(spelled("A diagonal a1-h8 — a maior — é sua…"),"A diagonal á um, agá oito, a maior, é sua.");
same(spelled("O “livro” diz: «jogue»."),"O livro diz: jogue.");
assert(!/[0-9#+=<>{}|\\/]/.test(spelled("1. e4 e5 2. Cf3 #1 <b>x</b> a/b {c} 3+2=5")),"nenhum sinal sobra");
for (const [n,text] of [[0,"zero"],[16,"dezesseis"],[21,"vinte e um"],[100,"cem"],[101,"cento e um"],[999,"novecentos e noventa e nove"],[1000,"mil"],[1100,"mil e cem"],[1200,"mil e duzentos"],[1999,"mil novecentos e noventa e nove"],[2021,"dois mil e vinte e um"],[12000,"doze mil"]]) same(number(n),text);

/* pedaços: o primeiro curto, nenhum texto se perde */
const long="O cavalo alterna a cor da casa a cada salto, e se o seu rei e outra peça valiosa estão em casas da mesma cor, um cavalo adversário por perto pode atacar os dois de uma vez. Sim. Só essa conferência evita boa parte dos garfos. Veja o tabuleiro inteiro antes de jogar!";
const cut=pieces(long);same(cut.join(" "),long);assert(cut[0].length<=80&&cut.every(part=>part.length<=181),cut.map(part=>part.length).join());
assert(!cut.includes("Sim."),"a palavra solta vai com a vizinha");
assert.deepEqual(pieces(" ... !? "),[]);assert.deepEqual(pieces("Boa jogada"),["Boa jogada"]);
const plain="palavra ".repeat(80).trim();same(pieces(plain).join(" "),plain);assert(pieces(plain).slice(1).every(part=>part.length<=180));

/* as dez vozes, o pacote e as amostras */
assert.equal(VOICES.length,10);assert.equal(new Set(VOICES.map(voice=>voice.name)).size,10);assert.deepEqual(["f","m"].map(group=>VOICES.filter(voice=>voice.group===group).length),[5,5]);
assert.deepEqual(VOICES.map(voice=>voice.id),["F1","F2","F3","F4","F5","M1","M2","M3","M4","M5"],"a ordem é a do arquivo voice.bin");
assert.deepEqual(LancePackList[PACK].files.map(file=>file[0]).sort(),[...FILES,"LICENSE.txt","AVISO.txt"].sort(),"o motor, a licença e o aviso, e nada mais");
assert.equal(LancePackList[PACK].site,undefined,"só no app Android");
const messages=fs.readFileSync(app+"/core/i18n.js","utf8");
for (const voice of VOICES) {const size=fs.statSync(path.join(app,voice.sample)).size;assert(size>8000&&size<70000,voice.name+" "+size);assert(messages.includes(JSON.stringify(voice.manner)+":["),"sem tradução: "+voice.manner);}
console.log("Vozes em português: 10, com pacote, licença, amostras, lances em palavras e grafia de fala.");
