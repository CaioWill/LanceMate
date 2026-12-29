/* SPDX-License-Identifier: AGPL-3.0-only */
/* Ajuda: one place for doubts, the same in the two courses. It opens from "Mais", from the side menu and from the settings.
   Each answer is short, says only what the app does today and may have a button that opens the screen it talks about.
   HELP_ITEMS: topic, question, answer, other words people search for (never shown), go (HELP_GO) and when (HELP_WHEN). */
const HELP_TEAM="https://github.com/CaioWill/LanceMate/issues";
const HELP_TOPICS={
  start:[["Primeiros passos","First steps","Primeros pasos"],"#27654f",'<path d="M5 21V4l13 4-13 5"/>'],
  learn:[["Aulas e revisão","Lessons and review","Lecciones y repaso"],"#166b8a",'<path d="m3 9 9-4 9 4-9 4zM7 11v5c0 1.500 2 3 5 3s5-1.500 5-3v-5"/>'],
  play:[["Partidas","Games","Partidas"],"#344d61",'<circle cx="12" cy="7" r="3.500"/><path d="M10 10.500 8 18h8l-2-7.500M6 21h12"/>'],
  english:[["Inglês","English","Inglés"],"#b5462a",'<path d="M4 5h16v11h-8l-4 4v-4H4z"/><path d="M8 9h8M8 12h5"/>'],
  voice:[["Vozes e fala","Voices and speech","Voces y habla"],"#7a5c2e",'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>'],
  data:[["Conta e backup","Account and backup","Cuenta y copia"],"#6b4a78",'<path d="M7 18a4 4 0 0 1-.500-8A6 6 0 0 1 18 9.500a4.200 4.200 0 0 1-.500 8.500zM12 12v5"/>'],
  notices:[["Notificações","Notifications","Notificaciones"],"#3d6b57",'<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>'],
  trouble:[["Problemas comuns","Common problems","Problemas comunes"],"#a34c2d",'<path d="M12 4 2.500 20h19zM12 10v4M12 17h.01"/>']
};
const HELP_ORDER={chess:["start","learn","play","english","voice","data","notices","trouble"],english:["start","english","voice","learn","play","data","notices","trouble"]};
const HELP_TEXT={
  search:["O que você procura?","What are you looking for?","¿Qué buscas?"],clear:["Limpar a busca","Clear the search","Borrar la búsqueda"],
  none:["Nada com essas palavras. Tente uma palavra só, como “voz” ou “backup”.","Nothing with these words. Try a single word, such as “voice” or “backup”.","Nada con esas palabras. Prueba con una sola, como “voz” o “copia”."],
  found:["{count} respostas","{count} answers","{count} respuestas"],one:["1 resposta","1 answer","1 respuesta"],
  more:["Ainda com dúvida?","Still have a question?","¿Todavía tienes dudas?"],team:["Fale com a equipe","Talk to the team","Habla con el equipo"],
  teamWay:["Conte o que aconteceu, em que tela e o que você tocou antes. A equipe lê tudo neste endereço:","Tell us what happened, on which screen and what you tapped before. The team reads everything at this address:","Cuenta qué pasó, en qué pantalla y qué tocaste antes. El equipo lee todo en esta dirección:"],
  teamCare:["A página é pública. Não escreva nome completo, telefone nem senha.","The page is public. Do not write your full name, phone number or password.","La página es pública. No escribas tu nombre completo, teléfono ni contraseña."],
  teamCopy:["Copiar endereço","Copy address","Copiar dirección"],teamOpen:["Abrir a página","Open the page","Abrir la página"],teamCommunity:["Enviar pela Comunidade","Send through the Community","Enviar por la Comunidad"],
  copied:["Endereço copiado. Agora é só colar no navegador.","Address copied. Now paste it into the browser.","Dirección copiada. Ahora pégala en el navegador."],
  notOpened:["Não deu para abrir. Copie o endereço e cole no navegador.","It could not be opened. Copy the address and paste it into the browser.","No se pudo abrir. Copia la dirección y pégala en el navegador."],
  notCopied:["Não foi possível copiar. O endereço está escrito acima.","It could not be copied. The address is written above.","No se pudo copiar. La dirección está escrita arriba."]
};
const helpText=(key,values={})=>lessonText(HELP_TEXT[key]).replace(/\{(\w+)\}/g,(match,name)=>values[name]??match);
/* {Name} in an answer or in a button is a name written on a screen: it comes from uiText, so it is always the one the person sees. */
const helpLine=parts=>lessonText(parts).replace(/\{([^}]+)\}/g,(match,name)=>uiText(name));
const helpHTML=parts=>escapeHTML(lessonText(parts)).replace(/\{([^}]+)\}/g,(match,name)=>"<b>"+escapeHTML(uiText(name))+"</b>");
/* Where each button goes. The label says the name of the screen, as it is written there. */
const helpSettings=(id,course)=>()=>{
  if (course) appShell.setCourse(course);
  settingsPages.open(id);
};
const helpLearn=section=>()=>{openShellDestination("aprender");if (section) openLearn(section);};
const HELP_GO={
  home:[["Abrir {Aprender}","Open {Aprender}","Abrir {Aprender}"],helpLearn()],
  plan:[["Abrir {Meu plano}","Open {Meu plano}","Abrir {Meu plano}"],helpLearn("training")],
  lessons:[["Abrir {Aulas}","Open {Aulas}","Abrir {Aulas}"],helpLearn("curriculum")],
  firstBook:[["Abrir “Primeiros passos”","Open “First steps”","Abrir “Primeros pasos”"],()=>{openShellDestination("aprender");openBook(BOOKS[0].id);}],
  encyclopedia:[["Abrir {Enciclopédia}","Open {Enciclopédia}","Abrir {Enciclopédia}"],helpLearn("encyclopedia")],
  puzzles:[["Abrir {Puzzles}","Open {Puzzles}","Abrir {Puzzles}"],helpLearn("puzzles")],
  notebook:[["Abrir {Caderno de estudos}","Open {Caderno de estudos}","Abrir {Caderno de estudos}"],helpLearn("notebook")],
  library:[["Abrir {Biblioteca}","Open {Biblioteca}","Abrir {Biblioteca}"],()=>openShellDestination("library")],
  lab:[["Abrir {Analisar posição}","Open {Analisar posição}","Abrir {Analisar posição}"],()=>openShellDestination("lab")],
  play:[["Abrir {Jogar}","Open {Jogar}","Abrir {Jogar}"],()=>openShellDestination("jogar")],
  history:[["Abrir {Histórico de partidas}","Open {Histórico de partidas}","Abrir {Histórico de partidas}"],()=>openShellDestination("hist")],
  clock:[["Abrir {Relógio presencial}","Open {Relógio presencial}","Abrir {Relógio presencial}"],()=>openPhysicalClock()],
  english:[["Abrir o inglês","Open English","Abrir el inglés"],()=>openShellDestination("english","aprender")],
  englishExplore:[["Abrir o {Explorar} do inglês","Open {Explorar} in English","Abrir {Explorar} del inglés"],()=>openShellDestination("english","explorar")],
  cards:[["Abrir {Cartões}","Open {Cartões}","Abrir {Cartões}"],()=>openShellDestination("english","cartoes")],
  tutor:[["Abrir Tutor","Open Tutor","Abrir Tutor"],()=>openShellDestination("english","tutor")],
  look:[["Abrir {Aparência}","Open {Aparência}","Abrir {Aparência}"],helpSettings("settingsLook")],
  chess:[["Abrir ajustes do jogo","Open game settings","Abrir ajustes del juego"],helpSettings("settingsPlay","chess")],
  englishSettings:[["Abrir ajustes do inglês","Open English settings","Abrir ajustes del inglés"],helpSettings("settingsEnglish","english")],
  voices:[["Abrir Vozes","Open Voices","Abrir Voces"],helpSettings("settingsVoices")],
  notices:[["Abrir {Notificações}","Open {Notificações}","Abrir {Notificações}"],helpSettings("settingsNotify")],
  access:[["Abrir {Acessibilidade e idioma}","Open {Acessibilidade e idioma}","Abrir {Acessibilidade e idioma}"],helpSettings("settingsAccess")],
  data:[["Abrir {Conta e dados}","Open {Conta e dados}","Abrir {Conta e dados}"],helpSettings("settingsAccount")],
  account:[["Abrir minha conta","Open my account","Abrir mi cuenta"],()=>selectTab("online",{account:true})],
  support:[["Apoiar o LanceMate","Support LanceMate","Apoyar LanceMate"],()=>openSupport()],
  share:[["Compartilhar o LanceMate","Share LanceMate","Compartir LanceMate"],()=>openShare()],
  team:[["Falar com a equipe","Talk to the team","Hablar con el equipo"],()=>helpTeam()]
};
const HELP_WHEN={account:()=>Boolean(onlineRoom.config),noAccount:()=>!onlineRoom.config,android:()=>Boolean(window.LanceFiles),web:()=>!window.LanceFiles&&!window.LanceDesktop,call:()=>Boolean(window.LanceCalls?.able()),voices:()=>Boolean(window.LanceVoices)};
const HELP_ITEMS=[
/* ---------- primeiros passos ---------- */
{id:"begin",t:"start",go:"home",q:["Por onde eu começo?","Where do I start?","¿Por dónde empiezo?"],
 a:["No xadrez, {Aprender} abre no {Percurso}: oito etapas em ordem, do nome das casas aos finais mais difíceis. Toque em {Começar pelas regras} ou em {Descobrir meu nível} e siga o próximo passo. Se um erro se repete nas suas partidas, o tutor muda esse passo e diz o motivo. Em {Explorar} você estuda o que quiser.","In chess, {Aprender} opens on {Percurso}: eight stages in order, from the names of the squares to the hardest endings. Tap {Começar pelas regras} or {Descobrir meu nível} and follow the next step. If a mistake repeats in your games, the tutor changes that step and says why. In {Explorar} you study what you like.","En ajedrez, {Aprender} abre en {Percurso}: ocho etapas en orden, desde el nombre de las casillas hasta los finales más difíciles. Toca {Começar pelas regras} o {Descobrir meu nível} y sigue el próximo paso. Si un error se repite, el tutor cambia ese paso y dice por qué. En {Explorar} estudias lo que quieras."],
 k:"começar inicio novo iniciante start begin new beginner empezar comenzar principiante"},
{id:"never",t:"start",go:"firstBook",q:["Nunca joguei xadrez. E agora?","I have never played chess. What now?","Nunca he jugado ajedrez. ¿Y ahora?"],
 a:["Leia “Primeiros passos”: dez capítulos curtos, do nome das casas até o xeque-mate, com exercícios no tabuleiro. No fim, jogue a sua primeira partida contra a Bia, o bot mais fácil, com o tutor avisando antes dos erros graves.","Read “First steps”: ten short chapters, from the names of the squares to checkmate, with exercises on the board. At the end, play your first game against Bia, the easiest bot, with the tutor warning you before serious mistakes.","Lee “Primeros pasos”: diez capítulos cortos, desde el nombre de las casillas hasta el jaque mate, con ejercicios en el tablero. Al final, juega tu primera partida contra Bia, el bot más fácil, con el tutor avisando antes de los errores graves."],
 k:"regras aprender mover peças zero rules learn pieces reglas piezas cero iniciante"},
{id:"course",t:"start",q:["Como troco de curso?","How do I change course?","¿Cómo cambio de curso?"],
 a:["Toque no desenho do curso, no alto da tela, e escolha xadrez ou inglês. O progresso dos dois fica guardado.","Tap the course picture at the top of the screen and choose chess or English. The progress of both is kept.","Toca el dibujo del curso, en la parte superior, y elige ajedrez o inglés. El progreso de los dos queda guardado."],
 k:"mudar trocar curso inglês xadrez switch change cambiar"},
{id:"install",t:"start",when:"web",q:["Como instalo pelo navegador ou no iPhone?","How do I install it from the browser or on an iPhone?","¿Cómo lo instalo desde el navegador o en el iPhone?"],
 a:["No iPhone, abra no Safari, toque em Compartilhar e em “Adicionar à Tela de Início”. No Chrome ou no Edge, abra o menu e toque em “Instalar”. No iPhone isso também protege o que você fez, porque o Safari pode apagar os dados de sites que ficam dias sem visita.","On an iPhone, open it in Safari, tap Share and then “Add to Home Screen”. In Chrome or Edge, open the menu and tap “Install”. On an iPhone this also protects what you did, because Safari may erase the data of sites you do not visit for days.","En el iPhone, ábrelo en Safari, toca Compartir y “Añadir a pantalla de inicio”. En Chrome o Edge, abre el menú y toca “Instalar”. En el iPhone esto también protege lo que hiciste, porque Safari puede borrar los datos de sitios que pasas días sin visitar."],
 k:"instalar iphone ipad ios safari chrome navegador site tela inicial atalho apple install browser home screen shortcut navegador pantalla inicio computador windows mac"},
{id:"webLess",t:"start",when:"web",q:["O que não funciona no navegador?","What does not work in the browser?","¿Qué no funciona en el navegador?"],
 a:["A ligação em inglês, os widgets, as outras vozes em português e os avisos com o app fechado só existem no app para Android. O resto é igual.","The English call, the widgets, the other Portuguese voices and alerts with the app closed exist only in the Android app. The rest is the same.","La llamada en inglés, los widgets, las otras voces en portugués y los avisos con la aplicación cerrada solo existen en la aplicación para Android. El resto es igual."],
 k:"navegador site falta diferença limite iphone browser missing difference android web navegador diferencia"},
{id:"price",t:"start",q:["O LanceMate é pago?","Does LanceMate cost anything?","¿LanceMate es de pago?"],
 a:["Não. Não há plano pago, anúncio nem compra dentro do app. O código é aberto, para qualquer pessoa ver.","No. There is no paid plan, no ads and no purchases in the app. The code is open for anyone to read.","No. No hay plan de pago, anuncios ni compras dentro de la aplicación. El código es abierto y cualquiera puede verlo."],
 k:"preço grátis graça gratuito dinheiro assinatura custa cobrar free price money subscription gratis precio dinero suscripción pagar anúncio propaganda ads"},
{id:"offline",t:"start",q:["Funciona sem internet?","Does it work without internet?","¿Funciona sin internet?"],
 a:["Sim. Aulas, tutor, inglês e partidas contra o app funcionam sem internet. Ela só é usada para baixar algo, buscar suas partidas, ver partidas ao vivo e jogar com quem está longe.","Yes. Lessons, tutor, English and games against the app work without internet. It is only used to download something, fetch your games, watch live games and play with people far away.","Sí. Las lecciones, el tutor, el inglés y las partidas contra la aplicación funcionan sin internet. Solo se usa para descargar algo, buscar tus partidas, ver partidas en vivo y jugar con quien está lejos."],
 k:"offline conexão wifi dados moveis connection avião sem rede conexión red"},
{id:"needAccount",t:"start",q:["Preciso criar uma conta?","Do I need an account?","¿Necesito crear una cuenta?"],
 a:["Não. Tudo o que você estuda e joga aqui fica guardado neste aparelho, sem conta. A conta serve para jogar pela internet e levar seu progresso para outro aparelho. Ela é só para quem tem 18 anos ou mais.","No. Everything you study and play here is kept on this device, with no account. The account is for playing over the internet and taking your progress to another device. It is only for people aged 18 or over.","No. Todo lo que estudias y juegas aquí queda guardado en este dispositivo, sin cuenta. La cuenta sirve para jugar por internet y llevar tu progreso a otro dispositivo. Es solo para quien tiene 18 años o más."],
 k:"cadastro login entrar email senha password contraseña register sign up registro iniciar sesión"},
{id:"language",t:"start",go:"access",q:["Como mudo o idioma do app?","How do I change the app language?","¿Cómo cambio el idioma de la aplicación?"],
 a:["Em {Acessibilidade e idioma}, escolha português, inglês ou espanhol. O curso de inglês é explicado em português.","In {Acessibilidade e idioma}, choose Portuguese, English or Spanish. The English course is explained in Portuguese.","En {Acessibilidade e idioma}, elige portugués, inglés o español. El curso de inglés se explica en portugués."],
 k:"língua português espanhol language portuguese spanish lengua traduzir"},
{id:"text",t:"start",go:"access",q:["Como deixo as letras maiores?","How do I make the text bigger?","¿Cómo hago las letras más grandes?"],
 a:["Em {Acessibilidade e idioma}, mude o {Tamanho do texto} para {Grande} ou {Muito grande}. Vale para os dois cursos.","In {Acessibilidade e idioma}, set {Tamanho do texto} to {Grande} or {Muito grande}. It applies to both courses.","En {Acessibilidade e idioma}, cambia el {Tamanho do texto} a {Grande} o {Muito grande}. Vale para los dos cursos."],
 k:"fonte letra pequena enxergar visão tamanho font small size eyesight fuente pequeña vista acessibilidade"},
{id:"dark",t:"start",go:"look",q:["Como mudo as cores e o modo escuro?","How do I change the colours and dark mode?","¿Cómo cambio los colores y el modo oscuro?"],
 a:["A lua no alto da tela troca entre claro e escuro. Em {Aparência} você também escolhe as cores do app e, no xadrez, as peças e o tabuleiro.","The moon at the top of the screen switches between light and dark. In {Aparência} you also choose the app colours and, in chess, the pieces and the board.","La luna de la parte superior cambia entre claro y oscuro. En {Aparência} también eliges los colores de la aplicación y, en ajedrez, las piezas y el tablero."],
 k:"tema escuro claro noite peças tabuleiro aparência theme dark light night board pieces tema oscuro claro noche tablero"},
{id:"help",t:"start",go:"share",q:["Como posso ajudar o projeto?","How can I help the project?","¿Cómo puedo ayudar al proyecto?"],
 a:["Mostre o LanceMate a alguém e conte o que está ruim ou errado. Quem ensina xadrez ou inglês ajuda muito lendo as aulas.","Show LanceMate to someone and tell us what is bad or wrong. If you teach chess or English, reading the lessons helps a lot.","Muéstrale LanceMate a alguien y cuenta qué está mal. Si enseñas ajedrez o inglés, leer las lecciones ayuda mucho."],
 k:"contribuir colaborar compartilhar amigo contribute share friend contribuir compartir amigo"},
{id:"community",t:"start",when:"account",q:["Como sugiro algo ou voto nas ideias?","How do I suggest something or vote on ideas?","¿Cómo sugiero algo o voto las ideas?"],
 a:["Em {Mais}, abra {Comunidade} e entre na sua conta. Em {Todas}, cada conta vota a favor ou contra. Para mostrar a sua, marque {Deixar os outros verem e votarem}: ela aparece depois que a equipe ler, sem o seu nome.","In {Mais}, open {Comunidade} and sign in. Under {Todas}, each account votes for or against. To show yours, tick {Deixar os outros verem e votarem}: it appears after the team reads it, without your name.","En {Mais}, abre {Comunidade} y entra en tu cuenta. En {Todas}, cada cuenta vota a favor o en contra. Para mostrar la tuya, marca {Deixar os outros verem e votarem}: aparece cuando el equipo la lea, sin tu nombre."],
 k:"sugestão ideia voto votar comunidade suggestion idea vote community sugerencia votar comunidad"},
{id:"support",t:"start",go:"support",q:["Como apoiar o LanceMate?","How do I support LanceMate?","¿Cómo apoyo a LanceMate?"],
 a:["Em Mais, toque em {Apoiar o LanceMate}. A tela mostra para onde vai o dinheiro, e o Pix (LivePix) ou o cartão (GitHub) abrem fora do app. Apoiar é opcional e não libera nenhuma função: o app é igual para todo mundo.","In More, tap {Apoiar o LanceMate}. The screen shows where the money goes, and Pix (LivePix) or card (GitHub) open outside the app. Supporting is optional and unlocks no feature: the app is the same for everyone.","En Más, toca {Apoiar o LanceMate}. La pantalla muestra adónde va el dinero, y Pix (LivePix) o la tarjeta (GitHub) se abren fuera de la app. Apoyar es opcional y no desbloquea ninguna función: la app es igual para todos."],
 k:"cartão card tarjeta github sponsors doar doação dinheiro pix livepix apoiar meta donate donation money give support goal donar donación dinero apoyar"},
{id:"support-thanks",t:"start",go:"support",q:["Já apoiei. Como recebo o agradecimento?","I have donated. How do I get the thank you?","Ya apoyé. ¿Cómo recibo el agradecimiento?"],
 a:["Entre na sua conta, abra {Apoiar o LanceMate} e toque em {Já apoiei}. A equipe confere à mão. Quem apoiou ganha a conquista Apoiador. Quem apoia todo mês ganha também a Patrocinador e o selo no nome, até a data marcada. O selo desliga no seu perfil. Nada disso dá vantagem, e o valor nunca aparece.","Sign in, open {Apoiar o LanceMate} and tap {Já apoiei}. The team checks it. Whoever gave gets the Supporter achievement. Whoever gives every month also gets Sponsor and the badge on their name, until the date shown. You can hide the badge on your profile. None of this gives an advantage, and the amount is never shown.","Entra en tu cuenta, abre {Apoiar o LanceMate} y toca {Já apoiei}. El equipo lo comprueba a mano. Quien apoyó gana el logro Donante. Quien apoya cada mes gana también Patrocinador y la insignia en el nombre, hasta la fecha indicada. Se desactiva en tu perfil. Nada de esto da ventaja, y el importe nunca aparece."],
 k:"selo patrocinador apoiador agradecimento conquista medalha badge sponsor supporter thank you insignia agradecimiento logro doei donated doné"},
/* ---------- aulas e revisão ---------- */
{id:"streak",t:"learn",q:["Como contam os dias seguidos?","How do the days in a row count?","¿Cómo cuentan los días seguidos?"],
 a:["Terminar uma lição de xadrez ou de inglês conta o dia. Abrir o app ou jogar uma partida não conta. O dia vai até a meia-noite, onde você estiver. Se um dia passar em branco, seu recorde fica guardado e você começa de novo quando quiser.","Finishing a chess or English lesson counts the day. Opening the app or playing a game does not. The day goes until midnight, wherever you are. If a day goes by without a lesson, your record is kept and you start again whenever you like.","Terminar una lección de ajedrez o de inglés cuenta el día. Abrir la aplicación o jugar una partida no cuenta. El día va hasta la medianoche, estés donde estés. Si pasa un día sin lección, tu récord queda guardado y empiezas de nuevo cuando quieras."],
 k:"sequência ofensiva streak dias recorde fogo medalha days row record secuencia racha días récord"},
{id:"widget",t:"learn",when:"android",q:["Como ponho o LanceMate na tela inicial do celular?","How do I put LanceMate on my home screen?","¿Cómo pongo LanceMate en la pantalla de inicio?"],
 a:["Segure o dedo em um lugar vazio da tela inicial, toque em Widgets e procure LanceMate. Há três: os dias seguidos, o problema de xadrez do dia e a ligação em inglês, em aparelhos que conseguem ligar. Você escolhe um personagem para os dias e a ligação. Para trocar, abra as configurações do widget.","Hold your finger on an empty place of the home screen, tap Widgets and look for LanceMate. There are three: the days in a row, the chess puzzle of the day and, on devices that can call, the English call. You choose one character for the days and the call. To change it, open the settings of the widget.","Mantén el dedo en un lugar vacío de la pantalla de inicio, toca Widgets y busca LanceMate. Hay tres: los días seguidos, el problema de ajedrez del día y, en dispositivos que pueden llamar, la llamada en inglés. Eliges un personaje para los días y la llamada. Para cambiarlo, abre los ajustes del widget."],
 k:"widget tela inicial atalho ligação ligar clari call llamada problema do dia home screen shortcut puzzle of the day pantalla inicio acceso problema del día"},
{id:"plan",t:"learn",go:"plan",q:["Como funciona o Meu plano?","How does My plan work?","¿Cómo funciona Mi plan?"],
 a:["O tutor olha suas aulas, seus puzzles e suas partidas e escolhe o próximo passo, com o motivo. Você pode estudar outra coisa a qualquer hora.","The tutor looks at your lessons, puzzles and games and chooses the next step, with the reason. You can study something else at any time.","El tutor mira tus lecciones, puzzles y partidas y elige el siguiente paso, con el motivo. Puedes estudiar otra cosa cuando quieras."],
 k:"tutor diagnóstico próximo passo plano diagnosis next step diagnóstico siguiente paso"},
{id:"review",t:"learn",q:["O que é a revisão?","What is the review?","¿Qué es el repaso?"],
 a:["É o app trazendo de volta algo que você já estudou, para você não esquecer. A cada acerto a espera aumenta, de poucos dias até semanas. Um erro faz voltar mais cedo.","It is the app bringing back something you have already studied, so you do not forget it. Each right answer makes the wait longer, from a few days to weeks. A mistake brings it back sooner.","Es la aplicación trayendo de vuelta algo que ya estudiaste, para que no lo olvides. Con cada acierto la espera aumenta, de pocos días a semanas. Un error lo trae antes."],
 k:"voltou repetir de novo esquecer memória dias again repeat forget memory days volver repetir olvidar memoria por que apareceu"},
{id:"puzzles",t:"learn",go:"puzzles",q:["Como escolho puzzles do meu nível?","How do I choose puzzles at my level?","¿Cómo elijo puzzles de mi nivel?"],
 a:["Em {Puzzles}, escolha o nível, o tema e o rating mínimo e máximo. Em {Para você}, o app sugere os temas em que você mais erra.","In {Puzzles}, choose the level, the theme and the minimum and maximum rating. In {Para você}, the app suggests the themes you miss most.","En {Puzzles}, elige el nivel, el tema y el rating mínimo y máximo. En {Para você}, la aplicación sugiere los temas en los que más fallas."],
 k:"problema exercício tática mate difícil fácil exercise tactics hard easy ejercicio táctica difícil fácil"},
{id:"books",t:"learn",go:"library",q:["Onde estão os livros e as partidas clássicas?","Where are the books and classic games?","¿Dónde están los libros y las partidas clásicas?"],
 a:["Na {Biblioteca}. Os livros são lidos do começo ao fim, com exercícios, e as partidas vêm comentadas lance a lance.","In the {Biblioteca}. Books are read from start to finish, with exercises, and the games are annotated move by move.","En la {Biblioteca}. Los libros se leen de principio a fin, con ejercicios, y las partidas vienen comentadas jugada a jugada."],
 k:"livro ler leitura mestre campeão book read master champion libro leer maestro"},
{id:"notebook",t:"learn",go:"notebook",q:["Como guardo uma posição ou uma dúvida?","How do I save a position or a question?","¿Cómo guardo una posición o una duda?"],
 a:["Abra o {Caderno de estudos} e toque em {Nova posição}. Ela guarda a posição e o que você escreveu, para retomar depois.","Open the {Caderno de estudos} and tap {Nova posição}. It keeps the position and what you wrote, so you can return to it later.","Abre el {Caderno de estudos} y toca {Nova posição}. Guarda la posición y lo que escribiste, para retomarla después."],
 k:"anotar anotação nota salvar note save annotation nota apunte guardar"},
{id:"build",t:"learn",go:"lab",q:["Como monto uma posição no tabuleiro?","How do I set up a position on the board?","¿Cómo monto una posición en el tablero?"],
 a:["Em {Analisar posição}, toque em {Montar posição}. Arraste as peças para qualquer casa; para tirar uma, arraste para fora do tabuleiro. {Desfazer} volta um passo.","In {Analisar posição}, tap {Montar posição}. Drag the pieces to any square; to take one off, drag it out of the board. {Desfazer} goes back one step.","En {Analisar posição}, toca {Montar posição}. Arrastra las piezas a cualquier casilla; para quitar una, arrástrala fuera del tablero. {Desfazer} vuelve un paso."],
 k:"montar editar tabuleiro arrastar peças fen editor laboratório set up board drag pieces lab montar tablero arrastrar piezas laboratorio"},
{id:"teach",t:"learn",go:"lab",q:["Dá para ensinar alguém com o app?","Can I teach someone with the app?","¿Puedo enseñar a alguien con la aplicación?"],
 a:["Sim. Em {Analisar posição}, monte a posição e escolha {Mostrar para alguém}. Você mexe as peças dos dois lados.","Yes. In {Analisar posição}, set up the position and choose {Mostrar para alguém}. You move the pieces of both sides.","Sí. En {Analisar posição}, monta la posición y elige {Mostrar para alguém}. Mueves las piezas de los dos lados."],
 k:"professor aluno aula demonstrar mostrar teacher student show profesor alumno enseñar montar posição"},
/* ---------- partidas ---------- */
{id:"bot",t:"play",go:"play",q:["Como jogo contra o app?","How do I play against the app?","¿Cómo juego contra la aplicación?"],
 a:["Em {Jogar}, escolha Maia, que se ajusta ao seu nível, ou {Bots fixos}, para decidir a força do adversário.","In {Jogar}, choose Maia, which adjusts to your level, or {Bots fixos}, to decide how strong the opponent is.","En {Jogar}, elige Maia, que se ajusta a tu nivel, o {Bots fixos}, para decidir la fuerza del rival."],
 k:"computador máquina robô maia bot nível dificuldade computer level difficulty máquina nivel dificultad"},
{id:"two",t:"play",go:"play",q:["Como jogo com alguém do meu lado?","How do I play with someone next to me?","¿Cómo juego con alguien a mi lado?"],
 a:["Em {Jogar}, escolha {Multiplayer local}. Os dois jogam neste mesmo aparelho, um de cada vez.","In {Jogar}, choose {Multiplayer local}. You both play on this same device, taking turns.","En {Jogar}, elige {Multiplayer local}. Los dos juegan en este mismo dispositivo, por turnos."],
 k:"amigo duas pessoas mesmo celular dois jogadores friend two people same phone amigo dos personas mismo móvil"},
{id:"online",t:"play",when:"noAccount",q:["Posso jogar pela internet?","Can I play over the internet?","¿Puedo jugar por internet?"],
 a:["Nesta versão do app, não. Você pode jogar contra o app ou com alguém neste aparelho.","Not in this version of the app. You can play against the app or with someone on this device.","En esta versión de la aplicación, no. Puedes jugar contra la aplicación o con alguien en este dispositivo."],
 k:"online amigo longe distância outras pessoas online friend far en línea amigo lejos"},
{id:"onlineOn",t:"play",when:"account",go:"play",q:["Como jogo pela internet?","How do I play over the internet?","¿Cómo juego por internet?"],
 a:["Entre na sua conta e, em {Jogar}, escolha {Online}. A busca começa por quem tem força parecida com a sua e, se demorar, abre para todos. Você também pode abrir uma sala e enviar o código a alguém.","Sign in to your account and, in {Jogar}, choose {Online}. The search starts with people of similar strength and, if it takes long, opens to everyone. You can also open a room and send the code to someone.","Entra en tu cuenta y, en {Jogar}, elige {Online}. La búsqueda empieza por personas de fuerza parecida y, si tarda, se abre a todos. También puedes abrir una sala y enviar el código a alguien."],
 k:"online amigo longe distância outras pessoas online friend far en línea amigo lejos sala código revanche convite room rematch invite revancha invitación"},
{id:"lan",t:"play",go:"play",q:["Dá para jogar no mesmo Wi‑Fi, sem internet?","Can we play on the same Wi‑Fi, without internet?","¿Se puede jugar en el mismo Wi‑Fi, sin internet?"],
 a:["Sim. Em {Jogar}, escolha {Mesma rede}. Um celular Android ou um computador toca em {Abrir salas aqui} e mostra o endereço; o outro digita e entra. Os dois ficam no mesmo Wi‑Fi. Deixe o app aberto em quem abriu as salas.","Yes. In {Jogar}, choose {Mesma rede}. An Android phone or a computer taps {Abrir salas aqui} and shows the address; the other one types it and joins. Both stay on the same Wi‑Fi. Keep the app open on the device that opened the rooms.","Sí. En {Jogar}, elige {Mesma rede}. Un móvil Android o un ordenador toca {Abrir salas aqui} y muestra la dirección; el otro la escribe y entra. Los dos quedan en el mismo Wi‑Fi. Deja la app abierta en el que abrió las salas."],
 k:"wifi rede local casa endereço lan network address house red dirección"},
{id:"follow",t:"play",q:["Como sigo um jogador de torneio?","How do I follow a tournament player?","¿Cómo sigo a un jugador de torneo?"],
 a:["Em {Jogar}, abra {Ao vivo} e toque em {Buscar jogador}, ou na estrela ao lado do nome em uma partida. São jogadores com registro na FIDE. O app avisa quando um deles começa a jogar, mas só enquanto estiver aberto.","In {Jogar}, open {Ao vivo} and tap {Buscar jogador}, or the star beside the name in a game. They are players registered with FIDE. The app tells you when one of them starts to play, but only while it is open.","En {Jogar}, abre {Ao vivo} y toca {Buscar jogador}, o la estrella junto al nombre en una partida. Son jugadores registrados en la FIDE. La app avisa cuando uno empieza a jugar, pero solo mientras esté abierta."],
 k:"seguir mestre transmissão torneio fide lichess broadcast grandmaster transmisión maestro"},
{id:"coached",t:"play",go:"play",q:["O que é a Partida com tutor?","What is the Game with tutor?","¿Qué es la Partida con tutor?"],
 a:["O tutor avisa antes de você fazer um lance muito ruim e deixa você pensar de novo. Por isso ela não muda o seu rating.","The tutor warns you before you play a very bad move and lets you think again. That is why it does not change your rating.","El tutor te avisa antes de hacer una jugada muy mala y te deja pensar otra vez. Por eso no cambia tu rating."],
 k:"ajuda erro aviso avisar durante assistida warning mistake help aviso error ayuda"},
{id:"games",t:"play",go:"history",q:["Onde vejo as partidas que joguei?","Where do I see the games I played?","¿Dónde veo las partidas que jugué?"],
 a:["No {Histórico de partidas}, em {Analisar}. Toque em uma partida para rever os lances com as explicações do tutor.","In {Histórico de partidas}, under {Analisar}. Tap a game to go through the moves with the tutor’s explanations.","En {Histórico de partidas}, dentro de {Analisar}. Toca una partida para repasar las jugadas con las explicaciones del tutor."],
 k:"histórico rever análise analisar resultado history review analysis result historial revisar análisis"},
{id:"import",t:"play",go:"history",q:["Posso trazer partidas do Lichess ou do Chess.com?","Can I bring games from Lichess or Chess.com?","¿Puedo traer partidas de Lichess o Chess.com?"],
 a:["Sim. No {Histórico de partidas}, toque em {Importar do Lichess ou Chess.com} e escreva seu nome de usuário. O app só lê as partidas públicas e nunca pede a senha.","Yes. In {Histórico de partidas}, tap {Importar do Lichess ou Chess.com} and type your username. The app only reads public games and never asks for the password.","Sí. En {Histórico de partidas}, toca {Importar do Lichess ou Chess.com} y escribe tu nombre de usuario. La aplicación solo lee las partidas públicas y nunca pide la contraseña."],
 k:"importar pgn lichess chesscom chess.com import arquivo file archivo"},
{id:"explain",t:"play",go:"history",q:["O que o tutor explica nas partidas?","What does the tutor explain in my games?","¿Qué explica el tutor en mis partidas?"],
 a:["Ele mostra o lance que mudou a partida, o que era melhor e por quê. O cálculo é do Stockfish, e as explicações foram escritas antes. Se o motivo não está claro, ele diz isso em vez de adivinhar.","It shows the move that changed the game, what was better and why. Stockfish does the calculation, and the explanations were written beforehand. If the reason is not clear, it says so instead of guessing.","Muestra la jugada que cambió la partida, qué era mejor y por qué. Stockfish hace el cálculo, y las explicaciones se escribieron antes. Si el motivo no está claro, lo dice en vez de adivinar."],
 k:"inteligência artificial ia stockfish motor análise erro engine ai mistake motor inteligencia error"},
{id:"closed",t:"play",go:"play",q:["Fechei o app no meio da partida. Perdi?","I closed the app during a game. Did I lose it?","Cerré la aplicación en plena partida. ¿La perdí?"],
 a:["Não. A partida contra o app fica guardada, com o relógio parado. Quando você voltar, ele oferece continuar.","No. A game against the app is kept, with the clock stopped. When you come back, it offers to continue.","No. La partida contra la aplicación queda guardada, con el reloj parado. Cuando vuelvas, te ofrece continuar."],
 k:"continuar retomar sumiu saiu travou resume lost continue continuar retomar perdida"},
{id:"clock",t:"play",go:"clock",q:["Dá para usar o app como relógio de xadrez?","Can I use the app as a chess clock?","¿Puedo usar la aplicación como reloj de ajedrez?"],
 a:["Sim. No {Relógio presencial}, cada pessoa toca no próprio lado depois de jogar no tabuleiro de verdade. Para mudar o tempo, pause o relógio.","Yes. In the {Relógio presencial}, each person taps their own side after moving on the real board. To change the time, pause the clock.","Sí. En el {Relógio presencial}, cada persona toca su lado después de jugar en el tablero real. Para cambiar el tiempo, pausa el reloj."],
 k:"tempo cronômetro presencial tabuleiro time timer over the board tiempo cronómetro"},
/* ---------- inglês ---------- */
{id:"level",t:"english",go:"english",q:["Como começo o curso de inglês?","How do I start the English course?","¿Cómo empiezo el curso de inglés?"],
 a:["Diga quanto você já sabe, e o app indica a unidade. Se não tiver certeza, faça o teste de nível. Nada fica trancado: você troca de unidade quando quiser.","Say how much you already know, and the app suggests the unit. If you are not sure, take the level test. Nothing is locked: change units whenever you like.","Di cuánto sabes, y la aplicación te indica la unidad. Si no estás seguro, haz la prueba de nivel. Nada está bloqueado: cambia de unidad cuando quieras."],
 k:"nível teste unidade começar level test unit start nivel prueba unidad"},
{id:"reach",t:"english",go:"english",q:["Até onde vai o curso de inglês?","How far does the English course go?","¿Hasta dónde llega el curso de inglés?"],
 a:["Do primeiro “hello” até defender uma ideia: níveis A1 a C1. São 58 unidades, com 5.800 frases e 5.000 palavras, e cada unidade termina com uma história. Um curso no celular não substitui conversar com gente, então fale sempre que puder.","From the first “hello” to defending an idea: levels A1 to C1. There are 58 units, with 5,800 sentences and 5,000 words, and each unit ends with a story. A course on a phone does not replace talking to people, so speak whenever you can.","Desde el primer “hello” hasta defender una idea: niveles A1 a C1. Son 58 unidades, con 5.800 frases y 5.000 palabras, y cada unidad termina con una historia. Un curso en el teléfono no reemplaza hablar con gente, así que habla siempre que puedas."],
 k:"nível avançado fluente quantas unidades palavras b2 c1 level advanced fluent how many units words nivel avanzado cuántas unidades palabras"},
{id:"words",t:"english",go:"english",q:["Tem mais palavras em inglês além das unidades?","Are there more English words besides the units?","¿Hay más palabras en inglés además de las unidades?"],
 a:["Sim. Em {Cartões}, abra Palavras mais usadas: são 3.550, em conjuntos de 25, na ordem que você quiser. O tutor também oferece os de cada unidade quando ela acaba. Para achar uma palavra, escreva em Procurar palavra, em inglês ou português, e toque nela.","Yes. In {Cartões}, open Palavras mais usadas: there are 3,550, in sets of 25, in any order you like. The tutor also offers the ones of each unit when it ends. To find a word, type in Procurar palavra, in English or Portuguese, and tap it.","Sí. En {Cartões}, abre Palavras mais usadas: son 3.550, en grupos de 25, en el orden que quieras. El tutor también ofrece los de cada unidad cuando termina. Para encontrar una palabra, escribe en Procurar palavra, en inglés o portugués, y tócala."],
 k:"mil mais comuns vocabulário procurar buscar achar busca common vocabulary search find thousand buscar encontrar vocabulario comunes mil"},
{id:"stories",t:"english",go:"englishExplore",q:["Tem livro e história para ouvir em inglês?","Are there books and stories to listen to in English?","¿Hay libros e historias para escuchar en inglés?"],
 a:["Sim, em Aprender, {Explorar}. Os livros são lidos aos poucos: toque em uma palavra para ver o que ela quer dizer. As séries do app são para ouvir, com uma voz para cada personagem e o texto só se você quiser.","Yes, in Aprender, {Explorar}. Books are read little by little: tap a word to see what it means. The series in the app are for listening, with one voice for each character, and the text only if you want it.","Sí, en Aprender, {Explorar}. Los libros se leen poco a poco: toca una palabra para ver qué significa. Las series de la aplicación son para escuchar, con una voz para cada personaje, y el texto solo si lo quieres."],
 k:"livro leitura série episódio listening ouvir historia book reading series episode story libro lectura serie episodio cuento"},
{id:"famous",t:"english",go:"englishExplore",q:["Como estudo com séries e músicas famosas?","How do I study with famous series and songs?","¿Cómo estudio con series y canciones famosas?"],
 a:["Em Aprender, {Explorar}, escolha “Estudar com séries” ou “Estudar com músicas”. Veja as palavras, assista ou ouça fora do app e volte para as perguntas. O app não toca a música nem passa a série: o botão só abre uma busca.","In Aprender, {Explorar}, choose “Estudar com séries” or “Estudar com músicas”. See the words, watch or listen outside the app and come back for the questions. The app does not play the song or the series: the button only opens a search.","En Aprender, {Explorar}, elige “Estudar com séries” o “Estudar com músicas”. Mira las palabras, ve o escucha fuera de la aplicación y vuelve para las preguntas. La aplicación no reproduce la canción ni la serie: el botón solo abre una búsqueda."],
 k:"música série friends beatles letra spotify youtube filme cantar song series lyrics movie canción serie letra película"},
{id:"maybe",t:"english",q:["O que quer dizer “Pode estar certa”?","What does “Pode estar certa” mean?","¿Qué significa “Pode estar certa”?"],
 a:["Muitas frases têm mais de um jeito certo, e o curso não conhece todos. Quando ele fica em dúvida, não conta como erro e mostra a sua frase ao lado da dele.","Many sentences have more than one right form, and the course does not know them all. When in doubt, it does not count a mistake and shows your sentence next to its own.","Muchas frases tienen más de una forma correcta, y el curso no las conoce todas. Cuando duda, no cuenta como error y muestra tu frase junto a la suya."],
 k:"certa errada dúvida corrigir correção right wrong doubt correction correcta duda corrección"},
{id:"right",t:"english",q:["Minha resposta estava certa e ele marcou errado","My answer was right and it was marked wrong","Mi respuesta era correcta y la marcó mal"],
 a:["Toque em “Acho que acertei”, e ela sai da conta. Depois toque no “!” no alto da tela e escolha “Minha resposta estava certa”. Sua resposta vai junto, para a equipe corrigir o curso.","Tap “Acho que acertei”, and it no longer counts. Then tap the “!” at the top of the screen and choose “My answer was right”. Your answer goes along, so the team can fix the course.","Toca “Acho que acertei”, y deja de contar. Después toca el “!” de la parte superior y elige “Mi respuesta era correcta”. Tu respuesta va incluida, para que el equipo corrija el curso."],
 k:"errado injusto corrigir relatar contestar wrong unfair report incorrecto injusto informar"},
{id:"cards",t:"english",go:"cards",q:["Como funcionam os cartões?","How do the cards work?","¿Cómo funcionan las tarjetas?"],
 a:["Cada palavra passa por quatro passos: conhecer, reconhecer, lembrar e usar na frase. Os cartões voltam sozinhos no dia certo, com um limite por dia para não acumular. Se você errar, o app mostra a palavra certa em uma frase, e o tutor a traz de volta.","Each word goes through four steps: meet, recognise, remember and use in a sentence. Cards return by themselves on the right day, with a daily limit so they do not pile up. If you get one wrong, the app shows the right word in a sentence, and the tutor brings it back.","Cada palabra pasa por cuatro pasos: conocer, reconocer, recordar y usar en la frase. Las tarjetas vuelven solas el día correcto, con un límite diario para que no se acumulen. Si fallas, la aplicación muestra la palabra correcta en una frase, y el tutor la trae de vuelta."],
 k:"flashcard palavra vocabulário memorizar word vocabulary palabra vocabulario"},
{id:"size",t:"english",go:"englishSettings",q:["Posso fazer sessões mais curtas?","Can I do shorter sessions?","¿Puedo hacer sesiones más cortas?"],
 a:["Sim. Nos ajustes do inglês, escolha 5, 10 ou 20 frases por sessão. Se você sair no meio, o que já respondeu fica guardado.","Yes. In the English settings, choose 5, 10 or 20 sentences per session. If you leave halfway, what you have answered is kept.","Sí. En los ajustes del inglés, elige 5, 10 o 20 frases por sesión. Si sales a la mitad, lo que ya respondiste queda guardado."],
 k:"tempo quantidade frases rápido time short sentences tiempo cantidad rápido"},
{id:"map",t:"english",go:"tutor",q:["Como vejo o que preciso treinar no inglês?","How do I see what I need to practise in English?","¿Cómo veo qué necesito practicar en inglés?"],
 a:["No Tutor do inglês. Ele mostra o próximo passo, os pontos em treino com o que você escreveu e os dias das próximas revisões.","In the English Tutor. It shows the next step, the points you are practising with what you wrote and the days of the next reviews.","En el Tutor del inglés. Muestra el siguiente paso, los puntos en práctica con lo que escribiste y los días de los próximos repasos."],
 k:"progresso erros gramática regra evolução progress mistakes grammar progreso errores gramática"},
{id:"reset",t:"english",go:"englishSettings",q:["Como recomeço o inglês do zero?","How do I restart English from zero?","¿Cómo reinicio el inglés desde cero?"],
 a:["Nos ajustes do inglês, em {Recomeçar}. O app pede para confirmar, porque não tem volta. Se você usa conta, o inglês recomeça nos seus outros aparelhos também. O xadrez não muda.","In the English settings, under {Recomeçar}. The app asks you to confirm, because it cannot be undone. If you use an account, English restarts on your other devices too. Chess does not change.","En los ajustes del inglés, en {Recomeçar}. La aplicación pide confirmar, porque no se puede deshacer. Si usas cuenta, el inglés también empieza de cero en tus otros dispositivos. El ajedrez no cambia."],
 k:"apagar limpar reiniciar erase restart clear borrar reiniciar"},
/* ---------- vozes e fala ---------- */
{id:"voices",t:"voice",when:"voices",go:"voices",q:["Como mudo a voz?","How do I change the voice?","¿Cómo cambio la voz?"],
 a:["Em {Vozes}, toque no botão de cada uma para ouvir e escolha a sua. Há uma escolha para o português e outra para o inglês. As outras vozes em português funcionam no app para Android e são baixadas uma vez.","In {Vozes}, tap the button of each one to listen and choose yours. There is one choice for Portuguese and another for English. The other Portuguese voices work in the Android app and are downloaded once.","En {Vozes}, toca el botón de cada una para escucharla y elige la tuya. Hay una elección para el portugués y otra para el inglés. Las otras voces en portugués funcionan en la aplicación para Android y se descargan una vez."],
 k:"masculina feminina sotaque narrador male female accent masculina femenina acento"},
{id:"slow",t:"voice",go:"englishSettings",q:["Como deixo a voz do inglês mais devagar?","How do I slow down the English voice?","¿Cómo pongo la voz del inglés más lenta?"],
 a:["No exercício, toque em Devagar. Nos ajustes do inglês, em {Voz devagar}, dá para deixar ainda mais lenta, com uma pausa entre as palavras.","In the exercise, tap Devagar. In the English settings, under {Voz devagar}, you can make it even slower, with a pause between words.","En el ejercicio, toca Devagar. En los ajustes del inglés, en {Voz devagar}, puedes ponerla aún más lenta, con una pausa entre las palabras."],
 k:"rápido velocidade lento speed fast slow velocidad rápido lenta"},
{id:"read",t:"voice",q:["O tutor do xadrez pode ler em voz alta?","Can the chess tutor read aloud?","¿El tutor de ajedrez puede leer en voz alta?"],
 a:["Sim. Toque no alto-falante ao lado do texto do tutor. Ele fica ligado até você tocar de novo. Se não sair som, instale uma voz nas configurações de voz do aparelho.","Yes. Tap the speaker next to the tutor’s text. It stays on until you tap it again. If there is no sound, install a voice in the voice settings of the device.","Sí. Toca el altavoz junto al texto del tutor. Queda activado hasta que lo toques otra vez. Si no hay sonido, instala una voz en los ajustes de voz del dispositivo."],
 k:"ouvir narrar leitura áudio listen read audio escuchar leer audio"},
{id:"speech",t:"voice",go:"englishSettings",q:["Como treino a minha fala?","How do I practise speaking?","¿Cómo practico el habla?"],
 a:["Nos ajustes do inglês, baixe o pacote do treino de fala. Depois leia a frase em voz alta, e o app mostra quais palavras ele entendeu.","In the English settings, download the speech practice pack. Then read the sentence aloud, and the app shows which words it understood.","En los ajustes del inglés, descarga el paquete para practicar el habla. Después lee la frase en voz alta, y la aplicación muestra qué palabras entendió."],
 k:"falar pronúncia microfone conversar speak pronunciation microphone hablar pronunciación micrófono"},
{id:"understood",t:"voice",q:["Falei certo e o app não entendeu","I said it right and the app did not understand","Lo dije bien y la aplicación no entendió"],
 a:["Fale perto do celular, em um lugar quieto, sem correr. Sotaque não é problema, barulho é. Se continuar, toque no “!” e conte para a equipe.","Speak close to the phone, in a quiet place, without rushing. An accent is not a problem, noise is. If it goes on, tap the “!” and tell the team.","Habla cerca del móvil, en un lugar tranquilo, sin prisa. El acento no es problema, el ruido sí. Si sigue, toca el “!” y cuéntaselo al equipo."],
 k:"fala microfone barulho reconhecer pronúncia noise microphone recognise ruido micrófono reconocer"},
{id:"call",t:"voice",when:"call",go:"englishExplore",q:["O que é a ligação?","What is the call?","¿Qué es la llamada?"],
 a:["É uma conversa em inglês, por voz, com uma inteligência artificial, não com uma pessoa. Você escolhe um dos seis personagens, e ele pode errar. É opcional. Para falar do que quiser, abra “Conversar por ligação”, em Aprender, Explorar. Para treinar a unidade, abra “Ligação”, no fim da lista dela.","It is a conversation in English, by voice, with an artificial intelligence, not with a person. You choose one of the six characters, and they can make mistakes. It is optional. To talk about anything, open “Conversar por ligação”, in Aprender, Explorar. To practise the unit, open “Ligação”, at the end of its list.","Es una conversación en inglés, por voz, con una inteligencia artificial, no con una persona. Eliges uno de los seis personajes, y puede equivocarse. Es opcional. Para hablar de lo que quieras, abre “Conversar por ligação”, en Aprender, Explorar. Para practicar la unidad, abre “Ligação”, al final de su lista."],
 k:"ligar conversar telefone chamada maya kai zoe finn clari diego inteligência artificial ia talk phone ai people hablar teléfono personas"},
{id:"callHeard",t:"voice",when:"call",q:["Alguém ouve a minha ligação?","Does anyone hear my call?","¿Alguien oye mi llamada?"],
 a:["Não. As pessoas da ligação são personagens do app, movidos por inteligência artificial, e tudo acontece dentro do aparelho, sem internet. O som e o texto somem quando a ligação termina. Fica só uma ou outra lembrança sua, que você apaga nos ajustes do inglês.","No. The people in the call are characters of the app, run by artificial intelligence, and everything happens inside the device, without internet. The sound and the text disappear when the call ends. Only a memory or two of you stays, and you can delete it in the English settings.","No. Las personas de la llamada son personajes de la aplicación, con inteligencia artificial, y todo ocurre dentro del dispositivo, sin internet. El sonido y el texto desaparecen cuando termina la llamada. Solo queda algún recuerdo tuyo, que puedes borrar en los ajustes del inglés."],
 k:"privacidade gravar gravação segredo escutar privacy record listen secret privacidad grabar escuchar"},
{id:"callFit",t:"voice",when:"call",go:"englishSettings",q:["Por que a ligação não funciona no meu aparelho?","Why does the call not work on my device?","¿Por qué la llamada no funciona en mi dispositivo?"],
 a:["Ela precisa de um aparelho com bastante memória, porque pensa sozinha, sem internet. O app confere antes de baixar e diz o que falta. Se for só espaço, bateria ou aplicativos abertos, dá para resolver e tentar de novo.","It needs a device with plenty of memory, because it thinks by itself, without internet. The app checks before downloading and says what is missing. If it is only space, battery or open apps, you can fix that and try again.","Necesita un dispositivo con bastante memoria, porque piensa sola, sin internet. La aplicación comprueba antes de descargar y dice qué falta. Si es solo espacio, batería o aplicaciones abiertas, puedes resolverlo y volver a intentar."],
 k:"celular fraco memória lenta aguenta baixar weak memory slow phone móvil memoria lento"},
{id:"callFell",t:"voice",when:"call",go:"englishExplore",q:["A ligação caiu ou demora para responder","The call dropped or takes long to answer","La llamada se cortó o tarda en responder"],
 a:["Quase sempre é falta de memória no aparelho. Feche os outros aplicativos, desligue a economia de energia e ligue de novo. Nada do que você estudou se perde.","It is almost always a lack of memory on the device. Close the other apps, turn off power saving and call again. Nothing you studied is lost.","Casi siempre es falta de memoria en el dispositivo. Cierra las otras aplicaciones, desactiva el ahorro de energía y llama de nuevo. No se pierde nada de lo que estudiaste."],
 k:"caiu fechou sozinho travou lenta demora memória dropped closed slow memory cortó cerró lenta memoria"},
{id:"pack",t:"voice",go:"englishSettings",q:["Por que preciso baixar um pacote?","Why do I need to download a pack?","¿Por qué necesito descargar un paquete?"],
 a:["É ele que entende a sua voz dentro do aparelho, sem enviar nada para ninguém. Baixa uma vez só e depois funciona sem internet. Para liberar espaço, apague no mesmo lugar.","It understands your voice inside the device, without sending anything to anyone. It downloads only once and then works without internet. To free up space, delete it in the same place.","Es el que entiende tu voz dentro del dispositivo, sin enviar nada a nadie. Se descarga una sola vez y después funciona sin internet. Para liberar espacio, bórralo en el mismo lugar."],
 k:"download espaço memória armazenamento apagar space storage delete descargar espacio almacenamiento borrar privacidade"},
/* ---------- conta e backup ---------- */
{id:"backup",t:"data",go:"data",q:["Como faço um backup?","How do I make a backup?","¿Cómo hago una copia de seguridad?"],
 a:["Em {Conta e dados}, toque em {Exportar backup} e guarde o arquivo fora deste aparelho. É um arquivo só, com o xadrez e o inglês.","In {Conta e dados}, tap {Exportar backup} and keep the file outside this device. It is a single file, with chess and English.","En {Conta e dados}, toca {Exportar backup} y guarda el archivo fuera de este dispositivo. Es un solo archivo, con el ajedrez y el inglés."],
 k:"salvar guardar exportar segurança cópia save export copy guardar exportar seguridad"},
{id:"phone",t:"data",go:"data",q:["Vou trocar de celular. Perco tudo?","I am changing phones. Will I lose everything?","Voy a cambiar de móvil. ¿Lo pierdo todo?"],
 a:["Não. Entre no novo com a mesma conta, com a {Sincronização} ligada, e seu progresso aparece sozinho. Sem conta, leve um backup: exporte o arquivo no aparelho antigo e, no novo, toque em {Restaurar backup}.","No. Sign in on the new one with the same account, with {Sincronização} on, and your progress shows up by itself. Without an account, take a backup: export the file on the old device and, on the new one, tap {Restaurar backup}.","No. Entra en el nuevo con la misma cuenta, con la {Sincronização} activada, y tu progreso aparece solo. Sin cuenta, lleva una copia: exporta el archivo en el dispositivo antiguo y, en el nuevo, toca {Restaurar backup}."],
 k:"passar transferir novo aparelho telefone change phone mobile cambiar teléfono restaurar move transfer new device restore pasar transferir nuevo restaurar mudar"},
{id:"createAccount",t:"data",when:"account",go:"account",q:["Como crio uma conta?","How do I create an account?","¿Cómo creo una cuenta?"],
 a:["Em {Conta e dados}, toque em {Criar conta}. Use o Google ou o seu e-mail. Pelo e-mail, você recebe 6 números e digita no app. É grátis e só para quem tem 18 anos ou mais.","In {Conta e dados}, tap {Criar conta}. Use Google or your email. With email, you get 6 numbers and type them in the app. It is free and only for people aged 18 or over.","En {Conta e dados}, toca {Criar conta}. Usa Google o tu correo. Con el correo, recibes 6 números y los escribes en la aplicación. Es gratis y solo para quien tiene 18 años o más."],
 k:"cadastro cadastrar registrar abrir conta google email idade 18 menor register sign up age registrarse crear edad"},
{id:"noCode",t:"data",when:"account",go:"account",q:["O código da conta não chegou","The account code did not arrive","El código de la cuenta no llegó"],
 a:["Olhe também o spam e confira se o e-mail está certo. Quem envia é lancemate.app@gmail.com. Depois de um minuto, dá para pedir outro. Se esse e-mail já tem conta, nenhum código chega: toque em {Entrar}.","Check the spam folder too, and make sure the email is right. It comes from lancemate.app@gmail.com. After a minute you can ask for another. If that email already has an account, no code arrives: tap {Entrar}.","Mira también el spam y revisa que el correo esté bien. Lo envía lancemate.app@gmail.com. Después de un minuto puedes pedir otro. Si ese correo ya tiene cuenta, no llega ningún código: toca {Entrar}."],
 k:"seis números email spam confirmar reenviar vencido code numbers resend expired código correo reenviar vencido"},
{id:"devices",t:"data",when:"account",go:"account",q:["Uso o app em dois aparelhos. Como deixo tudo igual?","I use the app on two devices. How do I keep them the same?","Uso la aplicación en dos dispositivos. ¿Cómo los dejo iguales?"],
 a:["Entre com a mesma conta nos dois. Daí em diante eles ficam iguais sozinhos: partidas, lições, puzzles, anotações, ajustes e o inglês inteiro. O que você faz em um aparece no outro. Sem internet, vai depois. Os dois se juntam, e nada se perde. Para conferir ou desligar, abra {Sincronização}.","Sign in with the same account on both. From then on they stay the same by themselves: games, lessons, puzzles, notes, settings and all your English. What you do on one shows on the other. Without internet, it goes later. The two are joined, and nothing is lost. To check or turn it off, open {Sincronização}.","Entra con la misma cuenta en los dos. Desde ahí quedan iguales solos: partidas, lecciones, puzzles, notas, ajustes y todo el inglés. Lo que haces en uno aparece en el otro. Sin internet, va después. Los dos se juntan y nada se pierde. Para revisar o desactivar, abre {Sincronização}."],
 k:"sincronizar celular tablet nuvem igual conquistas sync cloud phone tablet achievements sincronizar nube móvil logros"},
{id:"uninstall",t:"data",go:"data",q:["O que acontece se eu desinstalar o app?","What happens if I uninstall the app?","¿Qué pasa si desinstalo la aplicación?"],
 a:["Sem conta, seu progresso é apagado junto, porque ele fica só neste aparelho. Exporte um backup antes. Com a {Sincronização} ligada, ele volta quando você entrar de novo na sua conta.","Without an account, your progress is erased with it, because it is kept only on this device. Export a backup first. With {Sincronização} on, it comes back when you sign in to your account again.","Sin cuenta, tu progreso se borra también, porque queda solo en este dispositivo. Exporta una copia antes. Con la {Sincronização} activada, vuelve cuando entres de nuevo en tu cuenta."],
 k:"apagar remover perder progresso delete remove lose borrar eliminar perder"},
{id:"privacy",t:"data",q:["Meus dados saem do aparelho?","Does my data leave the device?","¿Mis datos salen del dispositivo?"],
 a:["Só com conta. Sem conta, partidas, progresso e anotações ficam aqui. Com conta, uma cópia privada vai para ela, e você pode desligar em {Sincronização}. O app não tem anúncio nem rastreador, e a internet só é usada no que você liga ou toca.","Only with an account. Without one, games, progress and notes stay here. With one, a private copy goes to it, and you can turn that off in {Sincronização}. The app has no ads or trackers, and the internet is only used for what you turn on or tap.","Solo con cuenta. Sin ella, las partidas, el progreso y las notas se quedan aquí. Con cuenta, una copia privada va a ella, y puedes desactivarlo en {Sincronização}. La aplicación no tiene anuncios ni rastreadores, e internet solo se usa para lo que activas o tocas."],
 k:"privacidade seguro rastrear vender privacy safe track sell privacidad seguro rastrear"},
{id:"people",t:"data",when:"account",go:"account",q:["Duas pessoas usam o mesmo aparelho. Como fica?","Two people use the same device. How does it work?","Dos personas usan el mismo dispositivo. ¿Cómo funciona?"],
 a:["Cada pessoa cria a sua conta. Quando uma sai e a outra entra, o app troca sozinho: cada uma vê só as suas partidas, lições e anotações, e nada se mistura. Quem usa sem conta encontra o seu quando a outra pessoa sai.","Each person creates an account. When one signs out and the other signs in, the app switches by itself: each one sees only their own games, lessons and notes, and nothing is mixed. Whoever uses it without an account finds their own when the other person signs out.","Cada persona crea su cuenta. Cuando una sale y la otra entra, la aplicación cambia sola: cada una ve solo sus partidas, lecciones y notas, y nada se mezcla. Quien la usa sin cuenta encuentra lo suyo cuando la otra persona sale."],
 k:"irmão irmã irmãos filho filha família mesmo tablet celular dividir outra pessoa trocar perfil conta brother sister siblings child family share shared switch profile hermano hermana hermanos hijo familia compartir cambiar perfil"},
{id:"password",t:"data",when:"account",go:"account",q:["Esqueci minha senha","I forgot my password","Olvidé mi contraseña"],
 a:["Na tela de entrar, toque em {Esqueci minha senha} e siga o que chegar no seu e-mail. Se não chegar, olhe a caixa de spam.","On the sign-in screen, tap {Esqueci minha senha} and follow what arrives in your email. If nothing arrives, check the spam folder.","En la pantalla de inicio de sesión, toca {Esqueci minha senha} y sigue lo que llegue a tu correo. Si no llega, mira la carpeta de spam."],
 k:"login entrar recuperar email recover sign in recuperar correo"},
{id:"deleteAccount",t:"data",when:"account",go:"account",q:["Como apago a minha conta?","How do I delete my account?","¿Cómo elimino mi cuenta?"],
 a:["Abra a sua conta, toque em {Privacidade da conta} e em {Excluir minha conta}. Quem só entra com Google confirma com {Excluir com Google}. O que está guardado neste aparelho continua aqui.","Open your account, tap {Privacidade da conta} and then {Excluir minha conta}. If you only sign in with Google, confirm with {Excluir com Google}. What is kept on this device stays here.","Abre tu cuenta, toca {Privacidade da conta} y luego {Excluir minha conta}. Quien solo entra con Google confirma con {Excluir com Google}. Lo que está guardado en este dispositivo sigue aquí."],
 k:"apagar excluir remover encerrar conta cancelar delete remove cancel account eliminar borrar cancelar cuenta"},
/* ---------- notificações ---------- */
{id:"noNotice",t:"notices",go:"notices",q:["Não recebo os avisos. O que eu faço?","I do not get notifications. What do I do?","No recibo los avisos. ¿Qué hago?"],
 a:["Em {Notificações}, o app diz o que está impedindo e, no Android, abre a tela certa para resolver. Depois toque em {Testar aviso}.","In {Notificações}, the app says what is stopping them and, on Android, opens the right screen to fix it. Then tap {Testar aviso}.","En {Notificações}, la aplicación dice qué lo impide y, en Android, abre la pantalla correcta para resolverlo. Después toca {Testar aviso}."],
 k:"lembrete notificação bloqueado chegar reminder blocked arrive recordatorio bloqueado llegar"},
{id:"remind",t:"notices",go:"notices",q:["Como coloco um lembrete para estudar?","How do I set a study reminder?","¿Cómo pongo un recordatorio para estudiar?"],
 a:["Em {Notificações}, escolha a hora em {Lembrete de estudo}. No {Horário de silêncio}, nada avisa.","In {Notificações}, choose the time in {Lembrete de estudo}. During {Horário de silêncio}, nothing notifies you.","En {Notificações}, elige la hora en {Lembrete de estudo}. En el {Horário de silêncio}, nada avisa."],
 k:"horário hora silêncio noite time quiet night hora silencio noche"},
{id:"fewer",t:"notices",go:"notices",q:["Como recebo menos avisos?","How do I get fewer notifications?","¿Cómo recibo menos avisos?"],
 a:["Em {Notificações}, desmarque o que você não quer em {O que avisar}. Para desligar tudo, desative {Avisos fora do aplicativo}.","In {Notificações}, untick what you do not want under {O que avisar}. To turn everything off, disable {Avisos fora do aplicativo}.","En {Notificações}, desmarca lo que no quieras en {O que avisar}. Para apagarlo todo, desactiva {Avisos fora do aplicativo}."],
 k:"desligar parar muitos chato turn off stop many apagar parar muchos desativar"},
/* ---------- problemas comuns ---------- */
{id:"sound",t:"trouble",q:["Não sai som. O que eu faço?","There is no sound. What do I do?","No sale sonido. ¿Qué hago?"],
 a:["Aumente o volume de mídia do aparelho, e não só o do toque. No inglês, escolha uma voz em {Vozes}, nas Configurações. No xadrez, veja {Sons das jogadas} nos ajustes do jogo.","Turn up the media volume of the device, not just the ringer. In the English course, choose a voice under {Vozes} in Settings. In chess, check {Sons das jogadas} in the game settings.","Sube el volumen multimedia del dispositivo, no solo el del timbre. En inglés, elige una voz en {Vozes}, en Configuración. En ajedrez, mira {Sons das jogadas} en los ajustes del juego."],
 k:"mudo volume áudio silencioso voz mute volume audio silent mudo volumen audio sem"},
{id:"gone",t:"trouble",go:"data",q:["Meu progresso sumiu","My progress is gone","Mi progreso desapareció"],
 a:["Veja no alto da tela se você está no curso certo. Se você usa conta, entre nela: o que foi guardado volta sozinho. No navegador, abra no mesmo de antes, porque o progresso fica guardado nele. Se você tem um backup, toque em {Restaurar backup}.","Check at the top of the screen that you are in the right course. If you use an account, sign in: what was kept comes back by itself. In a browser, use the same one as before, because progress is kept in it. If you have a backup, tap {Restaurar backup}.","Mira en la parte superior si estás en el curso correcto. Si usas cuenta, entra: lo que se guardó vuelve solo. En el navegador, usa el mismo de antes, porque el progreso queda guardado en él. Si tienes una copia, toca {Restaurar backup}."],
 k:"perdi apagou zerou voltou lost disappeared erased perdí borró recuperar"},
{id:"slowApp",t:"trouble",go:"chess",q:["O app está lento ou esquentando o celular","The app is slow or heating the phone","La aplicación va lenta o calienta el móvil"],
 a:["Nos ajustes do jogo, mude a {Força da análise} para {Leve}. Se quiser, desative também a {Análise automática das partidas}.","In the game settings, change the {Força da análise} to {Leve}. If you like, also turn off {Análise automática das partidas}.","En los ajustes del juego, cambia la {Força da análise} a {Leve}. Si quieres, desactiva también el {Análise automática das partidas}."],
 k:"travando devagar quente bateria desempenho lag hot battery performance lento caliente batería rendimiento"},
{id:"wrong",t:"trouble",q:["Achei um erro em uma aula ou frase","I found a mistake in a lesson or sentence","Encontré un error en una lección o frase"],
 a:["Toque no “!” da própria tela e escolha o que está errado. O app já anota em que ponto você estava. Seus relatos ficam em {Mais}, {Meus relatos}.","Tap the “!” on that screen and choose what is wrong. The app already notes where you were. Your reports are in {Mais}, {Meus relatos}.","Toca el “!” de esa pantalla y elige qué está mal. La aplicación ya anota dónde estabas. Tus informes están en {Mais}, {Meus relatos}."],
 k:"relatar reportar corrigir erro texto report fix typo informar corregir fallo"},
{id:"crash",t:"trouble",go:"team",q:["O app travou ou uma tela não funciona","The app froze or a screen does not work","La aplicación se bloqueó o una pantalla no funciona"],
 a:["Feche o app e abra de novo: seu progresso está guardado. Se acontecer outra vez, conte para a equipe em que tela foi e o que você tocou antes.","Close the app and open it again: your progress is kept. If it happens again, tell the team which screen it was and what you tapped before.","Cierra la aplicación y ábrela otra vez: tu progreso está guardado. Si vuelve a pasar, cuéntale al equipo en qué pantalla fue y qué tocaste antes."],
 k:"bug falha fechou sozinho tela branca crash freeze bug broken fallo cerró pantalla blanca"},
{id:"update",t:"trouble",when:"android",go:"data",q:["Como atualizo o app?","How do I update the app?","¿Cómo actualizo la aplicación?"],
 a:["Em {Conta e dados}, toque em {Verificar atualizações}. Seu progresso continua no lugar depois de atualizar.","In {Conta e dados}, tap {Verificar atualizações}. Your progress stays in place after updating.","En {Conta e dados}, toca {Verificar atualizações}. Tu progreso sigue en su sitio después de actualizar."],
 k:"versão nova instalar version new install versión nueva instalar"},
{id:"install",t:"trouble",when:"android",q:["Por que o Android avisa ao instalar?","Why does Android warn me when installing?","¿Por qué Android avisa al instalar?"],
 a:["Ele avisa sempre que um app vem de fora da loja. Baixe só da página oficial do LanceMate. Se o aviso disser que o app é prejudicial, não instale e conte para a equipe.","It warns whenever an app comes from outside the store. Download only from the official LanceMate page. If the warning says the app is harmful, do not install it and tell the team.","Avisa siempre que una aplicación viene de fuera de la tienda. Descarga solo desde la página oficial de LanceMate. Si el aviso dice que es dañina, no la instales y cuéntaselo al equipo."],
 k:"vírus seguro play protect loja virus safe store virus seguro tienda"}
];
/* ---------- search ---------- */
const helpPlain=text=>String(text).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
const HELP_EMPTY=new Set("a o e as os um uma de do da dos das em no na nos nas que para por com se eu meu minha me como the to of in on is it do i my how what el la los las un una del y en que mi con se es al sem sin nao not without mis meus minhas".split(" "));
// One letter wrong, missing, extra or two swapped, in words of five letters or more.
function helpClose(a,b) {
  if (a.length<5||Math.abs(a.length-b.length)>1) return false;
  let i=0;while (i<a.length&&a[i]===b[i]) i++;
  return a.slice(i+1)===b.slice(i+1)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i)||a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2);
}
// The start of a word is enough from four letters on; a shorter one only gains the plural.
const helpStarts=(other,word)=>word.length>3?other.startsWith(word):other===word+"s"||other===word+"es";
const helpVisible=()=>HELP_ITEMS.filter(item=>!item.when||HELP_WHEN[item.when]());
function helpSearch(query,items=helpVisible()) {
  const every=helpPlain(query).split(" ").filter(Boolean),words=every.filter(word=>!HELP_EMPTY.has(word)),wanted=words.length?words:every;
  if (!wanted.length) return [];
  const order=HELP_ORDER[appShell.course()];
  const known=new Set(items.flatMap(item=>[...item.q,...item.a,item.k].flatMap(text=>helpPlain(text).split(" "))));
  const typo=new Map(wanted.map(word=>[word,![...known].some(other=>other===word||helpStarts(other,word))]));
  const found=items.map(item=>{
    // The question is worth more than the hidden words, and those more than the answer. The three languages are searched.
    const fields=[[6,item.q],[4,[item.k]],[2,item.a.map(text=>text.replace(/[{}]/g,""))]].map(([value,texts])=>[value,texts.flatMap(text=>helpPlain(text).split(" "))]);
    let total=0,hits=0;
    for (const word of wanted) {
      let best=0;
      for (const [value,list] of fields) for (const other of list) {
        const score=other===word?value:helpStarts(other,word)?value*.8:word.length>4&&word.startsWith(other)&&other.length>3?value*.6:typo.get(word)&&helpClose(word,other)?value*.5:0;
        if (score>best) best=score;
      }
      if (best) hits++;total+=best;
    }
    return {item,hits,total};
  }).filter(entry=>entry.hits&&entry.hits>=Math.ceil(wanted.length/2));
  const most=Math.max(0,...found.map(entry=>entry.hits));
  const best=Math.max(0,...found.map(entry=>entry.total));
  return found.filter(entry=>(entry.hits===most||entry.total>=4)&&entry.total>=best*.45).sort((a,b)=>b.hits-a.hits||b.total-a.total||order.indexOf(a.item.t)-order.indexOf(b.item.t)).slice(0,8).map(entry=>entry.item);
}
/* ---------- screen ---------- */
const help={topic:"",query:"",open:""};
const helpIcon=(path,name="")=>'<svg viewBox="0 0 24 24" aria-hidden="true"'+(name?' class="'+name+'"':"")+'>'+path+'</svg>';
const helpTitle=()=>help.topic&&!help.query?lessonText(HELP_TOPICS[help.topic][0]):uiText("Central de ajuda");
function helpListMarkup(items) {
  return '<div class="help-list">'+items.map(item=>{
    const open=help.open===item.id,go=item.go&&HELP_GO[item.go];
    return '<section class="help-item'+(open?" open":"")+'"><h2><button type="button" data-help="'+item.id+'" aria-expanded="'+open+'" aria-controls="help-'+item.id+'"><span>'+escapeHTML(lessonText(item.q))+'</span>'+helpIcon('<path d="m6 9 6 6 6-6"/>')+'</button></h2>'+
      '<div id="help-'+item.id+'"'+(open?"":" hidden")+'><p>'+helpHTML(item.a)+'</p>'+(go?'<button type="button" class="primary" data-help-go="'+item.go+'">'+escapeHTML(helpLine(go[0]))+'</button>':"")+'</div></section>';
  }).join("")+'</div>';
}
function helpBody() {
  if (help.query.trim()) {
    const items=helpSearch(help.query);
    // The first answer opens by itself: most searches end there.
    if (help.open===""&&items[0]) help.open=items[0].id;
    return items.length?helpListMarkup(items):'<p class="help-none">'+helpText("none")+'</p>';
  }
  if (help.topic) return helpListMarkup(helpVisible().filter(item=>item.t===help.topic));
  return '<div class="help-topics">'+HELP_ORDER[appShell.course()].map(id=>'<button type="button" data-help-topic="'+id+'"><span class="help-mark" style="background:'+HELP_TOPICS[id][1]+'">'+helpIcon(HELP_TOPICS[id][2])+'</span><span>'+lessonText(HELP_TOPICS[id][0])+'</span></button>').join("")+'</div>';
}
function helpPaint() {
  const count=help.query.trim()?helpSearch(help.query).length:-1;
  $("#helpBody").innerHTML=helpBody();
  $("#helpClear").hidden=!help.query;
  $("#helpStatus").textContent=count<0?"":count===0?helpText("none"):count===1?helpText("one"):helpText("found",{count});
  $("#ttl").textContent=$("#appHeaderTitle").textContent=helpTitle();
}
function renderHelp({topic="",open=""}={}) {
  Object.assign(help,{topic,query:"",open});
  $("#helpPage").innerHTML='<div class="help-search" role="search">'+helpIcon('<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>')+
    '<input id="helpQuery" type="text" enterkeyhint="search" autocomplete="off" autocapitalize="none" maxlength="80" placeholder="'+helpText("search")+'" aria-label="'+helpText("search")+'">'+
    '<button type="button" id="helpClear" aria-label="'+helpText("clear")+'" hidden>'+helpIcon('<path d="m6 6 12 12M18 6 6 18"/>')+'</button></div>'+
    '<p id="helpStatus" class="sr-only" role="status"></p><div id="helpBody"></div>'+
    '<p class="help-end">'+helpText("more")+' <button type="button" id="helpTeam">'+helpText("team")+'</button></p>';
  const input=$("#helpQuery");
  input.oninput=()=>{help.query=input.value;help.open="";helpPaint();};
  input.onkeydown=event=>{if (event.key==="Enter") input.blur();};
  $("#helpClear").onclick=()=>{input.value=help.query="";help.open="";helpPaint();input.focus();};
  $("#helpTeam").onclick=helpTeam;
  $("#helpBody").onclick=event=>{
    const button=event.target.closest("button");if (!button) return;
    const {help:id,helpGo:go,helpTopic:next}=button.dataset;
    if (next) {help.topic=next;help.open="";helpPaint();$("#appMain").scrollTop=0;$("#ttl").focus({preventScroll:true});}
    else if (go) {const work=HELP_GO[go][1];work();}
    else if (id) {help.open=help.open===id?"closed":id;helpPaint();$('[data-help="'+id+'"]')?.focus({preventScroll:true});$('[data-help="'+id+'"]')?.closest(".help-item").scrollIntoView({block:"nearest"});}
  };
  helpPaint();
}
/* "Back" first leaves the search or the subject; only then the screen. */
function helpBack() {
  if (tab!=="help"||!help.query&&!help.topic) return false;
  const topic=help.query?"":help.topic;
  help.query=help.query?"":help.query;if (topic) help.topic="";
  help.open="";$("#helpQuery").value="";helpPaint();$("#appMain").scrollTop=0;
  (topic?$('[data-help-topic="'+topic+'"]'):$("#ttl"))?.focus({preventScroll:true});
  return true;
}
/* The team has one public address. With an account, the message can go from here, by the Community. */
function helpTeam() {
  document.getElementById("helpTeamSheet")?.remove();
  const dialog=document.createElement("dialog"),account=HELP_WHEN.account();
  dialog.id="helpTeamSheet";dialog.lang=uiLanguage;dialog.setAttribute("aria-labelledby","helpTeamTitle");
  dialog.innerHTML='<div class="share-head"><button type="button" id="helpTeamBack">'+uiText("Voltar")+'</button><h2 id="helpTeamTitle">'+helpText("team")+'</h2></div><div class="help-team"><p>'+helpText("teamWay")+'</p><p class="help-address"><a id="helpTeamLink" target="_blank" rel="noopener noreferrer" href="'+HELP_TEAM+'">'+HELP_TEAM.replace("https://","").replaceAll("/","/<wbr>")+'</a></p><p class="help-care">'+helpText("teamCare")+'</p></div>'+
    '<div class="help-team-actions">'+(account?'<button type="button" id="helpCommunity">'+helpText("teamCommunity")+'</button>':"")+(window.LanceFiles?"":'<a class="primary" id="helpTeamOpen" target="_blank" rel="noopener noreferrer" href="'+HELP_TEAM+'">'+helpText("teamOpen")+'</a>')+
    '<button type="button" id="helpTeamCopy"'+(window.LanceFiles?' class="primary"':"")+'>'+helpText("teamCopy")+'</button></div><p id="helpTeamStatus" role="status"></p>';
  windowBack(dialog.querySelector("#helpTeamBack"));document.body.append(dialog);
  dialog.addEventListener("close",()=>dialog.remove(),{once:true});
  dialog.querySelector("#helpTeamBack").onclick=()=>dialog.close();
  if (account) dialog.querySelector("#helpCommunity").onclick=()=>{dialog.close();openShellDestination("community");};
  for (const link of dialog.querySelectorAll("#helpTeamLink,#helpTeamOpen")) bindOutsidePage(link,"team",failed=>{if (dialog.open) dialog.querySelector("#helpTeamStatus").textContent=failed?helpText("notOpened"):"";});
  dialog.querySelector("#helpTeamCopy").onclick=async()=>{const copied=await shareCopy(HELP_TEAM,dialog);if (dialog.open) dialog.querySelector("#helpTeamStatus").textContent=helpText(copied?"copied":"notCopied");};
  dialog.showModal();
}
Object.assign(UI_MESSAGES,{"Dúvidas e respostas":["Questions and answers","Dudas y respuestas"],"Abrir Ajuda":["Open Help","Abrir Ayuda"]});
