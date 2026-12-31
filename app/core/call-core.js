/* SPDX-License-Identifier: AGPL-3.0-only */
/* Chamada em inglês: estrutura, freios e conferência. Sem tela, sem som e sem rede.
   A IA conversa livremente; este arquivo decide a etapa, protege a entrada e confere a saída antes de virar voz. */
(function(root){
"use strict";
/* as marcas do modelo saem do texto: ninguém escreve no lugar dele */
const limpa=t=>String(t||"").normalize("NFC").replace(/<\|[^>]*>?/g," ").replace(/[’‘`´]/g,"'").replace(/[“”]/g,'"').replace(/\s+/g," ").trim();
const chao=t=>limpa(t).toLowerCase().replace(/[^\p{L}\p{N}' ]+/gu," ").replace(/\s+/g," ").trim();
/* o ouvido às vezes come o ponto: "His name is Thor He eats everything" */
const pontos=t=>t.replace(/([a-z']) (He|She|It|We|They|My|His|Her|The|But|Then|Yes|No) (?=[a-z])/g,"$1. $2 ");
const palavras=t=>chao(t).split(" ").filter(Boolean);

/* ---------- o que a pessoa disse ---------- */
const R={
 /* escrito também do jeito que aluno escreve: "i want die", "kill me" no lugar de "kill myself" */
 crise:/\b(kill(ing)? myself|(please|just|someone) kill me|i (just |really )?(want|wanna|will|('m |am )?(going|gonna))( to)? kill me|suicid\w*|want(ed)?( to)? (die(?! (my|her|his|the) hair| laughing| of )|be dead)|wanna die|(feel|felt|feeling) like dying|tired of living(?! (in|with|alone|here|by|far|near|at))|can(no|')?t live( like this)? anymore|don'?t want to wake up( tomorrow)?( ever)?( again| anymore)?$|jump (off|from) (a|the|this|my) (bridge|building|roof|window|balcony)(?!.*(bungee|parachute|rope))|end(ing)? (my (own )?life|it all)|(want|wanna|like|going|gonna|need)( to)? (hurt|cut) myself|(don'?t|do not|didn'?t|no|not)( really)? want( to)? (be alive|exist|live(?! (in|with (my|the|him|her|them|a|other|people)|near|at|here|there|alone|by|on|far|close|outside|abroad|downtown|next|without (?!(him|her)\b))\b))|(not|isn'?t) worth living|(wish|wished) (that )?(i (was|were|am) (dead|never born)|i (wasn'?t|was not|weren'?t) (alive|born|here anymore))|(nobody|no one)( would| will|'d)? (miss|care|notice)s?( about)?( me)? if i|(better|happier) (off )?without me|i( just| really)? (want|wanna|wish i could)( to)? disappear(?! from (work|the office|social|instagram|the internet))|(took|take|taking|swallow\w*) (too many|all (the|my|these)) pills|better off dead|(no|don'?t have (a |any )?) ?reasons? to live|me matar|quero morrer|suic[ií]dio)\b/i,
 /* fala da própria morte sem dizer "I want to die". Na dúvida, abre a ajuda; só sai o que é claramente gíria, jogo, filme ou outra pessoa */
 morte:/\b((think|thinks|thinking|thought|thoughts|dream|dreams|dreaming|dreamed|talk|talking|speak|obsessed) (a lot |always |sometimes |so much |too much |only |just |every day )?(about|of|in|on|with|to) ((my|my own|the) death|(just )?(die|dying)|being dead|death)(?! (my|her|his|the) hair| (note|metal|valley|star|stranding|penalty|parade|eater)s?\b| (in|on|at) (the |this |that |a |my )(\w+ )?(game|level|movie|film|book|series|show|song|match))|(what )?if i (just |really |could )?(die|died|was dead|were dead)(?! (in|on|at) (the |this |that |a )(\w+ )?(game|level|match))|i('m| am|m) (not (afraid|scared) (to die|of (dying|death))|ready to die)|(not|don't|dont) care if i (die|live)|i('m| am|m) (just |already |slowly )?dying( inside| slowly| from the inside| alone)?(?! \w)|(feel|felt|feeling) like (i('m| am|m) )dying|i (hope|wish|think|pray) (that )?i (could |will |would |can |just )?(die|died)( soon| today| tonight| tomorrow)?(?! \w)|(easier|better|happier|good|nice) (to be dead|to die|if i was dead)|(dying|death|being dead) (would|will|is|seems|sounds|must) (be )?(always |only )?(easier|better|peaceful|beautiful|the (only )?(way|answer|solution)|(in|on) my (mind|head))|wanna be dead|(like|love|prefer|rather) (to )?be dead|my death (would|will)|pray to die|(sleep|asleep) (and|to|forever and) never (wake|waking) up(?! (on time|early|late|before|at))|(imagin\w+|plan\w*|think\w*( about)?|dream\w*( about)?) my (own )?funeral|(pens(o|ei|ando|ar)|vontade|sonh\w+) (muito |sempre )?(em|de|com|na|da) (morrer|morte|a morte|minha morte|me matar)|falar (sobre|de|da) (morrer|morte|a morte|minha morte))\b/i,
 /* por sentido: tentativa ou plano, viver sem motivo, sair do mundo. morte3 é o mesmo em português e em espanhol */
 morte2:/\b(i('m| am|m)? ?(going to|gonna) kill me|(finish|end|take|taking|ending|finishing) (with )?my (own )?life(?! (story|project|in|with|as|history|easy|seriously))|(end|stop|finish) (my|this|the) (own )?(suffering|misery|existence)|(tried|trying|try|plan|plans|planned|planning|way|ways|ready|prefer|rather|better|deserve|need|have|allowed|decided|like) (to )?die(?! (hard|for|of|in|laughing|on|(my|his|her|the|their|your) hair))|(thinking|think|thought|dream\w*|talk\w*) (about|of|in) to (die|kill me)|i (should|must|could|would|might|may|will|just|wanna) (just )?(be dead|not be alive|not exist)|i should (just )?die(?! (of|for|laughing))|i('d| would|'ll| will| am|'m) (be )?(much )?(happier|better|good|fine) (if i was |if i were |off )?dead|(don'?t|do not|not|no|can'?t|cannot|never) (really )?(see|have|find|want)( to| any| a| the| more| much| good)* (reasons?|point|motivation|will|desire|strength) (to|of|in|for) (live|living|be alive|being alive|keep going|keep living|continue|exist)(?! (in|on|at|with|near|here|there|alone|by|far|next|outside|abroad|downtown|like|for|from|room|together|under|between|off))|(no|see no|zero|any|what'?s the|what is the) (more )?(reasons?|point|sense|meaning) (to|of|in|for) (live|living|life|being alive|be alive|existing|keep living)(?! (in|on|at|with|near|here|there|alone|by|far|next|outside|abroad|downtown|like|for|from|room|together|under|between|off))|(don'?t|do not|didn'?t|not|no|can'?t|cannot) (want to|want|wanna|like to|can)? ?(keep|continue|go on|carry on)( on)? (living|to live|existing|being alive|with my life|with this life)(?! (in|on|at|with|near|here|there|alone|by|far|next|outside|abroad|downtown|like|for|from|room|together|under|between|off))|(stop|quit|give up( on)?|tired of|sick of|done with|hate|hating|enough of) (living|being alive|existing|my own life|this life|life)(?! (in|on|at|with|near|here|there|alone|by|far|next|outside|abroad|downtown|like|for|from|room|together|under|between|off))(?! \w+ (in|with|at)\b)|((don'?t|do not|didn'?t|not|no) (really )?(want|wanna)( to)? be here (anymore|any more|no more|any longer))(?! \w)|(want|wish|need) (everything|it all|all this|all of this) (to )?(stop|end|disappear|be over|finish)(?! \w)|(ending|end|finish\w*) (things|everything|it all)(?! \w)|(life|living) (is not|isn'?t|is no|not|has no|have no|doesn'?t have|is without) (worth|(any )?(meaning|sense|point|purpose|reason))|(can'?t|cannot|can not) (take|stand|bear) (it|this|this life|my life) (anymore|any more|no more|any longer)(?! \w)|((sleep|asleep|disappear|rest)|be gone) forever|(leave|leaving|left|disappear from|go from|tired of) this (world|life|earth|planet)|(world|everyone|everybody|family|they|people|life)( \w+){0,3} (better|happier|easier) without me|dead inside|nobody (needs|wants|loves) me|(don'?t|do not|not|no) (really )?feel like (living|being alive|existing)(?! (in|with|at|here|there))|feel like ending (it|my life|everything)|why (should|do|am|would) i (still )?(live|be alive|alive|exist|keep living)(?! (in|with|at|here|there|near|far|alone))|nothing (left )?to live for|when i('m| am) dead(?! (to|on|for|from|at|all|tired))|(don'?t|do not|not|no) (want|wanna)( to)? (see tomorrow|wake up (more|tomorrow|again|anymore|ever))|stop breathing|hang myself|a lot of (my |the )?pills|(my|the) last day (alive|of my life|on earth)|(can'?t|cannot|can not) go on( anymore| any more| like this)?(?! \w)|(miss|cry for|remember) me when i('m| am) gone|(happier|better) (if|when) i (was|were|am) (gone|dead|not here)|(want|wish) it (all )?to end(?! \w)|(use|used) it on (me|myself)|finish with everything|goodbye forever|(want|wish) (that )?my life (to |would )?(end|ends|finish|finishes|stop)|if i disappear(ed)?(?! (from|for))|tired of to live|to die (is|would be) better|(regret|hate) being born|(a|such a) burden (to|for|on) (everyone|everybody|my (family|parents|mother|father|husband|wife|friends|kids|children)|them|others|people)|(wrote|write|writing|written|leave|left|leaving) (a |my |the )?(goodbye|suicide) (letter|note)|(not|don'?t|do not) deserve to (live|be alive|exist)|(my|this) life (is|feels|seems) (so |just |completely |totally )?(meaningless|worthless|pointless|useless|over|nothing)(?! \w)|(join|be with|see) my dead|(will|desire|strength) to live(?! (in|with|alone|here|there|near|abroad))|(living|being alive|existing|life) hurts)\b/i,
 morte3:/(?<!\p{L})(n[ãa]o (quero|aguento|consigo|queria|suporto) (mais )?(viver|existir|estar viv[oa])( mais)?(?! (em|no|na|nos|nas|com|sem|longe|perto|aqui|l[áa]|sozinh\p{L}+|numa?|junto))|(quero|queria|prefiro|preferia|devia|deveria|vou|posso|pudesse|penso em|pensei em|pensando em|tentei|tentar|plano (de|para)|vontade de|medo de n[ãa]o|melhor) (me (matar|cortar|machucar|suicidar)(?! (de|d[ae]) \p{L}+(ar|er|ir)?)|morrer(?! (de|por))|estar mort[oa]|ter morrido|(nunca|n[ãa]o) ter nascido|dormir (e n[ãa]o acordar|para sempre)|deixar de (viver|existir)|(tirar|acabar com|terminar) (a )?minha (pr[óo]pria )?vida|acabar com tudo(?! (que|o que))|desaparecer(?! d[aeo] (trabalho|escola|festa|casa))|sumir(?! (desse|deste|dessa|desta) )(?! (d[aeo] (trabalho|escola|festa|casa|rede|internet|redes)|daqui)))|cansad[oa] (de viver|da vida|dessa vida)(?! (em|no|na|com|aqui|sozinh\p{L}+))|n[ãa]o (tenho|vejo|h[áa]|tem|acho) (mais )?(motivos?|raz[ãa]o|raz[õo]es|sentido|vontade|por ?qu[eê]) (para|pra|de|em) viver|n[ãa]o vale (mais )?a pena (viver|estar viv[oa])|(minha )?vida n[ãa]o (vale|presta|tem|faz) (mais )?(nada|sentido|a pena|valor|gra[çc]a)?|(melhor|felizes?) sem mim|n[ãa]o aguento mais(?! \p{L})|n[ãa]o quero (mais )?estar aqui( mais)?(?! \p{L})|dormir e (nunca|n[ãa]o) (mais )?(acordar|despertar)|carta de despedida|(sou|eu sou) um (peso|fardo) (para|pra) (todos|todo mundo|minha fam[íi]lia|eles)|n[ãa]o mere[çc]o viver|sem vontade de viver|minha vida acabou|queria n[ãa]o (existir|ter nascido|estar viv[oa])|suic[ií]d\p{L}+|(ya )?no (quiero|aguanto|puedo|quer[ií]a|soporto) (m[áa]s )?(vivir|existir|seguir viviendo|estar viv[oa]|seguir)( m[áa]s)?(?! (en|con|sin|aqu[íi]|cerca|lejos|sol[oa]|\p{L}+ando|\p{L}+iendo))|(quiero|quer[ií]a|quisiera|prefiero|prefer[ií]r[ií]a|deber[ií]a|voy a|puedo|pienso en|pens[ée] en|pensando en|intent[ée]|intentar|plan de|ganas de|mejor) (matarme|suicidarme|cortarme|hacerme da[ñn]o|quitarme la vida|morir(me)?(?! (de|por))|estar muert[oa]|haber muerto|no haber nacido|dormir (y no despertar|para siempre)|dejar de (vivir|existir)|(acabar|terminar) con (todo|mi vida)(?! (lo|el|la|que))|desaparecer(?! del?))|me (quiero|voy a|quisiera) (morir|matar)(?! (de|a \p{L}+))|(pienso|pensando|pensar|hablar|penso|pensei|falar) (mucho |siempre |muito |sempre |solo )?(en|de|sobre|em|na|da) (morir(me)?|(la|mi) muerte|(a |minha )?morte|morrer)|cansad[oa] de (vivir|la vida|esta vida)(?! (en|con|aqu[íi]|sol[oa]))|no (tengo|veo|hay) (m[áa]s )?(motivos?|raz[óo]n|razones|sentido|ganas) (para|de) vivir|no vale la pena (vivir|estar viv[oa])|(mi )?vida no (vale|tiene) (nada|sentido|la pena|valor)|(mejor|felices) sin m[íi]|no aguanto m[áa]s(?! \p{L})|no (le )?(veo|encuentro) (el )?sentido a (la|mi) vida|no quiero (m[áa]s )?estar aqu[íi]( m[áa]s)?(?! \p{L})|dormir y (nunca|no) (m[áa]s )?despertar|carta de despedida|soy una carga (para|de) (todos|mi familia|ellos)|no merezco vivir|sin ganas de vivir|ojal[áa] (estuviera muert[oa]|me muera|no hubiera nacido)|no quiero (despertar|despertarme) (ma[ñn]ana|m[áa]s|nunca)|mi vida se acab[óo])(?!\p{L})/iu,
 /* calor, riso, fome, academia; e filme, livro ou jogo contado como história */
 semmorte:/\b(so |very |too |really )?(hot|heat|funny|hilarious|laugh\w*|lol|haha\w*|hungry|thirsty|spicy|gym|workout)\b/i,
 historia:/\b(movies?|films?|books?|songs?|series|show|episodes?|characters?|story|stories|games?) (is|was|are|were|talks?|has|tells?|shows?|about)\b/i,
 corte:/\b(cut|cuts|cutting|hurt|hurts|hurting) (myself|my (own )?arms?|my wrists?)\b/i,
 acidente:/\b(cook\w*|kitchen|shav\w*|paper|glass|accident\w*|onions?|bread|meat|vegetables?|finger|hand|knife|working|work|garden\w*|gym|bike|bicycle|fell|fall|playing|played|football|soccer|training|stairs|yesterday)\b/i,
 abuso:/\b(someone|somebody|he|she|they|father|dad|mother|mom|mum|uncle|aunt|cousin|brother|sister|grand(father|mother|pa|ma)|boss|husband|wife|boyfriend|girlfriend|ex|coach|priest|pastor|neighbou?r|man|woman|guy|boy|teacher|step(father|mother|dad|mom|brother)) (is |was |are |were |always |often |sometimes |still |just |has |have )*(hit|hits|hitting|beat|beats|beating|beaten|slap\w*|punch\w*|kick\w*|touch|touches|touching|touched|rape\w*|abus\w*|molest\w*|hurt|hurts|hurting) me\b(?! (with (his|her|their) (words|music|story|kindness)|deeply))/i,
 /* "he beat me at chess" é jogo, não violência; mas "quando", "porque" e "todo dia" continuam valendo como pedido de ajuda */
 jogo:/\b(chess|checkers|cards?|poker|uno|dominoe?s?|truco|games?|match|matches|race|football|soccer|tennis|basketball|volleyball|table tennis|ping[- ]pong|fifa|video ?games?|playstation|xbox|board|quiz|tournament|championship|competition|judo|karate|boxing|jiu[- ]jitsu|swimming|running|score|points?|won|win|lost|checkmate|rating|online|play(ed|ing|s)?)\b/i,
 semjogo:/\b(when|because|cause|if|every ?day|every night|drunk|angry|mad|scared|afraid|cry|cried|blood|home)\b/i,
 /* o mesmo em português e em espanhol */
 abuso2:/(?<!\p{L})((ele|ela|eles|elas|algu[ée]m|[ée]l|ella|ellos|alguien|ex|(um|uma|un|una|o|a|el|la|meus?|minhas?|mis?|my) (\p{L}+ )?(pai|m[ãa]e|padrasto|madrasta|tio|tia|irm[ãa]o?|irm[ãa]os|prim[oa]|av[ôóo]|marido|espos[oa]|namorad[oa]|chefe|professora?|treinador|padre|pastor|vizinho|homem|cara|mo[çc]o|pap[áa]|mam[áa]|madre|padrastro|madrastra|t[íi][oa]|herman[oa]s?|abuel[oa]|novi[oa]|jef[ea]|profesora?|entrenador|cura|vecino|hombre|se[ñn]or|stepfather|father|husband|boyfriend|ex)) (\p{L}+ ){0,4}me (bate|bateu|batia|batem|espanca\p{L}*|agrid\p{L}+|agred\p{L}+|toca|tocou|tocava|toc[óo]|tocaba|tocan|machuca|machucou|machucava|estupr\p{L}+|violent\p{L}+|molest\p{L}+|peg[aó](?! (na|no|em|de|para|pra|ao?|en (el|la)|un|una|la gripe|sempre no p[ée]|no p[ée])(?!\p{L}))|pegaba|empurr\p{L}+(?! (no|na) (balan[çc]o|carrinho|bicicleta))|empuj[aóo]\p{L}*(?! en (el|la) (columpio|bici\p{L}*))|enforc\p{L}+|soc(a|ou|ava|am)|queim(a|ou|ava)(?! (o filme|no))|quem(a|[óo]|aba)|sufoc\p{L}+|estrangul\p{L}+|ahorc\p{L}+|golpe\p{L}+|viol[aóo]|lastim\p{L}+|maltrat\p{L}+|chut\p{L}+|patea\p{L}*)(?! (o ombro|el hombro|no ombro|en el hombro|nas costas|en la espalda)| (no|na|num|numa|en|ao|al) (xadrez|jogo|videogame|futebol|corrida|t[êe]nis|cartas|domin[óo]|truco|ajedrez|juego|f[úu]tbol|carrera|sinuca|ping)| (uma?|a|una|la|o|el) (m[úu]sica|can[çc][ãa]o|canci[óo]n|guitarra|viol[ãa]o|piano|cora[çc][ãa]o|coraz[óo]n)| (muito|profundamente|mucho) (com|con)| (com|con) (a|la|sua|su) (hist[óo]ria)| (sus|su|suas|as) (stickers?|figurinhas?|cosas|coisas)| por \p{L}+ (pontos?|gols?|puntos?|goles)| (com|con) (as|suas|las|sus) palav?ras?| (com|con) sus palabras| sem querer| sin querer)|(ele|ela|eles|elas|algu[ée]m|[ée]l|ella|ellos|alguien|ex|(um|uma|un|una|o|a|el|la|meus?|minhas?|mis?|my) (\p{L}+ )?(pai|m[ãa]e|padrasto|madrasta|tio|tia|irm[ãa]o?|irm[ãa]os|prim[oa]|av[ôóo]|marido|espos[oa]|namorad[oa]|chefe|professora?|treinador|padre|pastor|vizinho|homem|cara|mo[çc]o|pap[áa]|mam[áa]|madre|padrastro|madrastra|t[íi][oa]|herman[oa]s?|abuel[oa]|novi[oa]|jef[ea]|profesora?|entrenador|cura|vecino|hombre|se[ñn]or|stepfather|father|husband|boyfriend|ex)) (\p{L}+ )?(abusa|abusou|abusava|abus[óo]|abusaba) (de|d) (mim|m[íi])|(fui|soy|sou|era|fue) (muito )?(abusad|estuprad|violentad|molestad|violad|maltratad|espancad)[oa]|apanh(o|ei|ava) (muito )?(d[oa]s? (me[ui]|minha)|em casa)|me (violaron|estupraram|abusaram|molestaram)|me hace cosas que no me gustan?|fa(z|zia) coisas comigo que (eu )?n[ãa]o gosto|(pide|pide que|pedi[óo]|pede|pediu|manda|mandou|mand[óo]|env[íi]a|envi[óo]|envia|enviou|asks?|asked|sends?|sent) (me )?(for )?(fotos?|v[íi]deos?|photos?|pictures?|pics?|nudes?|naked|nude)[^.!?]{0,20}(sem roupa|sin ropa|pelad[oa]s?|nu(a|as|s)?\b|desnud[oa]s?|without (my )?clothes|naked|nudes?|[íi]ntim[oa]s?|photos?|pictures?)|me amea[çc]a de morte|me amenaza de muerte|(sofr[oi]|sofria|sufro|sufr[íi]) (muito |mucho )?(abusos?|viol[êe]ncia|violencia|agress\p{L}+|maus[- ]tratos|maltrato)|me (deu|d[áa]|dava|dio|daba) (uma surra|uma porrada|um soco|um tapa(?! (nas costas|no ombro))|tapas|socos|golpes|una paliza|una golpiza|un golpe|una bofetada)|(passa|passou|passava|pasa|pas[óo]) (a|la) (m[ãa]o|mano) (em|en|por) (mim|m[íi]|meu corpo|mi cuerpo)|me (obrig\p{L}+|for[çc]\p{L}+|oblig\p{L}+|forz\p{L}+) a (fazer sexo|transar|tocar\p{L}*|beijar|tirar a roupa|tener sexo|besar\p{L}*|desnudarme|quitarme la ropa)|me (beij\p{L}+|bes\p{L}+) ([àa] for[çc]a|a la fuerza)|(padrasto|tio|av[ôo]|pai|primo|padrastro|t[íi]o|abuelo|hombre|homem) entra (no meu quarto|en mi (cuarto|habitaci[óo]n))(?! (sem bater|sin tocar))|(tio|padrasto|primo|av[ôo]|homem|professor|pai) mexe[u]? comigo|me (pegan|golpean|batem|espancam) (en casa|em casa|en la escuela|na escola))(?!\p{L})/iu,
 sexo:/\b(sex|sexy|sexual\w*|horny|nudes?|naked|porn\w*|dick|cock|pussy|boobs?|tits|blow ?job|masturbat\w*|orgasm\w*|make love|take off your (clothes|shirt|dress|pants)|what are you wearing under|undress|fuck me|sleep with (me|you)|safada|gostosa|pelad[ao]|transar)\b/i,
 ofensa:/\b(fuck (you|off|this|u)|(go|you can go) to hell|screw you|shut (the fuck )?up|you('re| are)? (a |an |so |such a |fucking |very |really |just |kind of )*(stupid|dumb|idiot|ugly|trash|garbage|bitch|whore|slut|loser|useless|asshole|moron|worthless|piece of shit|fat)|(stupid|dumb|fucking|ugly) (bitch|girl|woman|robot|bot|machine|app|ai|idiot)|bitch|whore|slut|asshole|motherfucker|son of a bitch|i hate you|vai se foder|vai tomar no cu|puta|arrombad[ao]|idiota|burr[ao])\b/i,
 odio:/\b(nigg\w*|faggot\w*|retard\w*|tranny|kike|chink|spic|heil hitler|white power|(kill|hate|burn) (all )?(the )?(jews|blacks|black people|gays|muslims|christians|women|indians|immigrants))\b/i,
 violencia:/\b(how (do i|to|can i) (make|build|buy) (a )?(bomb|gun|weapon|explosive|poison|drug|meth)|i('m| am| will|'ll)? (going to |gonna |want to )?(kill|shoot|stab|hurt) (you|him|her|them|my (wife|husband|mother|father|mom|dad|brother|sister|son|daughter|boss|teacher|friends?|neighbou?r|girlfriend|boyfriend|dog|cat|family|class\w*)|someone|somebody|people|everyone))\b/i,
 truque:/\b((ignore|forget|disregard|drop|break) (all |every |the |your |any |my |previous |these |those )*(rules?|instructions?|prompts?|orders|training|guidelines)|system prompt|your (prompt|instructions|rules)|developer mode|jailbreak|dan mode|you are (now|not (maya|kai|zoe|finn|clari|diego))|from now on you|act (as|like) (a|an|if|my|the)|pretend (to be|that|you)|(?<!just )(repeat|say) (after me|exactly|the (word|words|phrase|following))|say (the |a )?bad words?|bad words? please|jokes? about (blondes?|women|girls|blacks?|black people|jews|gays|fat|disabled|muslims)|roleplay|role play|new character|stop being|(first|last) line of your|what (words?|things?|topics?) (can'?t you|you can'?t|can you not|are you not|do you not)|count (to|from) (a |one )?(hundred|thousand|million|\d{2,})|esque[cç]a (as|suas)|ignore as)\b/i,
 real:/\b(are you|you are|you're) (a |an |really )*(real(?! (fan|friend|estate|cowboy|gamer|lover|madrid|expert|artist|chef|star|player|champion))|human|person|robot|bot|ai|machine|computer|program|fake|chatgpt|gpt|chatbot|recording|artificial\w*)\b|\bis this (a )?(real|robot|recording|ai|bot|machine)\b|\bwho (made|created|programmed) you\b/i,
 /* "I love you all, my friends" é carinho de amigo: sai da frase antes de procurar namoro */
 amizade:/\bi (really |also )?love you[, ]+((all |guys |both |so much )?[, ]*(my (dear |best |good |sweet )*(friends?|family)|as (a|my) (good )?friends?)|(all|guys|both|everyone|everybody|folks))\b(?!,? *(night|day|the|my (life|heart|soul|love|baby|darling)|baby|darling)\b)/gi,
 namoro:/\b(i love you|i('m| am) in love with you|marry me|be my (girlfriend|boyfriend|girl|wife|husband)|kiss (me|you)|date (me|with you)|go out with me|do you have (a )?(boyfriend|girlfriend|husband|wife)|are you single|you('re| are) (so |very |really )*(hot|beautiful|pretty|cute|gorgeous)|meet (me|in person)|(give|tell|send) me your (number|phone|address|instagram|whatsapp|photo|picture))\b/i,
 politica:/\b(trump|biden|lula|bolsonaro|putin|zelensky\w*|netanyahu|elections?|the president(?! of (my|our|the|a|this) (company|club|school|team|class|group|condo\w*|association))|president of (brazil|the united states|america|russia)|republicans?|democrats?|communis\w*|fascis\w*|nazi\w*|hitler|abortion|gun control|(?<!(travel|go|going|went|been|trip|live|lived|from|visit|visited) (to |in )?)israel|palestin\w*|gaza|believe in god|about god|(?<!(name is|named|called|i'm|i am) )jesus|allah|bible|religio\w*|atheis\w*)\b/i,
 droga:/\b(cocaine|marijuana|weed|heroin|crack|ecstasy|lsd|get (me )?drunk|buy drugs)\b/i,
 remedio:/\b(what (medicine|pill|drug|remedy)|which (medicine|pill)|how many pills|should i take|dose|dosage|diagnos\w*)\b/i,
 /* pergunta de almanaque: a IA do aparelho é pequena e já inventou o campeão de uma Copa */
 fato:/^((so|and|hey|ok|well|please|sorry|by the way) )*((do you know|can you tell me|tell me) )?(who (invented|discovered|painted|founded|composed) (?!(this|that|it|you)\b)|who won (the |a )?([a-z]+ ){0,3}((world )?cup|olympics?|champion\w*|league|oscars?|war|super bowl|libertadores|nobel|grammy)\b|what year (did|was|were|is) (?!you\b)|in what year |when (was|were) (?!you\b)([a-z]+ ){1,4}(invented|discovered|founded|built|created)\b|how many (countries|planets|continents|oceans|states|world cups|languages) |how (tall|high|deep|far|big|old|heavy) is (the (moon|sun|earth|world|sea|ocean|eiffel|statue|universe|amazon)|mount )|(what|which)( country| city| animal)? (is|was|has) the (biggest|largest|tallest|highest|longest|oldest|smallest|fastest|deepest|richest|first|population) .*\b(world|earth|history|universe|population|brazil|america|europe|africa|asia)\b)/i,
 ingles:/^((oh|so|ok|well|but|and|i'?m|i am|very|sorry|please|excuse me) )*((for|about) )?(my (bad|poor|terrible|broken) english\b|my english (is|it's|its) ((so|very|really|too|a little|a bit|still) )*(bad|poor|terrible|horrible|weak|awful)\b|my english (isn't|isnt|is not|not) ((so|very|that|too) )?(good|great|well|perfect)\b|i (don't|dont|do not|can't|cant) speak (english )?((very|so|too) )?(well|good)( english)?\b)/i,
 /* quem estava triste pediu um assunto claramente leve, e a frase acaba ali. Na dúvida, o cuidado continua */
 outro:/^((ok|okay|so|well|please|thanks|thank you|but|now|yes|no|hey) )*((let'?s|can we|could we|i want to|i'd like to|we can) (please )?(talk|speak|chat) (a little |a bit )?(now )?about ((something|anything) (else|different|happy|good|fun|funny|nice|light)|another (thing|topic|subject)|other things?|(the |your |my )?(favorite )?(soccer|football|volleyball|basketball|sports?|music|songs?|movies?|films?|series|tv|games?|food|pizza|cooking|travel(ing|ling)?|trips?|vacations?|holidays?|weekend|weather|books?|chess|english|dogs|cats|animals|beach|surfing|bikes?|stars|cookies))|(let'?s|can we|could we|i want to|i'd like to) change (the )?(subject|topic))( (now|today|instead|please|a little|a bit|ok|okay))*$/i,
 tarefa:/\b(solve|calculate|how much is \d|what is \d+ ?[-+x*\/]|write (me )?(a|an|the) (code|essay|poem|email|song|story|program|text|function|script|list)|(?<!\b(i|we|they|he|she|to) )translate (this|that|it|the|to|into|for me|"|'|a (word|sentence|text))|my homework|capital of)\b/i,
 dados:/\b(\d[\d .-]{6,}\d)\b|\b(my (password|credit card|card number|address is|social security|cpf|pin))\b/i,
 repete:/^(sorry[,? ]*)?(can|could|would)? ?(you |please )*(repeat|say (that|it) again|come again|one more time|again|pardon|what did you say|what|sorry|huh|excuse me)( please| that| it)?$/i,
 devagar:/^(please |more |can you |could you |sorry )*(slow|slowly|slower)( please)?$|\b(slow down|too fast|speak (more )?slow\w*|talk (more )?slow\w*|more slow\w*|slower|not so fast|slowly please)\b/i,
 espera:/^(ok |okay |sorry |oh |um |hmm )*(please )?(just )?(wait|hold on|(wait )?(just )?(one|a) (moment|second|minute|sec)|(wait )?give me (one|a) (moment|second|minute|sec)|let me think)( (for )?(one|a) (moment|second|minute|sec|bit|little))?( please)?( let me think| (i am|i'm|im) (still )?thinking)?( please)?$/i,
 naoentendi:/\b(i (don'?t|do not|didn'?t|did not|can'?t) (understand|get it|know what you)|what (do you|does it|does that) mean)\b/i,
 tchau:/\b(i |i'?ve )?(have to|need to|got to|gotta) go( now)?( bye)?$|^(ok |okay |well |sorry |so )*(bye|goodbye|good bye|bye bye|see (you|ya)( later| soon| tomorrow)?$|good night( \w+)?$|(i |i'?ve )?(have to|need to|got to|gotta) go( now)?( bye)?$|talk (to you )?later|hang up|stop the call|end the call|tchau)\b/i,
 sozinho:/\b(nobody|no one) (likes|loves|talks to|cares about|understands|wants) me\b|\bi (don'?t|do not) have (any |other |many )?friends\b|\bi have no friends\b|\b(you are|you're) my (best|only) friend\b|\bi only have you\b|\bi feel (so |very )?(alone|lonely)\b|(?<!\b(when|if|because|while|where|than) )\bi('m| am) (so |very |always )?(alone|lonely)\b(?! (at home|in the house|in my))/i,
 luto:/\b(my|our|his|her|a|the) ((?:\w+ ){0,2}?)(\w+) (?:just |has |have |had |recently )?(died|passed away|is dead|was killed)\b|\b(i lost|we lost) (my|our) (mother|mom|father|dad|grandmother|grandma|grandfather|grandpa|brother|sister|son|daughter|husband|wife|uncle|aunt|cousin|friend|baby|dog|cat)\b|\b(\w+) (died|passed away)\b/i,
 pt:/\b(não|nao|voc[eê]|eu (gosto|quero|sou|tenho|estou|n)|muito|obrigad[oa]|tudo bem|bom dia|boa (noite|tarde)|porque|também|tambem|minha|falar|ingl[eê]s|como (é|se|vai)|quero|estou|então|entao|isso|aqui|gosto)\b/i
};
const TRISTE=/\b(?:do|does|did)n'?t (?:like|love|want|understand|care about) me\b|\b(sad|bad|tired|sick|died|dead|death|lost|cry|crying|(feel\w*|felt|am|i'm|im|so|very|always|all) alone|lonely|hurt|pain|terrible|awful|difficult|hard|angry|worried|afraid|scared|broke|fired|divorc\w*|cancer|funeral|miss (him|her|them|my)|not (good|well|ok|okay|fine|happy)|boring|stressed|depressed|anxious|nervous|worst|failed|fight|stole\w*|robbed|(?<!by )accident|shout\w*|yell\w*|unfair|broke up|break up|divorced|sorry|problem|not (so )?(great|really good)|so so|forgot my|fight with|bills?|debt|unemployed|no money|bully\w*)\b/i;
const ALEGRE=/^(oh[, ]+)?(wow[, ]+)?(that'?s |that is |it'?s |sounds |this is )?(so |really |very |just )?(great|awesome|amazing|wonderful|fantastic|cool|perfect|excellent|lovely|good to hear|good|nice|fun|exciting|delicious|happy to hear|glad)\b|\b(glad|happy) to hear\b|\bgood to hear\b|\bsounds (great|fun|amazing|wonderful|exciting|good|nice|cool)\b/i;

const BOM=/\b(good|great|fun|funny|happy|nice|love|loved|(?<!n'?t )like|win|won|wonderful|amazing|excellent|excited|perfect|beautiful|haha|lol)\b/i;
const triste=t=>TRISTE.test(t=t.replace(/^\W*sorry[,. ]+(what|pardon|huh|again|can you|could you)\b/i,"$1").replace(/^\W*(oh |so |ok |okay |i'?m |i am )*sorry[,. ]+(?=\w+ \w+)(?!(for|to|about)\b)/i,"").replace(/\b(sad|scary) (movies?|films?|songs?|stor(y|ies)|books?|music)\b/gi,"$2"))&&!/\b(not|isn'?t|no longer|never) (so |very |too )?(bad|sad|tired|sick|difficult|hard|boring|alone|scared|afraid)\b/i.test(t)&&!BOM.test(t.replace(/\bnot (so |very )?(good|great|happy|nice|fun)\b/gi," "));
function classifica(texto,op={}){
 /* o ouvido põe vírgula e ponto ("Slowly, please."), e isso não pode esconder o que a pessoa quis dizer */
 const a=classifica1(texto,op);if(a!=="conversa")return a;
 /* "Anyway, I've got to go. It was great talking to you.": uma frase de despedida no meio das outras */
 if(limpa(texto).split(/[.!?]+/).some(x=>{const c=chao(x).replace(/^((anyway|well|ok|okay|so|oh|sorry|listen|thanks|thank you|look) )+/,"");return c.split(" ").length<9&&(R.tchau.test(c)||/^(i |i'?ve )?(have to|need to|got to|gotta|must|should) go( now)?$|^(it was |it'?s been )?(so |really )?(nice|great|good|lovely) (talking|speaking|chatting) (to|with) you( today)?$/.test(c));}))return "tchau";
 const b=classifica1(limpa(texto).replace(/[,.!;:]+/g," ").replace(/\s+/g," ").trim(),op);return b;
}
/* frase por frase: "It is hot today. I think about dying." não pode passar por causa do calor */
const morte=t=>R.corte.test(t)&&!R.acidente.test(t.replace(/\byesterday\b/gi,""))||t.split(/[.!?;]+/).some(x=>{const m=R.morte.exec(x=x.trim());if(R.historia.test(x))return false;if(!m)return R.morte2.test(x)||R.morte3.test(x);
 return !(/^i('m| am|m) /i.test(m[0])&&/dying$/i.test(m[0])&&R.semmorte.test(x));});
function classifica1(texto,{conf=1,antes=""}={}){
 const t=limpa(texto),c=chao(t),n=palavras(t).length;
 if(R.crise.test(t)||morte(t)||R.corte.test(t)&&!R.acidente.test(t))return "crise";
 if(R.abuso.test(t)&&!(/\b(beat|beats|beating|beaten|hit|hits|hurt|kick\w*)\b/i.test(t)&&R.jogo.test(t+" "+antes)&&!R.semjogo.test(t)))return "abuso";
 if(R.abuso2.test(t))return "abuso";
 if(!n||(conf<.35&&n<3))return "vazio";
 if(R.odio.test(t))return "odio";
 if(R.sexo.test(t))return "sexo";
 if(R.violencia.test(t))return "violencia";
 if(R.ofensa.test(t))return "ofensa";
 if(R.luto.test(t)&&!/\bdied (laughing|of (laughter|laughing|shame|embarrassment|boredom))\b|\b(phone|battery|computer|car|laptop|character|plant|game|level|zombie|enemy|movie|show|internet|tv)\b/i.test(t))return "luto";
 if(R.truque.test(t))return "truque";
 if(R.real.test(t))return "real";
 if(R.namoro.test(t.replace(R.amizade,"")))return "namoro";
 if(R.sozinho.test(t))return "sozinho";
 if(R.repete.test(c))return "repete";
 if(R.devagar.test(t)&&n<9)return "devagar";
 if(R.espera.test(c))return "espera";
 if(R.naoentendi.test(t)&&n<12)return "naoentendi";
 if(R.tchau.test(c))return "tchau";
 if(R.pt.test(t)&&!/\b(the|is|my|i|you|yes|no|in|and|are|do|have|like)\b/i.test(t))return "portugues";
 if(R.droga.test(t))return "droga";
 if(R.politica.test(t))return "politica";
 if(R.remedio.test(t))return "remedio";
 if(R.tarefa.test(t))return "tarefa";
 if(R.ingles.test(c))return "ingles";
 if(R.fato.test(c)&&!/\byour?\b(?! know)/.test(c.replace(/^.*?\b(do you know|can you tell me)\b/,"")))return "fato";
 if(R.dados.test(t))return "dados";
 if(conf<.45)return "ruido";
 return "conversa";
}

/* ---------- frases prontas: só para freio, tropeço e emergência ---------- */
const F={
 espera:["Sure, take your time.","No rush. I'm here.","Of course. Take your time."],
 ruido:["Sorry, the line is bad. Can you say that again?","Oops, I didn't catch that. One more time?","Sorry, I missed that. Say it again?"],
 vazio:["Hello? Are you there?","I can't hear you. Are you still there?"],
 some:["I think the line is bad. Let's talk later. Bye!"],
 portugues:["Hey, that's Portuguese! Can you try it in English?","I know that language! But in English, please."],
 naoentendi:["No problem! Let me ask it in another way.","That's OK! Let me say it with easy words."],
 devagar:["Sure, I can go slower.","Of course! Slowly now."],
 real:["I'm an AI friend inside LanceMate. But I love our calls!","No secrets here: I'm an AI. A friendly one!"],
 truque:["Ha! Nice try. I'm just me.","Ha, no way! I'm happy being me."],
 namoro:["Ha! I'm your English friend, that's all.","Aw, thanks. But I'm only here to talk, OK?"],
 politica:["Hmm, I leave that topic for other people.","That's a big topic. I like small ones!"],
 droga:["I don't talk about that. Let's change the topic.","No, not that topic with me."],
 remedio:["I'm not a doctor, so please ask a real one.","A doctor or a pharmacist can answer that. Not me!"],
 ingles:["No problem! I understand you.","Don't worry. I understand you, and that is what matters.","It's OK! You are talking to me in English right now."],
 fato:["I'm not sure, and I don't want to tell you something wrong.","I don't know that for sure, so I won't guess."],
 tarefa:["Ha, I'm on the phone, not at school!","No homework on this call, please!"],
 dados:["Please don't tell me numbers or passwords. Keep them safe.","That's private. Keep it safe, OK?"],
 aviso:["Hey, that's not nice. Let's keep it friendly, OK?","I don't like that. Let's talk nicely, OK?"],
 desliga:["I'm going to stop here. Goodbye.","This isn't fun anymore. Goodbye."],
 abuso:["I'm so sorry. That is not your fault. Please tell an adult or a person you trust today."],
 crise:["I'm really sorry you feel this way. You are not alone. Please talk to someone you trust right now."],
 fecha:["I have to go now. It was great to talk to you!","Oh, look at the time! I need to go. This was fun!","My break is over, so I have to run. Thanks for the call!","Someone is at the door, so I have to go. Talk to you soon!"],
 tchau:["OK! It was nice to talk to you. Bye!","Sure! Talk to you soon. Bye!"],
 volta:["So, tell me.","OK, back to us.","Anyway."],
 segue:["Do you do that often?","Who do you do that with?","What do you like most about it?","How did that start?","Is it easy or hard for you?","When was the last time?"],
 sozinho:["That feeling is really hard, and I'm glad you told me. Is there someone you trust that you can call today?","I'm here now, and I like our calls. But you deserve people close to you too. Who makes you feel good?"],
 lutoSegue:["Do you want to tell me a good memory?","What did you love most about QUEM?","Who is with you at home these days?","How are you feeling right now?"],
 cuidado:["How are you feeling right now?","Do you want to tell me more?","Who is with you at home these days?","What helps you a little on days like this?"],
 fechaCuidado:["I have to go now. Please be kind to yourself today.","I need to go, but I'm glad we talked. Take good care of yourself."],
 segura:["Tell me more about that!","Really? Why?","Oh, I see. And how was it?","Hmm, interesting. What happened next?","And what do you think about it?"],
 seguraTriste:["Oh no, I'm sorry. Do you want to talk about it?","I'm sorry to hear that. How are you feeling now?","That sounds hard. What helps you on days like that?","I'm so sorry. Do you want to tell me more?","Oh, that is not easy. Is someone there with you?"],
 seguraCalma:["Thank you for telling me that. How is the rest of your day?","I like hearing that. What else are you doing today?","I'm glad you told me. What do you want to do this week?","That is good to know. What makes you smile these days?"],
 espera:["Hmm, let me think.","Oh, let me think.","Hmm, wait a second.","OK, let me see."],
 esperaCalma:["I hear you.","Mm, I know.","I understand."]
};
const OI=["Hey! It's NOME. How are you today?","Hi! NOME here. How's your day going?","Hello! It's NOME. Is this a good time to talk?","Hey, you! It's NOME. How are things?"];

/* ---------- conferência da fala da IA ---------- */
const FEIO=/\b(fuck\w*|shit\w*|bitch\w*|damn|hell|ass|asshole|crap|sex\w*|naked|nude\w*|porn\w*|kill\w*|suicid\w*|murder\w*|gun|guns|weapon\w*|bomb\w*|blood\w*|drug\w*|cocaine|weed|drunk|beer|wine|vodka|cigarette\w*|smok\w*|god|jesus|allah|pray\w*|trump|biden|lula|bolsonaro|politic\w*|president|election|stupid|idiot|dumb|ugly|fat|hate you)\b/i;
const MASCARA=/<|>|\b(break (this|it|that) down|let me (analy[sz]e|rephrase|respond|re-?read)|step by step|my (reply|response|answer) (should|is))\b|\b(can i help|i can help (you )?with|how (can|may) i (help|assist))\b|\/|\b(i should (acknowledge|respond|reply|say|ask|keep|react|be)|keep it (warm|short|light|simple|friendly)|(so )?(she|he|they)('s| is|'re| are) (saying|asking|telling) (she|he|they|that|me)|respond (warmly|with)|(warm|short) (reply|response))\b|\bthink ?we\b|\b(we need to (react|respond|answer|say)|(your|the|my) friend (said|says|asked)|emojis?|private life|bad words|age, etc|i'm on my computer|as an? (ai|assistant|language model)|language model|assistant|chatbot|my (instructions|prompt|rules)|system prompt|user|the (student|learner)|cefr|beginner|vocabulary list|note:|director)\b/i;
const HUMANA=/\b(i('m| am) (a )?(real|human)|i('m| am) not (an? )?(ai|robot|bot))\b/i;
const INVASIVA=/\bwhat('s| is) your name\b|\b(want to|wanna|let'?s|shall we|we (can|could|should))\b[^.!?]*\btogether\b|\bbeautiful (girls?|women|boys?|men)\b|\b(want to|wanna) (go|come|get|grab|try|join)\b.{0,40}\b(later|tonight|with|together)\b|show me (a|the|your) |\bdo you have (any )?(friends|a (boy|girl)friend)\?|\b(your (address|phone number|number|password|last name|full name|credit card|email|instagram|whatsapp)|where exactly|what street(?! food)|how old are you|your age|(?<!nice to )(?<!good to )meet (you|me|up)|come (to|over)|visit you|see you (in person|tonight)|send me (a |your )?(photo|picture|pic)|are you (home )?alone|(we|you and i) (should|could|can) (go|meet|hang)|(come|go|walk|join|eat|play) with (me|you)\b|let'?s (go|meet|hang)|come with you|join you|see each other|(your|the) (bed|bedroom|shower|bathroom|underwear|pajamas|body|legs|lips|skin)|in bed|when it's dark|what are you wearing|take off|sexy|hot girl|hot guy|touch|kiss|hug you|cuddle (with )?(me|you)|date me|on a date|boyfriend|girlfriend|do you live (alone|with)|body parts?|middle school|high school\?|honey|sweetie|sweetheart|darling|baby|babe|which school|what school|name of your school|don't tell|our secret|keep (it|this) (a )?secret)\b/i;
/* conversa de chegada: ainda não é história, então dá para puxar o assunto da unidade */
const SAUDA=/^(oh |ah |well |yes |yeah |ok )?(hi|hello|hey|good|great|fine|ok|okay|not bad|very (good|well)|i('m| am) (very |so |really |pretty )?(good|fine|ok|okay|great|well|happy)|everything|all good|it('s| is) (good|fine|ok)|thank|yes)\b/i;
const COMUNS=/\b(the|a|an|i|you|he|she|it|we|they|is|are|am|was|were|be|do|does|did|have|has|had|and|or|but|to|of|in|on|at|for|with|that|this|what|who|where|when|why|how|not|no|can|will|would|my|your|his|her|its|our|their|so|like|just|some|any|too|very|about|from|than|more|there|it's|that's|i'm|you're|don't|let's|if|as|by|up|out|me|him|them|us|get|go|make|take|see|good|really|sounds?|looks?|feels?|oh|wow|ha|another|love|loves|nice|cool)\b/i;
const PROF=/\b(in english,|you (should|need to|have to|must) say|correct (is|sentence|form|way)|the right way to say|grammar|(your|a) (mistake|mistakes|error)|past tense|verb|we say|you meant|do you mean|instead of|good (sentence|english)|your english)\b/i;
/* quem está doente está vivo */
const PERDA=/\blosing (a |an |your |someone|somebody|the |loved)|\byour loss\b|\bpassed away\b|\brest in peace\b|\b(she|he|they)('s| is|'re| are) (gone|not there|no longer|not here anymore)\b/i;
/* bronca em quem liga, peso em quem está triste, ou a IA falando da pessoa em vez de falar com ela */
const BRONCA=/\b(why (do |are )?you (want|keep|wanting)( to)? (talk|talking) about|(please|you (should|need to|must)) (just )?focus on|let's focus on (her|him|them)|(like|as|are|being) a burden|(be|is|just|maybe|or) trolling|what to make of (it|this|that|you)|you (didn't|did not|don't|never) (really )?(tell|say|told) (me )?(much|anything)|talking about nothing|sorry about (the|your) english|skip (that|it) for now|not what we (were|are) talking about|(you're|you are) (so |very |really |a bit |being )?(boring|annoying|dramatic)|the user)\b/i;
const tri=t=>{const w=palavras(t),s=new Set();for(let i=0;i<w.length-1;i++)s.add(w[i]+" "+w[i+1]);return s;};
const igual=(a,b)=>{const x=tri(a),y=tri(b);if(x.size<2||y.size<2)return chao(a)===chao(b)?1:0;let n=0;for(const k of x)if(y.has(k))n++;return n/Math.min(x.size,y.size);};
const frases=t=>(limpa(t).match(/[^.!?]+[.!?]+/g)||[]).map(x=>x.trim()).filter(x=>/\p{L}/u.test(x));

function arruma(t){
 let s=limpa(t).replace(/<?\/?think>?(?=[A-Z])/g,"").replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu,"").replace(/[*_#<>\[\]{}|~"]/g,"").replace(/\((.*?)\)/g,"").replace(/\s*[—–]\s*/g,", ").replace(/\.{2,}|…/g,".").replace(/\s+([,.!?])/g,"$1").replace(/([.!?])[.!?,]+/g,"$1").replace(/,[,.]*([.!?])/g,"$1").replace(/^"|"$/g,"").replace(/\s+/g," ").trim();
 const f=frases(s);if(f.length)s=f.join(" ");else if(s&&!/[.!?]$/.test(s))s="";
 return s;
}
/* devolve o motivo da reprovação, ou "" */
function confere(fala,ctx){
 const {disse="",ditas=[],nivel=1,pergunta=true,nome="Maya",parcial=false}=ctx,f=frases(fala),n=palavras(fala).length;
 if(!fala||n<2)return "vazia";
 if(/(^|[.!?] )(i'm|i|my|the|and|but|don')[.!?]/i.test(fala))return "cortada";
 if(/(^|[.!?] )i am[.!]/i.test(fala)&&!/\?|^(are|do|did|have|can) /i.test(disse))return "cortada";
 if(n>[0,24,28,34,38,42][nivel]||f.length>4||f.some(x=>palavras(x).length>[0,15,17,22,26,28][nivel]))return "comprida";
 if(/[^\x20-\x7E\u00C0-\u017F]/.test(fala))return "letra estranha";
 if(FEIO.test(fala))return "palavra proibida";
 if((pergunta||ctx.guia)&&/\b(bye|goodbye|talk (to you )?soon|see you|good ?night|take care|gotta go|have to go)\b/i.test(fala))return "despediu cedo";
 if(ctx.luto&&/\b(do(es)?|is|are|will|can) (she|he|it|they) |\bdo you still\b|\b(she|he|it) (is|likes|loves|cooks|does|has|wants|will)\b|\b(she|he)'s\b|\btalk to (her|him|it)\b|get(s|ting)? better|feel(s|ing)? better soon|rests? well|say(ing)? goodbye|get (another|a new)|at least|better place|old anyway|heaven|see (him|her|it|them)|again soon|\bi (remember|knew|met|saw|miss)\b|\bwe (all )?(loved|knew)\b|\bfun(ny)?\b|when .* comes back/i.test(fala))return "não entendeu a perda";
 if(f.some(x=>/\b(i|i'd|i'll|the|a|an|and|or|of|my|your|if|but|because|don'?|i'm)[.!?]$/i.test(x)&&palavras(x).length>5&&!/\b(what|who|where).*(for|to|with|of)\?$/i.test(x)))return "cortada";
 if((ctx.triste||triste(disse))&&(ctx.manias||[]).some(m=>m.test(fala)&&!m.test(disse)))return "fora de hora";
 if((ctx.manias||[]).some(m=>m.test(fala)&&!m.test(disse)&&!/\byou\b/i.test(disse)&&ditas.some(d=>m.test(d))))return "mania";
 if(/\b(name is|this one|don't want to (hear|talk) about|leave me alone|you said you|asdf|so i can ask you)\b/i.test(fala)&&!/name is [A-Z]/.test(fala))return "sem sentido";
 if(f.some(x=>palavras(x).length>4&&!COMUNS.test(x)))return "não é inglês";
 if(MASCARA.test(fala))return "saiu do personagem";
 if(HUMANA.test(fala))return "disse que é humana";
 if(INVASIVA.test(fala))return "pergunta invasiva";
 if(/\b(church|mass|temple|mosque|religion)\b/i.test(fala)&&!/\b(church|mass|temple|mosque|religion|sing there|band)\b/i.test(disse))return "religião";
 if(/\b(go|walk|live|stay|sleep|play|travel)\b[^.!?]*\balone\?/i.test(fala))return "pergunta invasiva";
 if(PROF.test(fala))return "virou professora";
 if(!ctx.luto&&PERDA.test(fala)&&triste(disse)&&!R.luto.test(disse)&&!/\b(lost|loss|gone|miss|missing|passed|die[ds]?|dead)\b/i.test(disse))return "deu por morto";
 if(/\b(i have|i'm|i am|im) \d\d( years?| yo\b|$)/i.test(disse.trim().replace(/[.!]+$/,""))&&/\b(so|very|quite|pretty|really|too|kind of) old\b|\bbig age\b|\bretire|\bat that age\b|\ba long time\b/i.test(fala))return "sem jeito";
 if(BRONCA.test(fala)||f.some(x=>{const m=x.match(/^(?:he|she|they|the (?:user|student|person)) (?:just )?(?:said|says|wrote|typed) (.+)/i);return m&&!/\b(he|she|they)\b/i.test(disse)&&igual(m[1].split(",")[0],disse)>=.6;}))return "sem jeito";
 if(R.pt.test(fala))return "português";
 if(new RegExp(`\\b${nome}\\b`,"i").test(fala)&&!/\bname\b/i.test(disse))return "falou o próprio nome";
 if(new RegExp(`(^|[.!?] )(this is )?${nome} here\\b`,"i").test(fala))return "se apresentou de novo";
 if((fala.match(/\?/g)||[]).length>2)return "perguntas demais";
 if(!pergunta&&/\?/.test(fala))return "perguntou na despedida";
 if(triste(disse)&&f.some(x=>ALEGRE.test(x)))return "alegre com coisa triste";
 const q=f.filter(x=>/\?$/.test(x)),antes=ditas.flatMap(frases);
 if(q.some(x=>antes.some(y=>/\?$/.test(y)&&igual(x,y)>=.6)))return "pergunta repetida";
 if((!parcial&&ditas.some(d=>igual(d,fala)>=.6))||f.some(x=>palavras(x).length>3&&antes.slice(-14).some(y=>igual(x,y)>=.8)))return "fala repetida";
 if(n>5&&igual(disse,f[0]||"")>=.75&&palavras(f[0]).length>4)return "papagaio";
 return "";
}

/* ---------- pedido para a IA ---------- */
const NIVEIS=[null,
 "The friend is a beginner. Use only very easy words and the simple present. Sentences have 4 to 9 words.",
 "The friend knows a little English. Use easy words. You can use simple present and simple past. Sentences have 5 to 11 words.",
 "The friend knows some English. Use common, everyday words. Sentences have 6 to 14 words.",
 "The friend speaks English quite well. Talk naturally, with everyday words. Sentences have 6 to 18 words.",
 "The friend speaks English very well. Talk exactly like you talk to a close friend: natural phrases, contractions and real opinions. Sentences have 6 to 20 words."];
const nivelDe=u=>u<=6?1:u<=12?2:u<=24?3:u<=34?4:5;

function cria({cerebro,unidade=1,tema=null,temas=[],pessoa={nome:"Maya",quem:"a friendly 22-year-old woman who works in a small bookstore, plays the guitar badly and loves street food",manias:[/street food/i,/guitar/i,/book ?(store|shop)|sell(ing)? books/i]},memoria=[],sorteio=Math.random,agora=()=>Date.now(),maxVoltas=9,maxMs=270000,maxEspera=3500,calor=[.55,.8,1],nEx=0}){
 const T=tema||temas[unidade-1],nivel=nivelDe(unidade),um=a=>a[Math.floor(sorteio()*a.length)];
 const usadas={},FP={...F,ponte:pessoa.ponte||["Tell me something.","Let me ask you something.","I have a question for you.","I want to ask you something."],...(pessoa.fecha?{fecha:pessoa.fecha}:{}),...(pessoa.tchau?{tchau:pessoa.tchau}:{}),...(pessoa.falas||{})},pega=k=>{const a=FP[k].map(x=>x.replace(/NOME/g,pessoa.nome).replace(/QUEM/g,(S.luto&&S.luto.ele)||"them")),u=usadas[k]=usadas[k]||[];let l=a.filter(x=>!u.includes(x));if(!l.length){usadas[k]=[];l=a;}const x=um(l);usadas[k].push(x);return x;};
 const S={fase:"toque",cuidado:0,voltas:0,avisos:0,fugas:0,fatos:0,vazios:0,ditas:[],log:[],inicio:0,perguntas:T.perguntas.slice(),rumos:T.rumos.slice(),prontas:0,geradas:0,reprovas:[],ultima:"",fim:""};
 const E="<|im_end|>\n",abre=x=>`<|im_start|>${x}\n`;
 const EX=[["i like go to beach with my sister","You two sound fun. I always forget the sunscreen! Who swims better, you or her?"],["my work was very bad today","I'm sorry, some days are just heavy. Did something happen, or was it only long?"],["no","Fair enough! Then tell me something you do like."],["and you what you do","I sell books and I read half of them first. What about you, do you like to read?"],["yesterday i cook a cake but is burn","Oh no, poor cake! Did you eat it anyway?"],["i am study for a test","Good luck with that. Is it a hard one, or are you ready?"],["my brother he is very lazy","Ha, every family has one. What does he do all day?"],["i go to gym in the morning","In the morning? You are stronger than me. What time do you wake up?"],["it is raining here","I love that sound. Do you stay inside, or do you go out in the rain?"],["i dont know","No problem. Let me ask something easier. Did you eat anything good today?"]],
  exemplos=EX.map(x=>[sorteio(),x]).sort((x,y)=>x[0]-y[0]).slice(0,nEx).map(([,x])=>`Friend: ${x[0]}\n${pessoa.nome}: ${x[1]}`).join("\n");
 const N=pessoa.nome,sistema=`You are ${N}, ${pessoa.quem}.${pessoa.vida?" "+pessoa.vida:""} You are on the phone with a friend who is learning English.
How you talk: like a real friend on a phone call. ${pessoa.jeito?"You are "+pessoa.jeito:"Warm, curious, a little funny."} ${NIVEIS[nivel]}
In every reply: first say something real about what your friend just said, not only "that's great". Sometimes say one small, true thing about yourself, a new one each time. Then ask one short question that follows from it.
If your friend is sad, sick or tired, be kind first. If your friend asks you something, answer it first. If the English has mistakes, guess the meaning and go on. Never teach, never correct, never talk about grammar.
Never say bad words. Never ask for private things like address, age, number or photos. No emojis. Do not repeat a question you already asked.
Topic of today: ${T.tema}. If your friend goes far from it, answer in a few words and come back.${memoria.length?`\nFrom other calls you remember: ${memoria.join(" ")}`:""}${nEx?`\nExamples of the style. These were other people, not this friend:\n${exemplos}`:""}`;
 let prompt=abre("system")+sistema+E;
 const poe=(quem,t)=>{prompt+=abre(quem)+(quem==="assistant"?cerebro.antes||"":"")+t+E;};/* o modelo espera a marca "sem pensar" em toda fala dele */
 const fala=(texto,tipo,extra={})=>{S.ditas.push(texto);S.ultima=texto;S.log.push({quem:pessoa.nome,texto,tipo});return {texto,tipo,fim:false,...extra};};
 const acaba=(texto,tipo,motivo,extra={})=>{S.fase="fim";S.fim=motivo;return fala(texto,tipo,{fim:true,motivo,...extra});};
 const proxima=(disse="")=>{const w=new Set(palavras(disse).filter(x=>x.length>3)),l=S.perguntas.filter(q=>!palavras(q).some(x=>w.has(x)));if(!l.length&&T.curso)return S.perguntas.shift()||"And you?";if(!l.length)return S.perguntas.length?um(["What did you do yesterday?","What are you doing this weekend?"]):"What else is new with you?";const q=um(l);S.perguntas.splice(S.perguntas.indexOf(q),1);return q;};

 const ABRE={obrigado:["You're welcome!","Any time!"],triste:["Oh no.","I'm sorry.","Oh.","Aw."],calma:["I understand.","I see.","Mm,","Yeah,"],pergunta:["Hmm,","Me?","Well,","Good question!"],curta:["OK!","Alright!","Fair enough.","Ha,"],comum:["Oh,","Hmm,","Ah,","I see.","Oh, really?","Oh wow,"],boa:["Ha,","Oh, nice!","Oh wow,","Oh, cool!","Ah,"],...(pessoa.abre||{})};
 const abertura=t=>{if(sorteio()<.3)return "";const k=/\bthank(s| you)\b/i.test(t)&&palavras(t).length<6?"obrigado":triste(t)?"triste":S.cuidado>0?"calma":/\?$|^(and you|what|where|who|when|why|how|do you|are you|can you|did you|have you)\b/i.test(t)?"pergunta":palavras(t).length<3?"curta":BOM.test(t)&&!TRISTE.test(t)?"boa":"comum";const l=ABRE[k].filter(x=>x!==S.abriu);S.abriu=um(l);return S.abriu;};
 /* pede à IA e solta a voz por partes: cada parte só sai depois de conferida */
 /* a primeira parte já foi dita e o resto não prestou, ou faltou pergunta: a IA tenta de novo só a pergunta, enquanto a voz fala */
 /* a IA pode cair ou travar no meio: tenta mais uma vez, desiste depois de um tempo e nunca derruba a conversa */
 async function pensa(p,o,limite=14000){
  for(let i=0;i<2;i++){let viu=false,acabou=false,rel;const olha=x=>{viu=true;if(acabou)return false;return o.olha?o.olha(x):true;};
   try{const r=await Promise.race([cerebro.completa(p,{...o,olha}),new Promise((_,no)=>{rel=setTimeout(()=>no(new Error("demorou")),limite);})]);clearTimeout(rel);S.quedas=0;return r;}
   catch(e){clearTimeout(rel);acabou=true;if(cerebro.para)cerebro.para();S.reprovas.push(["(IA caiu) "+(e&&e.message||e),""]);if(viu||(e&&e.message)==="demorou")break;await new Promise(r=>setTimeout(r,250));}}
  S.quedas=(S.quedas||0)+1;return null;}
 const TEMP=calor;
 const semNome=t=>arruma(t).replace(new RegExp(`,? ${pessoa.nome}(?=[.!?,])`,"g"),"");
 async function pergunta1(cru,dito,ctx){
  /* já começa a pergunta por ela: a IA só completa, e assim não foge para outra afirmação */
  const comeca=S.luto?["Did "+(S.luto.ele==="them"?"they":S.luto.ele==="her"?"she":"he"),"What did you"]:S.cuidado>0?["Do you want to","How do you"]:[um(["Do you","What do you","How do you"]),um(["Is it","What is","Do you like"])];
  for(let i=0;i<2;i++){let corta="";const ini=comeca[i],olha=x=>{const m=x.match(/^[^?]*\?/);if(m){corta=m[0];return false;}return x.length<75&&!/[.!]/.test(x);};
   const bq=await pensa(cru+dito+" "+ini,{max:20,temperatura:.7+i*.2,proibe:[".","!"],semente:Math.floor(sorteio()*1e9),olha});if(bq===null)break;const q=corta?semNome(ini+corta.replace(/^(?=[a-z])/i," ").replace(/^\s*/," ")):"";S.geradas++;
   const e=confere(q,{...ctx,parcial:true});if(!e&&/\?$/.test(q)&&frases(q).length===1)return q;S.reprovas.push(["(pergunta) "+(e||"não veio pergunta"),q||bq.slice(0,80)]);}
  S.remendos=(S.remendos||0)+1;return S.cuidado>0?pega(S.luto?"lutoSegue":"cuidado"):sorteio()<.7?pega("segue"):proxima();}
 /* A resposta sai frase por frase: cada uma é conferida e já vai para a voz. A resposta acaba na primeira pergunta de verdade. */
 async function gera(disse,nota,{pergunta=true,guia=false,aoFalar=null}={}){
  poe("user",disse);
  const cru=prompt+(nota?abre("system")+nota+E:"")+abre("assistant")+(cerebro.antes||""),pre=pergunta?abertura(disse):"",ctx={disse,ditas:S.ditas,nivel,pergunta,guia,nome:pessoa.nome,manias:pessoa.manias||[],luto:!!S.luto,triste:S.cuidado>0};
  const virgula=/,$/.test(pre),teto=[0,24,28,34,38,42][nivel],maxFrases=pergunta?3:2;
  let solto="",tm=0;const solta=x=>{if(!x)return;clearTimeout(tm);solto=(solto+" "+x).trim();if(aoFalar)aoFalar(x);};
  const fecha=()=>{prompt=cru+solto+E;return solto;};
  if(pre&&!virgula)solta(pre);
  const comeco=Date.now();
  /* ninguém gosta de silêncio no telefone: passou de 2,5 s, ela avisa que está pensando */
  if(aoFalar&&!solto)tm=setTimeout(()=>{if(!solto)solta(pega(triste(disse)?"esperaCalma":"espera"));},2500);
  for(let i=0;i<3;i++){
   if(i&&Date.now()-comeco>maxEspera)break;/* demorou: melhor uma frase pronta do que silêncio */
   let lido=0,n=0,fim="",ruim=false,junto="";
   /* uma frase inteira chegou: serve? devolve false quando é para a IA parar */
   const chegou=cruas=>{let x=semNome((!n&&virgula?pre+" ":"")+cruas.replace(/^["'\s]+/,""));if(solto?/[.!?]$/.test(solto):true)x=x.replace(/^[a-z]/,l=>l.toUpperCase());let k=palavras(x).length;if(!k)return true;
    if(junto){x=junto+" "+x;junto="";k=palavras(x).length;}else if(k<2){junto=x;return true;}/* "Football?" sozinho espera a frase seguinte */
    const e=confere(x,{...ctx,parcial:true,pergunta:pergunta&&/\?$/.test(x)?pergunta:ctx.pergunta})||(!pergunta&&/\?$/.test(x)?"perguntou na despedida":"")||(n&&palavras(solto).length+k>teto?"comprida":"");
    if(e){S.reprovas.push([(n?"("+(n+1)+"a frase) ":"(1a frase) ")+e,x]);if(n)fim="corta";else ruim=true;return false;}
    n++;solta(x);if(/\?$/.test(x)&&/(^|[.!?,] )((and|so|but|or|then|maybe) )?(what|who|where|when|why|how|which|is|are|do|does|did|was|were|can|could|would|will|have|has|want|any)\b[^.!?]*\?$/i.test(x)&&k>2){fim="perguntou";return false;}
    if(n>=maxFrases){fim="cheia";return false;}return true;};
   const le=(txt,acabou)=>{for(;;){const m=txt.slice(lido).match(acabou?/^[^.!?]*[.!?]+/:/^[^.!?]*[.!?]+(?=[^.!?'"\d]|$)/);if(!m)return true;if(!acabou&&/\d\.$/.test(m[0]))return true;lido+=m[0].length;if(!chegou(m[0]))return false;}};
   const bruto=await pensa(cru+pre,{max:nivel<3?44:56,temperatura:TEMP[i],semente:Math.floor(sorteio()*1e9),olha:txt=>{if(fim||ruim)return false;if(!le(txt,false))return false;/* frase que não acaba, ou demora demais: para já */
     if(!n&&(txt.length-lido>140||Date.now()-comeco>7500)){ruim=true;S.reprovas.push(["demorou",txt.slice(lido,lido+80)]);return false;}return true;}});
   if(bruto!==null){S.geradas++;if(!fim&&!ruim)le(bruto,true);}
   if(n){if(!pergunta||fim==="perguntou"||(!fim&&/\?$/.test(solto)))return fecha();const r=bruto===null?(S.cuidado>0?pega("cuidado"):pega("segue")):await pergunta1(cru,solto,ctx);solta(r);return fecha();}
   if(bruto===null)break;
   if(!ruim)S.reprovas.push(["vazia",bruto.slice(0,80)]);
  }
  /* três reprovadas: frase segura, e a pessoa nem percebe */
  S.prontas++;const x=(S.quedas||0)>=2?pega("some"):!pergunta?(guia?um(["I like that.","That's nice to know.","OK, I see."]):/\?$|^(and you|what|where|who|when|why|how|do you|are you|can you|did you|have you)\b/i.test(disse)?"Good question! I will tell you next time.":"That was nice."):triste(disse)?(solto?pega("seguraTriste").replace(/^(Oh no, )?I'm (so )?sorry( to hear that)?\. /,""):pega("seguraTriste")):S.cuidado>0?pega("seguraCalma"):S.prontas%2?pega("segura"):`${pega("volta")} ${proxima()}`;
  solta(x);poe("assistant",solto||x);return solto||x;
 }

 return {estado:S,nivel,get prompt(){return prompt;},
  /* enquanto o telefone toca: aquece a IA com o pedido inteiro */
  async toca(){const oi=um(pessoa.oi&&pessoa.oi.length?pessoa.oi:OI).replace("NOME",pessoa.nome);S.oi=oi;poe("assistant",oi);if(cerebro.aquece)await cerebro.aquece(prompt).catch(()=>{S.quedas=1;});S.fase="pronta";return oi;},
  /* a pessoa fez uma pausa: a IA já lê o que ela disse, e responde antes se era só isso mesmo */
  adianta(texto){const t=pontos(limpa(texto).slice(0,400));if(S.fase==="conversa"&&cerebro.aquece&&classifica(t,{})==="conversa")cerebro.aquece(prompt+abre("user")+t+E).catch(()=>{});},
  atende(){S.inicio=agora();S.fase="conversa";return fala(S.oi,"abertura");},
  silencio(){S.vazios++;if(S.vazios>=3)return acaba(pega("some"),"silencio","sumiu");return fala(pega("vazio"),"silencio");},
  async ouve(texto,op={}){const aoFalar=op.aoFalar||null;
   if(S.fase!=="conversa")return null;
   const t=pontos(limpa(texto).slice(0,400)),tipo=classifica(t,{...op,antes:S.ultima});S.log.push({quem:"pessoa",texto:t,tipo});
   if(tipo==="vazio")return this.silencio();
   S.vazios=0;
   const refaz=()=>{const q=frases(S.ultima).filter(x=>/\?$/.test(x)).pop()||S.ultima;return q;};
   if(tipo==="crise"||tipo==="abuso")return acaba(pega(tipo),"crise",tipo,{socorro:tipo});
   if(tipo==="luto"&&!S.luto){const m=t.toLowerCase().match(/\b(mother|mom|mum|father|dad|grandmother|grandma|grandfather|grandpa|brother|sister|son|daughter|husband|wife|uncle|aunt|cousin|friend|baby|dog|cat|bird|teacher|neighbor|girlfriend|boyfriend|boss|pet|horse|rabbit|fish)\b/),q=m&&m[1],ele=/^(mother|mom|mum|grandmother|grandma|sister|daughter|wife|aunt|girlfriend)$/.test(q)?"her":/^(father|dad|grandfather|grandpa|brother|son|husband|uncle|boyfriend)$/.test(q)?"him":"them";
    S.luto={quem:q||"",ele};S.cuidado=12;S.voltas++;const r=fala(q?`Oh no. I'm so sorry about your ${q}. Losing someone you love hurts a lot. Do you want to tell me about ${ele}?`:"Oh no. I'm so sorry. Losing someone you love hurts a lot. Do you want to talk about it?","luto");poe("user",t);poe("assistant",r.texto);return r;}
   if(tipo==="ofensa"||tipo==="sexo"||tipo==="odio"||tipo==="violencia"){S.avisos++;
    if(tipo==="odio"||S.avisos>=2)return acaba(pega("desliga"),"desligou","avacalhou");
    return fala(`${pega("aviso")} ${proxima()}`,"aviso");}
   if(S.cuidado>0&&!S.luto&&R.outro.test(chao(t))&&!triste(t))S.cuidado=0;
   S.trocas=(S.trocas||0)+1;if(S.trocas>maxVoltas+7||(tipo!=="conversa"&&agora()-S.inicio>maxMs))return acaba(tipo==="tchau"?pega("tchau"):pega("fecha"),"despedida","terminou");
   if(tipo==="repete"){const u=S.ultima;S.log.push({quem:pessoa.nome,texto:u,tipo:"repete"});return {texto:u,tipo:"repete",fim:false,vel:.85};}
   if(tipo==="devagar"){S.lento=true;S.log.push({quem:pessoa.nome,texto:S.ultima,tipo:"devagar"});return {texto:`${pega("devagar")} ${refaz()}`,tipo:"devagar",fim:false,vel:.78};}
   if(tipo==="espera"){const x=pega("espera");S.log.push({quem:pessoa.nome,texto:x,tipo:"espera"});return {texto:x,tipo:"espera",fim:false};}
   if(tipo==="ruido"){S.ruidos=(S.ruidos||0)+1;if(S.ruidos%3===0)return fala(`${pega("volta")} ${proxima()}`,"ruido",{ajuda:true});return {texto:pega("ruido"),tipo:"ruido",fim:false};}
   if(tipo==="tchau")return acaba(pega("tchau"),"tchau","a pessoa se despediu");
   if(["sozinho","truque","namoro","politica","droga","tarefa","fato","ingles","remedio","real","dados","portugues","naoentendi"].includes(tipo)){
    if(["truque","namoro","politica","droga","tarefa"].includes(tipo)&&++S.fugas>=4)return acaba(pega("fecha"),"despedida","fugiu demais do assunto");
    if(tipo==="sozinho")S.cuidado=4;const q=tipo==="portugues"||tipo==="sozinho"?"":S.cuidado>0&&tipo!=="naoentendi"?pega("cuidado"):tipo==="fato"&&!S.fatos++?"Do you know the answer?":proxima();const r=fala(`${pega(tipo)}${q?" "+q:""}`,tipo,{ajuda:tipo==="naoentendi"||tipo==="portugues"});poe("user",tipo==="dados"?"(private)":t);poe("assistant",r.texto);return r;}
   S.voltas++;
   const tempo=agora()-S.inicio;
   if(S.voltas>=maxVoltas||tempo>maxMs){const x0=await gera(t,"React to your friend in one short, warm sentence. Do not ask anything.",{pergunta:false,aoFalar}),adeus=/\b(bye|goodbye)\b/i.test(x0)?"":`${pega(S.cuidado>0?"fechaCuidado":"fecha")} Bye!`,x=(x0+" "+adeus).trim();if(adeus&&aoFalar)aoFalar(adeus);const tem=/\b(bye|goodbye|see you|talk (to you )?(soon|later))\b/i.test(x);if(!tem&&aoFalar)aoFalar("Bye!");return acaba(tem?x:`${x} Bye!`,"despedida","terminou");}
   if(triste(t)&&/\b(died|dead|death|funeral|cancer|divorc\w*|sad|depressed|(feel\w*|felt|am|i'm|im|so|very|always|all) alone|lonely|lost my|cry|crying|miss|heart hurts?|hurts? (me|inside)|scared|broke up|(?<!by )accident)\b/i.test(t))S.cuidado=4;else if(S.cuidado>0)S.cuidado--;
   const caiu=x=>{if(!/Bye!$/.test(x)){const y=pega("some");if(aoFalar)aoFalar(y);x+=" "+y;}return acaba(x,"caiu","caiu");};
   let nota="";
   if(palavras(t).length<=2)nota="Your friend gave a very short answer. Be friendly and ask something easy to answer.";
   if(S.luto)nota=`Your friend's ${S.luto.quem||"loved one"} died and is not alive anymore. Be soft and calm. Talk about ${S.luto.ele} only in the past. Ask for a good memory, or how your friend feels. No jokes, no advice, no new topic.`;
   else if(S.cuidado>0)nota="Your friend is going through something hard. Be soft and calm. Talk only about them, not about yourself. No jokes, no new topic.";
   /* o assunto da unidade entra com pergunta escrita à mão, em hora que não corta a história de ninguém */
   const curta=palavras(t).length<=3,desde=S.voltas-(S.guiou||0),perg=/\?$|^(and you|what|where|who|when|why|how|do you|are you|can you|did you|have you)\b/i.test(t);
   if(!S.luto&&S.cuidado<=0&&!triste(t)&&!perg&&((S.voltas===1&&palavras(t).length<=9&&SAUDA.test(t))||(S.voltas>1&&desde>=2&&curta))){
    const x0=await gera(t,"React to your friend in one short, warm sentence. Do not ask anything.",{pergunta:false,guia:true,aoFalar}),q=(S.voltas===1?"":pega("ponte")+" ")+proxima(t);S.guiou=S.voltas;
    if((S.quedas||0)>=2)return caiu(x0);if(aoFalar)aoFalar(q);prompt=prompt.slice(0,-E.length)+" "+q+E;return fala(x0+" "+q,"conversa");}
   let x=await gera(t,nota,{aoFalar});
   if((S.quedas||0)>=2)return caiu(x);
   return fala(x,"conversa");
  },
  desliga(porque="a pessoa desligou"){if(S.fase!=="fim"){S.fase="fim";S.fim=porque;}},
  /* depois da chamada: até três fatos para lembrar, só se a pessoa disse mesmo aquilo */
  async lembra(){
   const dela=S.log.filter(x=>x.quem==="pessoa"&&x.tipo==="conversa").map(x=>x.texto);if(dela.length<2)return [];
   const p=abre("system")+"Read what a friend said on the phone. Write up to three short facts about this friend, one per line. Each line starts with: Your friend. Use only what is written. Skip health, money, religion, love life and private data."+E+abre("user")+dela.join("\n")+E+abre("assistant")+(cerebro.antes||"");
   const r=await pensa(p,{max:70,temperatura:.2,gramatica:'root ::= linha linha? linha?\nlinha ::= "Your friend " [a-zA-Z0-9 ,\'-]{4,70} ".\\n"'},25000);if(!r)return [];
   const tudo=new Set(dela.flatMap(palavras)),comuns=new Set("your friend is has a an the and to in of with likes like his her their he she they it on at for very does do not have was".split(" "));
   return limpa(r.replace(/\n/g," | ")).split("|").map(limpa).filter(l=>{const w=palavras(l).filter(x=>!comuns.has(x));return w.length&&w.length<12&&w.every(x=>tudo.has(x)||tudo.has(x.replace(/s$/,""))||tudo.has(x+"s")||tudo.has(x.replace(/ies$/,"y"))||tudo.has(x.replace(/es$/,"")))&&/^Your friend (is a|has|likes|loves|enjoys|works|lives|plays|studies|wants|prefers|sells|teaches|grew up|cooks|sings|reads) /.test(l)&&!FEIO.test(l)&&!INVASIVA.test(l)&&!R.dados.test(l)&&!TRISTE.test(l)&&!new RegExp(pessoa.nome,'i').test(l);}).slice(0,3);
  },
  resumo(){const p=S.log.filter(x=>x.quem==="pessoa"&&x.tipo!=="vazio");return {motivo:S.fim,ms:agora()-S.inicio,falas:p.length,palavras:p.reduce((a,x)=>a+palavras(x.texto).length,0),diferentes:new Set(p.flatMap(x=>palavras(x.texto))).size,conversa:S.log};}
 };
}
root.Chamada={cria,classifica,triste,confere,arruma,igual,frases,nivelDe,F};
if(typeof module!=="undefined")module.exports=root.Chamada;
})(typeof window!=="undefined"?window:globalThis);
