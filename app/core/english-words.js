/* SPDX-License-Identifier: AGPL-3.0-only */
/* O que uma palavra quer dizer NESTA frase. O conteúdo está em raw/english-senses.js, escrito à mão; aqui só se escolhe.
   Ordem: a expressão inteira (get home), o sentido escrito para a palavra, e o dicionário. Quem prova o sentido é a própria frase:
   as palavras em volta, ou a tradução do curso. Sem prova, sure fica falso e a tela mostra os sentidos sem apontar um. */
(function(root){
"use strict";
const T=root.EnglishTutor||(typeof require==="function"&&require("./english-tutor.js"));
const low=t=>t.toLowerCase().replace(/’/g,"'");
/* a frase em pedaços: palavra {w} ou o que fica entre elas {x} */
const split=t=>[...t.replace(/_/g,"").matchAll(/([\p{L}\d]+(?:[’'-][\p{L}\d]+)*)|([^\p{L}\d]+)/gu)].map(m=>m[1]?{w:m[1],i:m.index}:{x:m[2]});
const padded=t=>` ${low(t||"").replace(/[^\p{L}\d-]+/gu," ").trim()} `;
/* ---------- português: a tradução da frase traz esta ideia? ---------- */
const SMALL=new Set("a o as os de do da em um uma com para por que se no na ao não ou e ter ser estar ficar alguém algo".split(" "));
const cut=x=>{const b=x.replace(/-se$|-feiras?$/,"");return b.length>3?b.replace(/(?:[aei]r|ão|[oa]|e|m|l)$/,"").replace(b.length>5?/(?:gu|qu|[cçgjqzs])$/:/$^/,""):b;};
/* plural de volta ao singular: azuis, jovens, meses, lições */
const lone=z=>z.replace(/-feiras?$/,"").replace(/ns$/,"m").replace(/[õã]es$/,"ão").replace(/eses$/,"ês").replace(/([íá])ceis$/,"$1cil").replace(/([aeou])is$/,"$1l").replace(/éis$/,"el");
/* verbos do português que mudam por dentro e que o corretor não junta */
const TURN=[[/^escrit/,"escrever"],[/^descrit/,"descrever"],[/^impress/,"imprimir"],[/^ode[ij]/,"odiar"],[/^(?:dói|doem|doa)$/,"doer"],[/^(?:põe|pus|pôs|post[oa]s?|ponh.*|puser.*|pondo|punha.*)$/,"pôr"],[/^abert/,"abrir"],[/^cobert/,"cobrir"],[/^reún/,"reunir"],[/^expôs|^expo/,"expor"],[/^(?:segu|sig)/,"seguir"],[/^(?:mant[eéêi])/,"manter"],[/^(?:rem|co)?constr/,"construir"],[/^(?:fog|fug)/,"fugir"],[/^supo|^supus/,"supor"],[/^pres[oa]s?$/,"prender"],[/^desc[oaeiu]b/,"descobrir"],[/^sug[ei]r/,"sugerir"],[/^prefer|^prefir/,"preferir"],[/^menti|^mint/,"mentir"],[/^diri[gj]/,"dirigir"],[/^ri(?:r|ndo|u|o|em|mos|a|am)?$/,"rir"],[/^saib/,"saber"],[/^lid[oa]s?$/,"ler"],[/^engul/,"engolir"],[/^me[çd]/,"medir"],[/^(?:dad[oa]s?|dê|deem|dess\S*)$/,"dar"],[/^rep[ei]t/,"repetir"],[/^destr[oóu]/,"destruir"],[/^pro[ií]b/,"proibir"],[/^vist/,"vestir"]];
const ENDING=/^(?:[oaei]s?|[ae]m|[eio]u|ei|iam?|avam?|[aei]ndo|[ai]d[oa]s?|[aei]ssem?|[aei]rem|[aei]riam?|[aei]r|[aei]mos|[aei]ram|[aei]r[áã]o?)$/;
function says(idea,pt){
  if(idea[0]==="!")return pt.includes(` ${idea.slice(1)} `); /* só esta forma: direita não prova direito */
  const k=low(idea).split(/[^\p{L}-]+/u).filter(Boolean),w=(k.find(x=>!SMALL.has(x))||k[0]||"").replace(/-se$|-feira$/,"");if(!w)return false;
  const mine=T.roots(w)[0],st=cut(w),verb=/[aeiô]r$/.test(w);
  return pt.trim().split(" ").some(y=>{const z=lone(y);
    return z===w||w.length>3&&(z==="d"+w||z==="n"+w)||mine?.[0]==="@"&&T.roots(z)[0]===mine||TURN.some(([re,v])=>v===w&&re.test(y))||
      st.length>2&&(y.startsWith(st)||z.startsWith(st))&&!(st.length<4&&y.length>st.length+7)||verb&&st.length===2&&y.startsWith(st)&&ENDING.test(y.slice(2));});
}
/* bom/boa/boas: a mesma ideia em outra forma. Mostra a primeira */
const ideas=pt=>pt.split(";").flatMap(g=>g.replace(/\([^)]*\)/g,"").split(",")).map(x=>x.trim()).filter(Boolean),name=x=>x.split("/")[0].replace("!","");
/* ---------- inglês: a forma de dicionário ---------- */
const ENDS=[[/'s$/,""],[/ies$/,"y"],[/ied$/,"y"],[/ier$/,"y"],[/iest$/,"y"],[/ily$/,"y"],[/s$/,""],[/es$/,""],[/(.)\1(?:ed|ing|er|est)$/,"$1"],[/(?:ed|ing|er|est)$/,""],[/(?:ed|ing|er|est)$/,"e"],[/ly$/,""]];
const NOT_BASE=/^(his|this|is|was|has|does|its|us|yes|bus|gas|news|class|glass|less|unless|always|perhaps|series|even|ever|never|over|under|other|after|very|only|early|family|her|per|red|bed|need|feed|speed|king|ring|sing|bring|spring|string|thing|nothing|something|anything|everything|during|morning|evening|building|wedding|meeting|feeling|interest|forest|best|rest|test|west|guest|honest|number|summer|winter|water|dinner|paper|letter|sister|brother|mother|father|daughter|weather|corner|finger|shower|flower|power|answer|offer|order|matter|butter|river|cover|enter|remember|november|december|september|october)$/;
function base(w,has){
  if(has(w))return w;
  const f=T.form(w);if(f&&has(f.b))return f.b;
  if(!NOT_BASE.test(w))for(const [re,to] of ENDS){const b=w.replace(re,to);if(b!==w&&has(b))return b;}
  return "";
}
const BE=/^(?:be|am|is|are|was|were|been|being)$/;
/* ---------- a escolha ---------- */
function make({senses,words}){
  const {PAIRS,ROWS,MORE,WHY}=senses;
  const known=w=>Boolean(ROWS[w]||MORE[w]||senses.WORDS[w]||words(w));
  const is=(w,p)=>w===p||p==="be"&&BE.test(w)||T.form(w)?.b===p||T.kinds(w).some(f=>f.b===p),kind=(w,...k)=>T.kinds(w||"").some(f=>k.includes(f.t));
  const HOW={kind,is,verbs:"want need like try hope plan decide learn forget remember start begin agree refuse offer promise seem tend expect threaten claim manage pretend afford love hate prefer attempt help ask tell advise persuade convince encourage warn remind invite".split(" ")};
  const starts={};PAIRS.forEach((p,i)=>{for(const f of p[0].split(" ")[0].split("/"))(starts[f]=starts[f]||[]).push(i);});
  /* um pedaço do molde: palavra (em qualquer forma do verbo), a/b, V verbo na forma de dicionário, G -ing, P particípio, N qualquer outra coisa */
  const fits=(w,p)=>p==="V"?kind(w,"base")||w==="be":p==="G"?/ing$/.test(w)&&w.length>4:p==="P"?kind(w,"pp")||/ed$/.test(w):p==="N"?!kind(w,"base"):p.split("/").some(x=>x[0]==="="?w===x.slice(1):is(w,x));
  /* o molde a partir da palavra i: devolve as posições, ou null. ~ é o que fica no meio (turn it down), até quatro palavras da mesma oração */
  function along(tk,i,parts){
    const at=[i];let j=i;
    for(let k=1;k<parts.length;k++){
      if(parts[k]==="~"){k++;let n=0;while(true){j++;if(j>=tk.length||n>4||/[,;:.?!]/.test(tk[j].x))return null;if(fits(tk[j].w,parts[k]))break;n++;}}
      else{j++;if(j>=tk.length||/[;:.?!]/.test(tk[j].x)||/,/.test(tk[j].x)&&!parts[k-1].endsWith(",")||!fits(tk[j].w,parts[k].replace(",","")))return null;}
      if(!/^[VGPN]$/.test(parts[k]))at.push(j);
    }
    return at;
  }
  /* "put the poster on the wall" não é "put on", vestir: com algo no meio, a palavrinha tem de fechar a ideia */
  const loose=(tk,at)=>{const z=at.at(-1),n=tk[z+1];return z-at.at(-2)>1&&/^(on|off|up|down|out|in|over|away|back)$/.test(tk[z].w)&&Boolean(n)&&!/[,;:.?!]/.test(n.x)&&/^(the|a|an|my|your|his|her|its|our|their|this|that|these|those|it|him|them|me|us|you|\p{L}+s)$/u.test(n.w);};
  function pairAt(tk,i,pt){
    let best=null;
    for(let s=Math.max(0,i-9);s<=i;s++){
      const w=tk[s].w,l=new Set([...(starts[w]||[]),...(starts["="+w]||[]),...T.kinds(w).flatMap(f=>starts[f.b]||[]),...(BE.test(w)?starts.be||[]:[])]);
      for(const n of l){const p=PAIRS[n],at=along(tk,s,p[0].split(" "));if(!at||!at.includes(i)||p[3]&&!p[3].test(pt)||p[4]&&!p[4](tk,at)||loose(tk,at))continue;
        if(!best||at.length>best.at.length||at.length===best.at.length&&n<best.n)best={n,p,at};}
    }
    return best;
  }
  /* as palavras da frase, cada uma com o que veio antes dela (x: espaço ou pontuação) e onde começa (i) */
  const tokens=en=>{const out=[];let x="";for(const c of split(en)){if(c.x!==undefined){x+=c.x;continue;}out.push({w:low(c.w),raw:c.w,x,i:c.i});x="";}out.end=x;return out;};
  /* a expressão como vai para o cartão: "turned it down" é "turn down" */
  const dict=(p,at,tk)=>{let k=0;return p.split(" ").filter(x=>!/^([VGPN]|~)$/.test(x)).map(x=>{const w=tk[at[k++]].w,f=x.replace(",","").split("/").find(y=>fits(w,y));return f[0]==="="?w:f;}).join(" ");};
  /* o sentido da palavra n (contando só palavras) da frase. {en, base, pt, why, sure, at, key, more:[{pt,key}]}; key acha as frases de exemplo */
  function at(s,n){
    const tk=tokens(s.model),me=tk[n];if(!me)return null;
    const pt=padded(s.pt),pair=pairAt(tk,n,pt),w=me.w,one=[n];
    if(pair)return {en:pair.at.map(i=>tk[i].raw).join(" "),base:dict(pair.p[0],pair.at,tk),id:pair.p[0],key:pair.p[0]+"|"+pair.p[1],pt:pair.p[1],why:pair.p[2]||"",sure:true,at:pair.at,more:[],pair:true};
    const E=` ${tk.map((t,i)=>`${(t.x.match(/[,;:.?!]/g)||[]).join(" ")} ${i===n?`«${t.w}»`:t.w}`).join(" ").replace(/ +/g," ").trim()} ${(tk.end||"").trim()} `.replace(/ +/g," ");
    const b=base(w,known),v=T.form(w)?.b,key=ROWS[w]||MORE[w]?w:ROWS[v]||MORE[v]?v:b;
    if(!b&&!key)return {en:me.raw,pt:"",why:"",sure:false,at:one,more:[],name:/^\p{Lu}/u.test(me.raw)};
    const bare=w.replace(/'s$/,""),forma=w!==key&&(/'s$/.test(w)&&bare===key?"O *’s* mostra o dono ou é *is*.":verb(w,key));
    const out=(pick,all)=>({en:me.raw,base:key,pt:pick?pick[0]:all.map(r=>r[0]).join("; "),why:[pick?.[1]||"",forma].filter(Boolean).join(" "),sure:Boolean(pick),at:one,key:pick?key+"|"+pick[0]:"",
      more:pick||all.length>1?all.filter(r=>r[0]!==pick?.[0]).map(r=>({pt:r[0],key:key+"|"+r[0]})):[]});
    const rows=ROWS[key];
    if(rows){
      for(const r of rows){if(!r[2]&&!r[3])continue;const e=!r[2]||(typeof r[2]==="function"?r[2](tk,n,HOW):r[2].test(E));if(e&&(!r[3]||(typeof r[3]==="function"?r[3](pt,tk,n):r[3].test(pt)))){return out([r[0],(r[1]||"").replace("%",typeof e==="string"?e:"")],uniq(rows));}}
      return out(null,uniq(rows));
    }
    const g=MORE[key]||senses.WORDS[key]||words(key);
    if(/^(nome de|sobrenome|cidade do)/.test(g))return {...out([g],[[g]]),name:true};
    const l=ideas(g).map(name),said=ideas(g).filter(x=>x.split("/").some(y=>says(y,pt))).map(name),why=x=>WHY[key+"|"+x]||"",all=l.map(x=>[x,why(x)]);
    if(said.length)return out([said.length>1?part(said,tk,n,pt):said[0]].map(x=>[x,why(x)])[0],all);
    return {...out(null,[[l.join(", ")]]),more:[]};
  }
  const uniq=rows=>{const seen=new Set();return rows.filter(r=>!seen.has(r[0])&&seen.add(r[0]));};
  /* "trabalho, trabalhar", "fechado, fechar": as duas ideias têm a mesma raiz. Decide a forma que está na tradução e, no empate, o lugar da palavra na frase */
  const DET=/^(a|an|the|my|your|his|her|its|our|their|this|that|these|those|some|any|no|every|each|another|of|with|for|from|after|before|without|at|in|on|by|about|good|bad|new|first|last|more|much|many|hard|heavy|strong|thin|thick|deep|annual|urgent)$/;
  function part(l,tk,n,pt){
    const w=tk[n].w,p=tk[n-1]?.w||"";
    const v=l.find(x=>/[aeiô]r(-se)?\b/.test(x)),noun=l.find(x=>x!==v&&!/[aeiô]r(-se)?$/.test(x));if(!v||!noun)return l[0];
    const root=x=>x.replace(/(?:[oae]s?|m|ns)$/,""),same=pt.trim().split(" ").some(z=>root(lone(z))===root(noun.split(" ").at(-1)));
    if(!same)return v;
    if(kind(w,"past","pp","ing")&&!kind(w,"base")&&!/[ai]d[oa]$/.test(noun)||/(ed|ing)$/.test(w)&&kind(w,"past","pp","ing")&&!/[ai]do$/.test(noun))return v;
    if(root(noun)!==v.replace(/[aeiô]r(-se)?$/,""))return noun;
    if(/[ai]do$|[aei]ndo$/.test(noun))return noun;
    let k=n-1;while(/^(not|very|too|so|already|still|all|really|quite|yet)$/.test(tk[k]?.w||""))k--;
    if(/^(lunch|dinner)$/.test(w)||BE.test(tk[k]?.w||"")||/^(stay|stays|stayed|keep|keeps|kept|feel|feels|felt|look|looks|looked|seem|seems|seemed)$/.test(tk[k]?.w||""))return noun;
    if(p==="to")return w==="work"&&/^(go|goes|going|went|gone|walks?|walked|drives?|drove|gets?|got|back|way|come|came|ran|runs?)$/.test(tk[n-2]?.w||"")?noun:v;
    return DET.test(p)?noun:v;
  }
  const verb=(w,b)=>{const f=T.kinds(w).find(f=>f.b===b);const t=f?.t;return t==="past"?`*${T.cap(w)}* é o passado de *${b}*.`:t==="pp"?`*${T.cap(w)}* é uma forma de *${b}*.`:t==="ing"&&w!==b?`*${T.cap(w)}* é *${b}* com *-ing*.`:!t&&w!==b&&/[^e]er$/.test(w)?`*${T.cap(w)}* é *${b}* para comparar.`:!t&&/est$/.test(w)&&w!==b?`*${T.cap(w)}* é *${b}* no ponto mais alto.`:"";};
  return {at,tokens,known:w=>Boolean(base(low(w),known))};
}
root.EnglishWords={make,split,says,padded};
if(typeof module!=="undefined")module.exports=root.EnglishWords;
})(typeof window!=="undefined"?window:globalThis);
