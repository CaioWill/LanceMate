/* SPDX-License-Identifier: AGPL-3.0-only */
/* Fim da ligação: uma frase da pessoa, dita de um jeito melhor. Só erros que o brasileiro comete e que têm um conserto certo.
   Na dúvida, não mostra nada: corrigir quem falou certo é pior do que não corrigir. */
(function(root){
"use strict";
const PASSADO={eated:"ate",goed:"went",buyed:"bought",catched:"caught",drinked:"drank",drived:"drove",falled:"fell",feeled:"felt",finded:"found",forgeted:"forgot",getted:"got",gived:"gave",haved:"had",knowed:"knew",leaved:"left",losed:"lost",maked:"made",meeted:"met",payed:"paid",runned:"ran",sayed:"said",seed:"saw",selled:"sold",sended:"sent",singed:"sang",sitted:"sat",sleeped:"slept",speaked:"spoke",spended:"spent",swimmed:"swam",taked:"took",teached:"taught",telled:"told",thinked:"thought",waked:"woke",weared:"wore",winned:"won",writed:"wrote",breaked:"broke",bringed:"brought",comed:"came",doed:"did"};
const BASE={went:"go",ate:"eat",bought:"buy",saw:"see",had:"have",did:"do",came:"come",took:"take",got:"get",made:"make",slept:"sleep",worked:"work",studied:"study",played:"play",liked:"like",watched:"watch",knew:"know",drank:"drink",wanted:"want"};
const TERCEIRA={have:"has",go:"goes",do:"does",study:"studies",watch:"watches",teach:"teaches",wash:"washes",cry:"cries",like:"likes",love:"loves",work:"works",live:"lives",play:"plays",eat:"eats",cook:"cooks",sleep:"sleeps",want:"wants",need:"needs",drink:"drinks",sing:"sings",know:"knows",speak:"speaks",run:"runs",sell:"sells",make:"makes",say:"says",think:"thinks",walk:"walks",help:"helps",arrive:"arrives",wake:"wakes",hate:"hates",talk:"talks"};
const V=Object.keys(TERCEIRA).join("|"),POUCO="(?:(?:really|always|never|only|also|usually|often|sometimes) )?";
/* [padrão, conserto, explicação] : a parte entre as marcas ¦ é a que fica destacada */
const L=[
 [/\bmy (mother|father|mom|dad|brother|sister|son|daughter|wife|husband|boss|teacher|friend|grandmother|grandfather) (he|she) /,m=>`¦my ${m[1]}¦ `,"Já disse quem é, então não repete he ou she."],
 [new RegExp(`\\b(${Object.keys(PASSADO).join("|")})\\b`),m=>`¦${PASSADO[m[1]]}¦`,"Esse verbo muda inteiro no passado."],
 [/\bi (?:have|has) (\d{1,2}|[a-z]+(?:[ -][a-z]+)?) years(?: old$|$)/,m=>/^(two|three|four|five|six|many|some|few|a few|more|worked|been)$/.test(m[1])?null:`I ¦am¦ ${m[1]} years old`,"Para a idade, o inglês usa am, e não have."],
 [/\b(i|you|we|they) no (like|want|have|know|need|eat|drink|work|live|speak|understand|go|play|sleep|cook|study)\b/,m=>`${I(m[1])} ¦don't¦ ${m[2]}`,"Para negar, usa-se don't antes do verbo."],
 [/\b(he|she|it) no (like|want|have|know|need|eat|drink|work|live|speak|go|play|sleep|cook|study)\b/,m=>`${m[1]} ¦doesn't¦ ${m[2]}`,"Com he e she, para negar, usa-se doesn't."],
 [new RegExp(`\\b(he|she) don'?t (${V})\\b`),m=>`${m[1]} ¦doesn't¦ ${m[2]}`,"Com he e she, usa-se doesn't."],
 [new RegExp(`\\bdidn'?t (${Object.keys(BASE).join("|")})\\b`),m=>`didn't ¦${BASE[m[1]]}¦`,"O didn't já mostra o passado, então o verbo fica normal."],
 [new RegExp(`(^|\\b(?:but|because|so|when|today|now) )(he|she) (${POUCO})(${V})\\b(?! (?:to )?me\\b)`),m=>`${m[1]}${m[2]} ${m[3]}¦${TERCEIRA[m[4]]}¦`,"Com he e she, o verbo ganha s."],
 [new RegExp(`(?<!\\b(?:did|does|do|can|will|would|could|should|may|might|must|let|make|made|makes|help|helped|see|saw|watch|watched|hear|heard|and|with|to|for|of|than|like) )\\bmy (mother|father|mom|dad|brother|sister|son|daughter|wife|husband|boss|teacher|grandmother|grandfather|best friend|friend) (${POUCO})(${V})\\b`),m=>`my ${m[1]} ${m[2]}¦${TERCEIRA[m[3]]}¦`,"Quando é uma pessoa só, o verbo ganha s."],
 [/\bpeople (is|was|has|likes|goes|works|eats|lives|wants|thinks|talks)\b/,m=>`people ¦${({is:"are",was:"were",has:"have",likes:"like",goes:"go",works:"work",eats:"eat",lives:"live",wants:"want",thinks:"think",talks:"talk"})[m[1]]}¦`,"People vale por eles, no plural."],
 [/\b(go|goes|went|going) to (beach|gym|supermarket|cinema|doctor|bathroom|park)\b/,m=>`${m[1]} to ¦the¦ ${m[2]}`,"Falta the antes do lugar."],
 [/\b(we|they|you) was\b/,m=>`${m[1]} ¦were¦`,"Com we, they e you, o passado é were."],
 [/\bi (?:am|'m) agree\b/,()=>"I ¦agree¦","Agree já é o verbo, sem am."],
 [/\b(like|likes) of (?!all\b|course\b|the (?:two|three))/,m=>`${m[1]}¦ ¦`,"Depois de like não vai of.","like of"],
 [/\bdepends? of\b/,m=>`${m[0].split(" ")[0]} ¦on¦`,"Em inglês é depend on."],
 [/\bmarried with\b/,()=>"married ¦to¦","Em inglês é married to."],
 [/\b(listen|listens|listened|listening) (music|songs?|podcasts?|the radio|rock|samba|rap)\b/,m=>`${m[1]} ¦to¦ ${m[2]}`,"Listen pede to."],
 [/\b(go|goes|went|going) (beach|gym|school church|supermarket|cinema|doctor)\b/,m=>`${m[1]} ¦to the¦ ${m[2]}`,"Falta to the antes do lugar."],
 [/\b(go|goes|went|going|arrived?|came|come) to home\b/,m=>`${m[1]} ¦home¦`,"Home vai sem to."],
 [/\bwant (go|eat|buy|learn|travel|speak|sleep|play|work|live|study|visit|be|have|see|make|cook|drink)\b/,m=>`want ¦to¦ ${m[1]}`,"Depois de want vai to."],
 [/\bmore (big|small|cheap|old|young|fast|slow|tall|easy|hot|cold|happy|strong|nice)(?= than\b|$)/,m=>`¦${({big:"bigger",small:"smaller",cheap:"cheaper",old:"older",young:"younger",fast:"faster",slow:"slower",tall:"taller",easy:"easier",hot:"hotter",cold:"colder",happy:"happier",strong:"stronger",nice:"nicer"})[m[1]]}¦`,"Palavra curta ganha er, sem more."],
 [/\bmore (better|worse|bigger|smaller|easier|faster|older|cheaper)\b/,m=>`¦${m[1]}¦`,"Essa palavra já quer dizer mais."],
 [/^(is|was) (very |so |really |too )?(good|bad|hot|cold|beautiful|difficult|easy|fun|funny|boring|big|small|nice|great|delicious|raining|sunny|late|expensive|cheap)$/,m=>`¦it¦ ${m[1]} ${m[2]||""}${m[3]}`,"Em inglês a frase precisa de it."],
 [/\bhave (a |one |two |many |some )(good |nice |big )?(\w+ )(in|near) (my|the) (city|street|house|neighborhood)\b/,()=>null,""],
 [/\b(two|three|four|five|six|many) (childs|childrens|mans|womans|persons|peoples|foots)\b/,m=>`${m[1]} ¦${({childs:"children",childrens:"children",mans:"men",womans:"women",persons:"people",peoples:"people",foots:"feet"})[m[2]]}¦`,"Esse plural é diferente."],
 [/\bi (am|'m) (work|live|study|play|sleep|cook|eat|drink|watch|learn) /,m=>`I ¦am ${({work:"working",live:"living",study:"studying",play:"playing",sleep:"sleeping",cook:"cooking",eat:"eating",drink:"drinking",watch:"watching",learn:"learning"})[m[2]]}¦ `,"Para o que acontece agora, o verbo ganha ing."],
 [/\bmake (?:a )?party\b/,()=>"¦have a party¦","Em inglês é have a party."],
 [/\byesterday (i|we) (go|eat|buy|see|watch|play|work|study|cook|sleep|drink|make|take)\b/,m=>`yesterday ${I(m[1])} ¦${({go:"went",eat:"ate",buy:"bought",see:"saw",watch:"watched",play:"played",work:"worked",study:"studied",cook:"cooked",sleep:"slept",drink:"drank",make:"made",take:"took"})[m[2]]}¦`,"Yesterday pede o passado."],
 [/^(i|we) (go|eat|buy|see|watch|play|work|study|cook|sleep|drink|make|take) (.*\b(?:yesterday|last (?:week|night|month|weekend|year)))$/,m=>`${I(m[1])} ¦${({go:"went",eat:"ate",buy:"bought",see:"saw",watch:"watched",play:"played",work:"worked",study:"studied",cook:"cooked",sleep:"slept",drink:"drank",make:"made",take:"took"})[m[2]]}¦ ${m[3]}`,"Já aconteceu, então vai no passado."]
];
function I(x){return x==="i"?"I":x;}
const limpa=t=>String(t||"").toLowerCase().replace(/[’`]/g,"'").replace(/\b(do|does|did|is|are|was|ca|wo|have|has)nt\b/g,"$1n't").replace(/[.!?,;]+/g," ").replace(/\s+/g," ").trim();
const bonita=t=>{t=t.replace(/\bi\b/g,"I").replace(/\s+/g," ").trim();return t.replace(/^(¦?)([a-z])/,(_,a,b)=>a+b.toUpperCase())+".";};
/* uma fala: devolve {antes, depois, marca, porque} ou null. Dois erros na mesma frase: conserta os dois e explica o primeiro. */
function uma(fala){
 let t=limpa(fala);const n=t.split(" ").length;if(n<3||n>11)return null;
 const antes=bonita(t);let porque="",marca="",k=0;
 for(let volta=0;volta<4;volta++){let mudou=false;
  for(const [r,f,p] of L){const m=t.match(r);if(!m)continue;const x=f(m);if(!x)continue;const novo=(t.slice(0,m.index)+x.replace(/¦/g,"")+t.slice(m.index+m[0].length)).replace(/\s+/g," ").trim();
   if(limpa(novo)===t)continue;if(!porque){porque=p;marca=((x.match(/¦([^¦]*)¦/)||[])[1]||"").trim();}t=limpa(novo);mudou=true;k++;break;}
  if(!mudou)break;}
 if(!k||k>3)return null;
 if(/\b(of happy|dont|cant|because of i|that i that)\b/.test(t))return null;
 return {antes,depois:bonita(t),marca,porque};
}
/* a conversa toda: a melhor frase para mostrar. Só o que o ouvido entendeu bem (conf >= 0,75). */
function escolhe(falas,max=1){
 const l=[];for(const x of falas){const f=typeof x==="string"?{texto:x,conf:1}:x;if((f.conf??1)<.75)continue;for(const p of String(f.texto).split(/[.!?]+/)){const r=uma(p);if(r&&!l.some(y=>y.porque===r.porque))l.push(r);}}
 return l.sort((a,b)=>a.antes.length-b.antes.length).slice(0,max);
}
root.MelhorChamada={uma,escolhe};
if(typeof module!=="undefined")module.exports=root.MelhorChamada;
})(typeof window!=="undefined"?window:globalThis);
