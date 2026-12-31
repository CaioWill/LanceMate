/* SPDX-License-Identifier: AGPL-3.0-only */
/* O tutor: que habilidade cada frase testa, qual delas falhou, o que lembrar de cada aluno e o que vem agora.
   Só contas e listas, sem tela: a mesma conta roda nos testes. */
(function(root){
"use strict";
const T=root.EnglishTutor,{K,ORDER}=root.EnglishSkills,DAY=T.DAY;
const set=s=>new Set(s.split(" "));
/* ---------- 1. Unidades em ordem ---------- */
/* habilidades que quase toda frase toca: não servem para dizer o que faltou */
const SOFT=/^(order\.gen|prep\.gen|pron\.subj|be\.extra|art\.my|pron\.dup|to\.base|tense\.aff)$/;
const rank=u=>{u=String(u||"");return u[0]==="c"?+u.slice(1)||1:/^\d+$/.test(u)?12+ +u:13;};
const levelOf=s=>{const id=s.id||"",u=s.unit||(/^c?\d+(?=\.)/.exec(id)||[])[0];if(u)return rank(u);const p=/^r-([a-z0-9]+?)\d+$/.exec(id);return Math.max(13,p&&K[p[1]]?rank(K[p[1]].u):13);};

/* ---------- 2. O que uma frase certa testa ---------- */
const BE=set("am is are was were"),NOW=set("am is are"),SUBJ=set("i you he she it we they"),OBJ=set("me him us them"),POSS=set("my your his her our their its"),PREP=set("of for to in on at by with from about into behind under next near between over beside");
const WH=set("what where who when why how which whose many much old long time often"),DAYS=set("monday tuesday wednesday thursday friday saturday sunday"),HOUR=/^(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|half|quarter|noon|midnight)$/;
const JOB=set("student teacher doctor nurse driver singer plumber mechanic waiter detective dentist inventor pilot cook engineer customer guest passenger neighbor");
const ADJ=set("happy sad angry sick ill married tired hungry thirsty busy wrong alone beautiful expensive difficult easy boring funny delicious empty dirty clean tall short old young strong new small big large long brown black blue white red green yellow good bad early late heavy sunny fast ready brave great different important useful comfortable cheap narrow wide soft dark light sweet salty spicy hot cold warm quiet shy crowded generous rich poor favorite nice beautiful wet available kind famous safe dangerous strange healthy careful");
const UNC=set("water coffee milk tea juice bread meat rice cheese sugar fruit hair help work music money homework furniture advice noise traffic luggage baggage soccer cash food breakfast lunch dinner english gas snow rain blood salt");
const DIRECT=set("watch call help marry join remember touch leave visit obey avoid attend enter forget ask clean open close fix paint ride meet answer cross miss catch use study read write eat drink buy sell"),MOVE=set("go walk drive run come fly travel ride move return get bring take"),GIVE=set("give tell bring show send lend teach offer");
const PAIR=/ ((complain|complains|complained|talk|talking|talked|think|thinks|thinking|thought|ask|asked|worry|worried|worrying|dream|dreams|story|know) about|(agree|agrees|agreed|help|helped) (\w+ )?with|(depend|depends) on|on vacation|(proud|afraid|full|tired|made|kind|instead) of|good at|(arrive|arrived|arrives) (at|in)|(spend|spent|spends) (\w+ ){1,3}on|(borrow|borrowed) (\w+ ){1,4}from|from (home|the|my|your|recife|salvador|brazil|another)|with (my|your|his|her|their|us|me|them|long|blue|brown)|in (english|the rain|love)) /;
const kinds=w=>T.kinds(w),is=(w,t)=>kinds(w).some(k=>k.t===t),base=w=>is(w,"base");
const past=(t,i)=>is(t[i],"past")&&!BE.has(t[i])&&!/^(did|had|used)$/.test(t[i])&&!/^(have|has|had|not|been|be|is|are|am|was|were|did|to|a|the|my|get|got)$/.test(t[i-1]||"")&&!(is(t[i],"base")&&!/^(yesterday|ago|last)$/.test(t.find(w=>/^(yesterday|ago|last)$/.test(w))||""));
const subjAt=(t,i)=>{const w=t[i]||"";return SUBJ.has(w)||/^(the|a|an|this|that|these|those|there|everyone|someone|anyone|nina|theo|rosa|biscuit|here|today)$/.test(w)||POSS.has(w)||/'s$/.test(w)||/^(people|children|dogs|cats|birds|babies)$/.test(w);};
/* a palavra que abre a pergunta (is, do, can, did…) e quem vem depois dela */
const MODALS=set("can could will would should must may might"),AUX=w=>BE.has(w)||MODALS.has(w)||/^(do|does|did|have|has)$/.test(w);
function opener(t){if(AUX(t[0])&&!/^(have|has|do)$/.test(t[0]))return 0;for(let i=0;i<t.length-1;i++)if(AUX(t[i])&&(subjAt(t,i+1)||t[i+1]==="not")&&(i===0||!SUBJ.has(t[i-1])&&(WH.has(t[i-1])||WH.has(t[i-2])||t.slice(0,i).some(w=>/^(if|when)$/.test(w))||/^(yes|no|hi|hello|sorry|evening|morning|night)$/.test(t[i-1])||WH.has(t[0]))))if(!/^(have|has)$/.test(t[i])||t.slice(i+2,i+6).some(w=>is(w,"pp")||w==="been"))return i;return -1;}
const at=(t,f)=>{for(let i=0;i<t.length;i++){const r=f(t[i],i);if(r)return Array.isArray(r)?r:[i,r===true?1:r];}return null;};
const third=(t,i)=>{const a=t[i-1]||"",b=t[i-2]||"",c=t[i-3]||"";return /^(he|she|it|who|everyone|someone|nobody|nina|theo|rosa|biscuit)$/.test(a)||/^(always|never|usually|often|sometimes|really|also)$/.test(a)&&third(t,i-1)||!/s$/.test(a)&&(POSS.has(b)||/^(the|this|that|a|every)$/.test(b)||ADJ.has(b)&&(POSS.has(c)||c==="the"))&&!/^(i|you|we|they|to|people|children|men|women|parents)$/.test(a);};
const many=(t,i)=>{const a=t[i-1]||"",b=t[i-2]||"";return /^(i|you|we|they|people|children|men|women)$/.test(a)||/^(always|never|usually|often|sometimes|really|also)$/.test(a)&&many(t,i-1)||/[^s']s$/.test(a)&&/^(the|my|your|his|her|our|their|these|those|two|three)$/.test(b);};
const Q=(t,q,re)=>{if(!q)return null;const i=opener(t);return i>=0&&re.test(t[i])?[i,2]:null;};
const Z={                                       // cada linha devolve onde a habilidade aparece: [primeira palavra, quantas]
"be.pro":t=>at(t,(w,i)=>NOW.has(w)&&(SUBJ.has(t[i-1])||SUBJ.has(t[i+1])&&!/^(what|who)$/.test(t[i+2]||""))),
"be.n":t=>at(t,(w,i)=>/^(is|are)$/.test(w)&&t[i+1]!=="there"&&(i>0&&!SUBJ.has(t[i-1])&&!WH.has(t[i-1])&&!/^(there|this|that|these|those|here|today|tomorrow|and|but|yes|no|if|when)$/.test(t[i-1])||(i===0||WH.has(t[i-1]))&&(POSS.has(t[i+1])||t[i+1]==="the"))),
"be.miss":t=>at(t,(w,i)=>BE.has(w)&&t[i+1]&&!/^(there|not)$/.test(t[i+1])&&!SUBJ.has(t[i+1])&&!t.slice(i+1,i+4).some(x=>is(x,"ing")||is(x,"pp")&&!ADJ.has(x)||x==="going")&&t[i-1]!=="there"),
"be.extra":t=>t.some(w=>AUX(w))?null:at(t,(w,i)=>(is(w,"base")||is(w,"s"))&&(third(t,i)||many(t,i))),
"be.age":t=>at(t,(w,i)=>w==="years"&&t[i+1]==="old"&&i>1&&[i-2,1]||w==="how"&&t[i+1]==="old"&&[i,2]),
"be.feel":t=>at(t,(w,i)=>/^(hungry|thirsty)$/.test(w)&&[Math.max(0,i-1),2]),
"there":t=>t.includes("used")||t.includes("use")?null:at(t,(w,i)=>w==="there"&&(BE.has(t[i+1])?[i,2]:BE.has(t[i-1])&&i>0?[i-1,2]:null)),
"be.was":t=>at(t,(w,i)=>/^(was|were)$/.test(w)&&t[i-1]!=="there"&&t[i+1]!=="there"&&!t.includes("if")&&!t.includes("born")),
"quest.be":(t,q)=>Q(t,q,/^(am|is|are|was|were)$/),"quest.do":(t,q)=>Q(t,q,/^(do|does)$/),"quest.can":(t,q)=>Q(t,q,/^(can|could)$/),"quest.mod":(t,q)=>Q(t,q,/^(should|will|would|must|may|might)$/),"quest.did":(t,q)=>Q(t,q,/^did$/),"quest.perf":(t,q)=>Q(t,q,/^(have|has)$/),
"quest.who":(t,q)=>q&&t[0]==="who"&&is(t[1]||"","s")&&!/^(is|was|does|has)$/.test(t[1])?[0,2]:null,
"short":t=>/^(yes|no)$/.test(t[0])&&t.length<6&&t.length>2&&AUX(t[2]||"")?[2,1]:null,
"neg.be":t=>at(t,(w,i)=>w==="not"&&(BE.has(t[i-1])||BE.has(t[i-2])&&SUBJ.has(t[i-1]))),
"neg.do":t=>at(t,(w,i)=>w==="not"&&/^(do|does)$/.test(t[i-1]||"")&&[i-1,2]),
"neg.can":t=>at(t,(w,i)=>w==="not"&&/^(can|could)$/.test(t[i-1]||"")&&[i-1,2]),
"neg.mod":t=>at(t,(w,i)=>w==="not"&&/^(should|will|would|must|may|might)$/.test(t[i-1]||"")&&[i-1,2]),
"neg.did":t=>at(t,(w,i)=>w==="not"&&t[i-1]==="did"&&[i-1,2]),
"neg.perf":t=>at(t,(w,i)=>w==="not"&&/^(have|has)$/.test(t[i-1]||"")&&[i-1,2]),
"neg.never":t=>at(t,w=>w==="never"),
"neg.one":t=>at(t,w=>/^(nobody|nothing|none|anybody|anyone|anything|noone)$/.test(w)),
"art.job":t=>at(t,(w,i)=>/^an?$/.test(w)&&(JOB.has(t[i+1])||ADJ.has(t[i+1])&&JOB.has(t[i+2]))&&t.slice(0,i).some(x=>BE.has(x))),
"art.a":t=>at(t,(w,i)=>w==="a"&&!JOB.has(t[i+1])&&!/^(lot|bit|little|few|headache|fever|cough)$/.test(t[i+1]||"")),
"art.an":t=>at(t,w=>w==="an"),
"art.the":t=>at(t,(w,i)=>w==="the"&&!/^(morning|afternoon|evening|left|right|best|worst|most|same)$/.test(t[i+1]||"")),
"art.my":t=>at(t,(w,i)=>/^(my|your)$/.test(w)&&i<t.length-1),
"art.name":t=>at(t,w=>/^(nina|theo|rosa)('s)?$/.test(w)),
"art.adj":t=>at(t,(w,i)=>ADJ.has(w)&&(NOW.has(t[i-1])||t[i-1]==="not")&&(i===t.length-1||/^(and|but|today|here|now)$/.test(t[i+1]))&&!t.includes("are")),
"art.unc":t=>at(t,(w,i)=>w==="hair"&&ADJ.has(t[i-1])&&[i-1,2]),
"art.zero":t=>at(t,(w,i)=>UNC.has(w)&&w!=="hair"&&w!=="help"&&w!=="work"&&/^(like|likes|love|loves|eat|eats|drink|drinks|buy|buys|sell|sells|play|plays|want|wants|need|needs|understand|never|always|a|speak|speaks)$/.test(t[i-1]||"")&&t[i-1]!=="a"),
"prep.time":t=>at(t,(w,i)=>w==="in"&&(HOUR.test(t[i+1]||"")||/^an?$/.test(t[i+1]||""))&&/^(minutes?|hours?|days?|weeks?|months?)$/.test(t[i+2]||"")),
"prep.meal":t=>at(t,(w,i)=>w==="for"&&/^(breakfast|lunch|dinner)$/.test(t[i+1]||"")),
"prep.after":t=>at(t,(w,i)=>/^(after|before)$/.test(w)&&t[i+1]&&!SUBJ.has(t[i+1])),
"prep.home":t=>at(t,(w,i)=>w==="at"&&/^(home|work|school)$/.test(t[i+1]||"")),
"prep.hour":t=>at(t,(w,i)=>w==="at"&&HOUR.test(t[i+1]||"")),
"prep.day":t=>at(t,(w,i)=>w==="on"&&DAYS.has((t[i+1]||"").replace(/s$/,""))),
"prep.part":t=>at(t,(w,i)=>w==="at"&&t[i+1]==="night"||w==="in"&&t[i+1]==="the"&&/^(morning|afternoon|evening)$/.test(t[i+2]||"")&&2),
"prep.side":t=>at(t,(w,i)=>w==="on"&&t[i+1]==="the"&&/^(left|right|corner)$/.test(t[i+2]||"")),
"prep.in":t=>at(t,(w,i)=>/^(in|on)$/.test(w)&&(/^(the|this|that|a|an)$/.test(t[i+1]||"")||POSS.has(t[i+1]))&&!/^(morning|afternoon|evening|left|right|corner|weekend|summer|winter|phone|trip|way|world|radio)$/.test(t[i+2]||"")&&!DAYS.has(t[i+2])),
"prep.near":t=>at(t,(w,i)=>/^(near|behind|under|between|beside)$/.test(w)||w==="next"&&t[i+1]==="to"&&2),
"prep.like":t=>at(t,(w,i)=>/^(like|likes|liked|need|needs|needed)$/.test(w)&&t[i+1]&&t[i+1]!=="to"&&!is(t[i+1],"ing")&&!SUBJ.has(t[i+1])&&!AUX(t[i-1]&&t[i-1]!=="do"&&t[i-1]!=="does"&&t[i-1]!=="not"&&t[i-1]!=="did"?t[i-1]:"")&&[i,Math.min(2,t.length-i)]),
"prep.dir":t=>at(t,(w,i)=>kinds(w).some(k=>DIRECT.has(k.b))&&!/^(call|help|work|visit|answer|clean|open|close)$/.test(i?"":w)&&(/^(the|a|an|my|your|his|her|our|their|this|that|these|those|me|you|him|us|them|it|movies|books)$/.test(t[i+1]||""))&&[i,2]),
"prep.give":t=>at(t,(w,i)=>kinds(w).some(k=>GIVE.has(k.b))&&(OBJ.has(t[i+1])||t[i+1]==="you"||t[i+1]==="her"&&/^(a|the|some|this)$/.test(t[i+2]||""))&&[i,2]),
"prep.to":t=>at(t,(w,i)=>w==="to"&&(kinds(t[i-1]||"").some(k=>MOVE.has(k.b))||kinds(t[i-2]||"").some(k=>MOVE.has(k.b)))&&/^(the|my|your|his|her|our|their|school|work|bed|recife|salvador|brazil|this|that)$/.test(t[i+1]||"")),
"prep.for":t=>at(t,(w,i)=>w==="for"&&t[i+1]&&!/^(wait|waits|waited|waiting|look|looks|looked|looking|pay|pays|paid|ask|asked|years|here|there)$/.test(t[i-1]||"")&&!(HOUR.test(t[i+1])||/^(breakfast|lunch|dinner|years|weeks|months|days|hours|many|a|long)$/.test(t[i+1]))),
"prep.verb":t=>at(t,(w,i)=>/^(for|to)$/.test(w)&&/^(wait|waits|waited|waiting|look|looks|looked|looking|talk|talks|talked|talking|speak|speaks|spoke|speaking|listen|listens|listened|listening|belong|belongs|belonged)$/.test(t[i-1]||"")&&!(w==="to"&&/^(wait|look)/.test(t[i-1]))&&!(w==="for"&&/^(talk|speak|listen|belong)/.test(t[i-1]))&&[i-1,2]),
"prep.pair":t=>{const m=PAIR.exec(" "+t.join(" ")+" ");if(!m)return null;const i=(" "+t.join(" ")+" ").slice(0,m.index+1).split(" ").length-2,n=m[1].split(" ").length;return [i,n];},
"prep.gen":t=>at(t,w=>/^(in|on|at)$/.test(w)),
"prep.none":t=>at(t,(w,i)=>/^(last|next)$/.test(w)&&/^(week|month|year|night|monday|sunday|weekend|friday|saturday|summer)$/.test(t[i+1]||"")&&t[i-1]!=="the"&&2||/^(outside|abroad|downstairs|upstairs)$/.test(w)),
"prep.by":t=>at(t,(w,i)=>w==="by"&&t.slice(Math.max(0,i-2),i).some(x=>is(x,"pp"))),
"poss.my":t=>at(t,(w,i)=>/^(my|your)$/.test(w)&&i<t.length-1),
"poss.his":t=>at(t,(w,i)=>/^(his|our|their)$/.test(w)&&i<t.length-1||w==="her"&&t[i+1]&&!PREP.has(t[i+1])&&!/^(a|the|yesterday|today|name|now|well|and|here|at)$/.test(t[i+1])||w==="her"&&t[i+1]==="name"),
"poss.s":t=>at(t,w=>/'s$/.test(w)&&!/^(let's|o'clock)$/.test(w)),
"poss.mine":t=>at(t,(w,i)=>/^(mine|yours|hers|ours|theirs)$/.test(w)),
"pron.subj":(t,q,s)=>SUBJ.has(t[0])&&t[0]!=="it"&&s.pt&&!/^(eu|voc|el[ea]|n[óo]s|a gente|ninguém|quem|que|onde|por|a\b|o\b)/i.test(s.pt)?[0,1]:null,
"pron.he":t=>at(t,w=>/^(he|she|they)$/.test(w)),
"pron.it":t=>at(t,(w,i)=>w==="it"&&(BE.has(t[i+1])||BE.has(t[i-1]))&&(i<2||BE.has(t[i-1]))),
"pron.dup":t=>{const m=new RegExp("^((my|your|his|her|our|their) \\w+|the \\w+|nina|theo|rosa) (is|are|was|were|has|does)\\b").exec(t.join(" "));return m?[0,m[1].split(" ").length]:null;},
"pron.obj":t=>at(t,(w,i)=>i>0&&(OBJ.has(w)||w==="her"&&(!t[i+1]||PREP.has(t[i+1])||/^(yesterday|today|now|well|and|here|a|the)$/.test(t[i+1])))),
"pron.se":t=>at(t,(w,i)=>/^(feel|feels|felt)$/.test(w)&&t[i+1]&&[i,2]),
"plur.s":t=>at(t,(w,i)=>/[^su']s$/.test(w)&&!kinds(w).some(k=>k.t==="s"&&!/^(the|two|three|four|five|six|ten|many|these|those|my|your|his|her|some)$/.test(t[i-1]||""))&&!/^(this|his|yes|is|was|has|does|always|sometimes|yours|hers|theirs|ours|perhaps|class|bus|glass|dress|news|besides|biscuit|o'clock|sunglasses)$/.test(w)),
"plur.adj":t=>at(t,(w,i)=>ADJ.has(w)&&(/[^su']s$/.test(t[i+1]||"")||/^(men|women|children|people)$/.test(t[i+1]||""))&&!BE.has(t[i+1])&&[i,1]),
"plur.this":t=>at(t,(w,i)=>/^(this|these|those)$/.test(w)||w==="that"&&(i===0||BE.has(t[i-1])||PREP.has(t[i-1])||kinds(t[i-1]).some(k=>k.t==="base"))&&!SUBJ.has(t[i+1])),
"plur.irr":t=>at(t,w=>/^(men|women)$/.test(w)),"plur.irr2":t=>at(t,w=>/^(people|children)$/.test(w)),
"plur.every":t=>at(t,(w,i)=>w==="every"&&t[i+1]&&2),
"plur.count":t=>at(t,(w,i)=>/^(homework|furniture|advice|luggage|money|traffic|bread|noise|music|information)$/.test(w)),
"plur.much":t=>at(t,w=>/^(much|many)$/.test(w)),
"order.adj":t=>at(t,(w,i)=>ADJ.has(w)&&t[i+1]&&!ADJ.has(t[i+1])&&(/^(a|an|the|very|these|those|this|that|some)$/.test(t[i-1]||"")||POSS.has(t[i-1])||BE.has(t[i-1])||/^(has|have|two|three|four)$/.test(t[i-1]||"")||/^(wear|eat|cook|buy|use|see|want|sell)/.test(t[i-1]||""))&&!/^(and|but|today|now|here|for|to|in|on|at|than|of|with|yesterday|when|because|if|as|that|enough|again|not|is|are|was|were|tomorrow|years|about|about)$/.test(t[i+1])&&!(BE.has(t[i-1])&&!/s$/.test(t[i+1]))&&[i,2]),
"order.very":t=>at(t,(w,i)=>w==="very"&&t[i+1]&&2),
"order.two":t=>at(t,(w,i)=>/^(bus|kitchen|bathroom|bedroom|table|morning|ice|office|school|train|house|car|soccer|english|living)$/.test(w)&&/^(driver|window|door|light|leg|table|train|cream|class|key|keys|station|game|teacher|phone|room|ticket|floor|sink|wall)$/.test(t[i+1]||"")&&2),
"order.freq":t=>at(t,(w,i)=>/^(always|never|usually|often|sometimes)$/.test(w)&&i>0&&t[i+1]&&[i,2]),
"order.gen":t=>t.length>=5?[0,2]:null,
"s3.has":t=>at(t,(w,i)=>/^(has|have)$/.test(w)&&t[i+1]!=="to"&&!t.slice(i+1,i+4).some(x=>is(x,"pp")||x==="been")&&!/^(not|did|should|would|to|will|can|could|might|must|may)$/.test(t[i-1]||"")&&(third(t,i)||many(t,i))),
"s3.s":t=>at(t,(w,i)=>is(w,"s")&&!/^(has|does|is|was)$/.test(w)&&third(t,i)),
"s3.no":t=>t.some(w=>/^(do|does|did|can|could|should|will|would|must|might|may|if)$/.test(w))?null:at(t,(w,i)=>is(w,"base")&&many(t,i)&&!/^(have|do)$/.test(w)&&!NOW.has(t[i-1])&&!(is(w,"past")&&!/^(read|put|cut)$/.test(w))),
"s3.does":t=>at(t,(w,i)=>w==="does"),
"modal.can":t=>at(t,(w,i)=>/^(can|could)$/.test(w)&&t.slice(i+1,i+5).some(base)&&(()=>{const j=t.findIndex((x,n)=>n>i&&x!=="not"&&base(x)&&!/^(the|my|your)$/.test(t[n-1]));return j>0?[j,1]:null;})()),
"modal":t=>at(t,(w,i)=>/^(should|must|might|may|will|would)$/.test(w)&&(()=>{const j=t.findIndex((x,n)=>n>i&&(base(x)||x==="be"||x==="have")&&!/^(the|my|your)$/.test(t[n-1]));return j>0?[j,1]:null;})()),
"ing":t=>at(t,(w,i)=>is(w,"ing")&&w!=="going"&&t.slice(Math.max(0,i-4),i).some(x=>NOW.has(x))||w==="going"&&NOW.has(t[i-1])&&!(t[i+1]==="to"&&base(t[i+2]||""))),
"ing.n":t=>at(t,(w,i)=>is(w,"ing")&&(/^(of|without|before|after|for|about|by|at)$/.test(t[i-1]||"")||/^(stop|enjoy|finish|keep|avoid|mind|start|began|begin|love|like|hate|quit)/.test(t[i-1]||"")||i===0)),
"to":t=>at(t,(w,i)=>w==="to"&&base(t[i+1]||"")&&!/^(used|use|how|going|have|has|had)$/.test(t[i-1]||"")),
"to.base":t=>at(t,(w,i)=>w==="to"&&base(t[i+1]||"")&&!/^(used|use)$/.test(t[i-1]||"")&&[i+1,1]),
"let":t=>at(t,(w,i)=>w==="let's"&&t[i+1]&&[i,2]||w==="let"&&t[i+1]==="us"&&[i,3]),"howto":t=>at(t,(w,i)=>w==="how"&&t[i+1]==="to"&&[i,2]),
"plan":t=>planned([],t)?at(t,(w,i)=>is(w,"ing")&&NOW.has(t[i-1])&&[i-1,2]):null,
"goingto":t=>at(t,(w,i)=>w==="going"&&t[i+1]==="to"&&base(t[i+2]||"")&&[i,3]),
"tense.ed":(t,q)=>t.includes("did")||t.includes("if")?null:at(t,(w,i)=>/ed$/.test(w)&&past(t,i)),
"tense.irr":(t,q)=>t.includes("if")?null:at(t,(w,i)=>irrPast(t,i)),
"tense.aff":(t,q)=>q||t.includes("did")||t.includes("not")||t.includes("if")?null:at(t,(w,i)=>past(t,i)),
"did":t=>at(t,(w,i)=>w==="did"&&(()=>{const j=t.findIndex((x,n)=>n>i&&base(x)&&!/^(the|my|your|his|her|a)$/.test(t[n-1]));return j>0&&t[j]!=="use"?[j,1]:null;})())
};
function irrPast(t,i){const w=t[i];return is(w,"past")&&!/ed$/.test(w)&&!BE.has(w)&&!/^(had|did|used)$/.test(w)&&!t.slice(Math.max(0,i-3),i).some(x=>/^(have|has|had|did|to|can|will|would|should|do|does|not|be|is|are|am|was|were)$/.test(x))&&(!is(w,"base")||/^(put|cut|read|hit|quit)$/.test(w)&&t.some(x=>/^(yesterday|ago|last)$/.test(x)));}
/* onde aparecem as habilidades que o corretor já separava bem */
const WHERE={perfcount:/ (have|has|had) /,whose:/ whose /,prepend:/ (to|with|about|for|at|in|on|from|of) (?=(is|was|were|are|lives|works|said|never|has) |$)/,reported:/(?<= (?:said|denied|replied|announced|explained|promised|admitted) (?:that |why )?(?:(?:the|my|her|his|your|our) \w+|(?!that |if |where |what |when |why |who |how |to |not |the |my |her |his |your |our )\w+)) (?:never |always )?(?!to |of )\w+ |(?<= (?:told|asked|warned) (?:me |you |him |her |us |rosa |(?:the|my) \w+ )?(?:that |if |where |what |when |why |who )?(?:(?:the|my|her|his|your|our) \w+|(?!that |if |where |what |when |why |who |how |to |not |the |my |her |his |your |our )\w+)) (?:never |always )?(?!to |of |told |that |if |not to |where |what |when |why |how |who )\w+ |(?<= (?:told|asked|warned|said)(?: (?:the|my) \w+| \w+)?)(?: not)? to |(?<= asked what the \w+ of the \w+) was /,perf:/ (have|has|had) /,perfever:/ (ever|never) /,beengone:/ (been|gone) /,perfnow:/ (have|has) /,forsince:/ (for|since|ago) /,cont:/ (was|were) /,whenw:/ (when|while) /,state:/ (knew|wanted|needed|know|want|need) /,usedto:/ used to /,didused:/ use to /,therebe:/ (used to be|use to be) /,shouldhave:/ should (not )?have /,ache:/ a (headache|fever|cough) /,cond1:/ will /,iff:/ if \w+ \w+ /,ifwhen:/ (if|when) /,cond2:/ (would|could) /,ifwere:/ (were|was) /,comp:/ than /,superl:/ (the \w+est|the most|the best|the worst) /,asas:/ as \w+ (\w+ )?as /,passive:/ (is|are|was|were|am) /,bornbe:/ (was|were) (\w+ )?born /,mustnt:/ (must not|not have to|not allowed) /,mustbe:/ (must|might|may|can) (not )?be /,haveto:/ (have|has|had) to /,pastperf:/ had (?!to )/,hadwhen:/ had (?!to )/,perfcont:/ been \w+ing /,whichcomma:/ which /,wish:/ wish(es)? /,wishhad:/ wish(es)? .* had /,havedone:/ (have|had|has) /,although:/ although /,however:/ however /,sothat:/ so that /,muchmany:/ (much|many) /,fewlittle:/ (few|little) /,tooenough:/ (too|enough) /,indirect:/ (where|what|who|why|how|which|when|whose) /,indif:/ (if|whether) /,couldyou:/ (could|would) /,phrasal:/ (up|down|on|off|away|in|out|back|after|for) /,phrorder:/ (it|me|him|her|us|them|you) /,phrkeep:/ (after|for|off|out) /,gerund:/ \w+ing /,infin:/ to \w+ /,ingprep:/ \w+ing /,askedif:/ (if|whether|what|where|when|why|who|how) /,willnow:/ will /,relwhat:/ (who|that|which|what) /,reldouble:/ (who|that|which) /,relwho:/ (who|that|which) /,relmiss:/ (who|that|which) /,relwhere:/ (where|that) /};
/* só entram na conta depois de um erro: quase toda frase as testa, e o acerto não diria nada */
const LOOSE=set("order.gen prep.gen"),memo={};
/* { habilidade: [onde começa, quantas palavras] }. Só entram as que já podem ser explicadas naquela unidade. */
function tests(s){
  const key=(s.id||"")+"|"+(s.model||s.en);if(memo[key])return memo[key];
  const en=s.model||T.expand(s.en)[0],t=T.tokens(en),q=/\?\s*$/.test(en),lv=levelOf(s),out={},line=" "+t.join(" ")+" ";
  for(const id of ORDER){if(rank(K[id].u)>lv)continue;const f=Z[id],r=f?f(t,q,s):null;if(r)out[id]=r;}
  for(const id of T.features({...s,en:s.en||en,nota:s.nota||""}))if(K[id]&&!Z[id]&&rank(K[id].u)<=lv){const at=WHERE[id]||T.where(id),m=at?.exec(line);if(m||!at)out[id]=m?[line.slice(0,m.index+1).split(" ").length-2,m[0].trim().split(" ").length]:[0,1];}
  return memo[key]=out;
}

/* ---------- 3. Qual habilidade falhou ---------- */
function diff(U,R){                              // o que falta, sobra ou foi trocado entre a resposta e a certa
  const m=U.length,n=R.length,G=Array.from({length:m+1},()=>Array(n+1).fill(0));
  for(let i=m-1;i>=0;i--)for(let j=n-1;j>=0;j--)G[i][j]=U[i]===R[j]?1+G[i+1][j+1]:Math.max(G[i+1][j],G[i][j+1]);
  const e=[];let i=0,j=0;
  while(i<m||j<n){
    if(i<m&&j<n&&U[i]===R[j]){i++;j++;}
    else if(i<m&&j<n&&G[i+1][j+1]===G[i][j]){e.push({k:"sub",a:U[i],b:R[j],i,j});i++;j++;}
    else if(i<m&&(j>=n||G[i+1][j]>=G[i][j+1])){e.push({k:"extra",a:U[i],b:"",i,j});i++;}
    else{e.push({k:"miss",a:"",b:R[j],i,j});j++;}
  }
  return e;
}
const has=(l,re)=>l.some(w=>re.test(w));
const planned=(U,R)=>DATED.test(" "+R.join(" ")+" ")&&R.some((w,i)=>is(w,"ing")&&R.slice(Math.max(0,i-3),i).some(x=>NOW.has(x))&&!(w==="going"&&R[i+1]==="to"&&base(R[i+2]||"")))&&!has(U,/ing$/);
const OF_WHO=/ of (he|she|i|we|they|me|you|her|him|us|them) /,DATED=/ (monday|tuesday|wednesday|thursday|friday|saturday|sunday|weekend|tomorrow|tonight|july|june|january|next) /;
/* "the house of him" no lugar de "his house": faltou a palavra de dono; "needs of you" é outra coisa */
const ofWho=(U,R)=>OF_WHO.test(" "+U.join(" ")+" ")&&R.filter(w=>POSS.has(w)).length>U.filter(w=>POSS.has(w)).length;
const PICK={
be(U,R,E){
  const u=" "+U.join(" ")+" ",r=" "+R.join(" ")+" ",x=E.find(y=>BE.has(y.b))||E.find(y=>BE.has(y.a))||E[0]||{};
  if(/ (there (is|are|was|were)|(is|are|was|were) there) /.test(r)&&!/ there /.test(u))return "there";
  if(/ years? old | how old /.test(r)&&/ (have|has|had) /.test(u))return "be.age";
  if(/ (hungry|thirsty) /.test(r)&&/ (have|has|had|with) /.test(u))return "be.feel";
  if(/^(was|were)$/.test(x.b||"")||has(R,/^(was|were)$/)&&!has(R,/^(am|is|are)$/)&&!(x.k==="extra"))return "be.was";
  if(x.k==="extra"&&BE.has(x.a)||BE.has(x.a)&&!BE.has(x.b))return "be.extra";
  if(BE.has(x.a)&&BE.has(x.b)){const j=x.j;return SUBJ.has(R[j-1])||SUBJ.has(R[j+1])?"be.pro":"be.n";}
  return "be.miss";
},
quest(U,R,E){
  if(R[0]==="who"&&(is(R[1]||"","s")&&!/^(is|was|does)$/.test(R[1])||is(R[1]||"","past")&&!BE.has(R[1])&&R[1]!=="did"))return "quest.who";
  const i=opener(R),w=R[i]||"";
  return BE.has(w)?"quest.be":/^(do|does)$/.test(w)?"quest.do":w==="did"?"quest.did":/^(can|could)$/.test(w)?"quest.can":/^(have|has)$/.test(w)?"quest.perf":MODALS.has(w)?"quest.mod":null;
},
neg(U,R,E){
  const no=l=>l.filter(w=>/^(not|no|never|nobody|noone|nothing|none)$/.test(w)).length,i=R.indexOf("not"),w=R[i-1]||"",v=SUBJ.has(w)||subjAt(R,i-1)&&!AUX(w)?R[i-2]||"":w;
  if(no(U)>no(R)&&has(U,/^never$/))return "neg.never";
  if(no(U)>no(R)&&no(U)>1)return "neg.one";
  if(i<0&&U.includes("not")&&R.includes("no")&&has(R,/^(is|are|was|were)$/))return "neg.be";
  if(i<0)return has(R,/^never$/)?"neg.never":has(R,/^(nobody|noone|nothing|anybody|anyone|anything|no)$/)?"neg.one":null;
  return BE.has(v)?"neg.be":/^(do|does)$/.test(v)?"neg.do":v==="did"?"neg.did":/^(can|could)$/.test(v)?"neg.can":/^(have|has)$/.test(v)?"neg.perf":MODALS.has(v)?"neg.mod":null;
},
art(U,R,E){
  const u=" "+U.join(" ")+" ",r=" "+R.join(" ")+" ",x=E.find(y=>/^(a|an|the|some)$/.test(y.a||y.b))||E[0]||{},n=R[x.j+1]||"";
  if(/ (a|an|the) (my|your|his|her|our|their) /.test(u)&&!/ (a|an|the) (my|your|his|her|our|their) /.test(r))return "art.my";
  if(x.k==="extra"&&/ (home|work|school) /.test(" "+R[x.j]+" ")&&x.a==="the")return "prep.home";
  if(/^an?$/.test(x.a||"")&&/^an?$/.test(x.b||""))return "art.an";
  if(/ the (nina|theo|rosa)('s)? /.test(u)&&!/ the (nina|theo|rosa)('s)? /.test(r))return "art.name";
  if(x.b==="the")return "art.the";if(/^an?$/.test(x.a||"")&&/^(some|any)$/.test(x.b||""))return "art.unc";
  if(/^an?$/.test(x.b||""))return (JOB.has(n)||ADJ.has(n)&&JOB.has(R[x.j+2]))&&R.slice(0,x.j).some(w=>BE.has(w))?"art.job":"art.a";
  if(x.k==="extra"&&/^an?$/.test(x.a)){const w=R[x.j]||"";return (ADJ.has(w)||w==="very"&&ADJ.has(R[x.j+1]))&&(w==="very"&&!R[x.j+2]||!R[x.j+1]||PREP.has(R[x.j+1])||/^(and|but|today|now|here)$/.test(R[x.j+1]))?"art.adj":UNC.has(w)||UNC.has(R[x.j+1])?"art.unc":null;}
  if(x.a==="the"&&/ the $/.test(u))return "art.the";
  if(x.a==="the")return R[x.j]&&(POSS.has(R[x.j])||/'s$/.test(R[x.j]))?"art.my":"art.zero";
  return null;
},
prep(U,R,E){
  const x=E.find(y=>PREP.has(y.b)&&!y.done0)||E.find(y=>PREP.has(y.a))||E[0]||{},j=x.j,b=PREP.has(x.b)?x.b:"",a=x.a||"";
  const nx=R[b?j+1:j]||"",n2=R[b?j+2:j+1]||"",pv=R[j-1]||"",v=kinds(pv).map(k=>k.b);
  if(!b){                                       // sobrou uma palavrinha
    if(/^(near|behind|under|between|over|inside)$/.test(pv)||/^(near|behind|under)$/.test(R[j-2]||""))return "prep.near";
    if(/^(under|behind|near)$/.test(nx))return "prep.near";if(/^(left|right)$/.test(nx))return null;
    if(/^(after|before)$/.test(pv))return "prep.after";
    if(/^(his|her)$/.test(pv)||POSS.has(R[j-1]||"")||ofWho(U,R))return "poss.his";
    if(has(U,/^(give|gave|tell|told|show|bring|brought|send|sent)$/)&&R.some((w,i)=>OBJ.has(w)||w==="you"&&i>1))return "prep.give";
    if(/^(last|next|later|soon|outside|abroad|downstairs|upstairs|yesterday|tomorrow|today|every)$/.test(nx))return "prep.none";
    if(v.some(k=>/^(like|need)$/.test(k)))return "prep.like";
    if(v.some(k=>GIVE.has(k))&&(OBJ.has(nx)||/^(you|her)$/.test(nx)))return "prep.give";
    if(v.length&&nx!=="home")return "prep.dir";
    if(OBJ.has(pv)||pv==="you")return "prep.give";
    return null;
  }
  if(pv==="next"&&b==="to"||nx==="next"||R.includes("next")&&U.includes("side"))return "prep.near";
  if(b==="for"&&/^(breakfast|lunch|dinner)$/.test(nx))return "prep.meal";
  if(b==="in"&&(HOUR.test(nx)||/^(a|an)$/.test(nx))&&/^(minutes?|hours?|days?|weeks?|months?)$/.test(n2))return "prep.time";
  if(/^(home|work|school)$/.test(nx)&&b==="at")return "prep.home";
  if(b==="at"&&HOUR.test(nx))return "prep.hour";
  if(b==="on"&&DAYS.has(nx.replace(/s$/,"")))return "prep.day";
  if(b==="at"&&nx==="night"||b==="in"&&/^(morning|afternoon|evening)$/.test(n2))return "prep.part";
  if(b==="on"&&/^(left|right|corner)$/.test(n2))return "prep.side";
  if(b==="by"&&R.slice(Math.max(0,j-3),j).some(w=>is(w,"pp")))return "prep.by";
  if(/^(near|behind|under|between|beside)$/.test(b))return "prep.gen";
  if(/^(for|to)$/.test(b)&&v.some(k=>/^(wait|look|talk|speak|listen|belong|write)$/.test(k)))return "prep.verb";
  if(b==="to"&&(v.some(k=>GIVE.has(k))||R.slice(Math.max(0,j-4),j).some(w=>kinds(w).some(k=>GIVE.has(k.b)))))return "prep.give";
  if(b==="to"&&[pv,R[j-2]||"",R[j-3]||"",R[j-4]||""].some(w=>kinds(w).some(k=>MOVE.has(k.b))||/^(train|bus)$/.test(w)))return "prep.to";
  if(b==="to"&&base(nx))return "to";
  if(b==="for")return HOUR.test(nx)||/^(years|weeks|months|days|hours|many|a|long)$/.test(nx)?"forsince":"prep.for";
  if(/^(about|with|of|from|into)$/.test(b)||nx==="vacation")return "prep.pair";
  if(/^(in|on)$/.test(b)&&/^(the|this|that|a|an)$/.test(nx)||/^(in|on)$/.test(b)&&POSS.has(nx))return /^(in|on|at)$/.test(a)&&!/^(farm|island|trip|weekend|road|phone|radio)$/.test(n2)?"prep.in":"prep.pair";
  return !BE.has(pv)&&/^(at|to|on|in)$/.test(b)&&(v.length||pv==="attention")?"prep.pair":"prep.gen";
},
poss(U,R,E){
  const f=E.map(y=>y.b||"");
  if(f.some(w=>/'s$/.test(w)))return "poss.s";
  if(f.some(w=>/^(mine|yours|hers|ours|theirs)$/.test(w)))return "poss.mine";
  if(E.some(y=>/^(mine|yours|you)$/.test(y.a||"")&&POSS.has(y.b||"")))return "poss.my";       // "yours cat": a forma, e não o dono
  if(f.some(w=>/^(his|her|their|our|its)$/.test(w)))return "poss.his";
  if(f.some(w=>/^(my|your)$/.test(w)))return "poss.my";
  return has(R,/'s$/)&&U.includes("of")?"poss.s":null;
},
pron(U,R,E){
  const x=E.find(y=>SUBJ.has(y.b)||OBJ.has(y.b)||y.b==="her")||E.find(y=>SUBJ.has(y.a)||OBJ.has(y.a)||/(self|selves)$|^her$/.test(y.a||""))||E[0]||{},b=x.b||"",a=x.a||"",v0=kinds(R[x.j-1]||"").length>0&&!AUX(R[x.j-1]||"");
  if(ofWho(U,R))return "poss.his";
  if(E.some(y=>/^your$/.test(y.a||"")&&y.b==="you"))return "poss.my";
  if(x.k==="extra"&&a==="you"&&v0)return "pron.se";
  if(x.k==="extra")return /(self|selves)$/.test(a)?"pron.se":OBJ.has(a)||a==="her"?(kinds(R[x.j-1]||"").some(k=>/^(feel|remember|forget|recover|relax|sit|wake|move|exercise)$/.test(k.b))?"pron.se":null):SUBJ.has(a)?"pron.dup":null;
  if(OBJ.has(b)||b==="her")return "pron.obj";
  if(x.k==="sub"&&/^(he|she|they|we|i|you|it)$/.test(b)&&/^(he|she|they|we|you|i|it)$/.test(a))return b==="it"?null:"pron.he";
  if(b==="it")return "pron.it";
  if(x.k==="sub"&&(OBJ.has(a)||a==="her")&&SUBJ.has(b))return "pron.obj";
  return SUBJ.has(b)?"pron.subj":null;
},
plur(U,R,E){
  const x=E.find(y=>y.b)||E[0]||{},b=x.b||"",a=x.a||"";if(/^(vacation|fish)$/.test(b))return null;
  if(/^(this|that|these|those)$/.test(b)||/^(this|that|these|those)$/.test(a)&&!b)return "plur.this";
  if(/^(much|many)$/.test(b)||/^(much|many)$/.test(a))return "plur.much";
  if(R[x.j-1]==="every")return "plur.every";
  if(ADJ.has(b)&&a!==b)return "plur.adj";
  if(/^(men|women|man|woman)$/.test(b))return "plur.irr";
  if(/^(people|children|child)$/.test(b))return "plur.irr2";
  if(UNC.has(b)||/^(information|news|lightning)$/.test(b))return "plur.count";
  const same=a+"s"===b||a+"es"===b||b+"s"===a||b+"es"===a||a.replace(/y$/,"ies")===b;
  return b&&a&&same?"plur.s":null;
},
order(U,R,E){
  if(has(R,/^(am|is|are)$/)&&!has(U,/^(am|is|are|was|were|be|do|does)$/))return "be.miss";
  for(let i=0;i<R.length-1;i++)if(ADJ.has(R[i])&&!ADJ.has(R[i+1]))for(let k=1;k<U.length;k++)if(U[k]===R[i]&&U[k-1]===R[i+1]&&!/^(is|are|am|was|were|very|not|today|here)$/.test(R[i+1]))return "order.adj";
  const D=diff(U,R),v=R.indexOf("very");if(v>=0&&U.includes("very")&&U[U.indexOf("very")+1]!==R[v+1])return "order.very";
  for(let i=0;i<R.length-1;i++)if(/(est|last|next)$/.test(R[i])||ADJ.has(R[i])){const k=U.indexOf(R[i]);if(k>0&&(U[k-1]===R[i+1]||/^an?$/.test(U[k+1]||"")))return "order.adj";}
  if(D.some(y=>OBJ.has(y.a)||OBJ.has(y.b)))return "pron.obj";
  for(let i=0;i<R.length-1;i++){const a=R[i],b=R[i+1],k=U.indexOf(b);if(!AUX(a)&&!AUX(b)&&!SUBJ.has(a)&&!SUBJ.has(b)&&k>=0&&!/^(always|never|usually|often|sometimes|not|here|there|today|tomorrow|now|yesterday|the|a|an|to|in|on|at|for|of|more|with|afternoon|morning|too|well|ever|also|still|just|already)$/.test(a)&&!/^(the|a|an|to|in|on|at|for|of|here|there|today|tomorrow|now|yesterday|afternoon|morning|too|well|with)$/.test(b)&&!kinds(a).some(k=>k.t!=="base")&&(U[k+1]===a||U[k+1]==="of"&&(U[k+2]===a||U[k+3]===a)))return "order.two";}
  const f=R.findIndex(w=>/^(always|never|usually|often|sometimes)$/.test(w));
  if(f>=0&&U.includes(R[f])&&U[U.indexOf(R[f])+1]!==R[f+1])return "order.freq";
  return "order.gen";
},
s3(U,R,E){
  const x=E.find(y=>y.b)||E[0]||{},b=x.b||"",a=x.a||"";
  if(/^(has|have)$/.test(b)&&R.slice(x.j+1,x.j+5).some(w=>is(w,"pp")||w==="been"))return "perf";
  if(/^(has|have)$/.test(b)&&/^(has|have)$/.test(a))return "s3.has";
  if(/^(do|does)$/.test(b)||/^(do|does)$/.test(a))return "s3.does";
  return is(b,"base")&&is(a,"s")?"s3.no":is(b,"s")?"s3.s":has(R,/^does$/)?"s3.does":null;
},
modal:(U,R)=>has(R,/^(can|could)$/)&&!has(R,/^(should|must|might|may|will|would)$/)?"modal.can":"modal",
ing(U,R,E){if(planned(U,R))return "plan";const i=R.findIndex(w=>is(w,"ing"));if(i<0)return null;const l=R.slice(Math.max(0,i-4),i);return l.some(w=>NOW.has(w))?"ing":l.some(w=>/^(was|were)$/.test(w))?"cont":"ing.n";},
to(U,R,E){
  if(/ (let's|let us) /.test(" "+R.join(" ")+" "))return "let";
  if(/ (know|knows|knew) how to /.test(" "+R.join(" ")+" ")&&!U.includes("how"))return "howto";
  const i=R.findIndex((w,k)=>w==="to"&&base(R[k+1]||""));if(i<0)return null;
  if(E.some(y=>y.b==="to")||!U.includes("to"))return R[i-1]==="going"?"goingto":"to";
  const k=U.indexOf("to");return kinds(U[k+1]||"").length&&!base(U[k+1])?"to.base":"to";
},
tense(U,R,E){
  const x=E.find(y=>y.b)||E[0]||{},b=x.b||"",a=x.a||"";
  if(/^(when|if|until|before|after)$/.test(R[0])&&U.includes("will")&&!R.slice(0,4).includes("will")||E.some(y=>y.a==="will"&&!y.b))return "iff";
  if(is(b,"pp")&&R.slice(Math.max(0,x.j-5),x.j).some(w=>/^(was|were)$/.test(w))&&!is(a,"ing"))return "passive";
  if(/^(was|were)$/.test(b))return "be.was";
  if(U.includes("did")&&!R.includes("did"))return "tense.aff";
  if(b==="did"||R.includes("did")&&!U.includes("did"))return / use to /.test(" "+R.join(" ")+" ")?"didused":R[R.indexOf("did")+1]==="not"?"neg.did":"quest.did";
  if(b==="used")return "usedto";
  const w=is(b,"past")?b:R.find((w,i)=>past(R,i)||irrPast(R,i))||"";
  return w?/ed$/.test(w)?"tense.ed":"tense.irr":is(b,"pp")?"perf":null;
},
did(U,R,E){
  if(/^(yes|no)$/.test(R[0])&&R.length<6)return "short";
  if(U.includes("did")&&!R.includes("did"))return "tense.aff";
  if(R.includes("did"))return "did";
  return has(R,/^(does|do)$/)?"s3.does":null;
},
iff:(U,R)=>has(R,/^(would|could)$/)?(/ if (\w+ ){1,3}were /.test(" "+R.join(" ")+" ")?"ifwere":"cond2"):R.includes("will")&&!U.includes("will")?"cond1":"iff",
perf:(U,R)=>has(R,/^(have|has|had)$/)?"perf":null,
goingto:(U,R)=>R.some((w,i)=>w==="going"&&R[i+1]==="to"&&base(R[i+2]||""))?"goingto":planned(U,R)?"plan":null,
therebe:(U,R)=>/ used? to be /.test(" "+R.join(" ")+" ")?"therebe":"there",
haveto:(U,R)=>/ (have|has|had) to /.test(" "+R.join(" ")+" ")?"haveto":"modal"
};
/* se a habilidade ainda não pode ser explicada nesta unidade, vale a que veio antes dela; se não há, nada é ensinado */
const UP={perfever:"perf",beengone:"perf",perfnow:"perf",forsince:"prep.for",cond1:"willnow",willnow:"modal",cond2:"iff",ifwere:"iff",ifwhen:"iff",superl:"comp",mustbe:"modal",mustnt:"modal",shouldhave:"modal",haveto:"to",pastperf:"perf",hadwhen:"pastperf",perfcont:"perf",perfcount:"perfcont",wish:"cond2",wishhad:"wish",havedone:"passive",although:"relwhat",however:"relwhat",sothat:"relwhat",muchmany:"plur.much",fewlittle:"plur.much",tooenough:"plur.much",indirect:"askedif",indif:"askedif",couldyou:"modal",phrorder:"phrasal",phrkeep:"phrasal",gerund:"ing.n",infin:"to",ingprep:"ing.n",whose:"relwho",whichcomma:"relwho",prepend:"relwho",reported:"tense.irr",askedif:"reported",modal:"modal.can",cont:"ing",therebe:"there",usedto:"tense.irr",passive:"tense.ed",bornbe:"be.was","tense.irr":"tense.ed","prep.pair":"prep.gen","prep.side":"prep.in","prep.verb":"prep.gen","prep.for":"prep.gen","prep.meal":"prep.gen","prep.after":null,"prep.time":null,"prep.to":"prep.gen","prep.near":"prep.gen","prep.by":"prep.gen","neg.one":"neg.never","neg.mod":"neg.can","quest.mod":"quest.can","plur.irr2":"plur.irr","plur.much":"plur.count","ing.n":"ing","to.base":"to","neg.perf":"neg.did","quest.perf":"quest.did","pron.it":"pron.subj","pron.dup":"pron.he","pron.obj":"pron.subj","s3.does":"s3.has"};
function fit(id,lv){let n=0;while(id&&K[id]&&rank(K[id].u)>lv&&n++<9)id=id in UP?UP[id]:K[id].base||null;return id&&K[id]&&rank(K[id].u)<=lv?id:null;}
/* p: ponto do corretor; U: palavras do aluno; R: palavras da frase certa; ed: o que mudou */
function skillOf(p,U,R,ed,lv){
  if(!p||p==="extra")return null;if(p.startsWith("w:"))return p;
  if(/^(yes|no)$/.test(R[0])&&R.length<6&&/^(be|quest|neg|modal|did|goingto|s3)$/.test(p)&&U.length<6)return fit("short",lv);
  const own=(ed||[]).filter(x=>x.p===p),E=own.length?own:ed||diff(U,R),f=PICK[p];
  return fit(f?f(U,R,E):K[p]?p:null,lv);
}
const skillFrom=(p,resp,right,s)=>{const U=T.tokens(resp),R=T.tokens(right);return skillOf(p,U,R,diff(U,R),levelOf(s||{}));};
/* a habilidade de cada causa que o corretor apontou */
/* a mensagem do corretor tem de falar da habilidade que falhou, sem palavra que a unidade ainda não ensinou; senão, vale a regra curta dela */
const OFF=[[/^neg\.(be|can|mod)$/,/do not|did not|uma negação só|^Confira/],[/^plur\.men$/,/^Confira/],[/^poss\.his$/,/^Sobrou|Já disse quem|não leva/],[/^be\.(age|feel)$/,/Confira/],[/^plur\.(count|adj|every)$/,/Aqui é um só/],[/^prep\.(hour|day|part|meal|side|none|near|time)$/,/combina com|não leva|Confira/],[/^pron\.se$/,/^Sobrou/],[/^be\.miss$/,/vem antes d|a ordem/],[/^neg\.one$/,/A ação já terminou/]];
function onPoint(sk,msg,lv){
  msg=msg.replace(/\*[^*]+\*/g,m=>m.replace(/(^\*|\s)i(?=[\s*'])/g,"$1I"));
  const k=K[sk];if(!k)return msg;
  if(OFF.some(([p,m])=>p.test(sk)&&m.test(msg)))return k.x[0];
  msg=msg.replace(/(não leva .*\*(?:[\w']+ ){1,}[\w']+?) (?:at|the|a|an|to|in|on|and|of|for|with|my|your)\*/,"$1*");
  if(lv<10&&/\*(was|were|there was|did not)\*/.test(msg))return k.x[0];
  if(lv<13)msg=msg.replace(/use \*to be\* \+ (\*\w+\*), sem \*have\* nem \*with\*/,"use *am, is* ou *are* + $1, sem *have*").replace(/o verbo é \*to be\*/,"use *am, is* ou *are*").replace(/com \*be\*/g,"com *am, is* ou *are*").replace("precisa do verbo *to be* antes","precisa de *am, is* ou *are* antes").replace("o verbo *to be*","*am, is* e *are*").replace(/: \*be\* \+/,": *am, is* ou *are* +").replace(/a preposição/g,"a palavrinha").replace("Aqui não vai artigo. Tire o ","Aqui não vai nada antes: tire o ").replace("Faltou o artigo","Faltou uma palavrinha").replace("Confira o artigo","Confira a palavrinha").replace(/[Oo] auxiliar já marca/,"*Did* já marca").replace(/Aqui o auxiliar é (\*\w+\*)/,"Aqui vai $1").replace(/([.!?…] )O auxiliar é/,"$1Aqui vai").replace(/[Oo] auxiliar é/,"vai");
  return msg;
}
function causes(s,res){const lv=levelOf(s),R=res.t||T.tokens(res.right||""),U=res.u||[];const p=new Set(res.causes.map(c=>c.p)),twice=c=>c.p==="comp"&&p.has("w:than")||c.p==="perf"&&p.has("pastperf")||c.p==="prep"&&p.has("poss")&&/^Sobrou \*of\*/.test(c.msg);
  return res.causes.filter(c=>c.p!=="extra"&&!twice(c)).map(c=>{const sk=skillOf(c.p,U,R,res.e,lv);return {...c,sk,msg:c.own?c.msg:onPoint(sk,c.msg,lv)};}).filter((c,i,l)=>!c.sk||l.findIndex(y=>y.sk===c.sk)===i);}
/* a parte da frase que mudou, com uma palavra de cada lado: "in Monday" virou "on Monday" */
const LINK=/^(the|a|an|my|your|his|her|our|their|this|that|to|not|is|are)$/;
function change(resp,right){
  if(!/'|’/.test(right))resp=resp.replace(/’/g,"'").replace(/\bcan't\b/gi,"cannot").replace(/\bwon't\b/gi,"will not").replace(/\b(\w+)n't\b/gi,"$1 not").replace(/\b(I)'m\b/gi,"$1 am").replace(/\b(\w+)'re\b/gi,"$1 are").replace(/\b(\w+)'ll\b/gi,"$1 will");
  const A=resp.trim().replace(/[.!?]+$/,"").split(/\s+/),B=right.trim().replace(/[.!?]+$/,"").split(/\s+/),n=w=>w.toLowerCase().replace(/[^a-z0-9']/g,"");
  let i=0,j=0;while(i<A.length&&i<B.length&&n(A[i])===n(B[i]))i++;while(j<A.length-i&&j<B.length-i&&n(A[A.length-1-j])===n(B[B.length-1-j]))j++;
  if(i===A.length&&i===B.length)return null;
  // trocou uma palavra por outra: basta a seguinte; faltou ou sobrou: mostra também a anterior
  const a=j&&i<A.length-j&&i<B.length-j?i:Math.max(0,i-1),tail=j?1+(j>1&&LINK.test(n(B[B.length-j]))?1:0):0,x=A.slice(a,A.length-j+tail),y=B.slice(a,B.length-j+tail);
  return x.length&&y.length&&x.length<=7&&y.length<=7?[x.join(" "),y.join(" ")]:null;
}

/* A resposta com as palavras que a pessoa digitou ("Saturday", "don't"), e não com as que o corretor usa por dentro ("saturday", "do not").
   marks aponta para u, as palavras do corretor. O último item, sem palavra, é o fim da frase. */
function written(resp,u,marks){
  const typed=resp.trim().replace(/[.!?]+$/,"").split(/\s+/),size=typed.map(w=>T.tokens(w).length),same=size.reduce((a,b)=>a+b,0)===u.length,words=same?typed:u,out=[];
  let i=0;for(let k=0;k<words.length;k++){const to=i+(same?size[k]:1),m=marks.filter(x=>x.i>=i&&x.i<to);out.push({w:words[k],miss:m.some(x=>x.k==="miss"),k:(m.find(x=>x.k==="extra")||m.find(x=>x.k==="sub"))?.k});i=to;}
  if(marks.some(x=>x.k==="miss"&&x.i===u.length))out.push({w:"",miss:true});
  return out;
}

/* Escrita livre: confere só o que dá para conferir por regra. pontos pedidos, quantidade de frases e erros conhecidos. O resto é com a pessoa. */
function free(text,F){
  const list=text.replace(/\s+/g," ").trim().split(/(?<=[.!?…])\s+(?=\S)/).filter(s=>/[a-z]/i.test(s)),has=[" "+T.tokens(text).join(" ")+" "," "+text.toLowerCase().replace(/[’‘`´]/g,"'").replace(/[^a-z' ]/g," ").replace(/\s+/g," ")+" "],slips=[];
  for(const s of list){const u=T.tokens(s),r=T.ruled(s)||T.flaw(u,/\?\W*$/.test(s),s),msg=r&&(r.msg||K[r.p]?.x[0]||K[skillOf(r.p,u,u,[],150)]?.x[0]);if(msg&&!slips.some(x=>x.msg===msg))slips.push({s,msg});}
  return {n:list.length,few:list.length<(F.min||2),points:F.points.map(([n,re,ex])=>({n,ex,ok:has.some(h=>new RegExp(re).test(h))})),slips:slips.slice(0,2)};
}

/* ---------- 4. Memória: tentativas recentes de cada habilidade ---------- */
const STEPS=[1,3,7,14,30,60],OK=1,BAD=0,DUNNO=2;      // depois de errar: 1, 3, 7… dias; o que nunca deu erro começa em 3
const fresh=()=>({v:2,pts:{},done:{},log:[],hist:{},n:0,back:{},days:{}});
const dayOf=ts=>{const d=new Date(ts);return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();};
function point(M,p){const o=M.pts[p]=M.pts[p]||{opp:0,err:0,days:[],step:-1,due:0,run:0,ev:[],lesson:0};if(!Array.isArray(o.tr))o.tr=[];return o;}
const today=(M,now)=>{const d=dayOf(now),l=M.days=M.days||{};if(!l[d]){l[d]={n:0,ok:0,nv:0,rv:0,ct:0,au:0,fm:0};const k=Object.keys(l);if(k.length>70)delete l[k[0]];}return l[d];};
function note(o,r,now){
  o.tr.push([now,r]);if(o.tr.length>40)o.tr.shift();
  const w=o.tr.slice(-10),b=w.filter(x=>x[1]!==OK).length;
  if(w.length>=6&&b>=3&&(!o.was||b/w.length>=o.was[0]/o.was[1]))o.was=[b,w.length,o.opp];   // a pior fase, para comparar depois
}
/* acerta quase sempre? então um erro é deslize, não é dúvida */
const steady=o=>{const w=o.tr.slice(-12),b=w.filter(x=>x[1]!==OK).length;return w.length>=8&&b<=Math.floor(w.length/10)&&!w.slice(-3).some(x=>x[1]!==OK);};
function miss(o,now,ev,slip){
  o.opp++;o.err++;o.run=0;note(o,BAD,now);
  if(slip){o.slip=now;o.step=Math.max(0,Math.min(o.step,1));o.due=now+2*DAY;}
  else{o.step=-1;o.due=now+6e5;}
  const d=dayOf(now);if(!o.days.includes(d))o.days.push(d);
  o.ev.unshift({ts:now,...ev});o.ev.length=Math.min(o.ev.length,6);
}
function hit(o,now,target){
  o.opp++;note(o,OK,now);o.run++;
  if(o.step<0){o.step=o.err||o.dk?0:1;o.due=now+STEPS[o.step]*DAY;}
  else if(o.due<=now){o.step=Math.min(STEPS.length-1,o.step+1);o.due=now+STEPS[o.step]*DAY;}
}
/* não sabia: é falta de conhecimento, e não erro */
function gap(M,p,now,ev){const o=point(M,p),d=dayOf(now);o.opp++;o.dk=(o.dk||0)+1;o.run=0;note(o,DUNNO,now);o.step=-1;o.due=now+DAY;o.kd=o.kd||[];if(!o.kd.includes(d))o.kd.push(d);if(ev)o.gv=ev;return o;}
/* Uma resposta entra na memória. target: a habilidade que a revisão queria testar. help: usou dicas que entregam a regra. */
function record(M,s,res,resp,now,target,help){
  const good=res.state==="certa"||res.state==="detalhe",cs=causes(s,res),bad=[...new Set(cs.map(c=>c.sk).filter(Boolean))],t=today(M,now),slips=[];
  M.n++;M.back=M.back||{};
  M.done[s.id]={ok:good,ts:now,times:(M.done[s.id]?.times||0)+1};
  M.log.unshift({id:s.id,ok:good,state:res.state,resp,right:res.right,p:bad,ts:now});M.log.length=Math.min(M.log.length,300);
  t.n++;if(good||res.state==="talvez")t.ok++;
  if(res.state==="nao-reconhecida")return {bad:[],good,slips};
  if(res.state==="talvez"){                                       // não é erro nem acerto: a frase conta como feita
    M.done[s.id].ok=true;M.log[0].ok=true;if(M.back[s.id])settle(M,s.id,now,true);
    const p=doubt(s,resp,res.right);if(p){const o=point(M,p);o.mb=[...(o.mb||[]).filter(x=>x>now-14*DAY),now].slice(-6);}
    return {bad:[],good,slips,maybe:p};
  }
  // O vocabulário da ficha antiga também inclui alternativas e homônimos.
  // Não marque uma recuperação quando a resposta usou outra palavra.
  const q=globalThis.EnglishPlan;
  const practiced=q?.indexed(s.id)?q.words(s.id).filter(id=>q.written(id,resp)):(s.w||[]);
  const on=Object.keys(tests(s)).filter(p=>!LOOSE.has(p)||M.pts[p]?.err),words=practiced.map(w=>"w:"+w).filter(w=>M.pts[w]),all=new Set([...on,...words]);
  if(target&&(K[target]||M.pts[target]))all.add(target);
  for(const c of cs){
    if(!c.sk||!bad.includes(c.sk)||all["_"+c.sk])continue;all["_"+c.sk]=1;
    const o=point(M,c.sk),slip=steady(o);if(slip)slips.push(c.sk);
    miss(o,now,{id:s.id,resp,right:res.right,msg:c.msg},slip);
  }
  /* o que não falhou só conta como acerto se o corretor explicou tudo o que estava errado */
  const clear=good||(res.e||[]).every(x=>x.p);
  if(clear&&!help)for(const p of all)if(!bad.includes(p))hit(point(M,p),now,p===target);
  if(M.back[s.id])settle(M,s.id,now,good&&!help);
  return {bad,good,slips};
}
/* escolha errada em Ouvir, Ler ou na teoria, e palavra errada no cartão */
function lapse(M,p,ev,now,s){const o=point(M,p);miss(o,now,{id:"",...ev},steady(o));if(p.startsWith("w:"))o.due=now+DAY;return o;}
const praise=(M,p,now)=>{if(p&&(K[p]||M.pts[p]))hit(point(M,p),now);};
/* a frase que o aluno não soube volta nos próximos dias, até sair três vezes */
function owe(M,id,now){M.back=M.back||{};const b=M.back[id];M.back[id]={due:now+DAY,step:0,n:(b?.n||0)+1};}
function settle(M,id,now,good){const b=M.back[id];if(!good){b.step=0;b.due=now+DAY;return;}if(b.due>now)return;b.step++;if(b.step>2)delete M.back[id];else b.due=now+STEPS[b.step]*DAY;}
const owed=(M,now)=>Object.entries(M.back||{}).filter(([,b])=>b.due<=now).sort((a,b)=>b[1].n-a[1].n||a[1].due-b[1].due).map(([id])=>id);
/* "Não sei": a habilidade mais nova que a frase pede, e ainda sem prova de que ele sabe */
/* entre duas da mesma unidade, vale mais a que move a frase: pergunta, negação, verbo */
const HEAVY=p=>+K[p]?.u>22?3:/^quest\./.test(p)?5:/^neg\./.test(p)?4:/^(ing|goingto|modal|tense|did|there|perf|passive|pastperf|hadwhen|perfcont|perfcount|reported|askedif|whose|whichcomma|prepend|gerund|infin|ingprep|phrasal|phrorder|phrkeep|indirect|indif|couldyou|muchmany|fewlittle|tooenough|although|however|sothat|wish|wishhad|havedone|cont|to$|s3|cond|iff|willnow|comp|superl|rel|short)/.test(p)?3:/^(prep|poss|order)/.test(p)?2:/^(art\.job|be\.age)$/.test(p)?3:/^be\.(pro|n|miss|feel|was)$/.test(p)?2:p==="art.zero"?0:1;
function newest(M,s,n=1){const lv=levelOf(s),sure=p=>{const o=M.pts[p];return o&&o.tr&&o.tr.slice(-6).filter(x=>x[1]===OK).length>=5;};
  return Object.keys(tests(s)).filter(p=>!SOFT.test(p)).sort((a,b)=>sure(a)-sure(b)||rank(K[b].u)-rank(K[a].u)||HEAVY(b)-HEAVY(a)||ORDER.indexOf(b)-ORDER.indexOf(a)).slice(0,n);}
function dunno(M,s,now,target){
  const p=target&&K[target]?[target]:newest(M,s),t=today(M,now);t.n++;
  M.done[s.id]={ok:false,ts:now,times:(M.done[s.id]?.times||0)+1};
  for(const x of p)gap(M,x,now,{id:s.id,right:s.model,ts:now});owe(M,s.id,now);return p;
}
/* escolheu outra tradução: o que ele não reconheceu foram as palavras que mudam o sentido; sem elas, a regra da frase */
function wrongChoice(M,s,x,now,words){
  const t=today(M,now),w=(s.w||[]).filter(id=>!(x.w||[]).includes(id)&&words.has(id)).slice(0,2),p=w.length?w.map(id=>"w:"+id):newest(M,s);t.n++;
  M.done[s.id]={ok:false,ts:now,times:(M.done[s.id]?.times||0)+1};
  for(const q of p)gap(M,q,now,{id:s.id,right:s.model,ts:now});owe(M,s.id,now);return p;
}
/* "Pode estar certa": em que habilidade a forma do aluno foi outra */
function doubt(s,resp,right){
  const U=T.tokens(resp),R=T.tokens(right),E=diff(U,R),on=tests(s),say=resp.replace(/[{}|]/g,""),own=tests({id:s.id,unit:s.unit,en:say,model:say});if(!E.length||E.length>6)return null;
  const hits=Object.entries(on).filter(([p,[i,n]])=>!SOFT.test(p)&&!/^(be\.n|be\.pro|art\.the|art\.adj|order\.adj)$/.test(p)&&!own[p]&&E.some(e=>e.j>=i&&e.j<i+n)).map(([p])=>p);
  return hits.sort((a,b)=>rank(K[b].u)-rank(K[a].u))[0]||null;
}

/* ---------- 5. Olhar as tentativas recentes ---------- */
function look(o){
  const w=(o.tr||[]).slice(-10),bad=w.filter(x=>x[1]!==OK),d=new Set(bad.map(x=>dayOf(x[0])));let run=0;
  for(let i=(o.tr||[]).length-1;i>=0&&o.tr[i][1]===OK;i--)run++;
  return {n:w.length,err:bad.filter(x=>x[1]===BAD).length,dk:bad.filter(x=>x[1]===DUNNO).length,bad:bad.length,days:d.size,run,rate:w.length?bad.length/w.length:0};
}
/* em treino: falhou duas vezes ou mais nas últimas dez e ainda não emendou quatro acertos */
const open=o=>{const l=look(o);return l.bad>=2&&l.run<4&&l.rate>=.2;};
function status(o){
  if(!o.err&&!o.dk)return (o.tr||[]).length||o.opp?"firme":"novo";
  if(open(o))return "foco";
  if(!(o.tr||[]).length)return o.step<0?"foco":o.step>=2?"firme":"revendo";
  const l=look(o);return o.step>=2||l.run>=8?"firme":"revendo";
}
/* quanto atrapalha: erros recentes, em quantos dias, e quanto isso ainda aparece nas próximas frases */
const weight=(o,ahead=0)=>{const l=look(o);return (l.err*3+l.dk*2+l.days*4)*(.5+l.rate)*(1+Math.min(1,ahead/12))+(open(o)?20:0)-(l.run>=4?15:0);};
const touched=M=>Object.entries(M.pts).filter(([p,o])=>(o.err||o.dk)&&(K[p]||p.startsWith("w:")));
const ranking=(M,ahead={})=>touched(M).sort((a,b)=>weight(b[1],ahead[b[0]])-weight(a[1],ahead[a[0]]));
/* pontos com erro que venceram, o mais importante primeiro */
const due=(M,now,ahead)=>ranking(M,typeof ahead==="object"?ahead:{}).filter(([,o])=>o.due<=now).map(([p])=>p);
/* regras que ele sempre acertou, e que já faz tempo que não aparecem */
const firm=(M,now)=>Object.entries(M.pts).filter(([p,o])=>K[p]&&!o.err&&!o.dk&&o.due&&o.due<=now&&!SOFT.test(p)).sort((a,b)=>a[1].due-b[1].due).map(([p])=>p);
/* aula curta: a mesma habilidade falhou em dois dias, ou voltou a falhar depois da aula */
function wantsLesson(o,now){
  if(!open(o))return false;const L=o.les,t=o.tr,after=t.filter(x=>x[1]!==OK&&(!L||x[0]>L.ts+6e4)),d=new Set(after.map(x=>dayOf(x[0])));
  if(!L)return d.size>=2||after.length>=4;      // em dois dias, ou quatro vezes no mesmo dia
  if(dayOf(L.ts)===dayOf(now)||now-L.ts<[1,1,2,4][Math.min(3,L.n)]*DAY-6*36e5)return false;
  return after.length>=(L.n>1?2:1);
}
const lessons=(M,now,ahead={})=>ranking(M,ahead).filter(([p,o])=>K[p]&&wantsLesson(o,now)).map(([p])=>p);
/* a explicação menos usada; nenhuma repete antes de as outras três aparecerem */
function explain(M,p){const o=point(M,p),u=o.xp=Array.isArray(o.xp)&&o.xp.length===3?o.xp:[0,0,0],m=Math.min(...u),i=u.indexOf(m);u[i]++;return i;}
/* melhorou? só com tentativas suficientes depois da pior fase */
function growth(o){
  if(!o.was||!o.tr)return null;const since=Math.min(o.opp-o.was[2],o.tr.length),w=o.tr.slice(-Math.min(10,since)),b=w.filter(x=>x[1]!==OK).length;
  return w.length>=6&&b/w.length<=o.was[0]/o.was[1]/2&&o.was[0]/o.was[1]-b/w.length>=.25?{was:o.was.slice(0,2),now:[b,w.length]}:null;
}
/* "pode estar certa" três vezes no mesmo ponto: vale oferecer treino */
const offers=(M,now)=>Object.entries(M.pts).filter(([p,o])=>K[p]&&!open(o)&&(o.mb||[]).filter(x=>x>now-14*DAY&&x>(o.les?.ts||0)).length>=3).map(([p])=>p);

/* ---------- 6. Quem já usava: os pontos largos viram habilidades ---------- */
const WIDE=["be","quest","neg","art","prep","poss","pron","plur","order","s3","tense"];
function migrate(M){
  if(M.v>=2)return M;
  const old={...M.pts},log=[...(M.log||[])].filter(x=>x&&typeof x.resp==="string"&&typeof x.right==="string"&&Number.isFinite(x.ts)).reverse(),seen=new Set(log.map(x=>x.ts+x.id));
  M.old={};for(const p of WIDE)if(old[p]){M.old[p]=old[p];delete M.pts[p];}
  /* erros mais velhos que o registro ainda estão nas provas de cada ponto */
  const more=Object.entries(old).flatMap(([p,o])=>(o.ev||[]).filter(e=>e&&typeof e.resp==="string"&&typeof e.right==="string"&&!seen.has(e.ts+e.id)).map(e=>({...e,p:[p],state:"errada",ok:false,only:1})));
  const keep={};for(const [p,o] of Object.entries(M.pts))keep[p]={opp:o.opp,err:o.err,days:[...o.days],step:o.step,due:o.due,run:o.run,ev:o.ev,lesson:o.lesson};
  M.pts={};
  for(const x of [...more,...log].sort((a,b)=>a.ts-b.ts)){
    const s={id:x.id,en:x.right,model:x.right,pt:""},bad=[...new Set((x.p||[]).map(p=>skillFrom(p,x.resp,x.right,s)).filter(Boolean))],msg=p=>Object.values(old).flatMap(o=>o.ev||[]).find(e=>e.ts===x.ts&&e.right===x.right)?.msg||"";
    for(const p of bad)miss(point(M,p),x.ts,{id:x.id,resp:x.resp,right:x.right,msg:x.msg||msg(p)});
    if(x.only||x.state==="talvez"||x.state==="nao-reconhecida")continue;
    if(x.ok)for(const p of Object.keys(tests(s)))if(!bad.includes(p)&&!LOOSE.has(p))hit(point(M,p),x.ts);
  }
  /* o que já era uma habilidade só, e as palavras, ficam com os números que tinham */
  for(const [p,o] of Object.entries(keep))if(K[p]||p.startsWith("w:")){const n=point(M,p);Object.assign(n,o);}
  /* ponto largo com erro que não deixou nenhuma prova: guarda na habilidade mais básica dele */
  for(const p in M.old)if(M.old[p].err&&!Object.keys(M.pts).some(q=>K[q]?.p===p&&M.pts[q].err)){const q=ORDER.find(q=>K[q].p===p);const o=point(M,q);Object.assign(o,{err:M.old[p].err,opp:Math.max(o.opp,M.old[p].opp||0),days:[...(M.old[p].days||[])],step:M.old[p].step,due:M.old[p].due});}
  M.back={};M.days=M.days||{};M.v=2;return M;
}
Object.assign(T,{rank,levelOf,tests,skillOf,skillFrom,causes,change,written,free,diff,fresh,dayOf,point,today,record,lapse,praise,dunno,wrongChoice,owe,settle,owed,newest,status,look,open,weight,ranking,due,firm,lessons,wantsLesson,explain,growth,offers,steady,migrate,doubt,LONG:STEPS,detect:Z,LOOSE});
root.EnglishCoach=T;
if(typeof module!=="undefined")module.exports=T;
})(typeof window!=="undefined"?window:globalThis);
