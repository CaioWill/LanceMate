/* SPDX-License-Identifier: AGPL-3.0-only */
/* Telas do curso de inglês. Sem nomes globais, fora window.lanceNativeBack, lanceUpdateSafe e lanceVoiceReady, que o Android chama. */
(function(){
"use strict";
const Q=window.EnglishPlan,T=window.EnglishTutor,X=window.EnglishStore,ART=window.EnglishArt,B=window.EnglishPoints,IDX=window.EnglishIndex,P=B.P,K=window.EnglishSkills.K,MW=window.EnglishMore;
let D=X.load(),ALL=[],BY={};
let voice=null,draft="",sheet="",busy=false,failed="",unsaved=false;
let view=null;                               // tela cheia que não é sessão: teoria, cartão aberto; "menu" = sessão pausada
/* O topo, o menu, "Mais" e as Configurações são do app (app-shell.js e index.html). Daqui saem só as telas do curso. */
const SHELL=window.frameElement?.id==="englishFrame"?window.parent.LanceShell:null;
const now=X.now,$=q=>document.querySelector(q);
let frozen=false;   // o app está trocando os dados guardados: o que está na memória já não vale
/* No meio de uma lição a conta espera: quem sincroniza é chamado quando ela acaba, ou quando a pessoa sai do app. */
const save=()=>{if(!frozen){unsaved=!X.save();if(!D.ses||D.ses.st==="end"||view?.k==="menu")SHELL?.changed?.();}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const FULL='<p class="en-alert" id="enFull" role="alert">O aparelho está sem espaço, e o progresso novo não foi guardado. Libere espaço e tente de novo.</p>';
const md=s=>esc(s).replace(/(\p{L})(?:'|&#39;)(?=\p{L})/gu,"$1’").replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/\*([^*]+)\*/g,(m,t)=>`<i lang="en"${t[0]==="-"&&t.length<6?' style="white-space:nowrap"':""}>${t}</i>`);
const pl=(n,a,b)=>n+" "+(n===1?a:b);
const IC={note:'<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>',sound:'<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18.300 6.200a8.200 8.200 0 0 1 0 11.600"/>',mute:'<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>',phone:'<path d="M6.500 3.500h3l1.600 4.300-2 1.600a12 12 0 0 0 5.500 5.500l1.600-2 4.300 1.600v3a2 2 0 0 1-2.200 2A16.500 16.500 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200z"/>',loop:'<path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v5h5"/>',play:'<path d="M8 5l11 7-11 7z"/>',pause:'<path d="M8 5v14M16 5v14"/>',learn:'<path d="M2 9l10-5 10 5-10 5zM6 11.500V17c3 2.600 9 2.600 12 0v-5.500M22 9v6"/>',cards:'<rect x="3" y="7" width="13" height="14" rx="2.500"/><path d="M8 3.500h10.500A2.500 2.500 0 0 1 21 6v11"/>',tutor:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',more:'<path d="M4 9h16M4 15h10"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',down:'<path d="M6 9l6 6 6-6"/>',go:'<path d="M9 5l7 7-7 7"/>',check:'<path d="M5 13l4 4L19 7"/>',book:'<path d="M3 5c4-2 7-1 9 1 2-2 5-3 9-1v14c-4-2-7-1-9 1-2-2-5-3-9-1zM12 6v14"/>',pen:'<path d="M4 20l1-5L16 4l4 4L9 19z"/>',tiles:'<rect x="3" y="4" width="8" height="6" rx="1.500"/><rect x="14" y="4" width="7" height="6" rx="1.500"/><rect x="3" y="14" width="6" height="6" rx="1.500"/><rect x="12" y="14" width="9" height="6" rx="1.500"/>',page:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/>',slow:'<path d="M3 17h15a3 3 0 0 0 3-3v-2h-3a6 6 0 0 0-12 0v5M8 17v3M15 17v3"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',stop:'<rect x="7" y="7" width="10" height="10" rx="2"/>',ear:'<path d="M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.500 1.500M17.500 17.500 19 19M5 19l1.500-1.500M17.500 6.500 19 5"/>',redo:'<path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v4.500h4.500"/>',eyes:'<path d="M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',bulb:'<path d="M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0c-1 1-1 2-1 2H9s0-1-1-2z"/>',ask:'<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.8.400-1 .9-1 1.700M12 17v.1"/>',flag:'<circle cx="12" cy="12" r="9"/><path d="M12 7.500v5M12 16.500v.1"/>',moon:'<path d="M21 13A9 9 0 0 1 11 3 9 9 0 1 0 21 13z"/>'};
const ic=n=>`<svg class="en-ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

/* ---------- unidades: o arquivo de cada uma só entra quando ela abre ---------- */
const unitOf=wid=>MW.setOf(wid)||IDX.find(u=>u.words.includes(wid))?.id,ofPhrase=id=>/^[cm]?\d+\./.test(id||"")?id.split(".")[0]:"";
/* o número que aparece é a posição no curso inteiro, de 1 em diante; o id (c1 a c12, 1 em diante) não muda */
const easyU=id=>String(id)[0]==="c",uNum=u=>IDX.indexOf(IDX.find(x=>x.id===u.id))+1,uName=u=>"Unidade "+uNum(u),stage=id=>easyU(id)?0:+id<=22?1:+id<=34?2:3,level=e=>IDX.filter(u=>stage(u.id)===e),easyS=s=>s.lv==="c"||easyU(s.unit||"");
const loaded=id=>B.units.some(u=>u.id===id)||MW.loaded(id),exists=id=>IDX.some(u=>u.id===id)||MW.has(id),jobs={};
if(!IDX.some(u=>u.id===D.unit))D.unit="1";
function wire(){for(const s of window.EnglishPractice)s.w=Q.words(s.id);ALL=[...B.units.flatMap(B.sentences),...B.R,...MW.sentences(),...window.EnglishPractice];BY=Object.fromEntries(ALL.map(s=>[s.id,s]));T.setup([...B.words,...MW.words()],ALL,window.EnglishGloss);}
/* inOrder: roda na ordem pedida, mesmo que o segundo arquivo chegue antes (os desenhos de uma série usam peças da outra) */
const script=(src,inOrder)=>jobs[src]=jobs[src]||new Promise((ok,no)=>{
  const s=document.createElement("script");s.src=src;if(inOrder)s.async=false;
  s.onload=()=>ok();s.onerror=()=>{delete jobs[src];s.remove();no(new Error(src));};document.head.append(s);
});
/* frases e desenhos da unidade, só quando ela abre; "x" são as palavras que o aluno tirou das histórias */
const load=id=>MW.has(id)?MW.loaded(id)?Promise.resolve():Promise.all([script(MW.file(id)),MW.art(id)&&script(MW.art(id)).catch(()=>{})]).then(wire):!id||id==="x"||loaded(id)&&ART.has(IDX.find(u=>u.id===id).words[0])&&ART.has(IDX.find(u=>u.id===id).words[24])?Promise.resolve():Promise.all([script(`english-lesson-${id}.js`),script(`english-art-${id}.js`)]).then(wire);
const loadAll=ids=>Promise.all([...new Set(ids.filter(Boolean))].map(load));
/* voltar a uma lição guardada: quem toca antes de as palavras dela chegarem espera por elas, em vez de ver um cartão vazio */
const resume=Z=>{const late=Z.items.map(itemUnit).filter(id=>id&&id!=="x"&&!(MW.has(id)?MW.loaded(id):loaded(id)));if(!late.length){view=null;return;}return loadAll(late).then(()=>{view=null;});};
const itemUnit=x=>x.k==="card"?unitOf(x.id):x.k==="story"?x.u:ofPhrase(x.id);
/* o que os erros e os cartões de hoje precisam ter carregado */
const unitsOf=p=>[ofPhrase(D.M.pts[p]?.ev[0]?.id),isW(p)?unitOf(p.slice(2)):K[p]?.u];
const dueUnits=()=>[...T.due(D.M,now()).slice(0,8).flatMap(unitsOf),...T.owed(D.M,now()).slice(0,6).map(ofPhrase),...X.dueCards(IDS()).slice(0,12).map(unitOf)];
const extras=()=>Object.keys(D.extra).filter(id=>!X.card(id).off),mores=()=>Object.keys(D.cards).filter(id=>!X.card(id).off&&MW.has(MW.setOf(id))),IDS=()=>[...IDX.flatMap(u=>u.words),...extras(),...mores()],L=()=>B.units.find(u=>u.id===D.unit),words=()=>IDX.find(u=>u.id===D.unit).words;
/* palavra do curso, ou palavra que o aluno mandou de uma história: sem desenho, com a frase no lugar */
const own=id=>{const x=D.extra[id];return x&&{id,x:1,en:x.en,pt:x.pt,col:"",care:"",syn:[],re:new RegExp("\\b"+x.form.replace(/[^\w' -]/g,"")+"\\b"),s:{model:x.s[0],pt:x.s[1]}};};
/* nome curto para as listas: corta na vírgula de fora dos parênteses; se outra palavra tem o mesmo nome, mostra o sentido inteiro */
const nameOf=w=>{const cut=x=>x.pt.split(/[,;](?![^(]*\))/)[0],s=cut(w);return B.words.some(x=>x.id!==w.id&&cut(x)===s)?w.pt:s;};
const word=id=>B.words.find(w=>w.id===id)||MW.words().find(w=>w.id===id)||own(id),isW=p=>p.startsWith("w:"),named=t=>/^(?:(?:mon|tues|wednes|thurs|fri|satur|sun)day|january|february|march|april|may|june|july|august|september|october|november|december|christmas|easter|halloween)$/.test(t)?T.cap(t):t,enOf=id=>named(word(id)?.en||id.replace(/^m\d+:/,"").replace(/-/g," "));   // dia da semana aparece com maiúscula; ao digitar, a minúscula vale
/* palavra mais usada só tem desenho nos temas do dia a dia; nas listas, a que não tem mostra só o nome */
const noArt=w=>w?.alt&&!ART.has(w.id);
/* sem imagem, o lugar dela é da palavra em português, com a frase que mostra o sentido: a pessoa lê e traduz */
const ptBig=w=>esc(w.pt).replace(/ (\([^)]*\))/g,` <small>$1</small>`),ptFront=(w,tag="h1")=>`<div class="art en-noart en-ptword"><${tag}>${ptBig(w)}</${tag}><p>${esc(w.s.pt)}</p></div>`;
const art=(id,small)=>{const w=word(id);return small&&noArt(w)?"":w?.s&&!ART.has(id)?`<div class="art en-noart">${small?ic("page"):`<span lang="en">${marked(w,1)}</span>`}</div>`:ART.svg(id,"Ilustração de "+esc(w?.pt||enOf(id)));};

/* ---------- textos ---------- */
const PT=p=>easyU(D.unit)&&P[p]?.c?{...P[p],...P[p].c}:P[p];
const ptName=p=>isW(p)?`Palavra: ${enOf(p.slice(2))}`:K[p]?.n||PT(p)?.n||p;
const ptRule=(p,x=0)=>isW(p)?wordSay(p.slice(2),x):K[p]?.x[x]||PT(p)?.r||"";
/* três jeitos de explicar uma palavra: o que é, uma frase de verdade, e com o que não confundir */
function wordSay(id,x){
  const w=word(id);if(!w)return `Reveja a palavra *${enOf(id)}* nas frases em que ela aparece.`;
  if(x===1){const s=example(w);return `Veja a palavra em uma frase: *${s.model}* Quer dizer: “${s.pt}”`;}
  if(x===2){const v=(D.M.pts["w:"+id]?.ev[0]?.resp||"").toLowerCase(),o=B.words.find(y=>y.en===v&&y!==w);return o?`Não confunda as duas. *${T.cap(o.en)}* é “${o.pt}”. *${T.cap(w.en)}* é “${w.pt}”.`:w.s?`Diga em voz alta: *${w.col}*. Feche os olhos e diga de novo.`:`Olhe o desenho e diga em voz alta: *${w.en}*. Feche os olhos, pense no desenho e diga de novo.`;}
  return `*${T.cap(w.en)}* é “${w.pt}”. Use assim: *${w.col}*. ${w.care}`;
}
const when=ts=>{const a=new Date(now()),b=new Date(ts);a.setHours(0,0,0,0);b.setHours(0,0,0,0);const d=Math.round((b-a)/X.DAY);return d<0||ts<=now()?"agora":d===0?"ainda hoje":d===1?"amanhã":`em ${d} dias`;};
/* o que acabou de dar errado fica pronto em dez minutos: quem decide a hora é a pessoa, ao abrir outra sessão */
const back=o=>o.step<0&&o.due-now()<36e5?"na próxima sessão":when(o.due);
/* texto curto fica no meio; o que passa de três ou quatro linhas fica à esquerda, para ler melhor */
const para=(h,c="")=>{const long=h.replace(/<[^>]+>/g,"").length>150;return c||long?`<p class="${c}${long?" en-long":""}">${h}</p>`:`<p>${h}</p>`;};
/* frase de exemplo da palavra, com ela marcada */
const hitOf=(w,s)=>s.model.match(new RegExp(w.re.source,"i"));
const example=w=>{if(w.s)return w.s;const l=B.units.flatMap(u=>u.S).filter(s=>s.w.includes(w.id)&&hitOf(w,s)),own=l.filter(s=>s.unit===unitOf(w.id));return own.find(s=>s.model.split(" ").length<=11)||own[0]||l[0];};
const marked=(w,gap)=>{const s=example(w),m=hitOf(w,s);return esc(s.model.slice(0,m.index))+(gap?`<b class="en-gap"><span class="en-sr">lacuna</span></b>`:`<mark>${esc(m[0])}</mark>`)+esc(s.model.slice(m.index+m[0].length));};
const gapAnswer=w=>hitOf(w,example(w))[0].toLowerCase();

/* ---------- escolher o que treinar ---------- */
/* unidade encurtada: só as frases que provam a regra; o resto fica livre */
const short=()=>D.short[D.unit]?.on?D.short[D.unit]:null,wanted=()=>{const z=short();return z?L().S.filter(s=>z.ids.includes(s.id)||D.M.done[s.id]):L().S;};
const newOnes=k=>wanted().filter(s=>readyPhrase(s)&&(!k||s.serie===k)&&!D.M.done[s.id]);
const doneIn=k=>L().S.filter(s=>s.serie===k&&D.M.done[s.id]).length;
const seenIn=u=>u.words.filter(id=>X.card(id).lv>0).length,seen=()=>seenIn({words:words()});
const stepOf=()=>D.steps[D.unit]||0;
const doneOf=l=>l.filter(x=>D.M.done[x.id]).length,ears=u=>[...u.H,...u.L],reads=u=>u.T?[...u.T.ask,u.T.Q,...(u.T.F?[u.T.F]:[])]:[];
/* sem voz em inglês, o passo Ouvir pode ser pulado e não prende o caminho */
const deaf=()=>!voice&&Boolean(D.steps["mudo"+D.unit]);
/* frases que testam a habilidade: as de reforço, as que ele já fez e as próximas da unidade */
function pool(p){
  if(!isW(p)){const soon=new Set(newOnes().slice(0,30).map(s=>s.id)),lv=T.rank(D.unit);return ALL.filter(readyPhrase).filter(s=>(D.M.done[s.id]||!s.unit&&T.levelOf(s)<=lv||soon.has(s.id))&&T.tests(s)[p]);}
  const id=p.slice(2);return ALL.filter(readyPhrase).filter(s=>word(id)?s.w.includes(id):T.tokens(s.model).some(t=>T.baseOf(t)===id));
}
/* uma frase ainda não vista; se acabaram, a mais antiga */
function pick(p,not=[]){const all=pool(p).filter(s=>!not.includes(s.id)),he=p==="pron.he"?all.filter(s=>/\b(he|she)\b/i.test(s.model)):[],l=he.length?he:all,at=easyU(D.unit),same=l.filter(s=>easyS(s)===at||D.M.done[s.id]);if(at)l.splice(0,l.length,...same);else l.sort((a,b)=>easyS(a)-easyS(b));   // no Começo, só frases do Começo
  const fresh=l.filter(s=>!D.M.done[s.id]);return fresh.find(s=>!s.unit&&s.p===K[p]?.p)||fresh.find(s=>!s.unit)||fresh[0]||l.sort((a,b)=>D.M.done[a.id].ts-D.M.done[b.id].ts)[0];}
/* quanto cada habilidade aparece nas próximas frases da unidade */
const ahead=()=>{const c={};if(L())for(const s of newOnes().slice(0,20))for(const p in T.tests(s))c[p]=(c[p]||0)+1;return c;};
/* Limite de cada dia: quem ficou uma semana fora encontra o mesmo tanto, com o mais importante primeiro. */
const REV=()=>Math.ceil(Q.pace(D)*1.2),CARDS=()=>Q.reviewLimit(D),FIRM=4,day=()=>T.today(D.M,now()),left=()=>Math.max(0,Math.min(REV()-day().rv,CARDS()-day().rv-(day().rc||0)));
function reviewItems(max=left()){
  const M=D.M,t=now(),ids=[],put=(k,id,p,x)=>{if(!id||!readyPhrase(BY[id])||ids.includes(id))return null;ids.push(id);return {k,id,p,day:1,...x};},A=[],B=[],C=[];
  for(const p of T.due(M,t,ahead()).slice(0,8)){
    const e=M.pts[p].ev[0];if(e?.id&&e.ts>(M.pts[p].fx||0)&&A.length<8){const x=put("fix",e.id,p,{old:e.resp});if(x)A.push(x);}
    const s=pick(p,ids),x=s&&put("rev",s.id,p);if(x)A.push(x);
  }
  for(const id of T.owed(M,t).slice(0,5)){const x=put("rev",id,undefined,{why:"back"});if(x)B.push(x);}
  for(const p of T.firm(M,t).slice(0,Math.max(0,FIRM-day().fm))){const s=pick(p,ids),x=s&&put("rev",s.id,p,{why:"firm"});if(x)C.push(x);}
  const out=[];while(out.length<max&&(A.length||B.length||C.length))out.push(...A.splice(0,2),...B.splice(0,1),...C.splice(0,A.length||B.length?0:1));
  return out.slice(0,max);
}
/* venceu, mas não há frase para treinar agora: fica para amanhã, e o próximo passo anda */
function putOff(){const t=now();for(const p of T.due(D.M,t))D.M.pts[p].due=t+864e5;for(const p of T.firm(D.M,t))D.M.pts[p].due=t+3*864e5;for(const id of T.owed(D.M,t))BY[id]?D.M.back[id].due=t+864e5:delete D.M.back[id];}
/* dois ou três reencontros no meio da novidade: regra que ele já sabia e frase que não soube */
function mixed(items){
  const M=D.M,t=now(),ids=items.map(x=>x.id),add=[];
  for(const p of T.firm(M,t)){if(add.length>=2||day().fm+add.length>=FIRM)break;const s=pick(p,ids);if(s&&!newOnes().some(n=>n.id===s.id)){ids.push(s.id);add.push({k:"rev",id:s.id,p,why:"firm"});}}
  add.forEach((x,i)=>items.splice(Math.min(items.length,3+i*4),0,x));return items;
}
/* as novas são as da unidade; vistas todas, as do conjunto ligado a ela, ou a uma anterior que ficou por ver */
const setNow=()=>MR.due([D.unit])||MR.due(IDX.slice(0,IDX.findIndex(u=>u.id===D.unit)).map(u=>u.id)),allWords=()=>IDX.flatMap(u=>u.words).length+extras().length+MR.total,newCards=n=>Q.queue(D,n).fresh;
/* "mais palavras": as novas primeiro; das que venceram, só três, e só se ainda couber no dia */
const moreCards=()=>[...newCards(5).map(id=>({k:"card",id})),...cardItems(3).filter(x=>X.card(x.id).lv).slice(0,Math.max(0,CARDS()-(day().rc||0)-day().rv))];
function cardItems(n=8){const due=X.dueCards(IDS()).sort((a,b)=>(X.card(b).err||0)-(X.card(a).err||0)||X.card(a).due-X.card(b).due);return [...due.slice(0,n),...newCards(Math.max(0,Math.min(5,n-due.length)))].map(id=>({k:"card",id}));}
/* o trecho que ele errou, curto: “in Monday” */
const slip=p=>{const e=D.M.pts[p]?.ev[0],c=e&&T.change(e.resp,e.right);return c?`“*${c[0]}*” no lugar de “*${c[1]}*”`:e?`“*${e.resp}*”`:"";};
/* habilidade importante desta unidade que ainda falha */
const weak=()=>{const c={},R=T.rank(D.unit);for(const s of L().S)for(const p in T.tests(s))c[p]=(c[p]||0)+1;return T.ranking(D.M,c).filter(([p,o])=>K[p]&&T.open(o)&&(c[p]||0)>=5&&(T.rank(K[p].u)===R||c[p]>=15)).map(([p])=>p);};
/* quem acertou quase tudo pode provar a regra e deixar o resto livre */
function canShort(){
  if(D.short[D.unit]||stepOf()<6||newOnes().length<30)return false;
  const l=D.M.log.filter(x=>x.id.startsWith(D.unit+".")&&/\.[A-E]\d/.test(x.id)).slice(0,15);
  return l.length>=15&&l.filter(x=>x.ok).length>=15&&!weak().length;
}
/* frases que, juntas, passam três vezes por cada habilidade da unidade; no mínimo doze, de todas as séries */
function proof(){
  const R=T.rank(D.unit),S=newOnes(),c={},out=[],got={};for(const s of L().S)for(const p in T.tests(s))c[p]=(c[p]||0)+1;
  const goal=Object.keys(c).filter(p=>!T.LOOSE.has(p)&&(T.rank(K[p].u)===R&&c[p]>=3||c[p]>=20&&!T.steady(D.M.pts[p]||{tr:[]}))),gain=s=>Object.keys(T.tests(s)).filter(p=>goal.includes(p)&&(got[p]||0)<3).length;
  while(out.length<20){const best=S.filter(s=>!out.includes(s)).sort((a,b)=>gain(b)-gain(a)||b.serie.localeCompare(a.serie)||a.n-b.n)[0];if(!best||!gain(best)&&out.length>=12)break;out.push(best);for(const p in T.tests(best))got[p]=(got[p]||0)+1;}
  return out.map(s=>s.id);
}
/* a regra ficou no meio há menos de dois dias; abrir e fechar sem responder nada não conta */
const ruleOpen=()=>obj1(D.rule)&&D.rule.u===D.unit&&now()-D.rule.at<2*864e5&&stepOf()<6;
const obj1=x=>Boolean(x&&typeof x==="object"),inRule=()=>{D.rule={u:D.unit,at:now()};};
/* quem ficou duas semanas ou mais sem responder nada e ainda não respondeu hoje */
function away(){
  const at=k=>{const [y,m,d]=k.split("-");return Date.UTC(y,m-1,d);},l=Object.entries(D.M.days||{}).filter(([,x])=>x.n||x.ct||x.rv||x.nv).map(([k])=>at(k));
  const t=at(T.dayOf(now())),was=l.filter(d=>d<=t),n=was.length?Math.round((t-Math.max(...was))/864e5):0;return n>=14?n:0;
}
/* O tutor escolhe um passo só, com o motivo: continuar, aula curta, revisão do dia, cartões do dia, novidade. */
const program=()=>Q.daily(D,now());
const readyPhrase=s=>!!s&&Q.allowed(D,s.id);
function practice(ids,title,card=false){
 const items=ids.map(id=>card?{id,k:"card",practice:true}:{id,k:"rev",m:"escrever",practice:true});
 if(!items.length)return;
 return loadAll(items.map(itemUnit)).then(()=>begin(title,items));
}
function randomSet(cards){
 const ids=cards?IDS().filter(id=>Q.learned(D,id)):Object.keys(D.M.done).filter(id=>Q.phrase(id)&&Q.indexed(id)&&Q.allowed(D,id));
 const l=Q.sample(ids);
 return practice(l,pl(l.length,cards?"palavra":"frase",cards?"palavras":"frases"),cards);
}
// Só perguntas escritas no curso. Nenhum rascunho ou texto da pessoa vai para a ligação.
function guidedQuestions(){
 const list=[...L().S,...window.EnglishPractice.filter(s=>s.unit===D.unit)];
 return [...new Set(list.filter(s=>readyPhrase(s)&&!Q.preview(D,s.id).length&&s.model.endsWith("?")&&s.model.length<=95).map(s=>s.model))].slice(0,16);
}
function practiceBox(){
 const count=Object.keys(D.M.done).filter(id=>Q.phrase(id)&&Q.indexed(id)).length;
 return `<section class="en-list-sec"><h2>Treino livre</h2><p class="en-sm">${count<10?count?pl(count,"frase disponível","frases disponíveis")+".":"Complete uma frase para treinar aqui.":"Só o que você já estudou, em ordem aleatória."}</p>${two(wide("mixwords","Treinar palavras","cards",IDS().some(id=>Q.learned(D,id))?"":"disabled"),wide("mixsent","10 frases","pen",count?"":"disabled"))}</section>`;
}
function recent(){
 const key=T.dayOf(now());
 return Object.keys(D.M.done).filter(id=>Q.phrase(id)&&Q.indexed(id)&&T.dayOf(D.M.done[id].ts)===key)
  .sort((a,b)=>D.M.done[b].ts-D.M.done[a].ts).slice(0,5);
}
async function useToday(){
 const ids=recent();if(!ids.length)return;
 await loadAll(ids.map(ofPhrase));view={k:"practice",ids,at:0};
}
function readToday(){
 const s=BY[view.ids[view.at]],end=view.at===view.ids.length-1;
 return [`${top("Leia em voz alta",esc(s.model),"en-pt",1)}
 <p class="en-mut">${esc(s.pt)}</p>${voice&&!quiet()?player(s.model):""}
 ${F.ready()?wide("speaktoday","Praticar a fala","mic"):""}`,
 go("nexttoday",end?"Concluir":"Próxima frase"),"",(view.at+1)/view.ids.length];
}
function optionalToday(){
 const x=program();
 return !x.paused&&!x.today.length&&!(x.due.length&&x.room);
}
function dayPanel(){
 const x=program(),d=day(),r=Math.min(x.cap,(d.rc||0)+d.rv),active=x.rule||D.unit;
 const extra=unitDone()&&optionalToday()&&dailyFocus();
 const goal=x.paused?x.today.length:Math.max(x.today.length,Math.min(x.n,x.today.length+x.left));
 const counts=[["Revisão",r,Math.min(x.cap,r+x.due.length+T.due(D.M,now()).length+T.owed(D.M,now()).length)],
  ["Regra",Math.min(6,D.steps[active]||0),6],["Palavras",x.today.length,goal],["Frases",x.uses,goal*3]];
 // Só o trabalho de hoje entra no total. Uma regra antiga e uma fila vazia não dão pontos.
 if(x.paused&&!x.today.length)counts.splice(1);
 const goalSteps=counts.filter(([name,,b])=>b&&(name!=="Regra"||x.rule||d.rule));
 const score=goalSteps.length?Math.round(100*goalSteps.reduce((v,[,a,b])=>v+Math.min(1,a/b),0)/goalSteps.length):100;
 return `<section class="en-today"><h2>Hoje <span>${score}%</span></h2><progress max="100" value="${score}" aria-label="Plano de hoje"></progress>
 <div>${counts.map(([name,a,b])=>`<div><span>${name}</span><b>${b?a+" de "+b:"Em dia"}</b><progress max="${b||1}" value="${b?Math.min(a,b):1}" aria-label="${name}"></progress></div>`).join("")}</div>
 <p class="en-sm">${x.paused?"Novidades em pausa. Faça só a revisão de hoje, o restante fica guardado.":x.left?pl(x.n,"palavra nova","palavras novas")+" por dia · cerca de "+pl(x.days,"dia de estudo","dias de estudo")+" até concluir o vocabulário.":"Você percorreu a fila de palavras."}</p>
 ${extra&&(!D.ses||D.ses.st==="end")?wide("resumeplan",esc(extra.h),"go"):""}
 ${recent().length?two(wide("readtoday",voice&&!quiet()?"Ler e ouvir":"Ler em voz alta","page"),canCall()?wide("ligar","Ligação opcional","phone"):""):""}
 ${x.today.length>=goal&&x.left&&!x.paused?wide("aheadwords","Adiantar palavras","go"):""}</section>`;
}
async function lessonFor(u){
 if(D.unit!==u)await openUnit(u);
 view={k:"teoria"};
}
function aheadWords(){
 const q=Q.queue(D,Q.pace(D));
 return q.fresh.length?startCards(q.fresh.map(id=>({k:"card",id}))):q.rule?lessonFor(q.rule):undefined;
}
async function dailyReview(ids){
 const used=new Set(),items=ids.map(id=>{
  const s=Q.reviewPhrase(D,id);
  if(!s||used.has(s))return {k:"card",id};
  used.add(s);return {k:"rev",id:s,m:"escrever",day:1};
 });
 await loadAll(items.map(itemUnit));begin("Revisão de hoje",items);
}
function dailyFocus(){
 const x=program(),again=x.today.filter(id=>X.card(id).due<=now()&&X.card(id).lv<3);
 if(x.room&&x.due.length)return {h:"Revisão de hoje",why:"Primeiro as palavras que deram mais trabalho.",art:"repair",b:"Revisar",go:()=>dailyReview(x.due.slice(0,Math.min(x.room,D.size)))};
 if(again.length)return {h:"Relembrar as palavras de hoje",why:"Olhe a imagem e tente escrever em inglês.",art:"building",b:"Continuar",go:()=>startCards(again.map(id=>({id,k:"card"})))};
 if(x.fresh.length)return {h:"Palavras de hoje",why:pl(x.fresh.length,"palavra nova","palavras novas")+". Ouça, diga e escreva.",art:ART.has(x.fresh[0])?x.fresh[0]:"building",b:"Começar",go:()=>startCards(x.fresh.map(id=>({k:"card",id})))};
 if(x.rule)return {h:"Entender a regra",why:IDX.find(u=>u.id===x.rule).title+". Seis passos curtos antes das palavras.",b:"Abrir",art:"agree",go:()=>lessonFor(x.rule)};
 if(x.pending.length)return {h:"Frases de hoje",why:"Use as palavras que aprendeu hoje em frases completas.",art:"move",b:"Escrever",go:()=>loadAll(x.pending.slice(0,D.size).map(ofPhrase)).then(()=>begin("Frases de hoje",x.pending.slice(0,D.size).map(id=>({id,k:"new",m:"escrever"}))))};
 if(x.paused)return {h:"Revisão de hoje concluída",why:"As próximas palavras voltam quando o atraso diminuir.",art:"repair",b:"Ver cartões",go:()=>{D.tab="cartoes";}};
 if(!day().reading&&recent().length&&x.today.length>=x.n)return {h:"Usar o que aprendeu",why:"Leia as frases de hoje. Se puder, ouça e repita em voz alta.",art:"listen",b:"Ler",go:useToday};
 if(x.left&&x.today.length>=x.n)return {h:"Continue no seu ritmo",why:"Você já estudou as palavras de hoje. Treine mais se quiser.",art:"move",b:"Treinar palavras",go:()=>randomSet(true)};
}

function focus(){
  const t=now(),Z=D.ses,fresh=newCards(1)[0];
  // a última coisa aberta vem primeiro: a regra deixada no meio passa na frente de um exercício pausado antes dela
  if(ruleOpen()&&(!Z||Z.st==="end"||!(Z.at>D.rule.at)))return {h:"Continuar de onde parou",why:`A regra desta unidade: passo ${stepOf()+1} de 6.`,b:"Continuar",art:"agree",go:()=>{view={k:"teoria"};}};
  // sessão largada há dias não passa na frente da revisão: o que foi respondido já está guardado
  if(Z&&Z.st!=="end"&&(!Z.at||t-Z.at<2*864e5))return {h:"Continuar de onde parou",why:`${Z.title}: ${Z.items.length-Z.i===1?"falta":"faltam"} ${pl(Z.items.length-Z.i,"item","itens")}.`,b:"Continuar",art:Z.items[Z.i].k==="card"&&ART.has(Z.items[Z.i].id)?Z.items[Z.i].id:"move",go:()=>resume(Z)};
  // já fez 12 exercícios hoje e nada foi novidade: a próxima coisa é frase nova; o que falta de revisão e cartões vem depois dela
  const d=day(),A=ahead(),hungry=d.n>=REV()&&!d.nv&&newOnes().length>0,les=!hungry&&d.au<2&&T.lessons(D.M,t,A).find(p=>pool(p).length>1||!loaded(K[p].u));
  if(les){const o=D.M.pts[les],l=T.look(o),n=o.les?.n||0,b=K[K[les].base],w=l.err?`Você escreveu ${slip(les)}`:"Você ainda não soube esta regra";return {h:K[les].n,tag:"Aula curta",why:n?`${l.err&&o.ev[0]?.ts>(o.les.ts||0)?`Depois da aula, você escreveu ${slip(les)}`:"Depois da aula, uma frase desta regra ainda não saiu"}. Agora por um caminho mais fácil${b?`, que começa em “${b.n}”`:""}.`:`${w}${l.days>1?`, e isso apareceu em ${l.days} dias`:""}. São cinco passos curtos antes de seguir.`,b:"Ver a aula",art:"repair",go:()=>act.lesson({dataset:{p:les}})};}
  const err=T.due(D.M,t,A),owe=T.owed(D.M,t),rest=!newOnes().length&&d.fm<FIRM&&T.firm(D.M,t).length;
  if(left()&&reviewItems().length&&(err.length||owe.length||rest)){const its=reviewItems(),n=its.length||Math.min(left(),err.length+owe.length),a=new Set(its.filter(x=>!x.why).map(x=>x.p)).size,b=its.filter(x=>x.why==="back").length,what=[a&&pl(a,"ponto","pontos")+" para firmar",b&&pl(b,"frase","frases")+" que você não sabia"].filter(Boolean).join(" e ");return {h:"Revisão de hoje",why:`${err.length?`Começa por “${ptName(err[0])}”. `:""}${what?`${T.cap(what)}, em ${pl(n,"exercício","exercícios")}.`:"Regras que você já acertou voltam, para não esquecer."}`,b:"Fazer revisão",art:"repair",go:()=>loadAll(dueUnits()).then(()=>{const l=reviewItems();l.length?begin("Revisão do tutor",l):putOff();})};}
  const talkDue=F.back();if(talkDue)return talkDue;
  const suggested=dailyFocus();
  // Quem já concluiu a unidade continua com acesso ao livro e à unidade seguinte.
  // A cota de palavras continua disponível no painel Hoje.
  if(suggested&&(!unitDone()||!optionalToday()))return suggested;
  const cd=X.dueCards(IDS()),room=CARDS()-(d.rc||0)-d.rv;
  if(!hungry&&cd.length&&room>0)return {h:"Cartões de hoje",why:`${pl(Math.min(cd.length,room),"cartão espera","cartões esperam")} por você${cd.length>room?", os mais importantes primeiro":""}.`,b:"Começar",art:ART.has(cd[0])?cd[0]:"building",go:startCards};
  const u0=D.unit===IDX[0].id,s=seen(),step=stepOf(),all=words().length,talk=!hungry&&F.back();
  if(talk)return talk;
  if(s<5)return {h:s?"Mais palavras":u0?"Conheça as primeiras palavras":"Palavras desta unidade",why:`Cinco palavras com imagem${voice?" e som":""}. Leva uns três minutos.`,b:"Começar",art:fresh,go:()=>startCards(moreCards())};
  if(step<6)return {h:step?"Continuar a regra":"Entender a regra",why:"Primeiro você tenta. Depois descobre, entende e confere.",b:"Abrir",art:"agree",go:()=>{view={k:"teoria"};}};
  if(s<all&&s<5+doneIn("A"))return {h:"Mais palavras",why:`Você já viu ${s} de ${all}.`,b:"Abrir cartões",art:fresh,go:()=>startCards(moreCards())};
  const n=newOnes()[0],past=k=>!n||n.serie>=k,u=L();
  if(voice&&!quiet()&&past("C")&&ears(u).some(s=>readyPhrase(s)&&!D.M.done[s.id]))return {h:"Ouvir",why:"Frases curtas em voz alta. Dá para ouvir devagar.",b:"Ouvir",art:"listen",go:listen};
  if(past("E")&&doneOf(reads(u))<reads(u).length)return {h:"Ler uma história",why:`“${u.T.title}”. Toque em qualquer palavra para ver o que ela quer dizer.`,b:"Ler",art:u.T.art,go:()=>act.ler()};
  if(n&&canShort())return {h:"Encurtar esta unidade",why:"Você acertou as últimas 15 de primeira. Prove a regra em poucas frases, e o resto fica livre. Se errar, volta o caminho completo.",b:"Provar a regra",art:"contract",go:()=>act.shorten(),alt:["Fazer todas as frases","full"]};
  if(n){const z=short(),m=newOnes().length;return {h:"Escrever frases",why:z?`Você foi muito bem até aqui. ${m===1?"Falta 1 frase":`Faltam ${m} frases`} para concluir. As outras são livres.`:`${serName(n.serie)}: ${20-newOnes(n.serie).length} de 20 prontas. O que você errar volta na mesma sessão.`,b:"Escrever",art:"contract",go:()=>z?act.prove():series(n.serie)};}
  const wk=!D.ref[D.unit]&&weak()[0];
  if(wk)return {h:K[wk].n,tag:"Antes de seguir",why:`Você terminou as frases, mas ${slip(wk)?slip(wk)+" ainda aparece":"esta regra ainda não saiu sem ajuda"}. Um reforço curto agora deixa a próxima unidade mais fácil.`,b:"Reforçar",art:"repair",go:()=>{D.ref[D.unit]=1;return act.lesson({dataset:{p:wk}});},alt:["Seguir sem reforço","skipref"]};
  const nx=IDX[IDX.findIndex(u=>u.id===D.unit)+1],more=beyond();
  const set=!D.ref["="+D.unit]&&MR.inUnit(D.unit).find(o=>o.v<1),offer=set&&{h:set.name,tag:"Mais palavras",why:set.seen>=set.n||set.s?`Você praticou ${set.progress}.`:set.seen?`Você já viu ${set.seen} de ${set.n} palavras deste conjunto.`:`${set.n} palavras do dia a dia para juntar às desta unidade.`,b:set.seen||set.s?"Continuar":"Aprender",art:"building",go:()=>act.maisunidade({dataset:{s:set.id}})};
  if(nx){
    const open={h:`${uName(nx)}: ${nx.title}`,why:"Você terminou esta unidade. O tutor continua trazendo de volta o que vencer.",b:"Abrir a próxima",art:nx.art,go:()=>openUnit(nx.id)};
    // história que já cabe no que a pessoa sabe vem antes da unidade nova, uma vez por unidade; o resto é só um convite embaixo
    if(more?.story&&!D.ref["+"+D.unit])return {...more,alt:[`Seguir para a ${uName(nx)}`,"skipmore"]};
    // o conjunto de palavras desta unidade vem antes da unidade nova; quem prefere segue sem ele. Os das anteriores não fazem fila aqui: estão em Cartões, no Percurso e no convite embaixo
    if(set)return {...offer,alt:[`Seguir para a ${uName(nx)}`,"skipset"]};
    return more&&!more.story?{...open,alt:[more.also,"beyond"]}:open;
  }
  if(set)return {...offer,alt:["Deixar para depois","skipset"]};   // na última unidade também: as palavras dela antes dos livros que faltam
  return more||{h:"Tudo em dia",why:"Você terminou o curso inteiro. O que vencer aparece aqui, e as histórias e as frases continuam abertas para repetir.",b:"Escolher o que repetir",art:"building",go:()=>{learn="explore";}};
}
/* o que existe fora das unidades, na ordem em que o tutor usa: histórias que a pessoa já entende, palavras mais usadas, séries e músicas de verdade.
   Só entra o que ainda não terminou. Nada disso repete nem substitui a unidade. */
function beyond(){
  const u=IDX.findIndex(x=>x.id===D.unit),ready=m=>u>=IDX.findIndex(x=>x.id===m.after);
  const s=[...BK.todo().map(x=>({...x,a:"livro",of:"capítulo",tag:"Livro"})),...(voice&&!quiet()?SR.todo().map(x=>({...x,a:"serieabre",of:"episódio",tag:"Série para ouvir"})):[])]
    .filter(x=>x.begun||ready(x.m)).sort((a,b)=>b.begun-a.begun||IDX.findIndex(x=>x.id===a.m.after)-IDX.findIndex(x=>x.id===b.m.after))[0];
  if(s)return {story:1,h:s.m.title,tag:s.tag,why:s.begun?`Você parou no ${s.of} ${s.at} de ${s.m.n}.`:`${s.m.n} ${s.of}s em inglês fácil. Com o que você já estudou, dá para acompanhar.`,b:s.begun?"Continuar":s.a==="livro"?"Ler":"Ouvir",art:ART.has(s.m.art)?s.m.art:s.a==="livro"?"building":"listen",go:()=>{D.ref["+"+D.unit]=1;return act[s.a]({dataset:{i:s.i}});}};
  const w=MR.todo();
  if(w)return {h:w.name,tag:"Palavras mais usadas",why:w.seen||w.s?`Você praticou ${w.progress}.`:`${w.n} palavras para praticar em frases.`,b:w.seen||w.s?"Continuar":"Abrir",art:"building",also:"Ou aprender palavras mais usadas",go:()=>act.maisum({dataset:{u:w.id}})};
  const o=ST.todo();
  if(o)return {h:o.titulo,tag:o.tipo==="musica"?"Música de verdade":"Série de verdade",why:"Palavras, tarefas e perguntas para acompanhar. A obra, você procura fora do app.",b:"Abrir",art:"listen",also:"Ou estudar com uma série ou música",go:()=>{view={k:"estudo",p:"lista",t:o.tipo};return act.estudoobra({dataset:{u:o.id}});}};
  return null;
}
const storyUnit=()=>{const it=D.ses.items[D.ses.i];return B.units.find(u=>u.id===(it.u||ofPhrase(it.id)));};
const openUnit=id=>load(id).then(()=>{D.unit=id;D.tab="aprender";sheet="";lastKey="";});

/* ---------- sessão ---------- */
const SERIES={A:"Primeiras frases",B:"Tempos misturados",C:"Situações novas",D:"Revisão das aulas",E:"Tudo junto"},SER_C={B:"Perguntas e negativas",D:"Revisão"},serName=k=>easyU(D.unit)&&SER_C[k]||SERIES[k];
/* como responder: no Começo, primeiro escolher, depois montar, e só então escrever; quem mudar o modo fica com o que escolheu */
const canPick=(it,s)=>easyU(D.unit)&&it.k==="new"&&s.serie==="A"&&s.n<=10&&!it.q;
function modeOf(it,s){
  if(it.m)return it.m==="ouvir"&&!voice?"escrever":it.m;if(it.k==="fix"||it.k==="gap"||it.q)return "escrever";
  const m=easyU(D.unit)?D.modes[D.unit]||(/[CDE]/.test(s.serie)?"escrever":canPick(it,s)?"escolher":"montar"):D.mode;
  if(m==="escolher"&&!canPick(it,s))return "montar";
  return m==="ouvir"&&!voice?"escrever":m;
}
/* escolher a tradução: as outras duas são frases da mesma unidade, parecidas e com outro sentido */
function choices(s){
  const t=T.tokens(s.model),u=B.units.find(u=>u.id===s.unit),end=s.model.slice(-1);let h=0;for(const c of s.id+s.pt)h=(h*31+c.charCodeAt(0))>>>0;
  const rnd=()=>(h=(h*1103515245+12345)>>>0)/4294967296,near=(u?.S||[]).filter(x=>x.id!==s.id&&(/^(Yes|No), /.test(s.model)||!/^(Yes|No), /.test(x.model))&&x.model.slice(-1)===end&&!/certa|detalhe|talvez/.test(T.analyze(x.model,s).state)).map(x=>{const y=T.tokens(x.model);return [[...new Set(y)].filter(w=>t.includes(w)).length/Math.max(y.length,t.length)+rnd()/4,x];}).sort((a,b)=>b[0]-a[0]).slice(0,2).map(a=>a[1]);
  return [s,...near].map(x=>[rnd(),x]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
}
/* o dicionário também serve ao corretor: com ele, palavra trocada por outra de sentido diferente é erro */
const means=()=>{if(D.ses&&!window.EnglishGloss)script("english-gloss.js").then(wire).catch(()=>{});};
function begin(title,items){if(!items.length){note("Estude primeiro a regra e as palavras desta parte.");return;}D.ses={title,items,at:now(),i:0,hit:{},add:0,res:[],st:"ask",try:0};draft="";view=null;means();}
const startCards=l=>{l=Array.isArray(l)?l:cardItems();if(!l.length&&program().rule)return lessonFor(program().rule);return loadAll(l.map(x=>unitOf(x.id))).then(()=>begin("Cartões",l));};
// Uma aplicação opcional por rodada, sem ocupar o lugar das frases da série.
async function series(k){
  const l=newOnes(k),items=mixed((l.length?l:[...L().S.filter(s=>s.serie===k&&readyPhrase(s)&&!D.M.done[s.id]),...L().S.filter(s=>s.serie===k&&D.M.done[s.id]).sort((a,b)=>D.M.done[a.id].ts-D.M.done[b.id].ts)]).slice(0,D.size).map(s=>({k:"new",id:s.id})));
  if(l.length&&!short()&&!D.ref["="+D.unit]){
    const item=await MR.extra(D.unit,items.map(x=>x.id));
    if(item&&Q.allowed(D,item.id))items.splice(Math.min(3,items.length),0,item);
  }
  begin(serName(k),items);
}
/* ouvir: ditado e "o que foi dito?", intercalados; primeiro o que falta */
function listen(){const u=L(),l=[],h=u.H.filter(readyPhrase).map(x=>({k:"hear",id:x.id})),d=u.L.filter(readyPhrase).map(x=>({k:"dit",id:x.id}));while(h.length||d.length)l.push(...h.splice(0,1),...d.splice(0,h.length?1:2));const left=l.filter(x=>!D.M.done[x.id]);begin("Ouvir",left.length?left:l);}
const read=()=>begin("Ler",[{k:"story",u:D.unit},...L().T.ask.map(x=>({k:"ask",id:x.id})),{k:"new",id:L().T.Q.id,q:1},...(L().T.F?[{k:"free",id:L().T.F.id}]:[])]);
const part=id=>{const u=B.units.find(u=>u.id===ofPhrase(id));return u&&[...u.H,...(u.T?.ask||[])].find(x=>x.id===id);};
/* escolha certa ou errada, em Ouvir e em Ler: o erro entra no mesmo mapa e na mesma revisão */
function choose(i,resp,right){
  const Z=D.ses,it=Z.items[Z.i],x=part(it.id),ok=i===x.a,read=it.k==="ask"&&!isW(x.p),p=isW(x.p)?x.p:T.skillFrom(x.p,x.o[i===x.a?+!x.a:i],x.o[x.a],{unit:it.id.split(".")[0]})||x.p,t=day();
  if(Z.st==="fb")return;
  t.n++;if(ok)t.ok++;if(read);   // entender a história não é a regra de gramática da frase
  else if(ok){T.praise(D.M,p,now());tally(Z,p,1);}else{tally(Z,p,0);if(isW(p))cardSlip(p.slice(2));T.lapse(D.M,p,{resp,right,msg:x.why},now());}
  D.M.done[it.id]={ok,ts:now(),times:(D.M.done[it.id]?.times||0)+1};
  Z.res.push({id:it.id,ok,p:ok||read?[]:[p]});Z.fb={ok,pick:i};Z.st="fb";
}
/* não entendeu a pergunta da história: mostra a resposta, sem contar como regra errada */
function skipAsk(){
  const Z=D.ses,it=Z.items[Z.i];if(Z.st==="fb")return;
  day().n++;D.M.done[it.id]={ok:false,ts:now(),times:(D.M.done[it.id]?.times||0)+1};
  Z.res.push({id:it.id,ok:false,p:[]});Z.fb={ok:false,dunno:1,pick:-1};Z.st="fb";
}
const tally=(Z,p,ok)=>{const t=(Z.tal=Z.tal||{})[p]=Z.tal[p]||[0,0];t[ok?0:1]++;};
/* Aula curta: explicar, comparar, completar, montar, escrever. Se ela já aconteceu e o erro voltou,
   o caminho muda: começa na habilidade de base e troca a escrita por montar e comparar. */
function lesson(p){
  const o=T.point(D.M,p),ids=[],one=(k,q,x={})=>{const s=pick(q,ids)||pick(q);if(s){ids.push(s.id);items.push({k,id:s.id,p:q,les:1,...x});}return Boolean(s);},items=[];
  o.lesson=o.err;
  if(!K[p]){items.push({k:"mini",p});for(let n=0;n<3;n++)one("rev",p);return begin(ptName(p),items);}
  const n=o.les?.n||0,b=n?K[K[p].base]&&K[p].base:"",cmp=(q,e)=>{const s=pick(q);if(s)items.push({k:"cmp",id:s.id,p:q,e:e%K[q].ex.length,les:1});};
  if(b){items.push({k:"mini",p:b,base:1});cmp(b,n);one("rev",b,{m:"montar"});}
  items.push({k:"mini",p,les:1});cmp(p,n);
  if(n%2===0)one("gap",p);else cmp(p,n+1);
  one("rev",p,{m:"montar"});one("rev",p,{m:n%2===0?"escrever":"montar"});
  o.les={n:n+1,ts:now()};o.mb=[];day().au++;
  begin(ptName(p),items);
}
function answer(text){
  const Z=D.ses,it=Z.items[Z.i],s=BY[it.id],dit=it.k==="dit",heard=dit||!it.q&&it.k!=="gap"&&modeOf(it,s)==="ouvir";if(it.k==="gap")text=filled(it,text);const r=T.analyze(text,heard?{...s,en:s.model,exact:1}:modeOf(it,s)==="montar"?{...s,tiles:1}:s),maybe=r.state==="talvez";
  if(r.state==="vazia")return;
  const good=r.state==="certa"||r.state==="detalhe",cs=T.causes(s,r),marks=r.e?r.e.map(({k,i})=>({k,i})):null;
  if(Z.try){Z.fb={...Z.fb,state:r.state,tip:r.tip,right:good?r.right:Z.fb.right,alt:r.alt,causes:good?[]:cs,spell:r.spell,u:r.u,marks,resp:text,self:good,end:true,...(dit?{heard:T.heard(text,s.model)}:{})};Z.st="fb";return;}
  Z.undo=JSON.stringify({M:D.M,cards:D.cards,items:Z.items,hit:Z.hit,add:Z.add,res:Z.res,tal:Z.tal||{},short:D.short});
  const rec=T.record(D.M,s,r,text,now(),it.p,Z.hint>1||it.again),bad=rec.bad,t=day(),plan=[],slipped=[],back=[];
  if(good&&!Z.hint&&!it.again&&it.k!=="gap"&&modeOf(it,s)!=="montar"&&modeOf(it,s)!=="escolher"){
    for(const id of Q.words(it.id)){
      const o=X.card(id);
      if(o.lv>0&&!o.off&&o.due<=now()&&Q.written(id,text))X.grade(id,true);
    }
  }
  if(it.k==="new")t.nv++;else if(it.why==="firm")t.fm++;else if(it.day)t.rv++;
  if(it.k==="fix"&&it.p&&D.M.pts[it.p])D.M.pts[it.p].fx=now();
  if(good&&!it.again)for(const p in T.tests(s))tally(Z,p,1);for(const p of bad)tally(Z,p,0);
  if(!good&&!maybe&&it.k==="new"&&s.unit===D.unit&&short()&&r.state==="errada"){D.short[D.unit]={off:1};plan.push("Um erro aqui mostra que vale praticar mais. A unidade volta ao caminho completo.");}
  for(const p of bad){
    if(isW(p))cardSlip(p.slice(2));
    if(rec.slips.includes(p)){slipped.push(`Foi um deslize: você quase sempre acerta “${ptName(p)}”. Esse ponto volta em dois dias.`);continue;}
    Z.hit[p]=(Z.hit[p]||0)+1;
    if(it.practice||dit||it.les||Z.add>=6||back.length>1)continue;
    const ids=Z.items.map(x=>x.id),n=pick(p,ids);if(!n)continue;
    const at=Math.min(Z.items.length,Z.i+3+back.length+plan.length);
    if(Z.hit[p]===2){const m=pick(p,[...ids,n.id]);Z.items.splice(at,0,{k:"mini",p},{k:"rev",id:n.id,p},...(m?[{k:"rev",id:m.id,p}]:[]));T.point(D.M,p).lesson=D.M.pts[p].err;plan.push("É a segunda vez nesta sessão. Daqui a pouco vem uma explicação.");}
    else{Z.items.splice(at,0,{k:"rev",id:n.id,p});back.push(p);}
    Z.add++;
  }
  if(slipped.length&&!plan.some(x=>x.startsWith("É a segunda")))plan.push(slipped[0]);
  if(back.length&&!slipped.length)plan.push("Isso volta daqui a pouco, em outra frase.");
  if(!it.practice&&!good&&!maybe&&!it.again&&it.k!=="fix")Z.items.push({k:dit?"dit":"again",id:it.id,p:bad[0],again:1});
  if(!good&&!maybe&&!bad.length&&!dit)T.owe(D.M,s.id,now());
  if(dit&&!good)plan.push("Esta frase volta no fim. O que faltou volta na revisão do tutor.");
  if(good&&it.p&&D.M.pts[it.p]?.err&&D.M.pts[it.p].due>now())plan.push(`Este ponto volta ${when(D.M.pts[it.p].due)}, para fixar.`);
  if(!it.again)Z.res.push({id:s.id,ok:good||maybe,p:bad,...(maybe?{maybe:1}:{})});
  Z.fb={state:r.state,tip:r.tip,right:r.right,alt:r.alt,causes:cs,spell:r.spell,u:r.u,marks,resp:text,plan:[...new Set(plan)],end:good||maybe||!dit&&r.state==="nao-reconhecida",...(dit?{heard:T.heard(text,s.model)}:{})};
  Z.st="fb";
}
/* errou a palavra numa frase: o cartão dela volta. Das mais usadas, só a que a pessoa já abriu */
const cardSlip=id=>{if(unitOf(id)&&(!MW.setOf(id)||X.card(id).lv))X.lapse(id);};
/* completar: a frase inteira com o que ele escreveu na lacuna; quem escrever a frase toda também vale */
const words1=s=>s.model.trim().split(/\s+/);
function hole(it){
  const s=BY[it.id],w=words1(s),at=T.tests(s)[it.p]||[0,2];let n=0,a=-1,b=-1;
  w.forEach((x,i)=>{const k=T.tokens(x).length||0;if(a<0&&n+k>at[0])a=i;if(n<at[0]+at[1])b=i;n+=k;});
  if(a===0&&b===w.length-1)b=Math.max(0,b-1);return [w,Math.max(0,a),Math.max(a,b)];
}
function filled(it,v){const s=BY[it.id],[w,a,b]=hole(it),t=v.trim();const n=t.split(/\s+/).length;if(n>b-a+1&&(n>=w.length-2||T.analyze(t,s).state==="certa"))return t;const end=w[b].match(/[.!?,]+$/)?.[0]||"";return [...w.slice(0,a),t.replace(/[.!?,]+$/,"")+end,...w.slice(b+1)].join(" ");}
/* confere o que foi digitado no cartão: certa, quase (grafia ou forma) ou errada */
/* The expression of a word with a picture is left out of the choosing, so it is completed in the remembering. */
const recallCue=(w,lv)=>lv===2&&!noArt(w)&&MW.has(w.unit)?MW.expression(w):null;
function cardCheck(w,v,lv){
  const want=lv>=3?gapAnswer(w):w.en,bare=v.replace(/^(to|a|an|the) /,""),cue=recallCue(w,lv)?.answer.toLowerCase();
  if(cue&&(v===cue||bare===cue))return {ok:true,want}; // what fills the gap may be in another form, like the plural
  if([want,...w.syn].includes(v)||lv<3&&[w.en,w.en+"s",...w.syn].includes(bare))return {ok:true,want};
  if(lv>=3&&(bare===w.en||new RegExp("^(?:"+w.re.source+")$").test(bare)))return {near:"forma",want};
  if(!T.known(bare)&&T.close(bare,want))return {near:"letra",want};
  const same=T.alike(bare,[w.pt,...(w.alt||[])].join(", "));if(same)return {near:"outra",want};
  return {ok:false,want};
}
function cardAnswer(ok,resp,near,want){
  const Z=D.ses,it=Z.items[Z.i],w=word(it.id),was=X.card(it.id).lv;if(it.reveal)near="pista";
  if(was>0){const t=day();if(D.M.intro?.[it.id]!==T.dayOf(now())&&X.card(it.id).due<=now())t.rc=(t.rc||0)+1;t.ct++;t.n++;if(ok&&!near||near==="outra")t.ok++;}const again=n=>!it.practice&&Z.items.splice(Math.min(Z.items.length,Z.i+n),0,{k:"card",id:it.id});
  if(near){X.near(it.id);if(near!=="pista")again(4);}
  else{
    X.grade(it.id,ok);
    if(was===0)again(3);else if(!ok){Z.off=Z.off||{};if((Z.off[it.id]=(Z.off[it.id]||0)+1)<=2)again(4);}else if(was===1)again(4);   // errou três vezes na mesma sessão: chega por hoje
    if(!ok&&was>0&&!w.x)T.lapse(D.M,"w:"+it.id,{resp:resp||"não lembrei",right:want||w.en,msg:`*${T.cap(w.en)}* é “${w.pt}”.`},now());
  }
  if(was>0){Z.res.push({id:it.id,ok:ok&&!near,card:1,p:[],...(near==="outra"||near==="pista"?{maybe:1}:{})});Z.fb={ok,near,resp,want,lv:was};Z.st="fb";}else next();
}
function next(){const Z=D.ses;Z.i++;Object.assign(Z,{pick:null,sel:null,st:Z.i>=Z.items.length?"end":"ask",try:0,fb:null,undo:null,tiles:null,put:null,hint:0,flip:0,at:now()});draft="";if(Z.st==="end")studied();}
function contest(){const Z=D.ses,o=JSON.parse(Z.undo),id=Z.items[Z.i].id,f=Z.fb;(D.contest=D.contest||[]).push({id,resp:f.resp});D.M=o.M;D.cards=o.cards;D.short=o.short;Object.assign(Z,{items:o.items,hit:o.hit,add:o.add,tal:o.tal,res:[...o.res,{id,ok:true,maybe:1,p:[]}],try:0,st:"fb",fb:{state:"talvez",said:1,resp:f.resp,right:f.right,causes:[],plan:[],end:true}});D.M.done[id]={ok:true,ts:now(),times:(D.M.done[id]?.times||0)+1};}

/* ---------- telas com menu ---------- */
/* o que ainda cabe hoje: o número das abas e o primeiro dia do gráfico são a mesma conta */
const todo=()=>({tutor:Math.min(left(),T.due(D.M,now()).length+T.owed(D.M,now()).length),cartoes:Math.min(X.dueCards(IDS()).length,Math.max(0,CARDS()-(day().rc||0)-day().rv))});
const hero=()=>{const f=focus(),n=away();if(n){f.tag="";f.why=`Faz ${n} dias, e nada do que você aprendeu se perdeu. Comece por aqui.`;}SHELL?.nextStep?.(`${uName(L())}: ${f.h}`);return `<section class="en-hero">${ART.svg(f.art,"")}<div><div><span class="en-tag">${n?"Que bom ver você de novo":`Próximo passo${f.tag?" · "+f.tag:""}`}</span><h2>${esc(f.h)}</h2><p class="en-mut">${md(f.why)}</p></div><button class="en-btn en-go en-wide" data-a="focus">${esc(f.b)}</button>${f.alt?`<button class="en-link" data-a="${f.alt[1]}">${f.alt[0]}</button>`:""}</div></section>`;};
const seg=(a,list,on,name)=>`<div class="en-seg" role="group" aria-label="${name}">${list.map(([k,t])=>`<button data-a="${a}" data-m="${k}" aria-pressed="${on===k}">${t}</button>`).join("")}</div>`;
const share=u=>{const s=seenIn(u)/u.words.length,mine=Object.keys(D.M.done).filter(id=>ofPhrase(id)===u.id),z=D.short[u.id],n1=mine.filter(id=>/\.[A-E]/.test(id)).length,n=z?.on?Math.min(1,n1/z.tot):n1/100,o=mine.filter(id=>/\.[LH]/.test(id)).length/10,l=mine.filter(id=>/\.[TQ]/.test(id)).length/4,t=(D.steps[u.id]||0)/6;return (s+t+n*5+Math.min(1,o)+Math.min(1,l))/9;};
/* as nove partes de uma unidade: palavras, regra, cinco séries, ouvir e ler */
const PARTS=9;
function partsDone(){
  const c={};for(const id of Object.keys(D.M.done)){const m=id.match(/^(c?\d+)\.([A-Z])/);if(m){const o=c[m[1]]=c[m[1]]||{};o[m[2]]=(o[m[2]]||0)+1;}}
  return u=>{const o=c[u.id]||{},n=k=>o[k]||0,z=D.short[u.id],all=n("A")+n("B")+n("C")+n("D")+n("E");return [seenIn(u)>=u.words.length,(D.steps[u.id]||0)>=6,...["A","B","C","D","E"].map(k=>n(k)>=20||z?.on&&all>=z.tot),n("L")+n("H")>=10,n("T")+n("Q")>=4].filter(Boolean).length;};
}
const ring=(v,inner)=>`<span class="en-ring" style="--v:${v<=0?0:Math.max(4,Math.round(v*100))}%"><span>${inner}</span></span>`;
const wideHome=matchMedia("(orientation:landscape) and (min-width:560px)");
wideHome.addEventListener("change",()=>{
  const title=$(".en-head h1[data-unit-title]");
  if(title)title.textContent=wideHome.matches?"Aprender":title.dataset.unitTitle;
});
const unitBar=u=>`<div class="en-head"><button class="en-un" data-a="units" aria-haspopup="dialog" aria-label="${uName(u)} de ${IDX.length}. Ver todas as unidades">${uName(u)} de ${IDX.length}${ic("go")}</button><h1 data-unit-title="${esc(u.title)}">${wideHome.matches?"Aprender":esc(u.title)}</h1></div>`;
const wordTile=id=>{const o=X.card(id),w=word(id);return `<button class="en-mini" data-a="open" data-w="${id}">${art(id,1)}<span><span ${o.lv?'lang="en"':""}>${esc(o.lv||!w?enOf(id):nameOf(w))}</span><span class="en-dots" role="img" aria-label="nível ${Math.min(4,o.lv)} de 4">${[1,2,3,4].map(i=>`<i class="${o.lv>=i?"on":""}"></i>`).join("")}</span></span></button>`;};
/* a ligação: opcional, só onde o aparelho aguenta. O curso guarda em que unidades a pessoa já conversou e a frase que ela pode melhorar */
/* Aprender tem dois lados, como no xadrez: o percurso das unidades e o que se faz fora de ordem */
/* saiu do app para ver um episódio há pouco: volta no lado em que está o "Continuar" dele */
let learn=Date.now()-(D.watch?.ts||0)<6*36e5?"explore":"path",phrases=false;/* phrases: as cinco séries de frases abertas na lista da unidade */
const LEARN=()=>seg("learn",[["path","Percurso"],["explore","Explorar"]],learn,"Seções").replace("en-seg","en-seg en-tabs");
/* uma linha das telas de menu: desenho, nome, uma frase curta. Sem ação, é só leitura */
const line=(i,t,s,a="",x="")=>a?`<button class="en-step" data-a="${a}" ${x}><span class="en-ring"><span>${ic(i)}</span></span><b>${t}</b><span class="en-sm">${s}</span>${ic("go")}</button>`:`<div class="en-step"><span class="en-ring"><span>${ic(i)}</span></span><b>${t}</b><span class="en-sm">${s}</span></div>`;
const covers=()=>{const l=[...window.EnglishSeries.LIST,...window.EnglishBook.LIST].filter(m=>!ART.has(m.art));if(l.length&&!covers.on){covers.on=1;const files=[...new Set(l.flatMap(m=>m.files.filter(f=>/-art-/.test(f))))];shelf.load(files).then(()=>{for(const e of document.querySelectorAll(".en-cover:empty"))if(ART.has(e.dataset.c))e.innerHTML=ART.svg(e.dataset.c,"");},()=>{}).finally(()=>{covers.on=0;});}};
const explore=()=>{covers();return `<div class="en-page en-home"><div class="en-head"><h1>Explorar</h1><p class="en-mut">Sem ordem e sem nota.</p></div>${LEARN()}${canCall()?line("phone","Conversar por ligação","Seis pessoas, qualquer assunto","ligarlivre"):""}${ST.card()}${SR.card()}${BK.card()}</div>`;};
/* terminou uma lição: o app conta o dia nos dias seguidos */
const studied=()=>SHELL?.studied?.();
const canCall=()=>Boolean(SHELL?.calls?.able()),called=id=>Boolean(D.calls?.u?.includes(id));
const invite=u=>canCall()&&!called(u.id)&&partsDone()(IDX.find(x=>x.id===u.id))>=PARTS?`<section class="en-ev en-call"><b>Tem alguém querendo falar com você</b><span class="en-sm">Uma conversa curta, em inglês, sobre o que você aprendeu nesta unidade.</span><button class="en-btn en-wide" data-a="ligar">${ic("phone")}Ligar</button></section>`:"";
const callNotes=()=>{const l=(D.calls?.rever||[]).filter(f=>now()-f.ts<14*864e5);return l.length?`<section class="en-list-sec"><div><h2>Das suas ligações</h2><p class="en-sm">Um jeito melhor de dizer o que você disse.</p></div>${l.slice(0,3).map(f=>`<div class="en-ev"><s lang="en">${esc(f.antes)}</s><b lang="en">${esc(f.depois)}</b><span class="en-sm">${esc(f.porque)}</span></div>`).join("")}</section>`:"";};
const V={
aprender(){
  if(learn==="explore")return explore();
  const u=L(),all=words().length,ser=k=>{const m=short()?newOnes(k).length:20-doneIn(k);return ["pen",serName(k),short()?m?pl(m,"frase","frases"):doneIn(k)<20?"livre":"pronta":doneIn(k)>=20?"pronta":`${doneIn(k)} de 20`,short()?m?doneIn(k)/(doneIn(k)+m):1:doneIn(k)/20,"serie",k];},e=ears(u),q=reads(u),of=(a,b,all)=>a>=b?"pronto":a||!all?`${a} de ${b}`:`${b} ${all}`,st=[["cards","Palavras",seen()>=all?"prontas":seen()?`${seen()} de ${all}`:`${all} novas`,seen()/all,"palavras"],["book","A regra",stepOf()>=6?"pronta":stepOf()?`${stepOf()} de 6`:"6 passos curtos",stepOf()/6,"teoria"],ser("A"),ser("B"),["ear","Ouvir",deaf()?"precisa de voz":of(doneOf(e),e.length,"áudios"),doneOf(e)/e.length,"ouvir"],ser("C"),ser("D"),["page","Ler",of(doneOf(q),q.length,"textos"),doneOf(q)/q.length,"ler"],ser("E"),...F.step(u).map(x=>[x[0],x[1],/^Opcional/.test(x[2])?"opcional":of(Math.round(x[3]*20),20),x[3],x[4]]),...(canCall()?[["phone","Ligação",called(u.id)?"feita":"opcional",called(u.id)?1:0,"ligar"]]:[])];
  const cur=st.findIndex(s=>s[3]<1&&s[4]!=="falar"&&s[4]!=="ligar"&&!(s[4]==="ouvir"&&deaf())),nx=IDX[IDX.findIndex(x=>x.id===D.unit)+1];
  const sets=MR.inUnit(u.id),readings=sets.filter(o=>o.story);
  const now=st[cur],sers=st.filter(x=>x[4]==="serie"),full=sers.filter(x=>x[3]>=1).length,phr=["pen","Frases",full>=5?"prontas":full||sers.some(x=>x[3])?`${full} de 5 séries prontas`:short()?"5 séries curtas":"5 séries de 20",full/5,"frases"],rows=[...st.slice(0,2),phr,...st.slice(2).filter(x=>x[4]!=="serie"),...sets.map(o=>["cards",o.name,o.v>=1?"prontas":o.seen||o.s?o.progress:`mais ${o.n} palavras`,o.v,"maisunidade",o.id])];
  const step=([i,n,s,v,a,k],on,more="")=>`<button class="en-step ${v>=1?"en-done":on?"en-now":""}" data-a="${a}" ${k?`data-s="${k}"`:""} ${a==="frases"?`aria-expanded="${phrases}"`:""}><span class="en-ring"><span>${ic(v>=1?"check":i)}</span></span><b>${n}</b><span class="en-sm">${esc(s)}</span>${more}${ic(a==="frases"?"down":"go")}</button>`;
  return `<div class="en-page en-home">${unitBar(u)}${LEARN()}${hero()}${dayPanel()}${invite(u)}<section class="en-list-sec"><h2><span class="en-unit-title">Nesta unidade</span><span class="en-flat-title">${esc(u.title)}</span></h2><ol class="en-path">${rows.map(x=>x===phr?`<li>${step(x,now?.[4]==="serie",`<span class="en-five" aria-hidden="true">${sers.map(o=>`<i style="--v:${Math.round(100*Math.min(1,o[3]))}%"></i>`).join("")}</span>`)}${phrases?`<ol class="en-path en-sub">${sers.map(o=>`<li>${step(o,o===now)}</li>`).join("")}${readings.map(r=>`<li>${step(["page",esc(r.story),"Leitura curta opcional",0,"maisleitura",r.id],false)}</li>`).join("")}</ol>`:""}</li>`:`<li>${step(x,x===now)}</li>`).join("")}</ol></section>${nx?`<section class="en-list-sec"><h2>Depois desta</h2>${unitRow(nx)}</section>`:""}</div>`;
},
cartoes(){
  const due=X.dueCards(IDS()),list=cardItems(),rule=list.length?"":program().rule,f=D.filter,known=IDS().filter(id=>X.card(id).lv>1).length;
  const show=u=>u.words.filter(id=>f==="todas"||(f==="novas"?!X.card(id).lv:due.includes(id)));
  const groups=[...IDX,...(extras().length?[{id:"x",title:"Das histórias",words:extras()}]:[]),...(f==="hoje"&&mores().length?[{id:"m",title:"Palavras mais usadas",words:mores()}]:[])].map(u=>[u,show(u)]).filter(([,l])=>l.length);
  const open=u=>f==="hoje"||(D.open||D.unit)===u.id;
  const none={hoje:["Nada vence hoje","Os cartões voltam sozinhos, no dia certo."],novas:["Você já viu todas","Agora elas voltam na revisão."]}[f];
  return `<div class="en-page en-home"><div class="en-head"><h1>Cartões</h1><button class="en-flat-title en-un" data-a="findword">Procurar</button><p class="en-mut">${known} de ${allWords().toLocaleString("pt-BR")} palavras conhecidas.</p></div><section class="en-hero en-plain"><div><div><h2>${due.length?pl(due.length,"cartão para hoje","cartões para hoje"):list.length?pl(list.length,"palavra nova","palavras novas"):rule?"Entender a regra":"Tudo em dia"}</h2><p class="en-mut">${list.length?"Conhecer, lembrar e usar na frase.":rule?IDX.find(u=>u.id===rule).title+". Seis passos curtos antes das palavras.":"Volte quando o próximo cartão vencer, ou abra um abaixo."}</p></div>${rule?`<button class="en-btn en-go en-wide" data-a="cards">Abrir</button>`:""}${list.length?`${seg("cardmode",[["digitar","Digitar"],["virar","Virar"]],D.cardMode,"Como responder")}<button class="en-btn en-go en-wide" data-a="cards">Começar</button>`:""}</div></section>${DK.card()}${MR.card()}
  ${practiceBox()}${FD.box()}<section class="en-list-sec">${seg("filter",[["hoje","Para hoje"],["novas","Novas"],["todas","Todas"]],f,"Quais cartões mostrar")}
  ${groups.length?`<p class="en-sm en-legend"><span class="en-dots" aria-hidden="true"><i class="on"></i><i class="on"></i><i></i><i></i></span>Quanto mais bolinhas, melhor você sabe a palavra.</p>`:""}
  ${groups.map(([u,l])=>`<div class="en-group"><button class="en-grouphead" data-a="group" data-u="${u.id}" aria-expanded="${open(u)}"><span><b>${/^[xm]$/.test(u.id)?u.title:`${uNum(u)}. ${esc(u.title)}`}</b></span><span class="en-sm">${pl(l.length,"cartão","cartões")}</span>${ic("down")}</button>${open(u)?`<div class="en-grid">${l.map(wordTile).join("")}</div>`:""}</div>`).join("")||`<div class="en-empty"><h2>${none[0]}</h2><p class="en-mut">${none[1]}</p><button class="en-btn en-wide" data-a="filter" data-m="todas">Ver todas</button></div>`}</section></div>`;
},
tutor(){
  const M=D.M,t=now(),r=T.ranking(M,ahead()),open=r.filter(([,o])=>T.status(o)==="foco"),rev=r.filter(([,o])=>T.status(o)==="revendo"),up=Object.entries(M.pts).map(([p,o])=>[p,K[p]&&T.growth(o)]).filter(([,g])=>g).sort((a,b)=>b[1].was[0]-a[1].was[0]).slice(0,4);
  const firm=Object.entries(M.pts).filter(([p,o])=>K[p]&&!T.LOOSE.has(p)&&T.status(o)==="firme"&&(o.tr?.length||o.opp)>=5).sort((a,b)=>T.rank(K[b[0]].u)-T.rank(K[a[0]].u));
  const today=todo(),cards=Object.values(D.cards).filter(o=>o.lv>1),days=[...Array(7)].map((_,i)=>{const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()+i);const a=+d;d.setDate(d.getDate()+1);const b=+d,on=o=>o.due<b&&(!i||o.due>=a);return {n:!i?today.tutor+today.cartoes:Math.min(REV()+CARDS(),r.filter(([,o])=>on(o)).length+Object.values(M.back||{}).filter(on).length+cards.filter(on).length),l:i?["dom","seg","ter","qua","qui","sex","sáb"][new Date(a).getDay()]:"hoje"};}),mx=Math.max(1,...days.map(d=>d.n));
  return `<div class="en-page en-home"><div class="en-head"><h1>Seu tutor</h1><p class="en-mut">O que você já domina e o que volta hoje.</p></div>${r.length||firm.length||cards.length||D.ses||F.back()||Object.values(M.days||{}).some(x=>x.n||x.ct||x.rv||x.nv)?hero():`<section class="en-hero en-plain"><div><div><h2>Ainda não há erro para rever</h2><p class="en-mut">Faça os primeiros exercícios. Quando você errar, a explicação e o treino aparecem aqui.</p></div><button class="en-btn en-go en-wide" data-a="tounit">Ir para a unidade</button></div></section><section class="en-list-sec"><h2>Como ele ajuda</h2><div>${line("ask","Explica o erro","Na hora, em uma ou duas frases")}${line("redo","Traz de volta","No dia certo, até ficar firme")}${line("check","Mostra o que firmou","Você vê cada regra que aprendeu")}</div></section>`}
  ${up.length?`<section class="en-list-sec"><h2>O que melhorou</h2>${up.map(([p,g])=>`<div class="en-ev"><b>${esc(ptName(p))}</b><span class="en-sm">${grew(g)}</span></div>`).join("")}</section>`:""}
  ${open.length?`<section class="en-list-sec"><div><h2>Em treino</h2><p class="en-sm">Toque para ver o que você escreveu e a regra.</p></div><div class="en-pts">${open.slice(0,6).map(ptRow).join("")}</div>${open.length>6?`<p class="en-sm">Mais ${open.length-6} esperam a vez. Um pouco de cada por dia.</p>`:""}</section>`:""}
  ${rev.length?`<section class="en-list-sec"><h2>Em revisão</h2><div class="en-pts">${rev.slice(0,8).map(ptRow).join("")}</div></section>`:""}
  ${F.tutor()}${callNotes()}${offer()}${firm.length?firmList(firm):""}${week()}
  ${r.length||cards.length?`<section class="en-list-sec"><div><h2>Próximas revisões</h2><p class="en-sm">${today.tutor+today.cartoes?`Hoje: ${[today.tutor&&pl(today.tutor,"exercício do tutor","exercícios do tutor"),today.cartoes&&pl(today.cartoes,"cartão","cartões")].filter(Boolean).join(" e ")}. `:""}Cada dia tem um limite.</p></div><div class="en-week">${days.map(d=>`<div><span>${d.n||""}</span><i style="height:${Math.round(46*d.n/mx)}px"></i>${d.l}</div>`).join("")}</div></section>`:""}</div>`;
}
};
const firmList=l=>`<section class="en-list-sec"><h2>Já está firme</h2><div class="en-tiles">${l.slice(0,14).map(([p])=>`<span class="en-chip firme">${esc(ptName(p))}</span>`).join("")}</div>${l.length>14?`<p class="en-sm">E mais ${l.length-14}.</p>`:""}</section>`;
/* os últimos sete dias, só com o que foi feito */
function week(){
  const M=D.M,z={n:0,ok:0,nv:0,au:0};for(let i=0;i<7;i++){const d=new Date(now());d.setDate(d.getDate()-i);const x=M.days?.[T.dayOf(+d)];if(x)for(const k in z)z[k]+=x[k]||0;}
  return z.n?`<section class="en-list-sec"><h2>Sua semana</h2><div class="en-stats">${[[z.n,z.n===1?"resposta":"respostas"],...(z.ok?[[z.ok,z.ok===1?"certa":"certas"]]:[]),...(z.n>z.ok?[[z.n-z.ok,"para revisar"]]:[]),...(z.nv?[[z.nv,z.nv===1?"frase nova":"frases novas"]]:[]),...(z.au?[[z.au,z.au===1?"aula curta":"aulas curtas"]]:[])].map(([n,l])=>`<div><b>${n}</b><span class="en-sm">${l}</span></div>`).join("")}</div></section>`:"";
}
function ptRow([p,o]){
  const st=T.status(o),l=T.look(o),old=!l.n,ok=old?o.opp-o.err:l.n-l.bad,all=old?o.opp:l.n,g=K[p]&&T.growth(o);
  const say=old?`Acertou ${ok} de ${all}.`:l.bad?[l.err&&`${pl(l.err,"erro","erros")}`,l.dk&&(isW(p)?`não lembrou ${pl(l.dk,"vez","vezes")}`:`${l.dk} “não sei”`)].filter(Boolean).join(" e ")+`${l.n===1||isW(p)?"":` nas últimas ${l.n} vezes`}${l.days>1?`, em ${l.days} dias`:""}.`:`Certo nas últimas ${pl(l.n,"vez","vezes")}.`;
  return `<details data-p="${esc(p)}" ${opened.has(p)?"open":""}><summary><span class="en-line"><b>${esc(ptName(p))}</b><span class="en-chip ${st}">${{foco:l.dk>l.err?"Aprender":"Para trabalhar",revendo:"Em revisão",firme:"Firme"}[st]}</span></span><span class="en-meter"><i style="width:${Math.round(100*ok/Math.max(1,all))}%"></i></span><span class="en-sm">${say}<br>Volta ${back(o)}.</span></summary><div class="en-in"><p>${md(ptRule(p))}</p>${g?`<p class="en-sm">${grew(g)}</p>`:""}${o.ev.slice(0,2).map(e=>`<div class="en-ev"><span class="en-sm">Você: <span lang="en">${esc(e.resp)}</span></span><b lang="en">${esc(e.right)}</b><span class="en-sm">${md(e.msg||"")}</span></div>`).join("")}<button class="en-btn en-wide" data-a="lesson" data-p="${esc(p)}">Treinar este ponto</button></div></details>`;
}
const opened=new Set();
/* três estados, e a unidade aberta dita à parte: nova, em curso com a barra, concluída com o visto */
const phase9=n=>n>=PARTS?"Concluída":n?`${n} de ${PARTS} partes`:"Nova";
const unitRow=(u,done=partsDone(),n=done(u))=>`<button class="en-unitrow ${n>=PARTS?"en-full9":n?"en-begun":""}" data-a="unit" data-u="${u.id}" aria-current="${u.id===D.unit}"><span class="en-thumb">${ART.svg(u.art,"")}</span><span><b>${uNum(u)}. ${esc(u.title)}</b><span class="en-sm" lang="en">${esc(u.sub)}</span><span class="en-sm en-left">${u.id===D.unit?'<span class="en-here">Atual</span>':""}<span>${phase9(n)}</span></span>${n&&n<PARTS?`<span class="en-meter" aria-hidden="true"><i style="width:${Math.round(100*n/PARTS)}%"></i></span>`:""}</span>${ic(n>=PARTS?"check":"go")}</button>`;

/* ---------- telas cheias: devolvem [conteúdo, rodapé, classe do rodapé, progresso 0–1, classe da tela] ---------- */
const go=(a,t,x="")=>`<button class="en-btn en-go en-wide" data-a="${a}" id="enNext" ${x}>${t}</button>`;
const wide=(a,t,i="",x="")=>`<button class="en-btn en-wide" data-a="${a}" ${x}>${i?ic(i):""}${t}</button>`;
const two=(...b)=>{b=b.filter(Boolean);return b.length>1?`<div class="en-two">${b.join("")}</div>`:b.join("");};
const top=(small,big,c="",en=0)=>`<div class="en-cx">${small?`<p class="en-sm">${small}</p>`:""}<h1 class="${c}" ${en?'lang="en"':""}>${big}</h1></div>`;
const hear2=t=>voice?player(t):"";
const face=w=>{const s=example(w);return `<p class="en-word" lang="en">${esc(named(w.en))}</p>${noArt(w)?"":`<p class="en-pt2">${esc(w.pt)}</p>`}<p class="en-ex" lang="en">${tap(marked(w),s.pt)}</p>${noArt(w)?"":`<p class="en-sm">${esc(s.pt)}</p>`}${w.care?`<p class="en-care">${md(w.care)}</p>`:""}`;};
const whole=(w,more="")=>`<div class="en-card en-cardwrap">${noArt(w)?ptFront(w,"b"):art(w.id)}<div>${face(w)}${more}</div></div>${hear2(w.en)}`;
/* Resultado, igual no curso inteiro: símbolo, título, motivo em uma linha, as frases e ouvir. k: good, bad, maybe (pode estar certa), see (vamos ver juntos) */
const GOOD=["Correto!","Correto!","Isso mesmo!","Correto!","Muito bem!"],praise=n=>GOOD[n%GOOD.length];
const MARK={good:"check",bad:"redo",maybe:"eyes",see:"eyes"};
const pairs=l=>`<dl class="en-cmp">${l.map(([t,h,c=""])=>`<div><dt>${t}</dt><dd class="${c}" lang="en">${h}</dd></div>`).join("")}</dl>`;
function result({k,h,why="",show="",say="",more="",after="",foot=go("next","Continuar")}){
  return [`<div class="en-res ${k}"><div class="en-verdict"><span class="en-mark" aria-hidden="true">${ic(MARK[k])}</span><div class="en-cx"><h1 tabindex="-1">${h}</h1>${why?`<p class="en-why">${why}</p>`:""}</div></div><div class="en-proof">${show}${say?hear2(say):""}${more?`<div class="en-more">${more}</div>`:""}${after}</div></div>`,foot];
}
/* a frase certa: cada palavra abre o que ela quer dizer ali. tap(html, tradução) marca a frase; quem faz os botões e a janela é o english-look.js */
const tap=(h,pt)=>LK.tap(h,pt);
const said1=(h,pt="",live=true)=>`<p class="en-said" lang="en">${live?tap(h,pt):h}</p>${live?TIP:""}`;
const TIP='<p class="en-sm en-tip">Toque em uma palavra para ver o que é</p>';
/* as palavras de b que não estão em a, em destaque */
const mark=(a,b,t="b")=>{const bare=w=>w.toLowerCase().replace(/[^a-z']/g,""),o=b.split(/\s+/).map(bare);return a.trim().split(/\s+/).map(w=>o.includes(bare(w))?esc(w):`<${t}>${esc(w)}</${t}>`).join(" ");};
/* escolher: o toque marca, e Conferir responde. Um toque sem querer não vira erro. */
const holder=()=>view&&view.k!=="menu"?view:D.ses;
const isSel=(a,k,v)=>{const x=holder()?.sel;return Boolean(x)&&x.a===a&&x[k]===String(v);};
const opt=(a,k,v,h,c="")=>`<button class="en-opt ${c}" data-sel data-a="${a}" data-${k}="${v}" aria-pressed="${isSel(a,k,v)}"><span>${h}</span></button>`;
const check1=()=>go("confirm","Conferir",holder()?.sel?"":"disabled");
/* a palavra certa, com as letras que faltaram ou estavam trocadas em destaque */
function letters(a,b){
  const m=a.length,n=b.length,G=Array.from({length:m+1},()=>Array(n+1).fill(0));
  for(let i=m-1;i>=0;i--)for(let j=n-1;j>=0;j--)G[i][j]=a[i]===b[j]?1+G[i+1][j+1]:Math.max(G[i+1][j],G[i][j+1]);
  let i=0,j=0,h="";while(j<n){if(i<m&&a[i]===b[j]){h+=esc(b[j]);i++;j++;}else if(i<m&&G[i+1][j]>=G[i][j+1])i++;else h+=`<u>${esc(b[j++])}</u>`;}
  return h;
}
/* dentro do botão de virar só cabe texto corrido */
const ptFlip=w=>`<span class="art en-noart en-ptword"><b>${ptBig(w)}</b><span>${esc(w.s.pt)}</span></span>`,ask1=t=>`<p class="en-mut en-askline">${t}</p>`;
function practiceLevel(it,w){
  const lv=X.card(it.id).lv;
  if(it.practice)return 2;
  if(lv>=3&&(!readyPhrase(example(w))||Q.preview(D,example(w)?.id).length))return 2;
  return lv;
}
function cardScreen(Z,it){
  const w=word(it.id),lv=X.card(it.id).lv,f=Z.fb,L0=f?f.lv:practiceLevel(it,w);
  const clue=noArt(w)?"":it.reveal?`<p role="status" class="en-pt2">${esc(w.pt)}</p>`:wide("reveal","Não entendi","bulb");
  if(!f&&lv===0)return [whole(w),go("cardnew","Continuar")];
  if(f){
    const due=X.card(it.id).due,want=f.want||w.en,ok=f.ok&&!f.near,s=example(w);
    const why=f.near==="pista"?"A pista não muda seu nível. Tente de novo em dez minutos.":f.near==="letra"?`Olhe a letra: <b class="en-letters" lang="en">${letters(f.resp,named(f.want))}</b>`:f.near==="outra"?`Também é “${esc(w.pt.split(/[,;(]/)[0].trim())}”, e não conta como erro. Este cartão treina <b lang="en">${esc(named(w.en))}</b>.`:f.near==="forma"?`É a palavra certa, em outra forma. Aqui ela é <b lang="en">${esc(named(f.want))}</b>.`:ok?due>now()?`Esta palavra volta ${when(due)}.`:"Esta palavra volta daqui a pouco, um pouco mais difícil.":f.resp?"":w.s?"Diga a palavra em voz alta.":"Olhe o desenho e diga a palavra em voz alta.";
    return result({k:f.near==="pista"?"maybe":ok?"good":f.near==="outra"?"maybe":"bad",h:f.near==="pista"?"Com uma pista":ok?praise(Z.i):f.near==="outra"?"Também serve!":!f.resp?"Olhe de novo":"Quase lá!",why,show:`${!ok&&f.resp?pairs([["Você respondeu",f.near==="outra"?esc(f.resp):mark(f.resp,want,"u")]]):""}<div class="en-card en-cardwrap en-small ${noArt(w)?"en-solo":""}">${noArt(w)?"":art(w.id)}<div><p class="en-word" lang="en">${esc(named(w.en))}</p><p class="en-pt2">${esc(w.pt)}</p>${(L0===1||L0===2&&!noArt(w))&&MW.has(w.unit)?`<p class="en-ex" lang="en">${esc(w.col)}</p>`:""}${ok?"":`<p class="en-ex" lang="en">${tap(marked(w),s.pt)}</p><p class="en-sm">${esc(s.pt)}</p>`}</div></div>`,say:w.en,more:ok?"":`<p class="en-sm">${f.near?"Esta palavra volta daqui a pouco.":"Esta palavra volta daqui a pouco, e amanhã dentro de uma frase."}</p>`});
  }
  if(L0===1){
    const cue=noArt(w)&&MW.has(w.unit)?MW.expression(w):null;
    const gap='<b class="en-gap"><span class="en-sr" lang="pt-BR">lacuna</span></b>';
    const head=cue?top(noArt(w)?"Complete a expressão":esc(w.pt),cue.parts.map(esc).join(gap),"en-pedido",1)
      :noArt(w)?ask1("Escolha em inglês"):top("Escolha em inglês","Qual é a palavra?");
    const choices=options(w).map(x=>opt("opt","w",x.id,esc(named(cue&&x===w?cue.answer:x.en))));
    // O exemplo traduzido do cartão é outra frase. Ele volta na etapa de lembrar.
    const hint=cue?.parts.length===3?cue.answer.includes(" ")?"Uma parte da expressão em cada espaço.":"Use a mesma palavra nos dois espaços.":"";
    const front=!noArt(w)?art(w.id):!cue?ptFront(w):
      `<div class="art en-noart en-ptword"><h2>${ptBig(w)}</h2>${hint?`<p>${hint}</p>`:""}</div>`;
    return [`${head}<div class="en-ask"><div class="en-card">${front}${clue}</div><div class="en-opts" lang="en">${choices.join("")}</div></div>`,check1()];
  }
  const cue=recallCue(w,L0),empty='<b class="en-gap"><span class="en-sr" lang="pt-BR">lacuna</span></b>';
  const cueHead=cue?top("Complete a expressão",`<span lang="en">${cue.parts.map(esc).join(empty)}</span>`,"en-pedido",1)+
    (cue.parts.length===3?`<p class="en-sm">${cue.answer.includes(" ")?"Uma parte da expressão em cada espaço.":"Use a mesma palavra nos dois espaços."}</p>`:""):"";
  if(D.cardMode==="virar"&&L0<3)return [`${cue&&!Z.flip?cueHead:top(Z.flip?"Arraste para a direita se lembrou":"Diga em voz alta e depois vire",Z.flip?"Você lembrou?":"Como se diz em inglês?")}<button class="en-flip" data-a="flip"><span class="en-inner ${Z.flip?"on":""}"><span class="en-face" ${Z.flip?'aria-hidden="true"':""}>${noArt(w)?ptFlip(w):art(w.id)}<span class="en-under"><span class="en-mut">Toque para virar</span></span></span><span class="en-face back" ${Z.flip?"":'aria-hidden="true"'}>${noArt(w)?ptFlip(w):art(w.id)}<span class="en-under"><span class="en-word" lang="en">${esc(named(w.en))}</span>${noArt(w)?"":`<span>${esc(w.pt)}</span>`}</span></span></span></button>${Z.flip?hear2(w.en):clue}`,Z.flip?`<div class="en-two en-choice"><button class="en-btn" data-a="self" data-ok="">Não lembrei</button><button class="en-btn en-go" data-a="self" data-ok="1">Lembrei</button></div>`:go("flip","Virar")];
  const ctx=L0>=3,s=example(w);
  return [`${ctx?`<div class="en-cx"><p class="en-sm">Complete a frase</p><h1 class="en-pt" lang="en">${tap(marked(w,1),s.pt)}</h1><p class="en-mut">${esc(s.pt)}</p></div>`:noArt(w)?`<div class="en-recall"><div class="en-card">${ptFront(w)}</div>${ask1("Como se diz em inglês?")}</div>`:`<div class="en-recall">${cueHead}<div class="en-card">${art(w.id)}</div>${cue?"":ask1("Como se diz em inglês?")}${clue}</div>`}<input class="en-input" id="ans" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Palavra em inglês" placeholder="Escreva aqui" value="${esc(draft)}">${wide("self","Não sei","ask",'data-ok=""')}`,go("checkcard","Conferir")];
}
/* homem, mulher ou criança também combinam com o desenho de uma profissão */
const ANYONE=new Set("man woman boy girl person people child children baby friend adult kid someone guest".split(" ")),WHO=/^(professor|médic|alun|estudant|motorist|enfermeir|cozinheir|garçom|vizinh|chefe|gerente|vendedor|encanador|bombeir|policia|cantor|ator|atriz|autor|jogador|carteir|guia|turista|pai|mãe|irm|avó|avô|filh|marid|espos|ti[oa]|prim[oa]|client|passageir|fazendeir|dentista|repórter|artista|homem|mulher|menin|amig|pesso|criança|bebê)/i;
/* três distratores estáveis: do mesmo assunto quando der (profissão com profissão, comida com comida), senão do mesmo tipo (verbo com verbo).
   Só com opções parecidas a resposta mostra que a pessoa conhece a palavra, e não que descartou o resto. */
const kin=id=>(window.EnglishSubjects||[]).filter(s=>s.w.includes(id));
function options(w){
  let h=0;for(const c of w.id+D.ses.i)h=(h*31+c.charCodeAt(0))>>>0;
  const rnd=()=>(h=(h*1103515245+12345)>>>0)/4294967296,verb=x=>/r$|-se$/.test(x.pt.split(",")[0]),sense=x=>[x.pt,...(x.alt||[])].join(",").toLowerCase().replace(/\([^)]*\)/g,"").split(/[,;]/).map(t=>t.trim()),mine=w.alt&&sense(w),o=(w.alt?MW.words().filter(x=>x.unit===w.unit&&(x===w||!sense(x).some(t=>mine.includes(t)))):B.words).filter(x=>x!==w&&!w.syn.includes(x.en)&&!x.syn.includes(w.en)&&!(ANYONE.has(x.en)&&WHO.test(w.pt)||ANYONE.has(w.en)&&WHO.test(x.pt))),alike=o.filter(x=>verb(x)===verb(w)),bare=alike.filter(x=>!noArt(x)===!noArt(w)),near=bare.length>=3?bare:alike,mates=kin(w.id),same=near.filter(x=>mates.some(s=>s.w.includes(x.id))),from=near.length>=3?near:o,out=[w];
  while(out.length<4){const l=same.filter(x=>!out.includes(x)),g=l.length?l:from,x=g[Math.floor(rnd()*g.length)];if(!out.includes(x))out.push(x);}
  return out.map(x=>[rnd(),x]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
}
/* ---------- ouvir ---------- */
const player=t=>`<div class="en-two en-player"><button class="en-btn en-listen" data-a="say" data-x="${esc(t)}">${ic("ear")}Ouvir</button><button class="en-btn en-listen" data-a="say" data-x="${esc(t)}" data-v="slow">${ic("slow")}Devagar</button></div>`;
const noVoice=()=>[`<div class="en-card">${ART.svg("listen","")}</div><div class="en-cx"><h1>Este passo precisa de voz</h1><p class="en-lead">Este aparelho ainda não tem voz em inglês. Escolha uma em Configurações, ou deixe Ouvir para depois: nada conta como erro.</p></div>${wide("vozes","Escolher uma voz","ear")}`,go("mute","Seguir sem ouvir")];
const said=it=>it.k==="hear"?part(it.id).say||part(it.id).o[0]:it.k==="dit"?T.natural(BY[it.id].model):"";
const picks=(x,a)=>`<div class="en-opts en-list" lang="en">${order(x).map(i=>opt(a,"i",i,esc(x.o[i]))).join("")}</div>`;
/* a certa vem sempre primeiro no arquivo; na tela a ordem muda de uma pergunta para outra, mas é sempre a mesma */
const order=x=>{let h=7;for(const c of x.id+x.o[0])h=(h*31+c.charCodeAt(0))>>>0;return x.o.map((_,i)=>[(h=(h*1103515245+12345)>>>0),i]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);};
/* resultado de uma escolha: certa mostra a frase; errada mostra a escolhida e a certa, com a diferença marcada */
const chose=(ok,o,x)=>ok?result({k:"good",h:praise(x.n),show:said1(esc(o.right),o.pt),...x}):result({k:"bad",h:"Quase lá!",show:pairs([["Você escolheu",o.wrong?mark(o.resp,o.right,"u"):tap(mark(o.resp,o.right,"u"))],["O certo",tap(mark(o.right,o.resp),o.pt),"en-right"]])+TIP,...x});
/* sem fone, no ônibus ou na aula: por uma hora o curso segue com o resto. O que já foi ouvido está guardado, e o que falta espera. */
const cant=()=>`<button class="en-link" data-a="semsom">Não posso ouvir agora</button>`,quiet=()=>{const left=D.quiet-now();return left>0&&left<=36e5;};
function hear(Z,it){
  if(!voice)return noVoice();
  const x=part(it.id),f=Z.fb;
  /* trecho: a pergunta é sobre o sentido, e o texto só aparece depois */
  if(x.say){
    if(f)return chose(f.ok,{resp:x.o[f.pick],right:x.o[x.a]},{n:Z.i,why:md(x.why),say:x.say,more:`<p class="en-sm" lang="en">${tap(esc(x.q))}</p><p class="en-trecho" lang="en">${tap(esc(x.say),x.pt)}</p><p class="en-sm">${esc(x.pt)}</p>${f.ok?"":'<p class="en-sm">Este ponto volta na revisão.</p>'}`});
    return [`<div class="en-cx"><p class="en-sm">Ouça o trecho e responda</p><h1 class="en-pt" lang="en">${tap(esc(x.q))}</h1></div>${player(x.say)}${picks(x,"hear")}${cant()}`,check1()];
  }
  if(f)return chose(f.ok,{resp:x.o[f.pick],right:x.o[x.a],pt:x.pt},{n:Z.i,why:f.ok?esc(x.pt):md(x.why),say:x.o[0],more:f.ok?para(md(x.why),"en-sm"):`<p class="en-sm">${esc(x.pt)}</p><p class="en-sm">Este ponto volta na revisão.</p>`});
  return [`${top("Ouça e escolha","O que foi dito?")}${player(x.o[0])}${picks(x,"hear")}${cant()}`,check1()];
}
function dictation(Z,it){
  if(!voice)return noVoice();
  const s=BY[it.id],f=Z.fb,t=T.natural(s.model),good=f&&(f.state==="certa"||f.state==="detalhe");
  if(!f||Z.st!=="fb")return [`${top(it.again?"Mais uma vez":"Ouça quantas vezes quiser","Escreva o que ouvir")}${player(t)}<textarea class="en-input" id="ans" rows="1" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="O que você ouviu" placeholder="Escreva aqui">${esc(draft)}</textarea>${wide("dunno","Não sei","ask")}${cant()}`,go("check","Conferir")];
  /* na primeira vez, só o lugar do que faltou; no fim, a frase inteira com o que faltou marcado */
  const lost=f.heard?f.heard.filter(w=>!w.ok).length:0,line=(f.heard||[]).map(({w,ok})=>ok?esc(w):f.end?`<mark>${esc(w)}</mark>`:`<span class="en-blank" style="width:${Math.max(2,Math.min(9,w.length))}ch"><span class="en-sr" lang="pt-BR">faltou uma palavra</span></span>`).join(" ");
  const som=s.som?para(md(s.som)):"",plan=f.plan?.length?`<p class="en-sm">${f.plan.map(esc).join(" ")}</p>`:"";
  if(f.dunno)return result({k:"see",h:"Vamos ver juntos",why:esc(s.pt),show:said1(esc(s.model),s.pt),say:t,more:som+plan});
  if(good)return result({k:"good",h:praise(Z.i),why:f.self?"A correção foi sua.":esc(s.pt),show:said1(esc(s.model),s.pt),say:t,more:som+plan});
  if(!f.end)return result({k:"bad",h:"Quase lá!",why:`${lost===1?"Faltou uma palavra.":lost?`Faltaram ${lost} palavras.`:"Sobrou alguma palavra."} Ouça devagar e olhe os espaços.`,show:said1(line,"",false),say:t,after:wide("show","Ver a frase","eyes"),foot:go("retry","Tentar de novo")});
  const c=f.causes.filter(c=>c.p!=="extra"&&!/^w:/.test(c.p)).slice(0,2);
  return result({k:"bad",h:"Quase lá!",why:c[0]?md(c[0].msg):esc(s.pt),show:pairs([["Você escreveu",f.marks?mine(f):mark(f.resp,s.model+" "+t,"u")],["O certo",tap(line,s.pt),"en-right"]])+TIP,say:t,more:(c[0]?`<p>${esc(s.pt)}</p>`:"")+c.slice(1).map(c=>para(md(c.msg))).join("")+som+plan});
}
/* ---------- ler ---------- */
const chunks=t=>[...t.matchAll(/_([^_]+)_|([\p{L}\d]+(?:[’'-][\p{L}\d]+)*)|([^\p{L}\d_]+)/gu)].map(m=>m[3]!==undefined?{x:m[3]}:{w:m[1]||m[2]});
/* palavrinhas que não viram cartão: sozinhas, não querem dizer quase nada */
const SMALL=new Set("a an the and or but so to of in on at for from with as is am are was were be been being do does did done have has had will would can could should not no i you he she it we they me him her us them my your his its our their this that these those there".split(" "));
const plain=t=>t.replace(/_/g,"");
/* o que a palavra quer dizer nesta história: primeiro a própria história, depois as palavras do curso, depois o dicionário */
function lookup(raw,u){
  const G=window.EnglishGloss||{},w=raw.toLowerCase().replace(/’/g,"'"),st=u.T,at=x=>st.G?.[x]||G[x];
  const c=B.words.find(c=>new RegExp("^(?:"+c.re.source+")$").test(w));
  const nw=st.news.find(([n])=>n===w||n===T.form(w)?.b);
  if(st.G?.[w]&&!c)return {en:st.G[w][0],pt:st.G[w][1]};
  if(nw&&!c)return {en:nw[0],pt:nw[1]};
  if(c)return {en:c.en,pt:c.pt,id:c.id};
  if(at(w))return {en:w,pt:at(w)};
  const bare=w.replace(/'s$/,"");if(bare!==w&&(at(bare)||B.words.some(c=>c.en===bare)))return {...lookup(bare,u),more:"O *’s* mostra o dono ou é *is*."};
  const f=T.form(w);if(f&&at(f.b))return {en:f.b,pt:at(f.b),more:{past:`*${T.cap(w)}* é o passado de *${f.b}*.`,pp:`*${T.cap(w)}* é uma forma de *${f.b}*.`,ing:`*${T.cap(w)}* é *${f.b}* com *-ing*.`,s:""}[f.t]||""};
  const two=w.split(" "),v=two[1]&&T.form(two[0]);if(v&&at([v.b,...two.slice(1)].join(" "))){const b=[v.b,...two.slice(1)].join(" ");return {en:b,pt:at(b)};}
  for(const [re,to] of [[/ie[rs]$/,"y"],[/iest$/,"y"],[/(.)\1er$/,"$1"],[/(.)\1est$/,"$1"],[/es$/,""],[/s$/,""],[/er$/,""],[/er$/,"e"],[/est$/,""],[/est$/,"e"],[/ly$/,""]]){const b=w.replace(re,to);if(b!==w&&at(b))return {en:b,pt:at(b)};}
  return {en:w,pt:""};
}
/* palavra que é cartão de outra unidade continua sendo o mesmo cartão */
const meaning=(raw,u)=>{const m=lookup(raw,u);const id=m.en.replace(/ /g,"-");if(!m.id&&unitOf(id))m.id=id;return m;};
/* o significado da palavra tocada, no rodapé da história e do livro. save: "" não vira cartão, 1 já é cartão */
const newWords=l=>l.length?`<div class="en-note"><b>${l.length>1?"Palavras novas":"Palavra nova"}</b>${l.map(([w,pt])=>`<p><i lang="en">${esc(w)}</i> = ${esc(pt)}</p>`).join("")}</div>`:"";
const gloss=(en,pt,body,raw,shut,save)=>`<div class="en-cx" role="status"><p class="en-gloss"><b lang="en">${en}</b> ${pt}</p>${body}${save===1?`<p class="en-sm en-have">${ic("check")}Já está nos seus cartões</p>`:""}</div>${two(voice&&`<button class="en-btn" data-a="say" data-x="${esc(raw)}">${ic("ear")}Ouvir</button>`,save&&save!==1&&`<button class="en-btn" ${save}>${ic("cards")}Guardar</button>`,`<button class="en-btn" data-a="${shut}">${ic("x")}Fechar</button>`)}`;
function story(u,Z){
  const s=u.T,pick=(view?.k==="historia"?view:Z).pick,all=s.text.flat();let n=-1;
  const body=s.text.map(par=>`<p>${par.map(([en])=>{n++;const i=n;let k=-1;return `<span class="${pick?.[0]===i?"en-sent":""}">${chunks(en).map(c=>{if(c.x!==undefined)return esc(c.x);k++;return `<span class="en-w ${s.news.some(([w])=>w===c.w.toLowerCase()||w===T.form(c.w.toLowerCase())?.b)?"en-new":""} ${pick?.[0]===i&&pick[1]===k?"on":""}" role="button" tabindex="${i+k?-1:0}" data-a="word" data-s="${i}" data-k="${k}">${esc(c.w)}</span>`;}).join("")}</span>`;}).join(" ")}${voice?`<button class="en-round livro-ouvir" data-a="say" data-x="${esc(par.map(([en])=>en.replace(/_/g,"")).join(" "))}" aria-label="Ouvir este parágrafo">${ic("ear")}</button>`:""}</p>`).join("");
  let foot=view?.k==="historia"?go("unread","Voltar à pergunta"):go("next","Ir para as perguntas");
  if(pick){
    const [en,pt]=all[pick[0]],raw=chunks(en).filter(c=>c.w)[pick[1]].w,m=meaning(raw,u),id=m.id||"x:"+m.en,has=m.id?X.card(m.id).lv>0:Boolean(D.extra[id])&&!X.card(id).off,name=/^nome /.test(m.pt)||SMALL.has(m.en);
    foot=gloss(esc(/^nome /.test(m.pt)?raw:m.en),esc(m.pt),`${m.more?`<p class="en-sm">${md(m.more)}</p>`:""}<p class="en-sm">${esc(pt)}</p>`,raw,"unword",name?"":has?1:`data-a="keep" data-w="${esc(id)}"`)+foot;
  }
  return [`<div class="en-card">${ART.svg(s.art,"")}</div>${top("Toque em uma palavra para ver o que é",esc(s.title),"",1)}${newWords(s.news)}<div class="en-story" lang="en" role="group" aria-label="História">${body}</div>`,foot,pick?"en-pickfoot":"",0];
}
function ask(Z,it){
  const x=part(it.id),f=Z.fb,again=wide("reread","Ver a história","page"),pt=x.pt?`<p class="en-mut">${esc(x.pt)}</p>`:"";
  if(f?.dunno)return result({k:"see",h:"Vamos ver juntos",why:md(x.why),show:said1(esc(x.o[x.a])),more:`<p class="en-sm" lang="en">${tap(esc(x.q))}</p>${pt}`,after:again});
  if(f)return chose(f.ok,{resp:x.o[f.pick],right:x.o[x.a]},{n:Z.i,why:md(x.why),more:`<p class="en-sm" lang="en">${tap(esc(x.q))}</p>${pt}`,after:again});
  return [`<div class="en-cx"><p class="en-sm">Sobre a história</p><h1 class="en-pt" lang="en">${tap(esc(x.q))}</h1>${pt}</div>${picks(x,"ask")}${two(again,wide("skipask","Não sei","ask"))}`,check1()];
}
/* escrita livre: o pedido, os pontos e uma caixa grande. Não vale nota nem conta como erro. */
const freeOf=it=>B.units.find(u=>u.id===ofPhrase(it.id))?.T?.F;
function freeText(Z,it){
  const x=freeOf(it),f=Z.fb,row=(p,done)=>`<li${done?` class="${p.ok?"ok":"no"}"`:""}>${done?`${ic(p.ok?"check":"ask")}<span class="en-sr">${p.ok?"Está no texto: ":"Falta: "}</span>`:""}<span>${md(p.n)}${done&&!p.ok?`<span class="en-sm" lang="en">${esc(p.ex)}</span>`:""}</span></li>`;
  if(Z.st==="fb"&&f){
    const r=f.free,no=r.points.filter(p=>!p.ok).length,ok=!no&&!r.few;
    return result({k:ok?"good":"see",h:ok?"Você usou tudo o que foi pedido":r.few?"Escreva um pouco mais":no===1?"Falta um ponto do pedido":`Faltam ${no} pontos do pedido`,show:`<ul class="en-pede">${r.points.map(p=>row(p,1)).join("")}</ul><p class="en-livre" lang="en">${esc(f.resp)}</p>`,
      more:`${r.slips.map(s=>`<div class="en-ev"><span class="en-sm">Olhe de novo</span><span lang="en">${esc(s.s)}</span><span class="en-sm">${md(s.msg)}</span></div>`).join("")}<div class="en-ev"><span class="en-sm">Um exemplo, entre muitos</span><span lang="en">${tap(esc(x.model))}</span></div><p class="en-sm">O app confere os pontos do pedido e os erros que conhece. Ele não sabe dizer se o texto ficou natural: compare com o exemplo.</p>`,after:wide("freeagain","Mudar o meu texto","pen")});
  }
  return [`<div class="en-cx"><p class="en-sm">Escrita livre, de ${x.min||2} a ${x.max||4} frases</p><h1 class="en-pt en-pedido">${esc(x.pt)}</h1></div><div class="en-escrita"><div class="en-cx"><p class="en-sm">Use no texto:</p><ul class="en-pede">${x.points.map(([n])=>row({n})).join("")}</ul></div><textarea class="en-input en-solto" id="ans" rows="5" maxlength="900" lang="en" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" aria-label="Seu texto em inglês" placeholder="Escreva aqui">${esc(draft||D.free?.[x.unit]||"")}</textarea></div>${two(wide("reread","Ver a história","page"),wide("freeskip","Agora não"))}`,go("freecheck","Conferir")];
}
function phrase(Z,it){
  const s=BY[it.id],f=Z.fb,fix=it.k==="fix",mode=modeOf(it,s);
  if(f&&Z.st==="fb")return feedback(f,Z);
  const note=it.les?{montar:"Monte a frase",escrever:"Agora escreva sem ajuda"}[it.m]:{rev:it.why==="firm"?"Para não esquecer":it.why==="back"?"Esta você não sabia. Tente agora":"Para treinar um erro seu",again:"Mais uma vez",fix:"Ache o erro e corrija"}[it.k];
  const small=note||(mode==="ouvir"?"Ouça e escreva":it.q?"Responda em inglês, com uma frase":mode==="escolher"?"Escolha em inglês":mode==="montar"?"Monte em inglês":"Escreva em inglês");
  const head=mode==="ouvir"&&!it.q?`${top(small,"Escreva o que ouvir")}${player(s.model)}`:it.q?`<div class="en-cx"><p class="en-sm">${small}</p><h1 class="en-pt" lang="en">${tap(esc(s.q),s.qpt)}</h1>${s.qpt?`<p class="en-mut">${esc(s.qpt)}</p>`:""}<p class="en-sm">Pode começar com <i lang="en">${esc(s.start)}…</i></p></div>`:`<div class="en-cx"><p class="en-sm">${small}</p><h1 class="en-pt">${esc(s.pt)}</h1>${s.serie==="M"?`<p class="en-sm">Use <b lang="en">${esc(enOf(s.w[0]))}</b>.${s.nota?" "+esc(s.nota):""}</p>`:s.nota?`<p class="en-sm">${esc(s.nota)}</p>`:""}</div>`;
  const dunno=`<button class="en-btn" data-a="dunno">${ic("ask")}Não sei</button>`;
  if(it.k==="gap"){const [w,a,b]=hole(it);return [`<div class="en-cx"><p class="en-sm">Complete a frase</p><h1 class="en-pt en-hole" lang="en">${tap(`${esc(w.slice(0,a).join(" "))} <b class="en-gap"><span class="en-sr" lang="pt-BR">lacuna</span></b> ${esc(w.slice(b+1).join(" "))}`,s.pt)}</h1><p class="en-mut">${esc(s.pt)}</p></div><input class="en-input" id="ans" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="O que falta na frase" placeholder="${b>a?`Escreva as ${b-a+1} palavras`:"Escreva a palavra"}" value="${esc(draft)}">${wide("dunno","Não sei","ask")}`,go("check","Conferir")];}
  let field;
  if(mode==="escolher"){const l=choices(s);field=`<div class="en-opts en-list" lang="en" role="group" aria-label="Escolha a frase em inglês">${l.map(x=>opt("chosen","i",x.id,esc(x.model))).join("")}</div>`;}
  else if(mode==="montar"){Z.tiles=Z.tiles||tiles(s);const u=Z.put||(Z.put=[]);field=`<div class="en-tiles en-drop" lang="en" role="group" aria-label="Sua frase">${u.map((k,i)=>`<button data-a="untile" data-i="${i}">${esc(Z.tiles[k])}</button>`).join("")||'<span class="en-mut" lang="pt-BR">Toque nas palavras ou arraste, na ordem</span>'}</div><div class="en-tiles" lang="en" role="group" aria-label="Palavras para usar">${Z.tiles.map((w,i)=>`<button data-a="tile" data-i="${i}" ${u.includes(i)?'class="used" disabled aria-hidden="true"':""}>${esc(w)}</button>`).join("")}</div>`;}
  else field=`<textarea class="en-input" id="ans" rows="1" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Sua frase em inglês" placeholder="Escreva aqui">${esc(draft||(fix&&!Z.try?it.old:""))}</textarea>`;
  const sw=it.q?wide("reread","Ver a história","page"):fix?"":`<div class="en-seg" role="group" aria-label="Como responder">${[...(canPick(it,s)?[["escolher","check","Escolher"]]:[]),["montar","tiles","Montar"],["escrever","pen","Escrever"],...(voice&&!canPick(it,s)?[["ouvir","ear","Ditado"]]:[])].map(([k,i,n])=>`<button data-a="mode" data-m="${k}" aria-pressed="${mode===k}">${ic(i)}${n}</button>`).join("")}</div>`;
  const hp=Z.hint||0,more=!it.q&&hp<3&&mode!=="escolher"||!it.q&&!hp&&s.w.length;
  const skip=it.extra&&!Z.try?`<button class="en-link" data-a="skipword">Deixar a palavra extra para depois</button>`:"";
  return [`${head}${field}${hp?hints(it,s,hp):""}<div class="en-tools">${sw}${more?two(`<button class="en-btn" data-a="hint">${ic("bulb")}${["Dica","Outra dica","Última dica"][hp]}</button>`,dunno):wide("dunno","Não sei","ask")}${skip}</div>`,mode==="escolher"?check1():go("check","Conferir")];
}
/* dicas em degraus: onde olhar, qual regra, começo da resposta */
function hints(it,s,n){
  const p=it.p&&K[it.p]&&T.tests(s)[it.p]?it.p:T.newest(D.M,s)[0],k=K[p],help=s.w.map(word).filter(Boolean),w=words1(s),l=[[help.map(w=>`${esc(w.pt)} = <i lang="en">${esc(named(w.en))}</i>`).join("; "),k&&md(k.w)].filter(Boolean).join(". ").replace("?. ","? ")];
  if(n>1&&k)l.push(`<b>${esc(k.n)}.</b> ${md(k.x[0])}`);
  if(n>2)l.push(`Começa assim: <i lang="en">${esc(w.slice(0,Math.max(1,Math.min(3,Math.ceil(w.length/3)))).join(" "))}…</i>`);
  return `<div class="en-note en-hints" role="status">${l.map(x=>`<p>${x}</p>`).join("")}</div>`;
}
/* a frase do aluno, com o erro marcado */
function mine(f){
  if(!f.marks||f.state==="nao-reconhecida"||f.state==="talvez")return esc(f.resp);
  return T.written(f.resp,f.u,f.marks).map(({w,miss,k})=>(miss?'<em><span aria-hidden="true">▲</span><span class="en-sr" lang="pt-BR">falta algo aqui</span></em> ':"")+(k==="extra"?`<s>${esc(w)}</s> `:k==="sub"?`<u>${esc(w)}</u> `:esc(w)+" ")).join("");
}
function feedback(f,Z){
  const it=Z.items[Z.i],s=BY[it.id],pt=esc(it.q?f.right===s.model?s.pt||"":s.q:s.pt||s.q||""),mean=it.q&&f.right!==s.model?"":s.pt||"",good=f.state==="certa"||f.state==="detalhe",plan=f.plan?.length?`<p class="en-sm">${f.plan.map(esc).join(" ")}</p>`:"",mineToo=Z.try||f.dunno||f.means||good?"":wide("contest","Acho que acertei");
  /* forma que o curso não esperava: as duas frases, sem jeito de erro e sem contar falha */
  if(f.state==="talvez")return result({k:"maybe",h:f.said?"Anotado!":"Pode estar certa!",why:f.said?"Fica fora da conta. Compare as duas:":"Não conta como erro. Compare as duas:",show:pairs([["A sua",mark(f.resp,f.right)],["O curso esperava:",tap(mark(f.right,f.resp),mean),"en-right"]])+TIP,say:f.right,more:f.tip?`<p class="en-sm">${md(f.tip)}</p>`:""});
  if(good)return result({k:"good",h:f.self?"Isso mesmo!":praise(Z.i),why:f.self?"A correção foi sua.":pt,show:said1(esc(f.right),mean),say:f.right,more:`${f.state==="detalhe"?[...f.causes.map(c=>md(c.msg)),...(f.spell||[]).map(x=>`Olhe a letra: <b class="en-letters" lang="en">${letters(x.a,x.b)}</b>.`),...(f.tip&&!f.causes.length&&!f.spell?.length?[md(f.tip)]:[])].slice(0,2).map(x=>`<p><b>Só um detalhe.</b> ${x}</p>`).join(""):""}${f.alt?`<p class="en-sm">Também serve: <span lang="en">${tap(esc(f.alt),mean)}</span></p>`:""}${plan}`});
  if(f.dunno||f.state==="nao-reconhecida")return result({k:"see",h:"Vamos ver juntos",why:`“${pt}”`,show:f.dunno?said1(esc(f.right),mean):pairs([["Em inglês fica",tap(esc(f.right),mean),"en-right"],["Você escreveu",esc(f.resp)]])+TIP,say:f.right,more:(f.teach?para(f.teach):"")+plan,after:mineToo});
  const c=f.causes.filter(c=>c.p!=="extra"||f.causes.length===1).slice(0,3).map(c=>md(c.msg)),sp=(f.spell||[]).map(x=>`Olhe a letra: <b class="en-letters" lang="en">${letters(x.a,x.b)}</b>.`),l=[...(f.means?[`<b lang="en">${esc(f.resp.replace(/[.!]$/,""))}</b> quer dizer “${esc(f.means)}”`]:[]),...c,...sp];
  return result({k:"bad",h:"Quase lá!",why:l[0]||"Compare as duas frases.",show:pairs([[f.means?"Você escolheu":"Você escreveu",f.means?tap(mark(f.resp,f.right,"u"),f.means):mine(f)],...(f.end?[["O certo",tap(mark(f.right,f.resp),mean),"en-right"]]:[])])+(f.end?TIP:""),say:f.end?f.right:"",more:`${l.slice(1).map(x=>para(x)).join("")}${f.teach?para(f.teach):""}${plan}`,after:f.end?mineToo:two(`<button class="en-btn" data-a="show">Ver a resposta</button>`,mineToo.replace(" en-wide","")),foot:f.end?go("next","Continuar"):go("retry","Tentar de novo")});
}
function tiles(s){
  if(easyS(s)){const w=s.model.replace(/[.?!,]/g,"").split(" ").map((x,i)=>i===0&&!/^(I(’|'|$)|Nina|Theo|Rosa|Biscuit|Laura|Hugo|Alice|Toby|Brazil|Monday|Sunday|English)/.test(x)?x.toLowerCase():x),x=[...(w.some(y=>/^(am|is|are)$/i.test(y))?["is","are","am"]:w.some(y=>/^(was|were)$/i.test(y))?["was","were"]:[]),...(w.includes("does")||w.includes("do")?["does","do"]:[]),...(w.includes("a")||w.includes("an")?["an","a"]:[]),"to","the","it"].filter(y=>!w.includes(y));let h=0;for(const c of s.id+s.pt)h=(h*31+c.charCodeAt(0))>>>0;return [...w,...[...new Set(x)].slice(0,2)].map(v=>[(h=(h*1103515245+12345)>>>0),v]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);}
  const w=s.model.replace(/[.?!,]/g,"").split(" ").map((x,i)=>i===0&&!/^I(’|'|$)/.test(x)?x.toLowerCase():x),f=T.features(s),x=[];
  if(f.includes("relwhat"))x.push("what");if(f.includes("reldouble"))x.push(/^(he|she|they)$/.test(w[0])?"it":"he");if(f.includes("cont"))x.push("had");if(f.includes("usedto"))x.push("use");if(f.includes("shouldhave"))x.push("had");if(f.includes("modal")&&!w.includes("to"))x.push("to");if(f.includes("comp"))x.push("more");if(f.includes("did"))x.push("does");if(s.w.includes("borrow"))x.push("lend");if(s.w.includes("lose"))x.push("miss");if(s.w.includes("miss"))x.push("lost");if(f.includes("s3"))x.push("have");x.push("of","an");
  const all=[...w,...[...new Set(x)].filter(y=>!w.includes(y)).slice(0,3)];let h=0;for(const c of s.id+s.pt)h=(h*31+c.charCodeAt(0))>>>0;
  return all.map(v=>[(h=(h*1103515245+12345)>>>0),v]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
}
/* explicação: o trecho do aluno, um dos três jeitos de explicar e as peças da frase */
const WAYS=["A regra","Comparando com o português","Imagine assim"];
function preparation(Z,it){
 if(!it||Z.st!=="ask"||Z.try||it.prepared||!["new","rev","hear","dit","gap","cmp","fix","say"].includes(it.k))return null;
 const list=Q.preview(D,it.id);
 if(!list.length)return null;
 return [top("Antes do exercício","Palavras de apoio")+list.map(([en,pt])=>`<p class="en-note"><b lang="en">${esc(en)}</b> · ${esc(pt)}</p>`).join(""),go("prepared","Continuar")];
}
function mini(it){
  if(it.x===undefined){it.x=T.explain(D.M,it.p);save();}
  const p=it.p,k=K[p],o=D.M.pts[p],e=o?.ev[0],w=isW(p)&&word(p.slice(2)),c=e&&T.change(e.resp,e.right),ex=k&&k.ex[it.x%k.ex.length];
  const own=e?`<div class="en-ev"><span class="en-sm">${e.pick?"Você escolheu":"Você escreveu"}</span><span lang="en">${c?`<s>${esc(c[0])}</s> → <b>${esc(c[1])}</b>`:`${esc(e.resp)} → <b>${esc(e.right)}</b>`}</span>${e.msg&&!(w&&/^(\*[^*]+\* é “|Aqui não é|O curso esperava)/.test(e.msg))?`<span class="en-sm">${md(e.msg)}</span>`:""}</div>`:"";
  const fig=k?it.x===2?`<div class="en-blocks" lang="en">${k.v.map(t=>`<span ${/\*/.test(t)?'class="on"':""}>${esc(t.replace("*",""))}</span>`).join("")}</div>`:`<div class="en-pair" lang="en"><p class="en-sm" lang="pt-BR">Para dizer “${esc(ex[0].replace(/\.$/,""))}”:</p><p class="no"><span aria-hidden="true">✕</span><span>${mark(ex[1],ex[2],"s")}</span></p><p class="yes"><span aria-hidden="true">✓</span><span>${tap(mark(ex[2],ex[1]),ex[0])}</span></p></div>`:"";
  return [`${top(it.base?"Primeiro, o que vem antes":w?"De outro jeito":WAYS[it.x],esc(ptName(p)))}${w?`<div class="en-card">${art(w.id)}</div>`:""}${own}<p class="en-lead">${md(ptRule(p,it.x))}</p>${fig}`,go("next",it.les||it.base?"Continuar":"Treinar")];
}
/* comparar duas frases: a certa e a que o brasileiro costuma escrever */
function compare(Z,it){
  const [pt,bad,ok]=K[it.p].ex[it.e],f=Z.fb,l=order({id:it.p+it.e,o:[ok,bad]});
  if(f)return chose(f.ok,{resp:bad,right:ok,pt,wrong:1},{n:Z.i,why:md(K[it.p].w),say:ok,more:`<p class="en-sm">${esc(pt)}</p>`});
  return [`${top("Qual está certa?",esc(pt),"en-pt")}<div class="en-opts en-list" lang="en">${l.map(i=>opt("chosen","i",i?"x":it.id,esc(i?bad:ok))).join("")}</div>`,check1()];
}
/* "antes, 4 erros em 10; nas últimas 10, 1" */
const grew=g=>`Antes, ${pl(g.was[0],"erro","erros")} em ${g.was[1]}. Nas últimas ${g.now[1]}, ${g.now[0]?g.now[0]:"nenhum"}.`;
/* fim da sessão: um acerto que mostra progresso, um ponto para cuidar e quando volta */
function report(Z){
  const M=D.M,may=Z.res.filter(x=>x.maybe).length,r=Z.res.filter(x=>!x.maybe),ok=r.filter(x=>x.ok).length,card=r.some(x=>x.card),tal=Object.entries(Z.tal||{}).filter(([p])=>M.pts[p]&&!T.LOOSE.has(p));
  const up=tal.map(([p,[a,b]])=>({p,a,b,o:M.pts[p],g:T.growth(M.pts[p])})).filter(x=>x.a&&!x.b&&!isW(x.p)),best=up.filter(x=>x.g).sort((a,b)=>b.a-a.a)[0]||up.filter(x=>x.o.err&&T.look(x.o).run>=2).sort((a,b)=>T.look(b.o).run-T.look(a.o).run)[0]||up.filter(x=>x.a>=2).sort((a,b)=>T.rank(K[b.p]?.u)-T.rank(K[a.p]?.u)||b.a-a.a)[0];
  const win=best?`<div class="en-ev"><span class="en-tag up">Um progresso</span><b>${esc(ptName(best.p))}</b><span class="en-sm">${best.g?grew(best.g):best.o.err?`Você já errou isto, e agora acertou ${T.look(best.o).run} vezes seguidas.`:`Você acertou em ${pl(best.a,"frase","frases")}, sem erro.`}</span></div>`:"";
  const low=tal.filter(([,t])=>t[1]).sort((a,b)=>b[1][1]-a[1][1]||T.weight(M.pts[b[0]])-T.weight(M.pts[a[0]]))[0],lo=low&&M.pts[low[0]],lk=lo&&T.look(lo);
  const care=low?`<div class="en-ev"><span class="en-tag">Um ponto para cuidar</span><b>${esc(ptName(low[0]))}</b>${lo.ev[0]&&lk.err?`<span lang="en">${esc(lo.ev[0].right)}</span><span class="en-sm">${md(lo.ev[0].msg||"")}</span>`:`<span class="en-sm">${md(ptRule(low[0]))}</span>`}<span class="en-sm">${lo.slip&&lo.slip>now()-36e5&&!T.open(lo)?"Foi um deslize: você quase sempre acerta. Esse ponto volta em dois dias.":T.open(lo)&&K[low[0]]&&lk.days>1&&!(lo.les&&T.dayOf(lo.les.ts)===T.dayOf(now()))?"Isto já apareceu em outro dia. Vem aí uma aula curta.":lo.step>=0?`Você já acertou em outra frase. Volta ${when(lo.due)}.`:`Volta ${back(lo)}, em outra frase.`}</span></div>`:"";
  const rest=win||care?"":`<p>${card?"Os cartões certos ficam mais espaçados. Os errados voltam antes.":ok===r.length&&!may?"Nenhum erro nesta sessão.":ok===r.length?"Compare com calma as frases que podiam estar certas.":"As frases que você não soube voltam amanhã."}</p>`;
  return [`${top(esc(Z.title),card?`${ok}\u00a0de\u00a0${r.length} certas`:r.length?`Você acertou ${ok}\u00a0de\u00a0${r.length} de primeira`:"Sessão completa")}${may?`<p class="en-sm">${may===1?"Uma frase podia estar certa e ficou":`${may} frases podiam estar certas e ficaram`} fora da conta.</p>`:""}${win}${care}${rest}${MR.followup(Z)}${offer(tal.map(([p])=>p))}${card?`<div class="en-grid">${[...new Set(r.map(x=>x.id))].map(id=>{const o=X.card(id);return `<div class="en-mini">${art(id,1)}<span><span lang="en">${esc(enOf(id))}</span></span><span class="en-sm en-next">Volta ${when(o.due)}</span></div>`;}).join("")}</div>`:""}`,go("finish","Continuar"),"",1];
}
/* "pode estar certa" várias vezes no mesmo ponto: oferece treino, sem chamar de erro */
const offer=on=>T.offers(D.M,now()).filter(p=>!on||on.includes(p)).slice(0,2).map(p=>`<div class="en-ev"><span class="en-tag up">Se quiser</span><b>${esc(ptName(p))}</b><span class="en-sm">Suas respostas costumam usar outra forma aqui. Não é erro. Dá para treinar a forma do curso em cinco passos.</span><button class="en-btn en-wide" data-a="lesson" data-p="${esc(p)}">Treinar</button></div>`).join("");
/* ---------- teoria ---------- */
const TITLES=["Tente primeiro","Descubra o padrão","A regra","Onde o português engana","Confira","Para guardar"];
function quiz(id,q,o,a,why){const v=D.quiz[D.unit+id],long=o.some(o=>o.length>16);return `<div class="en-quiz"><b>${md(q)}</b><div class="en-opts ${long||o.length===3?"en-list":""}" role="group">${o.map((t,i)=>`<button class="en-opt ${v===undefined?"":i===a?"y":i===v?"n":""}" data-a="quiz" data-q="${id}" data-i="${i}" data-r="${a}" ${v!==undefined?"disabled":""}><span>${md(t)}</span>${v===undefined?"":i===a?ic("check"):i===v?ic("x"):""}</button>`).join("")}</div>${v===undefined?"":`<div class="en-note"><p>${v===a?"Isso. ":"Ainda não. "}${md(why)}</p></div>`}</div>`;}
const rows=l=>`<div class="en-table">${l.map(([a,b,c])=>`<div><b>${md(a)}</b><span>${md(b)}</span>${c?`<span class="en-sm">${md(c)}</span>`:""}</div>`).join("")}</div>`;
const checks=u=>u.CHECK.map((c,i)=>["c"+i,c.q+(c.f?` *${c.f}*`:""),c.o,c.a,c.why]);
function theory(){
  const u=L(),n=Math.min(5,stepOf()),b=u.TH[n],qs=n===4?checks(u):b.filter(x=>x.q).map(x=>x.q);
  const body=n===4?qs.map(q=>quiz(...q)).join(""):b.map(x=>x.q?quiz(...x.q):x.r?rows(x.r):x.h?`<h2>${md(x.h)}</h2>`:para(md(x.t))).join("");
  const left=qs.filter(q=>D.quiz[D.unit+q[0]]===undefined).length;
  return [`${top(`Passo ${n+1} de 6`,TITLES[n])}${body}${n?wide("tback","Passo anterior"):""}`,go("tnext",left?(qs.length>1?`${left===1?"Falta":"Faltam"} ${left}`:"Responda acima"):n<5?"Continuar":"Concluir",left?"disabled":""),"",(n+1)/6];
}
/* as palavras desta unidade, em tela cheia; o Sair volta para a unidade */
function unitWords(){
  const l=words(),due=X.dueCards(l).length;
  return [`${top(esc(L().title),"Palavras desta unidade")}<p class="en-mut">${seen()>=l.length?`As ${l.length} já foram vistas.`:`Você já viu ${seen()} de ${l.length}.`} Toque em uma para ver o cartão.</p><div class="en-grid">${l.map(wordTile).join("")}</div>`,seen()<l.length?go("newwords","Aprender palavras novas"):due?go("cards","Rever os cartões de hoje"):go("exit","Voltar à unidade"),"",seen()/l.length];
}
const openCard=()=>{const w=word(view.w),o=X.card(w.id);return [whole(w,`${w.care&&w.alt?`<p class="en-sm">${md(w.care)}</p>`:""}${w.col&&!noArt(w)?`<p class="en-sm">Combina com: <i lang="en">${esc(w.col)}</i></p>`:""}${o.lv?`<p class="en-sm">Nível ${Math.min(4,o.lv)} de 4. Volta ${when(o.due)}.</p>`:""}`)+(o.lv&&removable(w.id)?`<button class="en-btn en-wide" data-a="drop" data-w="${w.id}">Tirar dos meus cartões</button>`:view.was?`<p class="en-sm" role="status">Fora dos seus cartões.</p><button class="en-btn en-wide" data-a="undrop" data-w="${w.id}">Colocar de volta</button>`:""),go("close","Fechar")];};
/* a palavra que a pessoa guardou por conta própria pode sair; a das unidades por onde ela já passou faz parte do curso */
const removable=id=>{const u=IDX.findIndex(x=>x.words.includes(id));return u<0||u>IDX.findIndex(x=>x.id===D.unit)&&!IDX[u].words.some(w=>w!==id&&X.card(w).lv);};

/* ---------- primeira vez e teste de nível ---------- */
const firstTime=()=>`<div class="en-page en-first"><div class="en-card">${ART.svg("fourfriends","")}</div><div class="en-cx"><h1>Por onde começar?</h1><p class="en-mut">Nada fica trancado. Você troca de unidade quando quiser.</p></div><div class="en-starts">${[["zero","learn","Nunca estudei","Do zero, com desenhos."],["pouco","book","Sei um pouco","Frases do dia a dia."],["teste","tutor","Descobrir meu nível","Até 9 perguntas, da mais fácil em diante."]].map(([m,i,t,d])=>`<button class="en-pick" data-a="start" data-m="${m}"><span class="en-startic">${ic(i)}</span><span><b>${t}</b><span class="en-sm">${d}</span></span>${ic("go")}</button>`).join("")}</div></div>`;
/* Busca pela metade: acertou as duas perguntas do degrau, sobe; errou uma, desce. São no máximo 15 degraus, para caber em 8 perguntas, fora a de abertura: com três unidades no degrau, pergunta da primeira e da última. */
const levelSteps=()=>{const Q=window.EnglishLevel,l=IDX.filter(u=>Q[u.id]),n=Math.min(15,Math.ceil(l.length/2)),at=i=>Math.round(i*l.length/n);return Array.from({length:n},(_,i)=>l.slice(at(i),at(i+1)).map(u=>u.id));};
/* A primeira pergunta é a mais fácil do curso e só abre o teste: certa, a busca começa no meio, como antes; errada, fica na primeira metade. */
function levelStart(){const s=levelSteps();return {k:"nivel",steps:s,lo:0,hi:s.length,at:0,q:0,n:1,half:{},warm:1};}
function levelAnswer(i){
  view.sel=null;const v=view,Q=window.EnglishLevel,s=v.steps[v.at],ok=+i===0;v.n++;v.ok=(v.ok||0)+(ok?1:0);
  if(v.warm){v.warm=0;if(!ok)v.hi=v.hi>>1;v.at=v.hi>>1;return;}
  if(ok&&!v.q&&s.length>1){v.q=1;return;}
  if(ok)v.lo=v.at+1;else{v.hi=v.at;v.half[v.at]=v.q;}
  if(v.lo>=v.hi){v.end=v.lo>=v.steps.length?v.steps.at(-1).at(-1):v.steps[v.lo][v.half[v.lo]||0];v.all=v.lo>=v.steps.length;return;}
  v.at=(v.lo+v.hi)>>1;v.q=0;
}
function levelScreen(){
  const v=view;
  if(v.end){const u=IDX.find(u=>u.id===v.end);return [`${ART.has(u.art)?`<div class="en-card">${ART.svg(u.art,"")}</div>`:""}<div class="en-cx"><p class="en-sm">Você acertou ${v.ok||0} de ${v.n-1}. Comece por aqui:</p><h1>${uName(u)}</h1><p class="en-lead"><b>${esc(u.title)}</b></p><p class="en-mut" lang="en">${esc(u.sub)}</p></div><p class="en-mut">${v.all?"Você acertou até o fim. Comece pela última unidade, ou escolha o que rever.":u===IDX[0]?"É o começo de tudo: frases curtas, com desenho.":"O que vem antes você mostrou que já sabe. Se achar difícil ou fácil, troque."}</p>${wide("lvlpick","Escolher outra")}`,go("lvlgo","Começar aqui",`data-u="${u.id}"`),"",1];}
  const id=v.steps[v.at].at(-v.q),x=window.EnglishLevel[id],o=order({id:"n"+id,o:x.o}).filter(Boolean);o.splice([1,2,0,0,1,2,2,0][(v.n-1)%8],0,0);   // a certa em rodízio: tocar sempre no mesmo lugar não leva longe
  return [`${top(`Pergunta ${v.n}. Como se diz em inglês?`,esc(x.q),"en-pt")}<div class="en-opts en-list" lang="en">${o.map(i=>opt("lvl","i",i,esc(x.o[i]))).join("")}</div>${wide("lvl","Não sei","ask",'data-i="9"')}`,go("confirm","Continuar",v.sel?"":"disabled"),"",Math.min(.9,v.n/10)];
}

/* ---------- desenhar ---------- */
let lastKey="",sheetWas="",badges={};
const SHEETS={
  unidades:()=>{const done=partsDone();return [`As ${IDX.length} unidades`,`<button class="en-btn en-wide" data-a="level">Descobrir meu nível</button>${[[0,"Para começar do zero"],[1,"Para seguir em frente"],[2,"Para conversar sobre tudo"],[3,"Para ir mais longe"]].filter(([e])=>level(e).length).map(([e,t])=>`<section class="en-list-sec"><div class="en-cx"><h3>${t}</h3><p class="en-sm">Unidades ${uNum(level(e)[0])} a ${uNum(level(e).at(-1))}</p></div><div class="en-units">${level(e).map(u=>unitRow(u,done)).join("")}</div></section>`).join("")}`];}
};
const sheetHTML=()=>{if(!sheet)return "";const [t,h]=SHEETS[sheet]();const full=sheet==="unidades",title=`<h2 id="enSheetT" tabindex="-1">${t}</h2>`;return `<dialog class="en-sheet ${full?"en-full":""} ${sheetWas===sheet?"":"new"}" aria-labelledby="enSheetT"><div>${full?`<div class="en-sheethead"><button class="en-round" data-a="unsheet" aria-label="Fechar">${ic("x")}</button>${title}</div>`:title}${h}</div></dialog>`;};
/* o mesmo botão, depois de redesenhar */
const sign=e=>{if(!e||!e.dataset?.a)return "";return Object.entries(e.dataset).filter(([k])=>k!=="x").map(([k,v])=>`[data-${k}="${CSS.escape(v)}"]`).join("");};
/* A página tem uma única rolagem. Ao girar, preserva os próprios campos, a seleção
   e os controles de áudio. Não duplicar IDs nem reconstruir a sessão. */
const landscape=matchMedia("(orientation:landscape) and (min-width:640px) and (min-height:300px)");
const ink=window.EnglishInk?.(SHELL,arrangeLesson,ripe);
function arrangeLesson(){
  const page=$(".en-focus .en-page");
  if(!page||page.classList.contains("en-ink-page"))return;
  const focused=document.activeElement,foot=$(".en-foot>div");
  if(page.restoreColumns)page.restoreColumns();
  if(landscape.matches&&!page.querySelector(".en-alert,.en-res")){
    const parts=[...page.children],find=s=>parts.find(e=>e.matches(s));
    const intro=find(".en-cx"),picture=find(".en-card"),story=find(".en-story"),settings=find(".serie-ajustes");
    const card=find(".en-cardwrap:not(.en-small)"),answer=find("#ans"),free=find(".en-escrita");
    let kind="",left=[],right=[],omit=[];
    if(view?.k==="mais"&&view.reading&&find(".en-quiz")){
      kind="reading";left=[intro,find(".en-livre"),find(".en-player")];
    }else if(story||settings||picture&&find("ol.en-path")){
      kind=story?"reading":settings?"episode":"catalog";
      const gloss=foot?.querySelector(".en-gloss")?.parentElement;
      if(gloss){
        left=[intro,gloss,gloss.nextElementSibling];
        omit=[picture,find(".en-note")];
      }else left=[intro,picture,story&&find(".en-note")];
      if(!story)left=[picture,intro];
      if(settings&&!story){
        right=[settings,find('[data-a="serieperg"]'),foot?.querySelector('[data-a="seriepula"]')?.parentElement];
      }
    }else if(card?.querySelector(":scope>.art")){
      kind="word";left=[card.querySelector(":scope>.art")];
    }else if(find(".en-flip")){
      kind="turn";left=[intro,find(".en-player")];
    }else if(free){
      kind="write";left=[intro,free.querySelector(".en-cx")];
    }else if(find(".en-drop")){
      kind="assemble";left=parts.filter(e=>!e.matches(".en-tiles"));
    }else if(answer&&intro){
      kind="write";left=parts.filter(e=>e!==answer&&!e.matches(".en-tools,[data-a=dunno],[data-a=reread]"));
    }else if(intro&&find(".en-ev")&&find(".en-pair,.en-blocks")){
      kind="rule";left=[intro,find(".en-ev")];
    }else if(view?.k==="teoria"&&find(".en-table")&&find("h2")){
      kind="rule";left=parts.slice(0,parts.indexOf(find("h2")));
    }
    if(kind){
      const groups=[left,right].map(list=>list.filter(Boolean));
      const moved=new Set(groups.flat());
      const hidden=omit.filter(Boolean);
      groups[1].push(...parts.filter(e=>!moved.has(e)&&!hidden.includes(e)));
      if(groups.every(g=>g.length)){
        const undo=[];
        const take=e=>{const slot=document.createComment("en");e.before(slot);undo.push(()=>slot.replaceWith(e));};
        for(const e of hidden){take(e);e.remove();}
        const cols=groups.map(list=>{
          const section=document.createElement("div");section.className="en-col";
          for(const e of list){take(e);section.append(e);}
          return section;
        });
        page.dataset.split=kind;
        page.append(...cols);
        page.restoreColumns=()=>{
          for(const fn of undo)fn();
          cols.forEach(e=>e.remove());
          delete page.dataset.split;delete page.restoreColumns;
        };
      }
    }
  }
  if(focused!==document.body&&focused?.isConnected&&focused!==document.activeElement)focused.focus({preventScroll:true});
}
landscape.addEventListener("change",()=>{arrangeLesson();$(".en-w.on")?.scrollIntoView({block:"nearest"});below();});

function render(){
  pen();F.at(D.ses?.st==="ask"&&D.ses.items[D.ses.i]?.k==="say"&&!view);
  const Z=D.ses,b=document.body,old=$(".en-main"),keep=old?old.scrollTop:0,back=sign(document.activeElement)||(sheetWas&&!sheet?wasFocus:"");let full=null,key;
  if(sheet&&!sheetWas)wasFocus=sign(document.activeElement);
  if(!D.began&&view?.k!=="nivel"){             // primeira vez no curso
    b.className="en";b.innerHTML=`<main class="en-main">${firstTime()}</main>${sheetHTML()}`;const same=lastKey==="inicio";lastKey="inicio";return after(same?back:"");
  }
  if(view?.k==="nivel"){full=levelScreen();key="n"+view.n+(view.end?"f":"");}
  else if(!L()){                              // unidade ainda não carregada, ou sem internet na primeira vez
    b.className="en";b.innerHTML=`<main class="en-main"><div class="en-page">${failed?`<div class="en-empty"><h1>Sem conexão</h1><p class="en-mut">Confira a internet e tente de novo. Seu progresso está guardado.</p><button class="en-btn en-go en-wide" data-a="again">Tentar de novo</button></div>`:'<p class="en-mut" role="status">Abrindo…</p>'}</div></main>${sheetHTML()}`;
    lastKey="";return after();
  }
  if(full){}
  else if(view?.k==="livro"){full=BK.screen();key="b"+BK.key();}
  else if(view?.k==="serie"){full=SR.screen();key="a"+SR.key();}
  else if(view?.k==="estudo"){full=ST.screen();key="e"+ST.key();}
  else if(view?.k==="practice"){full=readToday();key="pr"+view.at;}
  else if(view?.k==="mudo"){full=noVoice();key="m";}
  else if(view?.k==="teoria"){full=theory();key="t"+stepOf();}
  else if(view?.k==="historia"&&Z){full=story(B.units.find(u=>u.id===ofPhrase(Z.items[Z.i].id)),Z);full[3]=Z.bar;key="h"+Z.i;}
  else if(view?.k==="fala"){full=F.pack();key="f";}
  else if(view?.k==="cartao"){full=openCard();key="o"+view.w;}
  else if(view?.k==="palavras"){full=unitWords();key="p"+D.unit;}
  else if(view?.k==="mais"){full=MR.screen();key="q"+MR.key();}
  else if(view?.k==="assunto"){full=DK.screen();key="d"+DK.key();}
  else if(Z&&view?.k!=="menu"){const it=Z.items[Z.i],pre=preparation(Z,it);full=pre?pre:Z.st==="end"?(Z.items[0].k==="say"?F.report(Z):report(Z)):it.k==="say"?F.screen(Z,it):it.k==="card"?cardScreen(Z,it):it.k==="mini"?mini(it):it.k==="cmp"?compare(Z,it):it.k==="hear"?hear(Z,it):it.k==="dit"?dictation(Z,it):it.k==="story"?story(B.units.find(u=>u.id===it.u),Z):it.k==="ask"?ask(Z,it):it.k==="free"?freeText(Z,it):phrase(Z,it);if(Z.st!=="end")full[3]=Z.bar=Math.max(Z.bar||0,Z.i/Z.items.length);key=pre?"prepare"+Z.i:"s"+Z.i+Z.st+Z.try;}
  // o dia concluído é contado no fim da lição, dentro da página, e sai com ela
  const over=full&&(!view&&Z?.st==="end"||view?.p==="fim"),spot=over||!full&&D.tab==="aprender"&&learn==="path";
  if(!full)key=D.tab+D.unit+(D.tab==="aprender"?learn:"");
  if(dayAt&&dayAt!==key){dayAt="";SHELL?.dayMoved?.();}
  const strip=spot&&SHELL?.dayStrip?.()||"";if(strip)dayAt=key;
  if(full&&strip)full[0]+=strip;
  if(full){
    const v=Math.round((full[3]||0)*100);
    b.className="en en-focus "+(full[4]||"")+(full[2]==="en-pickfoot"?" en-told":"");
    b.innerHTML=`<div class="en-bar"><button class="en-round" data-a="exit" aria-label="Sair">${ic("x")}</button><div class="en-prog" role="progressbar" aria-label="Progresso" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${v}" ${view?.k==="cartao"?"hidden":""}><i style="width:${v}%"></i></div>${SD.button()}<button class="en-round" data-a="relatar" aria-haspopup="dialog" aria-label="Reportar um problema">${ic("flag")}</button></div><main class="en-main"><div class="en-page">${unsaved?FULL:""}${full[0]}</div></main>${full[1]?`<footer class="en-foot ${full[2]||""}"><div>${full[1]}</div></footer>`:""}`;
  }else{
    const {tutor:n,cartoes:c}=todo();
    b.className="en";
    b.innerHTML=`<main class="en-main">${unsaved?FULL:""}${strip}${V[D.tab]()}</main>${sheetHTML()}`;badges={tutor:n,cartoes:c};
  }
  if(full)arrangeLesson();
  if(full&&!view&&!key.startsWith("prepare")&&Z?.st==="ask"&&!Z.try&&key!==lastKey&&voice&&navigator.userActivation?.hasBeenActive){const t=said(Z.items[Z.i]);if(t)setTimeout(()=>say(t),300);}
  const same=key===lastKey;if(same)$(".en-main").scrollTop=keep;else if(/^(palavras|mais|assunto)$/.test(view?.k)&&view.at)$(".en-main").scrollTop=view.at;lastKey=key;if(view?.k==="livro")BK.after(!same);if(view?.k==="serie")SR.after();
  $(".en-w.on")?.scrollIntoView({block:"nearest"});       // a palavra tocada nunca fica atrás do significado
  after(same?back:"",Boolean(full));
}
/* ainda há o que ver abaixo: o rodapé mostra uma seta até a pessoa chegar ao fim */
function below(){const m=$(".en-main"),f=$(".en-foot");if(m&&f)f.classList.toggle("en-below",m.scrollHeight-m.scrollTop-m.clientHeight>14);}
document.addEventListener("scroll",below,true);addEventListener("resize",below);document.fonts?.ready.then(below);
let wasFocus="",dayAt="";
/* nenhuma palavra sozinha na última linha: as duas últimas andam juntas, quando cabem */
/* Conferir só acende quando há o que conferir, como nas telas de escolher */
function ripe(){if(ink?.visible())return;const n=$("#enNext"),m=$("#ans");if(n&&/^check/.test(n.dataset.a)&&(m||D.ses?.tiles))n.disabled=!(m?m.value.trim():(D.ses.put||[]).length);}
document.addEventListener("input",ripe);
/* o que está sendo escrito fica guardado mesmo se o app for fechado à força */
let typing=0;document.addEventListener("input",e=>{if(e.target.id!=="ans")return;clearTimeout(typing);typing=setTimeout(()=>{if($("#ans")&&D.ses){keepDraft();save();}},400);});
function tie(){
  /* só o fim do parágrafo: no meio, a vírgula seguinte cairia para a outra linha */
  const last=n=>{for(let e=n;e;e=e.parentElement){if(e!==n&&getComputedStyle(e).display!=="inline")return true;for(let x=e.nextSibling;x;x=x.nextSibling)if(x.textContent.trim())return false;}return true;};
  for(const root of document.querySelectorAll(".en-page,.en-foot,.en-sheet")){
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),l=[];
    for(let n;n=w.nextNode();){const m=last(n)&&n.data.match(/^(.*\S\s+\S+\s+)(\S+\s+\S+)\s*$/s);if(m&&m[2].length<=22&&!n.parentElement.closest(".en-story,.en-long,.en-sr,s,u,textarea,svg")&&!/flex|grid/.test(getComputedStyle(n.parentElement).display))l.push([n,m[1].length]);}
    for(const [n,at] of l){const s=document.createElement("span");s.className="en-tie";s.append(n.splitText(at));n.after(s);}
  }
}
/* folha aberta de verdade, e o foco no lugar certo para teclado e leitor de tela */
function after(back,full){
  keyboardArea();tie();ripe();below();FD.after();SHELL?.state({tab:D.tab,badges,first:!D.began,full:Boolean(sheet)||document.body.classList.contains("en-focus")});
  const z=D.ses;
  ink?.mount(z&&z.st==="ask"?JSON.stringify([z.at,z.i,z.items[z.i]?.id,z.try]):"",Boolean(z?.try));
  const d=$(".en-sheet");
  if(d){d.showModal();if(sheet==="unidades"&&sheetWas!==sheet)d.querySelector(".en-unitrow[aria-current=true]")?.scrollIntoView({block:"center"});(sheetWas===sheet&&back&&d.querySelector(back)||d.querySelector("h2")).focus({preventScroll:true});}
  else{
    const i=$("#ans"),h=$(".en-res h1,.fala-res h2");
    if(i&&!i.hidden&&(matchMedia("(pointer:fine)").matches||D.ses?.typed)){i.focus({preventScroll:true});i.setSelectionRange(i.value.length,i.value.length);}
    else if(h)h.focus({preventScroll:true});
    else if(back)$(back)?.focus({preventScroll:true});
    else if(full&&!i){const m=$(".en-main");m.tabIndex=-1;m.focus({preventScroll:true});}
  }
  for(const m of document.querySelectorAll(".en-main,.en-foot .en-body"))if(m.scrollHeight>m.clientHeight+1&&!m.querySelector("button:not(:disabled),input,textarea,summary"))m.tabIndex=0;
  sheetWas=sheet;LK.dress();
}

/* ---------- ações ---------- */
const pause=()=>{view=D.ses?{k:"menu"}:null;};
/* o cartão aberto em uma lista de palavras volta para ela, na mesma altura */
const toList=()=>{if(view?.k!=="cartao"||!view.list)return false;view=view.list;return true;};
/* Livro e série: carregar o texto, desenhos e guardar palavra nos cartões */
const shelf={load:l=>Promise.all(l.map(src=>script(src,true))),art:(id,label)=>ART.svg(id,label),cover:id=>`<span class="en-cover" data-c="${id}">${ART.has(id)?ART.svg(id,""):""}</span>`,
  before:u=>IDX.findIndex(x=>x.id===D.unit)<IDX.findIndex(x=>x.id===u),cardId:en=>{const id=en.replace(/ /g,"-");return unitOf(id)?id:"x:"+en;},known:id=>id.startsWith("x:")?Boolean(D.extra[id])&&!X.card(id).off:X.card(id).lv>0,
  keep:(w,s,pt)=>{const c=w.en.replace(/ /g,"-"),id=unitOf(c)?c:"x:"+w.en;if(id.startsWith("x:"))D.extra[id]={en:w.en,pt,form:w.w.replace(/[’']s$/,""),s:[s.en,s.pt]};if(!X.card(id).lv)X.grade(id,true);}};
/* Livro (english-book.js): recebe daqui só o que usa */
const BK=window.EnglishBook.attach({D:()=>D,studied:()=>studied(),ic,esc,md,go,picks,check:check1,chose,wide,top,gloss,newWords,opt,voice:()=>voice,save:()=>save(),view:()=>view,setView:v=>{view=v;},leave:pause,...shelf});
/* Série em áudio (english-series.js): recebe daqui só o que usa */
const SR=window.EnglishSeries.attach({D:()=>D,studied:()=>studied(),ic,esc,md,go,picks,check:check1,chose,wide,two,top,gloss,newWords,seg,voice:()=>voice,names:voiceNames,app:()=>Boolean(OWN()),speak:speakAs,hush:()=>hush(),render:()=>{keepDraft();render();},save:()=>save(),view:()=>view,setView:v=>{view=v;},leave:pause,...shelf});
/* Séries e músicas de verdade (english-study.js): recebe daqui só o que usa */
const ST=window.EnglishStudy.attach({line,D:()=>D,studied:()=>studied(),ic,esc,md,go,wide,two,top,opt,order,result,praise,check:check1,voice:()=>voice,outside:(place,text)=>SHELL?.search?.(place,text)??false,view:()=>view,setView:v=>{view=v;},leave:pause,...shelf});
/* Palavras mais usadas (english-more.js): recebe daqui só o que usa */
const DK=window.EnglishDecks.attach({D:()=>D,ic,esc,go,top,ring,tile:wordTile,load:l=>loadAll(l.map(unitOf)),sort:l=>IDX.flatMap(u=>u.words.filter(w=>l.includes(w))),due:l=>X.dueCards(l),lv:id=>X.card(id).lv,view:()=>view,setView:v=>{view=v;},begin:(title,items,set)=>{begin(title,items);if(D.ses)D.ses.set=set;}});
const MR=MW.attach({note,allowed:readyPhrase,D:()=>D,named,hear:()=>voice&&!quiet(),audio:t=>voice?player(t):"",ic,esc,go,wide,top,ring,tile:wordTile,load,due:l=>X.dueCards(l),lv:id=>X.card(id).lv,view:()=>view,setView:v=>{view=v;},begin:(title,items,set,from)=>{begin(title,items);D.ses.set=set;if(from)D.ses.from=from;}});
/* Procurar palavra (english-find.js): recebe daqui só o que usa */
const FD=window.EnglishFind.attach({D:()=>D,esc,script,name:named});
/* Falar (english-speech.js): recebe daqui só o que usa */
const F=window.EnglishSpeech.attach({D:()=>D,ic,esc,md,go,seg,player,now,begin,loadAll,next,natural:T.natural,save:()=>save(),hush:()=>hush(),voice:()=>voice,by:id=>BY[id],all:()=>ALL.filter(readyPhrase),unit:()=>({...L(),S:L().S.filter(readyPhrase)}),setView:v=>{view=v;},render:()=>{keepDraft();render();}});
/* Efeitos sonoros e o botão de alto-falante (english-sound.js): as duas chaves ficam com as preferências do curso */
const SD=window.EnglishSound.attach({ic,voice:()=>voice,hush:()=>hush(),effects:()=>D.fx!==0,reads:()=>D.ler!==0,set:(k,on)=>{if(on)delete D[k];else D[k]=0;save();}});
/* Tocar em uma palavra da frase (english-look.js): as palavras viram botão depois da tela pronta, e a janela abre por cima, sem redesenhar */
const LK=window.EnglishLook.attach({esc,ic,md,voice:()=>voice,small:w=>SMALL.has(w),
  files:()=>Promise.all([window.EnglishGloss?0:script("english-gloss.js").then(wire),script("english-senses.js"),script("english-senses-more.js")]),
  sentences:ids=>loadAll(ids.map(ofPhrase)).then(()=>ids.map(id=>BY[id])),
  pack:w=>{const x=MW.words().find(x=>x.en===w);return x?[x.pt,...x.alt].join("; "):"";},
  card:en=>{const id=en.replace(/ /g,"-");return unitOf(id)?id:"";},has:id=>X.card(id).lv>0,
  keep:({id,extra})=>{if(extra)D.extra[id]=extra;if(!X.card(id).lv)X.grade(id,true);save();}});
function look(b){hush();SD.play("toque");readOut(LK.word(b));LK.open(b);}
/* Ler as palavras: a voz diz o que a pessoa tocou, sempre depois do efeito, nunca por cima dele. Só entra onde o texto já está à vista:
   em Ouvir, no ditado e nas perguntas em que uma opção está errada em inglês, a leitura entregaria a resposta ou ensinaria o erro */
const readOut=(t,wait=60)=>{if(D.ler===0||!voice||!t)return;clearTimeout(soon);soon=setTimeout(()=>say(t),wait);};
function touched(name,b){
  const Z=D.ses;
  if(name==="tile")return Z.tiles[+b.dataset.i];
  if(name==="word"||name==="livropal"||name==="seriepal")return b.textContent;
  if(name==="flip"&&!Z.flip)return word(Z.items[Z.i].id).en;
  if(name==="opt")return b.textContent||word(b.dataset.w)?.en;
  if(name==="chosen"&&Z?.items[Z.i].k!=="cmp")return BY[b.dataset.i]?.model;
  return "";
}
/* a frase inteira, ao acertar: só a que a pessoa montou ou escreveu; a escolhida e a do ditado ela acabou de ouvir */
function right(name){
  const Z=D.ses,it=Z?.items[Z.i],f=Z?.fb;if(!f||view||name==="self")return "";
  if(it.k==="card")return name==="checkcard"?word(it.id).en:"";
  return /^(new|rev|again|fix|gap|back)$/.test(it.k)&&(it.k==="gap"||/^(montar|escrever)$/.test(modeOf(it,BY[it.id])))?f.right:"";
}
const CHECKS=new Set(["confirm","check","checkcard","self"]);
const unitDone=()=>L()&&partsDone()(IDX.find(u=>u.id===D.unit))>=PARTS;
/* o resultado que acabou de aparecer: certo, quase, fim da sessão ou unidade inteira pronta. Devolve quanto dura */
function effect(name,was){
  const Z=D.ses;
  if(name==="next"&&Z?.st==="end"&&was.st!=="end"||name==="tnext"&&stepOf()>=6)return SD.play(unitDone()&&!was.done?"conquista":"fim");
  const r=CHECKS.has(name)&&lastKey!==was.key&&$(".en-res");if(!r)return 0;
  if(r.matches(".bad"))return name==="self"?0:SD.play("quase");
  if(!r.matches(".good"))return 0;
  const long=SD.play("acerto");readOut(right(name),long+120);return long;
}
/* O "!" (english-report.js): o que está na tela agora. A resposta da pessoa vai à parte, só se ela quiser. */
const about=()=>{
  const v=view&&view.k!=="menu"?view:null,Z=D.ses,o=(item,part,text,want="",mine="")=>({unit:ofPhrase(item)||D.unit,item,part,text,want,mine,ask:!Z?.fb});   // ask: ainda sem resposta, e o relato não pode entregar a do curso
  if(v?.k==="livro")return {unit:"",...BK.about()};
  if(v?.k==="serie")return {unit:"",...SR.about()};
  if(v?.k==="estudo")return {unit:"",...ST.about()};
  if(v?.k==="nivel"){if(v.end)return {...o("nivel."+v.end,"nivel",uName(IDX.find(u=>u.id===v.end))),unit:v.end};const id=v.steps[v.at].at(-v.q),x=window.EnglishLevel[id];return {...o("nivel."+id,"nivel",x.q,x.o[0]),unit:id,ask:true};}
  if(v?.k==="teoria"){const n=Math.min(5,stepOf());return o(`${D.unit}.regra.${n+1}`,"regra",`${L().title}: ${TITLES[n]}`);}
  if(v?.k==="cartao"){const w=word(v.w);return {...o("cartao."+w.id,"cartao",w.pt,w.en),unit:unitOf(w.id)||"",ask:false};}
  if(v?.k==="palavras")return o(D.unit+".","curso",L().title);
  if(v?.k==="assunto")return {...o("assunto."+(v.n||"lista"),"curso",DK.name(v.n)||"Por assunto"),unit:""};
  if(v?.k==="mais")return {...o("mais."+(v.n||"lista"),"curso","Palavras mais usadas"),unit:v.n||""};
  if(v?.k==="fala")return o("fala.pacote","fala","Pacote de voz");
  if(!Z)return o(D.unit+".","curso",L()?.title||"");
  const it=Z.items[Math.min(Z.i,Z.items.length-1)],f=Z.fb,s=BY[it.id],u=v?.k==="historia"||it.k==="story"?storyUnit():null;
  if(Z.st==="end")return o((Z.set||D.unit)+".fim","fim da sessão",Z.title);
  if(u){const k=(v||Z).pick;return o(u.id+".T","historia",k?plain(u.T.text.flat()[k[0]][0]):u.T.title);}
  if(it.k==="card"){const w=word(it.id);return {...o("cartao."+w.id,"cartao",w.pt,f?.want||w.en,f?.resp||""),unit:unitOf(w.id)||""};}
  if(it.k==="mini")return {...o("regra."+it.p,"aula curta",ptName(it.p),ptRule(it.p,it.x||0)),ask:false};
  if(it.k==="cmp"){const [pt,bad,ok]=K[it.p].ex[it.e];return o(`regra.${it.p}.${it.e}`,"comparar",pt,ok,f?f.pick?bad:ok:"");}
  if(it.k==="hear"||it.k==="ask"){const x=part(it.id);return o(it.id,it.k==="hear"?"ouvir":"pergunta",it.k==="hear"&&!x.say?x.pt:x.q,x.o[x.a],f?x.o[f.pick]:"");}
  if(it.k==="free"){const x=freeOf(it);return o(it.id,"escrita livre",x.pt,x.model,f?.resp||"");}
  return o(it.id,{dit:"ditado",say:"fala"}[it.k]||"frase",s?.pt||s?.q||"",s?.model||"",f?.resp||"");
};
const tellProblem=()=>SHELL?.report(window.EnglishReport.subject(about(),id=>{const u=IDX.find(u=>u.id===id);return u?uName(u):MW.name(id);},q=>Boolean(document.querySelector(q))));
const act={
  prepared:()=>{const z=D.ses,it=z?.items[z.i];if(it&&preparation(z,it))it.prepared=true;},
  confirm:()=>{const h=holder(),x=h?.sel;if(!x)return;h.sel=null;return act[x.a]({dataset:x});},
  tab:b=>{D.tab=b.dataset.t;pause();lastKey="";},learn:b=>{learn=b.dataset.m;},tounit:()=>{learn="path";D.tab="aprender";lastKey="";},frases:()=>{phrases=!phrases;},
  resumeplan:()=>dailyFocus()?.go(),
  focus:()=>{const f=focus();if(D.ses?.st==="end")D.ses=null;return f.go();},
  palavras:()=>{view={k:"palavras"};},// A escolha manual pertence à unidade aberta. Só o plano segue a fila global.
  newwords:()=>startCards(words().filter(id=>!X.card(id).lv&&!X.card(id).off).slice(0,5).map(id=>({k:"card",id}))),teoria:()=>{if(stepOf()>=6){D.steps[D.unit]=0;for(const k in D.quiz)if(new RegExp("^"+D.unit+"[a-bd-z]").test(k))delete D.quiz[k];}view={k:"teoria"};},
  serie:b=>series(b.dataset.s),lesson:b=>{const p=b.dataset.p;return loadAll([...unitsOf(p),K[K[p]?.base]?.u,...(D.M.pts[p]?.ev||[]).map(e=>ofPhrase(e.id))]).then(()=>{if(D.ses?.st==="end")D.ses=null;lesson(p);});},
  shorten:()=>{const ids=proof(),n=L().S.filter(s=>D.M.done[s.id]).length;D.short[D.unit]={on:1,ids,tot:n+ids.length};return act.prove();},prove:()=>begin("Provar a regra",mixed(newOnes().slice(0,D.size).map(s=>({k:"new",id:s.id})))),full:()=>{D.short[D.unit]={off:1};},skipset:()=>{D.ref["="+D.unit]=1;},skipmore:()=>{D.ref["+"+D.unit]=D.ref["="+D.unit]=1;},beyond:()=>beyond()?.go(),skipref:()=>{D.ref[D.unit]=1;},
  vozes:()=>{SHELL.openVoices();},
  ligarlivre:()=>act.ligar(null,true),ligar:(_,livre=false,pessoa="")=>{const id=D.unit,mine=()=>D.calls=D.calls||{u:[],rever:[]};hush();SHELL.calls.open({livre:livre===true,pessoa,perguntas:livre===true?null:guidedQuestions(),unidade:IDX.findIndex(x=>x.id===id)+1,
    aoRever:f=>{mine().rever=[{antes:f.antes,depois:f.depois,porque:f.porque,ts:now()},...mine().rever].slice(0,6);save();render();},
    aoFim:r=>{if(r.falas>=3)studied();if(livre!==true&&r.falas>=3&&!mine().u.includes(id))mine().u.push(id);const t=day();t.lg=(t.lg||0)+1;save();render();}});},
  ouvir:()=>{if(voice){delete D.steps["mudo"+D.unit];return listen();}view={k:"mudo"};},mute:()=>{D.steps["mudo"+D.unit]=1;D.ses=null;view=null;D.tab="aprender";},
  ler:()=>script("english-gloss.js").then(read),hear:b=>{const x=part(D.ses.items[D.ses.i].id);choose(+b.dataset.i,x.o[+b.dataset.i],x.o[x.a]);},ask:b=>{const x=part(D.ses.items[D.ses.i].id);choose(+b.dataset.i,`${x.q} ${x.o[+b.dataset.i]}`,x.o[x.a]);},
  word:b=>{(view?.k==="historia"?view:D.ses).pick=[+b.dataset.s,+b.dataset.k];},unword:()=>{(view?.k==="historia"?view:D.ses).pick=null;},reread:()=>script("english-gloss.js").then(()=>{view={k:"historia"};}),unread:()=>{view=null;},
  keep:b=>{const id=b.dataset.w;if(id.startsWith("x:")){const u=storyUnit(),[s,k]=(view?.k==="historia"?view:D.ses).pick,[en,pt]=u.T.text.flat()[s],raw=chunks(en).filter(c=>c.w)[k].w,m=meaning(raw,u);D.extra[id]={en:m.en,pt:m.pt,form:raw,s:[plain(en),pt]};}if(!X.card(id).lv)X.grade(id,true);},
  drop:b=>{view.was=X.drop(b.dataset.w);},undrop:b=>{X.undrop(b.dataset.w,view.was);delete view.was;},
  cards:()=>startCards(),cardmode:b=>{D.cardMode=b.dataset.m;},filter:b=>{D.filter=b.dataset.m;return loadAll(dueUnits());},group:b=>{const u=b.dataset.u;D.open=(D.open||D.unit)===u?"-":u;return D.open==="-"?null:load(u);},
  open:b=>{const w=b.dataset.w;return load(unitOf(w)).then(()=>{view={k:"cartao",w,list:/^(palavras|mais|assunto)$/.test(view?.k)?{...view,at:$(".en-main").scrollTop}:null};});},close:()=>{if(!toList())pause();},
  units:()=>{sheet="unidades";},unit:b=>{if(b.dataset.u===D.unit){sheet="";D.tab="aprender";return;}return openUnit(b.dataset.u);},
  start:b=>{const m=b.dataset.m;if(m==="teste")return act.level();return openUnit(m==="zero"?IDX[0].id:(IDX.find(u=>u.id==="c5")||IDX[0]).id).then(()=>{D.began=true;view=null;});},
  level:()=>script("english-level.js").then(()=>{sheet="";view=levelStart();}),lvl:b=>levelAnswer(b.dataset.i),lvlgo:b=>openUnit(b.dataset.u).then(()=>{D.began=true;view=null;D.ses=null;}),lvlpick:()=>openUnit(IDX[0].id).then(()=>{D.began=true;view=null;sheet="unidades";}),
  exit:()=>{if(BK.exit()||SR.exit()||ST.exit()||MR.exit()||DK.exit()||toList())return;if(view?.k==="nivel"){view=null;if(D.began)pause();return;}if(view?.k==="historia"){view=null;return;}if(view&&view.k!=="menu"){pause();return;}if(D.ses?.st==="end")D.ses=null;pause();},
  finish:()=>{const n=D.ses?.set,from=D.ses?.from;D.ses=null;view=n?DK.has(n.slice(2))?{k:"assunto",n:n.slice(2)}:{k:"mais",n,...(from?{from}:{})}:null;D.tab=n&&!from?"cartoes":"aprender";},
  readtoday:useToday,nexttoday:()=>{if(++view.at>=view.ids.length){day().reading=1;pause();}},
  speaktoday:()=>{if(view?.k==="practice"&&F.ready())return F.act.falar(null,view.ids);},
  mixwords:()=>randomSet(true),mixsent:()=>randomSet(false),aheadwords:aheadWords,
  reveal:()=>{keepDraft();D.ses.items[D.ses.i].reveal=true;},
  cardnew:()=>cardAnswer(true),opt:b=>{const w=D.ses.items[D.ses.i].id;cardAnswer(b.dataset.w===w,word(b.dataset.w).en);},flip:()=>{if(!D.ses.flip){D.ses.flip=1;$(".en-inner")?.classList.add("on");}},self:b=>{const Z=D.ses,w=word(Z.items[Z.i].id);cardAnswer(Boolean(b.dataset.ok),"",false,practiceLevel(Z.items[Z.i],w)>=3?gapAnswer(w):w.en);},
  checkcard:()=>{const v=($("#ans")?.value||"").trim().toLowerCase().replace(/[’‘`´]/g,"'").replace(/[.!?]+$/,"").replace(/\s+/g," ");if(!v)return;const Z=D.ses,w=word(Z.items[Z.i].id),r=cardCheck(w,v,practiceLevel(Z.items[Z.i],w));draft="";cardAnswer(Boolean(r.ok),v,r.near,r.want);},
  chosen:b=>{
    const Z=D.ses,it=Z.items[Z.i],s=BY[it.id],x=BY[b.dataset.i];
    if(it.k==="cmp"){const ok=b.dataset.i===it.id;Z.fb={ok,pick:ok?0:1};Z.st="fb";if(!ok&&!it.again)Z.items.push({...it,again:1});return;}
    if(x===s)return answer(s.model);
    const know=it.again?[]:T.wrongChoice(D.M,s,x,now(),new Set(IDX.flatMap(u=>u.words)));know.forEach(p=>tally(Z,p,0));if(it.k==="new")day().nv++;else if(it.day)day().rv++;if(!it.again){Z.items.push({k:"again",id:s.id,again:1});Z.res.push({id:s.id,ok:false,p:[]});}
    Z.fb={state:"errada",means:/^resposta curta/.test(x.nota)?"":x.pt,resp:x.model,right:s.model,causes:[],end:true,teach:know.map(p=>isW(p)?`<i lang="en">${esc(T.cap(enOf(p.slice(2))))}</i> é “${esc(word(p.slice(2))?.pt||"")}”.`:`<b>${esc(ptName(p))}.</b> ${md(ptRule(p,T.explain(D.M,p)))}`).join(" "),plan:[it.again?"":"Esta frase volta no fim, e de novo amanhã."].filter(Boolean)};Z.st="fb";
  },
  semsom:()=>{D.quiet=now()+36e5;D.ses=view=null;note("Tudo bem. Por uma hora, o próximo passo não vai ser de ouvir.");},mode:b=>{const it=D.ses.items[D.ses.i];if(it.m)it.m=b.dataset.m;else if(easyU(D.unit))D.modes[D.unit]=b.dataset.m;else D.mode=b.dataset.m;Object.assign(D.ses,{put:null,tiles:null});draft="";},tile:b=>{D.ses.put.push(+b.dataset.i);},untile:b=>{D.ses.put.splice(+b.dataset.i,1);},
  freecheck:()=>{const Z=D.ses,x=freeOf(Z.items[Z.i]),v=($("#ans")?.value||"").trim();if(v.split(/\s+/).length<3)return;draft="";Z.fb={free:T.free(v,x),resp:v};Z.st="fb";(D.free=D.free||{})[x.unit]=v;D.M.done[x.id]={ok:true,ts:now(),times:(D.M.done[x.id]?.times||0)+1};},
  freeagain:()=>{const Z=D.ses;draft=Z.fb.resp;Z.fb=null;Z.st="ask";},freeskip:next,
  skipword:()=>{const Z=D.ses;if(Z.items[Z.i]?.extra&&Z.st==="ask"&&!Z.try)next();},
  skipask:skipAsk,hint:()=>{D.ses.hint=(D.ses.hint||0)+1;},dunno:()=>{const Z=D.ses,it=Z.items[Z.i],dit=it.k==="dit",know=it.again||dit?[]:T.dunno(D.M,BY[it.id],now(),it.p);know.forEach(p=>tally(Z,p,0));if(!it.again&&it.k==="new")day().nv++;else if(it.day)day().rv++;if(!it.again){Z.items.push({k:it.k==="dit"?"dit":"again",id:it.id,p:it.p,again:1});Z.res.push({id:it.id,ok:false,p:[]});}Z.fb={state:"nao-reconhecida",dunno:1,right:BY[it.id].model,causes:[],resp:"",end:true,teach:know.map(p=>`<b>${esc(ptName(p))}.</b> ${md(ptRule(p,T.explain(D.M,p)))}`).join(" "),plan:[it.again?"":dit?"Esta frase volta no fim.":"Esta frase volta no fim, e de novo amanhã."].filter(Boolean)};Z.st="fb";},
  check:()=>{const Z=D.ses,m=$("#ans"),v=m?m.value:(Z.put||[]).map(i=>Z.tiles[i]).join(" ");if(v.trim()){draft="";answer(v);}},
  retry:()=>{const Z=D.ses;draft=Z.items[Z.i].k==="gap"?"":Z.fb.resp;Z.try=1;Z.st="ask";Z.fb0=Z.fb;Z.put=[];Z.tiles=null;},show:()=>{D.ses.fb.end=true;},next,contest,
  tnext:()=>{day().rule=1;D.steps[D.unit]=Math.min(6,stepOf()+1);inRule();if(stepOf()>=6)pause();},tback:()=>{D.steps[D.unit]=Math.max(0,stepOf()-1);},
  quiz:b=>{
    const {q,i,r}=b.dataset;D.quiz[D.unit+q]=+i;inRule();if(q[0]!=="c")return;
    const c=L().CHECK[+q.slice(1)],fill=k=>c.f?(c.o[0]==="Sim"?`${c.f} ${c.o[k]}`:c.f.replace(/___ ?/,c.o[k]==="(nada)"?"":m=>c.o[k]+m.slice(3))):c.o[k],p=isW(c.p)?c.p:T.skillFrom(c.p,fill(+i===+r?+!c.a:+i),fill(c.a),{unit:D.unit})||c.p,t=day();t.n++;if(+i===+r){t.ok++;T.praise(D.M,p,now());return;}
    T.lapse(D.M,p,{resp:fill(+i),right:fill(c.a),msg:c.why,pick:1},now());
  },
  ...BK.act,livro:b=>{sheet="";return BK.act.livro(b);},...SR.act,...ST.act,...MR.act,...DK.act,
  unsheet:()=>{sheet="";},
  
  ...F.act,
  reset:()=>{if(!X.restart())return;D=X.data;save();return start();},undoreset:()=>{const done=X.undo();D=X.data;if(done)save();return start();},again:()=>start()
};
/* ---------- voz: a escolhida em Configurações (core/voices.js); sem ela, a do Android pela ponte ou a do navegador ---------- */
const VOZ=window.LanceVoice,OWN=()=>SHELL?.voices?.on()?SHELL.voices:null;
/* Devagar dura perto do dobro do normal. Bem devagar (Mais > Voz devagar) ainda faz uma pausa entre as palavras.
   A, the, to e of ficam com a palavra seguinte: sozinhas, a voz leria "a" como o nome da letra. */
const SLOW=.46,PAUSE=350,apart=t=>t.replace(/\b(an?|the|to|of) +(?=\S)/gi,"$1\u00a0").split(/ +/).filter(w=>/[\p{L}\d]/u.test(w)).map(w=>w.replace(/\u00a0/g," "));
/* Há vozes que encurtam a velocidade pedida (no A35, .46 dura só 1,4 vez o normal). Com elas, Devagar fala por partes: "She walks | to work | every day." */
const HOLD=220,EDGE=/^(an?|the|to|of|at|in|on|for|from|with|by|and|but|or|because|that|when|if|since|every|my|your|his|her|our|their|this|these|those)$/i;
function pieces(t){
  const w=t.split(/ +/).filter(x=>/[\p{L}\d]/u.test(x)),bare=x=>x.replace(/[^\p{L}']/gu,""),stop=x=>/[,.;:!?]$/.test(x),out=[];let g=[];
  for(const x of w){if(g.length&&(stop(g.at(-1))||!EDGE.test(bare(g.at(-1)))&&(g.length>=4||g.length>=2&&EDGE.test(bare(x))))){out.push(g);g=[];}g.push(x);}
  if(g.length===1&&out.length&&!stop(out.at(-1).at(-1)))out.at(-1).push(g[0]);else if(g.length)out.push(g);
  const one=out[0];if(out.length===1&&one.length>3){const m=EDGE.test(bare(one[1]))?1:2;out.splice(0,1,one.slice(0,m),one.slice(m));}
  return out.map(x=>x.join(" "));
}
/* enquanto a voz fala, nenhum efeito por cima. Nem toda voz avisa que terminou: vale o tempo que a frase costuma levar */
let until=0,soon=0;const talking=()=>performance.now()<until;
function say(t,v=.92,device=false){
  until=performance.now()+(v==="slow"?2:1)*(700+t.split(/\s+/).length*420);
  const slow=v==="slow",wide=slow&&D.slow===2;
  if(!device&&OWN()?.say(t,{slow:slow?wide?2:1:0,groups:pieces(t),fail:()=>say(t,v,true)})||voice==="app")return;
  const short=()=>{try{return Boolean(VOZ.encurta?.());}catch(e){return false;}};
  const parts=wide?apart(t):slow&&voice==="android"&&short()?pieces(t):[t],rate=slow?SLOW:v;
  try{
    if(voice==="android")return parts.length>1&&VOZ.pausado?VOZ.pausado(parts.join("\n"),rate,wide?PAUSE:HOLD):VOZ.falar(t,rate);
    speechSynthesis.cancel();for(const p of parts){const u=new SpeechSynthesisUtterance(p);u.lang="en-US";u.voice=voice;u.rate=rate;speechSynthesis.speak(u);}
  }catch(e){}
}
const hush=()=>{clearTimeout(soon);until=0;SD.stop();SR.stop();try{SHELL?.voices?.stop();if(voice==="android")VOZ.parar();else if(voice)speechSynthesis.cancel();}catch(e){}};
/* Série: cada personagem com a sua voz e o seu tom; quando a fala termina, chama done */
function voiceNames(){try{return voice==="android"?String(VOZ.vozes?.()||"").split("\n").filter(Boolean):voice?speechSynthesis.getVoices().filter(v=>/^en[-_]US/.test(v.lang)&&v.localService).map(v=>v.name):[];}catch(e){return [];}}
let spoken=0,heard=null;
window.lanceVoiceDone=n=>{if(n===spoken){const f=heard;heard=null;f?.();}};
function speakAs(t,{rate,name,tone,app,pace,next},done){
  const n=++spoken,own=app&&OWN(),end=()=>window.lanceVoiceDone(n);heard=done;
  try{
    if(own&&own.say(t,{voice:app,tone,pace,next,end,fail:()=>{if(n===spoken&&voice&&voice!=="app")speakAs(t,{rate,name:"",tone:1},done);}}))return;
    if(voice==="app")return;
    if(voice==="android")return VOZ.dizer?VOZ.dizer(t,rate,name,tone,n):VOZ.falar(t,rate);
    speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="en-US";u.voice=speechSynthesis.getVoices().find(v=>v.name===name)||voice;u.rate=rate;u.pitch=tone;u.onend=end;speechSynthesis.speak(u);
  }catch(e){}
}
function voices(){
  const before=voice;
  if(!voice||voice==="app")try{if(VOZ)voice=VOZ.disponivel()?"android":null;else{const l=speechSynthesis.getVoices();voice=l.find(v=>v.lang==="en-US"&&/natural|google|samantha/i.test(v.name))||l.find(v=>/^en[-_]US/.test(v.lang))||l.find(v=>/^en/.test(v.lang))||null;}}catch(e){}
  if(!voice&&OWN())voice="app";
  if(voice!==before&&L()&&D.began){keepDraft();render();}
}
window.lanceVoiceReady=voices;
const keepDraft=()=>{const m=$("#ans");if(m&&!m.hidden)draft=m.value;if(D.ses)D.ses.draft=draft;};
// Só depois do toque explícito. Nenhum gabarito entra na leitura ou no treino.
function confirmSpacing(){
 const z=D.ses,it=z.items[z.i],text=$("#ans").value;
 let expected=BY[it.id]?.model;
 if(it.k==="card"){
  const w=word(it.id);expected=X.card(w.id).lv>=3?gapAnswer(w):w.en;
 }else if(it.k==="gap"){
  const [w,a,b]=hole(it);expected=w.slice(a,b+1).join(" ");
 }
 const norm=s=>s.trim().toLowerCase().replace(/[.!?]+$/,""),join=s=>s.replace(/\s/g,"");
 if(typeof expected!=="string"||norm(expected)===norm(text)||join(norm(expected))!==join(norm(text)))return true;
 return window.confirm("Confira os espaços em “"+text+"”. Quer conferir assim mesmo?");
}
function run(name,b,read=false){
  if(busy)return;
  if(!read&&b?.id==="enNext"&&ink?.visible()){
    void ink.check(()=>{
      if(!b.isConnected||!confirmSpacing())return;
      if(name==="freecheck"&&$("#ans").value.trim().split(/\s+/).length<3){note("Escreva pelo menos três palavras.");return;}
      run(name,b,true);
    });
    return;
  }
  const typed=document.activeElement?.id==="ans";keepDraft();hush();
  if(D.ses)D.ses.typed=typed||(["next","mode","hint","retry"].includes(name)&&D.ses.typed);
  if(/^(tile|untile|word|livropal|seriepal|flip)$/.test(name))SD.play("toque");
  readOut(touched(name,b),name==="flip"?480:60);
  const was={st:D.ses?.st,key:lastKey,done:/^t?next$/.test(name)&&unitDone()};
  const done=()=>{if(D.ses)D.ses.draft=draft;save();if(name==="flip"&&$(".en-inner"))setTimeout(render,460);else render();effect(name,was);};
  const r=act[name](b);
  if(!r?.then)return done();
  busy=true;r.then(()=>{failed="";},()=>{failed=name;note("Esta parte não abriu. Confira a internet e tente de novo.");}).then(()=>{busy=false;done();});
}
function note(t){$(".en-toast")?.remove();const d=document.createElement("p");d.className="en-toast";d.setAttribute("role","alert");d.textContent=t;document.documentElement.append(d);setTimeout(()=>d.remove(),5000);}
/* marca a opção sem redesenhar: o som que está tocando continua */
function select(b){
  if(busy)return;const {sel,...x}=b.dataset;holder().sel=x;const t=touched(x.a,b);if(t)hush();if(t||!talking()){SD.play("toque");readOut(t);}
  for(const o of document.querySelectorAll("[data-sel]"))o.setAttribute("aria-pressed",o===b);
  const n=$("#enNext");if(n)n.disabled=false;save();
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-a]");if(!b||b.disabled||swiped&&b.matches(".en-flip,[data-a=tile],[data-a=untile]"))return;
  if(b.dataset.a==="findword")return $(".en-find input")?.focus();
  if(b.dataset.a==="relatar"){keepDraft();return tellProblem();}                      // por cima da tela: não apaga o que foi escrito nem corta o som
  if(b.dataset.a==="som")return SD.toggle();
  if(b.dataset.a==="olhar")return look(b);
  if("sel" in b.dataset)return select(b);if(b.dataset.a==="say")return say(b.dataset.x,b.dataset.v==="slow"?"slow":.92);run(b.dataset.a,b);
});
document.addEventListener("cancel",e=>{if(e.target.matches("dialog.en-sheet")){e.preventDefault();run("unsheet");}},true);
document.addEventListener("toggle",e=>{const p=e.target.dataset?.p;if(p)opened[e.target.open?"add":"delete"](p);},true);
document.addEventListener("keydown",e=>{
  if(sheet||LK.on()||e.isComposing||e.target.closest?.(".en-ink")||ink?.visible()&&e.key==="Enter")return;
  const n=$("#enNext");
  /* na história, uma parada só no teclado: as setas andam de palavra em palavra */
  if(e.target.matches?.(".en-w")){
    if(e.key==="Enter"||e.key===" "){e.preventDefault();return e.target.click();}
    if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();const l=[...document.querySelectorAll(".en-w")];return l[l.indexOf(e.target)+(e.key==="ArrowRight"?1:-1)]?.focus();}
  }
  if(e.key==="Enter"&&!e.target.matches(".en-solto")&&(e.target.id==="ans"||!e.target.closest("button,summary,a"))){if(n&&!n.disabled){e.preventDefault();n.click();}}
  else if(e.key==="Escape"){if(window.lanceNativeBack())e.preventDefault();}
  else if(/^[1-4]$/.test(e.key)&&e.target.id!=="ans"&&(D.ses||/^(livro|estudo)$/.test(view?.k))&&view?.k!=="menu")document.querySelectorAll(".en-opt[data-sel]")[+e.key-1]?.click();
});
/* Botões fixos (menu, topo, X e rodapé): quando o dedo toca com a página ainda deslizando, o navegador só para a página e o clique não vem.
   Aqui a ação sai ao soltar o dedo no mesmo botão. Mouse, teclado e leitor de tela seguem pelo clique comum. */
const FIXED=".en-bar button,.en-foot button";
let press=null,done=0;
const touchAt=e=>{const t=e.changedTouches[0];return document.elementFromPoint(t.clientX,t.clientY)?.closest?.("button");};
document.addEventListener("touchstart",e=>{const b=e.target.closest?.(FIXED);press=b&&e.touches.length===1&&!b.closest(".en-body")?b:null;},{passive:true});
document.addEventListener("touchcancel",()=>{press=null;});
document.addEventListener("touchend",e=>{
  const b=press;press=null;if(!b)return;
  if(e.cancelable)e.preventDefault();
  if(touchAt(e)!==b||b.disabled)return;
  done=e.timeStamp;document.activeElement?.blur?.();b.click();
},{passive:false});
/* se o clique do navegador ainda vier, é o mesmo toque: uma ação só */
document.addEventListener("click",e=>{if(done&&e.isTrusted&&e.pointerType==="touch"&&e.timeStamp-done<350&&e.target.closest?.(FIXED)){done=0;e.preventDefault();e.stopImmediatePropagation();}},true);
/* arrastar o cartão virado: direita = lembrei, esquerda = não lembrei */
let drag=null,swiped=false;
document.addEventListener("pointerdown",e=>{const c=e.target.closest(".en-flip");if(c&&D.ses?.flip&&e.isPrimary&&!busy)drag={x:e.clientX,y:e.clientY,c,d:0};});
document.addEventListener("pointermove",e=>{if(!drag)return;const d=e.clientX-drag.x;if(!drag.on&&Math.abs(d)<10)return;drag.on=true;drag.d=d;drag.c.style.transition="none";drag.c.style.transform=`translateX(${d}px) rotate(${d/28}deg)`;drag.c.dataset.side=d>70?"sim":d<-70?"nao":"";});
const drop=e=>{
  if(!drag)return;const {c,d,on}=drag;drag=null;if(!on)return;
  swiped=true;setTimeout(()=>{swiped=false;},60);
  if(e.type==="pointerup"&&Math.abs(d)>70)return run("self",{dataset:{ok:d>0?"1":""}});
  c.style.transition="";c.style.transform="";c.dataset.side="";
};
document.addEventListener("pointerup",drop);document.addEventListener("pointercancel",drop);
/* montar a frase arrastando: do banco para dentro dela, de um lugar para outro, ou para fora. Tocar continua valendo. */
let tile=null;
const inner=()=>document.querySelector(".en-drop"),place=(x,y)=>{
  const box=inner()?.getBoundingClientRect();if(!box||x<box.left-16||x>box.right+16||y<box.top-24||y>box.bottom+16)return -1;
  const l=[...inner().querySelectorAll("button")].filter(b=>b!==tile.b),k=l.findIndex(b=>{const r=b.getBoundingClientRect();return y<r.top-4||y<=r.bottom+4&&x<r.left+r.width/2;});return k<0?l.length:k;
},marks=k=>{const l=[...inner()?.querySelectorAll("button")||[]].filter(b=>b!==tile?.b);l.forEach((b,i)=>{b.classList.toggle("antes",i===k);b.classList.toggle("depois",k===l.length&&i===k-1);});};
document.addEventListener("pointerdown",e=>{const b=e.target.closest?.(".en-tiles [data-a=tile],.en-tiles [data-a=untile]");tile=b&&!b.disabled&&e.isPrimary&&!e.button&&!busy&&D.ses?.put?{b,x:e.clientX,y:e.clientY,i:+b.dataset.i,put:b.dataset.a==="untile"}:null;});
document.addEventListener("pointermove",e=>{if(!tile)return;const x=e.clientX-tile.x,y=e.clientY-tile.y;if(!tile.on&&Math.hypot(x,y)<10)return;tile.on=true;tile.b.classList.add("leva");tile.b.style.transform=`translate(${x}px,${y}px)`;marks(place(e.clientX,e.clientY));});
const lay=e=>{
  if(!tile?.on){tile=null;return;}
  const {b,i,put}=tile,k=e.type==="pointerup"?place(e.clientX,e.clientY):null,Z=D.ses;marks(-2);tile=null;b.classList.remove("leva");b.style.transform="";
  swiped=true;setTimeout(()=>{swiped=false;},60);
  if(k===null||!Z?.put||!b.isConnected||!put&&k<0)return;
  const [v]=put?Z.put.splice(i,1):[i];if(k>=0)Z.put.splice(k,0,v);
  SD.play("toque");save();render();
};
document.addEventListener("pointerup",lay);document.addEventListener("pointercancel",lay);
/* botão voltar do Android: fecha a folha, sai do exercício, volta para Aprender; só então deixa sair do app */
window.lanceNativeBack=()=>{
  if(SD.close(true)||LK.close())return true;
  if(sheet){run("unsheet");return true;}
  if(view?.k==="nivel"){run("exit");return true;}
  if(!D.began||!L())return false;
  if((view&&view.k!=="menu")||(D.ses&&view?.k!=="menu")){run("exit");return true;}
  if(D.tab!=="aprender"){run("tab",{dataset:{t:"aprender"}});return true;}
  if(learn==="explore"){run("learn",{dataset:{m:"path"}});return true;}
  return false;
};
document.addEventListener("visibilitychange",()=>{if(document.hidden){keepDraft();hush();save();}else if(!frozen&&X.mend(),L()&&D.began&&!sheet&&(!D.ses||view?.k==="menu")&&!view?.w&&!/teoria|nivel/.test(view?.k||""))render();});
/* Em tablets o campo sobe quando a área visível encolhe com o teclado.
   Focar com a caneta ou com um teclado físico não deve deslocar a página. */
let fullHeight=0,layoutWidth=0;
function keyboardArea(){
 const v=SHELL?parent.visualViewport:window.visualViewport,h=Math.min(innerHeight,v?.height||innerHeight);
 if(Math.abs(layoutWidth-innerWidth)>60){fullHeight=0;layoutWidth=innerWidth;}
 fullHeight=Math.max(fullHeight,h);
 const writing=document.activeElement?.id==="ans"&&!document.activeElement.hidden;
 document.documentElement.toggleAttribute("data-writing-keyboard",writing&&fullHeight-h>110);
}
window.addEventListener("resize",keyboardArea);
if(SHELL)parent.visualViewport?.addEventListener("resize",keyboardArea);
for(const name of ["focusin","focusout"])document.addEventListener(name,()=>requestAnimationFrame(keyboardArea));
/* caneta: o exercício não muda de tamanho durante o primeiro traço.
   A caneta avisa ao chegar perto; se o primeiro sinal já for um traço, a tela só muda no próximo passo. */
const pen=()=>{if(D.pen)document.documentElement.dataset.pen="";};
document.addEventListener("pointerover",e=>{if(e.pointerType==="pen"&&!D.pen){D.pen=1;save();if(!e.buttons)pen();}},true);
/* ---------- abrir ---------- */
function start(){
  failed="";
  const gone=()=>{if(D.ses?.items.some(x=>x.id&&x.k!=="card"&&!BY[x.id]&&!part(x.id)&&!(x.k==="free"&&freeOf(x))))D.ses=view=null;};
  if(D.ses){view={k:"menu"};draft=D.ses.draft||"";if(D.ses.items.some(x=>itemUnit(x)&&!exists(itemUnit(x))))D.ses=view=null;}
  wire();render();means();
  return loadAll([D.unit,...(D.ses?.items||[]).map(itemUnit)]).then(()=>D.ses?.items.some(x=>x.k==="story"||x.q)?script("english-gloss.js"):0).then(()=>{gone();if(L())render();voices();const more=[...new Set(dueUnits())].filter(id=>exists(id)&&!loaded(id));return more.length?loadAll(more).then(()=>{if(!D.ses||view?.k==="menu")render();}).catch(()=>{}):0;},()=>{failed="start";render();});
}
const SET=window.EnglishSettings.attach({ink,D:()=>D,addVoice:draw=>SHELL.voices.add(draw),save:()=>{save();render();},voice:()=>voice,canSpeak:()=>F.can(),spoken:()=>F.ready(),calls:()=>canCall()?SHELL.calls:null,text:(...t)=>SHELL.text(...t),reset:()=>{const was=X.data;run("reset");return X.data!==was;},kept:()=>X.kept(),unreset:()=>{X.unrestart();D=X.data;lastKey="";save();void start();},before:()=>X.before(),undo:()=>run("undoreset"),speech:()=>{D.ses&&pause();run("falapacote");SHELL.open("english");}});
/* o que o app pede ao curso */
window.EnglishCourse={
  /* From the widget of the phone: a free call, with the person already chosen. Without a phone that can call, the course just opens. */
  call:pessoa=>{if(canCall())act.ligar(null,true,pessoa);},
  tab:k=>{const side=k==="explorar"?"explore":"";if(side)k="aprender";if(side&&side!==learn){learn=side;lastKey="";if(D.tab===k&&(!view||view.k==="menu")&&!sheet&&L()&&D.began)render();}if(k!==D.tab||view&&view.k!=="menu"||sheet){sheet="";keepDraft();D.tab=k;pause();lastKey="";save();render();}},
  back:()=>window.lanceNativeBack(),
  day:()=>{keepDraft();render();},
  visible:on=>{if(!on){keepDraft();hush();F.at(false);if(D.ses&&view?.k!=="menu"){if(D.ses.st==="end")D.ses=null;pause();render();}else if(view?.k==="serie")render();save();}else if(L()&&!sheet&&(!D.ses||view?.k==="menu"))render();},
  busy:()=>Boolean(view?.k==="teoria"||D.ses&&view?.k!=="menu"||view?.k==="livro"||view?.k==="serie"||view?.k==="estudo"||F.busy()),
  freeze:(keep=true)=>{if(keep){keepDraft();save();}frozen=true;},
  /* O que veio de outro aparelho entra aqui, na memória, sem recarregar a página. No meio de qualquer coisa, nada entra: quem pede tenta depois. */
  quiet:()=>!frozen&&!sheet&&!window.EnglishCourse.busy()&&!(view&&view.k!=="menu"),
  own:()=>{if(!frozen)keepDraft();return D;},
  take:next=>{
    if(!window.EnglishCourse.quiet())return false;
    const was=D,began=D.began;X.data=D=X.clean(next);
    if(!X.save()){X.data=D=was;return null;}                 // sem espaço: fica como estava
    unsaved=false;lastKey="";const typing=/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||"");
    if(!began&&D.began)start();else if(L()&&!typing)render();
    return true;
  },
  /* O aparelho disse um instante depois se guardou: o aviso entra ou sai ali mesmo, sem mexer no que a pessoa está escrevendo. */
  room:kept=>{unsaved=!kept;const main=document.querySelector(".en-main"),told=document.querySelector("#enFull");if(kept)told?.remove();else if(!told)main?.insertAdjacentHTML("afterbegin",FULL);},
  settings:box=>SET.draw(box)
};
if(D.reports.length&&SHELL?.adopt(D.reports)){D.reports=[];save();}   // relatos de antes da lista única
start();SHELL?.ready();
try{if(!VOZ)speechSynthesis.addEventListener("voiceschanged",voices);}catch(e){}
})();
