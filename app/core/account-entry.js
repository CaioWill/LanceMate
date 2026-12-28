/* SPDX-License-Identifier: AGPL-3.0-only */
"use strict";
/* "Criar conta" and "Entrar", one question per screen. new-account.js talks to the server; here are only the screens.
   Without an account:  age > minor, or age > ways (Google, or email > code).
   Just arrived:        age (only who came in through "Entrar" with Google and is new) > name > copy.
   Nothing to correct on the screen (closed, too many, no answer, no service): trouble, always with a way out.
   The answer about the age is never sent or kept. What waits for an answer is remembered by the step, so closing the app does not skip it. */
Object.assign(UI_MESSAGES,{
  "Você tem 18 anos ou mais?":["Are you 18 or older?","¿Tienes 18 años o más?"],
  "Perguntamos por causa da lei que protege crianças e adolescentes na internet. Não guardamos a sua resposta.":["We ask because of the law that protects children and teenagers online. We do not keep your answer.","Preguntamos por la ley que protege a niños y adolescentes en internet. No guardamos tu respuesta."],
  "Sim, tenho 18 ou mais":["Yes, I am 18 or older","Sí, tengo 18 o más"],
  "Ainda não":["Not yet","Todavía no"],
  "Dá para usar sem conta":["You can use it without an account","Puedes usarla sin cuenta"],
  "A conta é só para quem tem 18 anos ou mais. Sem ela, você tem as aulas, os exercícios, o inglês e as partidas contra o app.":["Accounts are only for people aged 18 or older. Without one, you have the lessons, the exercises, English and the games against the app.","La cuenta es solo para quien tiene 18 años o más. Sin ella, tienes las lecciones, los ejercicios, el inglés y las partidas contra la aplicación."],
  "A conta que acabou de nascer com o Google foi apagada.":["The account that had just been created with Google was deleted.","La cuenta que se acababa de crear con Google fue eliminada."],
  "Continuar sem conta":["Continue without an account","Continuar sin cuenta"],
  "Apagando a conta…":["Deleting the account…","Eliminando la cuenta…"],
  "Não deu para apagar a conta agora. Toque de novo em “Ainda não”.":["The account could not be deleted now. Tap “Not yet” again.","No se pudo eliminar la cuenta ahora. Toca otra vez “Todavía no”."],
  "Crie sua conta":["Create your account","Crea tu cuenta"],
  "Para jogar pela internet e levar seu progresso para outro aparelho. É grátis.":["To play over the internet and take your progress to another device. It is free.","Para jugar por internet y llevar tu progreso a otro dispositivo. Es gratis."],
  "Usar meu e-mail":["Use my email","Usar mi correo"],
  "ou":["or","o"],
  "Já tem conta?":["Already have an account?","¿Ya tienes cuenta?"],
  "Ainda não tem conta?":["No account yet?","¿Aún no tienes cuenta?"],
  "Criar com e-mail":["Create with email","Crear con correo"],
  "Vamos mandar um código de 6 números para confirmar que o e-mail é seu.":["We will send a 6-number code to confirm that the email is yours.","Enviaremos un código de 6 números para confirmar que el correo es tuyo."],
  "Crie uma senha":["Create a password","Crea una contraseña"],
  "Pelo menos 15 letras, números ou espaços. Uma frase é mais fácil de lembrar.":["At least 15 letters, numbers or spaces. A sentence is easier to remember.","Al menos 15 letras, números o espacios. Una frase es más fácil de recordar."],
  "{n} de 15":["{n} of 15","{n} de 15"],
  "A senha ainda está curta. Use pelo menos 15 letras, números ou espaços.":["The password is still short. Use at least 15 letters, numbers or spaces.","La contraseña todavía es corta. Usa al menos 15 letras, números o espacios."],
  "A senha ficou longa demais. Use uma frase menor.":["The password is too long. Use a shorter sentence.","La contraseña es demasiado larga. Usa una frase más corta."],
  "Esta senha é fácil de adivinhar. Use outra frase.":["This password is easy to guess. Use another sentence.","Esta contraseña es fácil de adivinar. Usa otra frase."],
  "Receber o código":["Get the code","Recibir el código"],
  "Enviando…":["Sending…","Enviando…"],
  "Não deu para falar com o servidor. Confira a internet e tente de novo.":["The server could not be reached. Check your internet and try again.","No se pudo hablar con el servidor. Revisa tu internet e inténtalo de nuevo."],
  "Olhe seu e-mail":["Check your email","Mira tu correo"],
  "Os 6 números vão para {email} Se ele já tem conta, nada chega: é só entrar.":["The 6 numbers go to {email} If it already has an account, nothing arrives: just sign in.","Los 6 números van a {email} Si ya tiene cuenta, no llega nada: solo entra."],
  "Código de 6 números":["6-number code","Código de 6 números"],
  "Não achou? Olhe também o spam.":["Can't find it? Check spam too.","¿No lo encuentras? Mira también el spam."],
  "Quem envia é LanceMate, do endereço":["The sender is LanceMate, from the address","Lo envía LanceMate, desde la dirección"],
  "Código errado ou vencido. Confira os números ou peça outro.":["Wrong or expired code. Check the numbers or ask for another.","Código incorrecto o vencido. Revisa los números o pide otro."],
  "Muitas tentativas. Espere um pouco e tente de novo.":["Too many attempts. Wait a little and try again.","Demasiados intentos. Espera un poco e inténtalo de nuevo."],
  "Enviar outro":["Send another","Enviar otro"],
  "Enviar outro ({time})":["Send another ({time})","Enviar otro ({time})"],
  "Enviamos outro código. Vale só o mais novo.":["We sent another code. Only the newest one works.","Enviamos otro código. Solo vale el más nuevo."],
  "Trocar e-mail":["Change email","Cambiar correo"],
  "Código certo. Abrindo…":["Right code. Opening…","Código correcto. Abriendo…"],
  "Escolha seu apelido":["Choose your nickname","Elige tu apodo"],
  "É o nome que os outros jogadores veem. Prefira não usar seu nome completo.":["It is the name other players see. Better not to use your full name.","Es el nombre que ven los demás jugadores. Mejor no uses tu nombre completo."],
  "Apelido":["Nickname","Apodo"],
  "De 3 a 24 letras e números, sem espaço nem acento.":["3 to 24 letters and numbers, without spaces or accents.","De 3 a 24 letras y números, sin espacios ni acentos."],
  "Este apelido já é de outra pessoa. Tente outro.":["Someone else already has this nickname. Try another.","Este apodo ya es de otra persona. Prueba con otro."],
  "Escolher depois":["Choose later","Elegir después"],
  "O que fica no servidor":["What stays on the server","Qué queda en el servidor"],
  "Seu e-mail, seu apelido, suas partidas pela internet e o que você mandar para a equipe. Seu progresso só vai se você aceitar guardar. Não há anúncios nem rastreador.":["Your email, your nickname, your internet games and what you send to the team. Your progress only goes if you agree to keep it. There are no ads or trackers.","Tu correo, tu apodo, tus partidas por internet y lo que envíes al equipo. Tu progreso solo va si aceptas guardarlo. No hay anuncios ni rastreadores."],
  "Você apaga a conta quando quiser, em Privacidade da conta.":["You can delete the account whenever you like, in Account privacy.","Puedes eliminar la cuenta cuando quieras, en Privacidad de la cuenta."],
  "Texto completo":["Full text","Texto completo"],
  "Guardar seu progresso na conta?":["Keep your progress in the account?","¿Guardar tu progreso en la cuenta?"],
  "As partidas, os estudos, o inglês e os ajustes vão para a sua conta, e os seus aparelhos ficam iguais sozinhos.":["Your games, studies, English and settings go to your account, and your devices stay the same by themselves.","Tus partidas, estudios, inglés y ajustes van a tu cuenta, y tus dispositivos quedan iguales solos."],
  "O que está no aparelho continua nele. Você muda isso em Conta e dados.":["What is on the device stays there. You change this in Account and data.","Lo que está en el dispositivo sigue ahí. Lo cambias en Cuenta y datos."],
  "Guardando sua cópia…":["Keeping your copy…","Guardando tu copia…"],
  "Não deu para guardar tudo agora. Tente de novo ou deixe para depois, em Conta e dados, Sincronização.":["Not everything could be kept now. Try again or leave it for later, in Account and data, Sync.","No se pudo guardar todo ahora. Inténtalo de nuevo o déjalo para después, en Cuenta y datos, Sincronización."],
  "Use a mesma conta em todos os seus aparelhos.":["Use the same account on all your devices.","Usa la misma cuenta en todos tus dispositivos."],
  "A conta serve para jogar pela internet e levar seu progresso para outro aparelho. Quase tudo funciona sem ela.":["The account lets you play over the internet and take your progress to another device. Almost everything works without it.","La cuenta sirve para jugar por internet y llevar tu progreso a otro dispositivo. Casi todo funciona sin ella."],
  "Você está usando sem conta":["You are using it without an account","Estás usándola sin cuenta"],
  "Seu progresso fica só neste aparelho.":["Your progress stays only on this device.","Tu progreso queda solo en este dispositivo."],
  "Conta indisponível agora":["Account unavailable right now","Cuenta no disponible ahora"],
  "Não deu para abrir o serviço de contas. O resto do app continua funcionando.":["The account service could not be opened. The rest of the app still works.","No se pudo abrir el servicio de cuentas. El resto de la aplicación sigue funcionando."],
  "Contas novas estão fechadas agora":["New accounts are closed right now","Las cuentas nuevas están cerradas ahora"],
  "Quem já tem conta entra normalmente. O resto do app funciona sem ela.":["If you already have one, sign in as usual. The rest of the app works without it.","Si ya tienes una, entra como siempre. El resto de la aplicación funciona sin ella."],
  "Muita gente criando conta agora":["Many people are creating accounts right now","Mucha gente está creando cuentas ahora"],
  "Espere um pouco e tente de novo.":["Wait a little and try again.","Espera un poco e inténtalo de nuevo."],
  "Sem resposta do servidor":["No answer from the server","El servidor no responde"],
  "Confira a internet e tente de novo.":["Check your internet and try again.","Revisa tu internet e inténtalo de nuevo."],
  "Seu e-mail continua escrito.":["Your email is still filled in.","Tu correo sigue escrito."],
  "Tentando de novo…":["Trying again…","Intentándolo de nuevo…"],
  "Ainda não deu. Tente de novo daqui a pouco.":["Still not working. Try again in a little while.","Todavía no funciona. Inténtalo dentro de un rato."],
  "Esta versão do app não tem contas. Elas existem no app do Android e no site.":["This version of the app has no accounts. They exist in the Android app and on the website.","Esta versión de la aplicación no tiene cuentas. Existen en la aplicación de Android y en el sitio."],
  "Confirmar":["Confirm","Confirmar"],"Salvando…":["Saving…","Guardando…"],
  "Vamos mandar um código de 6 números para o seu e-mail.":["We will send a 6-number code to your email.","Enviaremos un código de 6 números a tu correo."],
  "Se este e-mail tem conta, os 6 números chegam em instantes.":["If this email has an account, the 6 numbers arrive in a moment.","Si este correo tiene cuenta, los 6 números llegan en un momento."],
  "Não deu para trocar a senha. Confira os números, peça outro código ou use uma senha diferente.":["The password could not be changed. Check the numbers, ask for another code or use a different password.","No se pudo cambiar la contraseña. Revisa los números, pide otro código o usa una contraseña diferente."],
  "Trocar a senha":["Change the password","Cambiar la contraseña"],
  "Apagar a conta remove o perfil, os amigos, os ratings e a cópia do seu progresso.":["Deleting the account removes the profile, friends, ratings and the copy of your progress.","Eliminar la cuenta borra el perfil, los amigos, los ratings y la copia de tu progreso."],
  "O que está neste aparelho continua aqui.":["What is on this device stays here.","Lo que está en este dispositivo sigue aquí."],
  "Sem conta":["No account","Sin cuenta"],
  "Aprenda, pratique e jogue xadrez no seu ritmo.":["Learn, practise and play chess at your own pace.","Aprende, practica y juega al ajedrez a tu ritmo."],
  "Aprenda inglês com frases, cartões e um tutor que lembra dos seus erros.":["Learn English with sentences, cards and a tutor that remembers your mistakes.","Aprende inglés con frases, tarjetas y un tutor que recuerda tus errores."],
  "Começar sem conta":["Start without an account","Empezar sin cuenta"]
});
const accountEntry=(()=>{
  const SENDER="lancemate.app@gmail.com",PRIVACY="https://github.com/CaioWill/LanceMate/blob/main/PRIVACY.md";
  const WAITING="lcAccountStep",ARRIVED=["age","name","copy"];
  const ART={
    age:'<path d="M4 21h16M5 21v-7h14v7M5 17c1.600 1.500 3 1.500 4.700 0 1.600 1.500 3 1.500 4.600 0 1.700 1.500 3 1.500 4.700 0M9 14v-3M15 14v-3M9 8V6.500M15 8V6.500"/>',
    minor:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',
    ways:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.500-6 8-6s8 2 8 6"/>',
    code:'<rect x="4" y="6" width="16" height="12" rx="1.500"/><path d="m4.500 7.500 7.500 5.500 7.500-5.500"/>',
    name:'<path d="m4 20 1-4L16 5l3 3L8 19zM14 7l3 3"/>',
    copy:'<path d="M7 18a4 4 0 0 1-.500-8A6 6 0 0 1 18 9.500a4.200 4.200 0 0 1-.500 8.500M12 19v-7M9 14.500l3-3 3 3"/>',
    trouble:'<path d="M7 18a4 4 0 0 1-.500-8A6 6 0 0 1 18 9.500a4.200 4.200 0 0 1-.500 8.500zM12 10.500v3M12 15.700v.200"/>',
    key:'<circle cx="8" cy="14.500" r="4.500"/><path d="m11.500 11.500 8-8M16 7l3 3M13.500 9.500l2 2"/>',
    gone:'<path d="M5 7h14M10 7V4.500h4V7M7 7l1 13h8l1-13M10.500 11v5.500M13.500 11v5.500"/>',
    back:'<path d="m15 5-7 7 7 7"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.800v.200"/>'
  };
  const draw=name=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+ART[name]+'</svg>';
  // direct: opened by "Criar conta" itself, so "back" leaves; from "Entrar" it returns there.
  let step="",direct=false,adult=false,deleted=false,email="",password="",timer=0,late=false,problem="",again=null,came="";
  const words=(text,values)=>escapeHTML(uiText(text,values));
  const signedIn=()=>onlineRoom.session;
  const waiting=()=>{
    try {const saved=JSON.parse(localStorage.getItem(WAITING));return saved&&saved.user===signedIn()?.userId&&ARRIVED.includes(saved.step)?saved.step:"";}
    catch (_) {return "";}
  };
  const wait=next=>{try {if (next) localStorage.setItem(WAITING,JSON.stringify({user:signedIn().userId,step:next}));else localStorage.removeItem(WAITING);} catch (_) {}};
  const offered=()=>{const {google,email}=newAccount.ways();return google||email;};

  function active() {
    if (onlineRoom.lan||!onlineRoom.config) return false;
    if (signedIn()) {
      if (!ARRIVED.includes(step)) step=waiting();
      return Boolean(step);
    }
    return Boolean(step)&&(["minor","trouble"].includes(step)||offered());
  }
  function forget() {step="";direct=adult=deleted=late=false;email=password=problem=came="";again=null;clearInterval(timer);}
  function go(next) {
    step=next;clearInterval(timer);
    if (signedIn()) wait(next);
    roomRender();
    const page=$("#roomArea .entry-page"),field=page?.querySelector("[data-first]");
    (field??page?.querySelector("h2"))?.focus({preventScroll:true});
  }
  // From "Entrar" and from the buttons "Criar conta" of the app.
  function open(fromSignIn=false) {
    if (signedIn()||!offered()) return;
    direct=!fromSignIn;onlineRoom.error="";go("age");
  }
  function back() {
    if (signedIn()) return;
    const previous={trouble:came,code:"email",email:newAccount.ways().google?"ways":""}[step];
    stopGoogleAccount();
    onlineRoom.epoch++; // an answer still on the way is no longer wanted
    if (previous) return go(previous);
    const leave=direct;
    forget();
    if (leave) returnFromAccount();
    else {roomRender();$("#roomLogin h2")?.focus({preventScroll:true});}
  }
  // Out, without an account: back to where the person came from.
  function leave() {
    const welcome=welcomeAuth;
    forget();
    if (welcome) {returnToWelcome();$("#welcomeOffline")?.focus({preventScroll:true});}
    else if (onlineRoom.accountView) returnFromAccount();
    else returnFromNetwork();
  }
  // Nothing on the screen would solve it: says what happened, tries again for real and always lets the person go on.
  function trouble(kind,retry) {
    if (step==="trouble"&&problem===kind) {again=retry;const root=$("#roomArea .entry-page");busy(root,false);say("Ainda não deu. Tente de novo daqui a pouco.");root.querySelector("#entryRetry").focus();return;}
    problem=kind;again=retry;came=step;$("#roomArea .entry-page")?.remove();go("trouble");
  }
  // Google came back without letting the person in because of the service, not of the person.
  function refused(kind) {
    if (signedIn()||tab!=="online"||!["closed","busy"].includes(kind)) return false;
    const creating=Boolean(step);
    trouble(kind,()=>{if (creating) go("ways");else {forget();roomRender();}startGoogleAccount(false);});
    return true;
  }
  async function askCode(root) {
    const present=here(root);
    busy(root,true);say(step==="trouble"?"Tentando de novo…":"Enviando…",false);
    const answer=await newAccount.email({email,password});
    if (!present()) return;
    if (answer==="code") return go("code");
    if (answer==="weak") {
      if (step!=="email") go("email");else busy(root,false);
      return say("Esta senha é fácil de adivinhar. Use outra frase.");
    }
    trouble(answer,()=>askCode($("#roomArea .entry-page")));
  }
  // The end: the same arrival as a sign-in.
  function finish() {wait("");forget();newAccount.arrive();}
  // A sign-in that has just happened. True: there is something to ask before going on.
  function arrived() {
    const session=signedIn();
    if (!session?.fresh||onlineRoom.lan||tab!=="online") return false;
    delete session.fresh;
    go(adult?"name":"age");
    return true;
  }

  const page=(name,title,text,body)=>'<div class="auth-shell entry-page" data-step="'+name+'" data-language="'+uiLanguage+'">'+top()+'<div class="entry-body">'+
    (ART[name]?'<span class="entry-art">'+draw(name)+'</span>':"")+'<h2 tabindex="-1">'+words(title)+'</h2><p class="entry-text">'+text+'</p>'+body+'</div></div>';
  const top=()=>'<div class="entry-top">'+(signedIn()?"<span></span>":'<button type="button" id="roomBack" aria-label="'+words("Voltar")+'">'+draw("back")+'</button>')+
    '<img src="./raw/lancemate-monogram.svg" width="34" height="34" alt="LanceMate"></div>';
  const status=()=>'<p id="roomStatus" class="entry-status" role="status">'+words(onlineRoom.error)+'</p>';
  const button=(id,text,kind="")=>'<button type="button" id="'+id+'" class="entry-button '+kind+'">'+words(text)+'</button>';
  const link=(id,text)=>'<button type="button" id="'+id+'" class="entry-link">'+words(text)+'</button>';
  const googleButton=()=>'<button type="button" id="roomGoogle" class="auth-google-button entry-button">'+googleButtonLabel()+'</button>';
  const divider=()=>'<div class="entry-or" aria-hidden="true">'+words("ou")+'</div>';
  const sender=()=>'<div class="entry-box">'+draw("info")+'<p><b>'+words("Não achou? Olhe também o spam.")+'</b> '+words("Quem envia é LanceMate, do endereço")+' <b class="entry-address">'+SENDER+'</b>.</p></div>';
  const hint=()=>'<p class="entry-hint"><span>'+words("Pelo menos 15 letras, números ou espaços. Uma frase é mais fácil de lembrar.")+'</span><b data-count></b></p>';
  // Counts while the person writes a new password.
  function count(form) {
    const {password:secret}=form.elements,line=form.querySelector("[data-count]");
    const measure=()=>{const size=Array.from(secret.value).length;line.textContent=size?uiText("{n} de 15",{n:Math.min(size,15)}):"";line.toggleAttribute("data-enough",size>=15);};
    secret.addEventListener("input",measure);measure();
  }
  const weakness=value=>Array.from(value).length<15?"A senha ainda está curta. Use pelo menos 15 letras, números ou espaços.":"A senha ficou longa demais. Use uma frase menor.";
  // A window with the look of these screens: a drawing, one sentence and what is asked. The arrow and the title are of the window.
  function dress(modal,drawing,text) {
    modal.classList.add("auth-shell","entry-window");
    modal.querySelector(".entry-art")?.remove();modal.querySelector(".entry-window > .entry-text")?.remove();
    modal.querySelector(".social-content").insertAdjacentHTML("beforebegin",'<span class="entry-art">'+draw(drawing)+'</span><p class="entry-text">'+text+'</p>');
  }
  const field=(text,input)=>'<label class="entry-field">'+words(text)+input+'</label>';
  function say(text,wrong=true) {
    const line=$("#roomStatus");
    if (!line) return;
    line.textContent=text?uiText(text):"";line.toggleAttribute("data-wrong",Boolean(text)&&wrong);
  }
  function busy(root,value) {
    root.setAttribute("aria-busy",String(value));
    for (const control of root.querySelectorAll("button,input")) if (control.tagName==="INPUT") control.readOnly=value; else control.disabled=value;
  }
  // The person may have left while the server was answering.
  const here=root=>()=>root.isConnected&&tab==="online";

  function toSignIn() {stopGoogleAccount();forget();roomRender();$("#roomLogin h2")?.focus({preventScroll:true});}

  const SCREENS={
    age:()=>page("age","Você tem 18 anos ou mais?",words("Perguntamos por causa da lei que protege crianças e adolescentes na internet. Não guardamos a sua resposta."),
      button("entryAdult","Sim, tenho 18 ou mais")+button("entryMinor","Ainda não")+status()),
    minor:()=>page("minor","Dá para usar sem conta",words("A conta é só para quem tem 18 anos ou mais. Sem ela, você tem as aulas, os exercícios, o inglês e as partidas contra o app."),
      (deleted?'<p class="entry-note">'+words("A conta que acabou de nascer com o Google foi apagada.")+'</p>':"")+button("entryLeave","Continuar sem conta","auth-primary")),
    trouble:()=>{
      const [title,text]={none:["Conta indisponível agora","Não deu para abrir o serviço de contas. O resto do app continua funcionando."],
        closed:["Contas novas estão fechadas agora","Quem já tem conta entra normalmente. O resto do app funciona sem ela."],
        busy:["Muita gente criando conta agora","Espere um pouco e tente de novo."],limit:["Conta indisponível agora","O servidor chegou ao limite por agora. O que é deste aparelho continua funcionando."],offline:["Sem resposta do servidor","Confira a internet e tente de novo."]}[problem];
      return page("trouble",title,words(text)+(email&&problem!=="closed"?" "+words("Seu e-mail continua escrito."):""),
        (problem==="closed"?button("entrySignIn","Entrar","auth-primary"):"")+button("entryRetry","Tentar de novo",problem==="closed"?"":"auth-primary")+button("entryLeave","Continuar sem conta")+status());
    },
    ways:()=>{
      const ways=newAccount.ways();
      return page("ways","Crie sua conta",words("Para jogar pela internet e levar seu progresso para outro aparelho. É grátis."),
        (ways.google?googleButton():"")+(ways.google&&ways.email?divider():"")+(ways.email?button("entryEmail","Usar meu e-mail"):"")+status()+
        '<p class="entry-note">'+words("Já tem conta?")+" "+link("entrySignIn","Entrar")+'</p>');
    },
    email:()=>page("email","Criar com e-mail",words("Vamos mandar um código de 6 números para confirmar que o e-mail é seu."),
      '<form id="roomSignupForm" novalidate>'+field("E-mail",'<input type="email" name="email" autocomplete="email" maxlength="254" required data-first>')+
      passwordFieldMarkup("Crie uma senha","password","new-password")+
      hint()+
      status()+'<button type="submit" class="entry-button auth-primary">'+words("Receber o código")+'</button></form>'),
    code:()=>page("code","Olhe seu e-mail",uiText("Os 6 números vão para {email} Se ele já tem conta, nada chega: é só entrar.",{email:"\u0000"}).split("\u0000").map(escapeHTML).join('<b class="entry-address">'+escapeHTML(email)+'</b>'),
      '<form id="signupConfirm" class="entry-code" novalidate>'+status()+'<button type="submit" class="entry-button auth-primary">'+words("Confirmar")+'</button></form>'+
      sender()+
      '<div class="entry-pair">'+link("signupResend","Enviar outro")+link("entryChange","Trocar e-mail")+'</div>'),
    name:()=>page("name","Escolha seu apelido",words("É o nome que os outros jogadores veem. Prefira não usar seu nome completo."),
      '<form id="entryName" novalidate>'+field("Apelido",'<span class="entry-at"><input name="username" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="24" required data-first></span>')+
      '<p class="entry-hint">'+words("De 3 a 24 letras e números, sem espaço nem acento.")+'</p>'+status()+'<button type="submit" class="entry-button auth-primary">'+words("Continuar")+'</button></form>'+
      link("entryLater","Escolher depois")+
      '<details class="entry-privacy"><summary>'+words("O que fica no servidor")+'</summary><p>'+words("Seu e-mail, seu apelido, suas partidas pela internet e o que você mandar para a equipe. Seu progresso só vai se você aceitar guardar. Não há anúncios nem rastreador.")+
      '</p><p>'+words("Você apaga a conta quando quiser, em Privacidade da conta.")+' <a href="'+PRIVACY+'" target="_blank" rel="noopener noreferrer">'+words("Texto completo")+'</a></p></details>'),
    copy:()=>page("copy","Guardar seu progresso na conta?",words("As partidas, os estudos, o inglês e os ajustes vão para a sua conta, e os seus aparelhos ficam iguais sozinhos."),
      button("entryCopy","Guardar","auth-primary")+button("entryNoCopy","Agora não")+status()+
      '<p class="entry-note">'+words("O que está no aparelho continua nele. Você muda isso em Conta e dados.")+'</p>')
  };
  const BIND={
    age(root) {
      root.querySelector("#entryAdult").onclick=()=>{adult=true;go(signedIn()?"name":newAccount.ways().google?"ways":"email");};
      root.querySelector("#entryMinor").onclick=()=>signedIn()?refuse(root):go("minor");
    },
    minor(root) {root.querySelector("#entryLeave").onclick=leave;},
    trouble(root) {
      root.querySelector("#entryRetry").onclick=()=>again();
      root.querySelector("#entryLeave").onclick=leave;
      if (root.querySelector("#entrySignIn")) root.querySelector("#entrySignIn").onclick=toSignIn;
    },
    ways(root) {
      const google=root.querySelector("#roomGoogle"),email=root.querySelector("#entryEmail");
      if (google) {google.onclick=()=>{say("");startGoogleAccount(false);};bindGoogleCancel(google);}
      if (email) email.onclick=()=>{stopGoogleAccount();go("email");};
      root.querySelector("#entrySignIn").onclick=toSignIn;
    },
    email(root) {
      const form=root.querySelector("form"),{email:address,password:secret}=form.elements;
      address.value=email;secret.value=password;count(form);
      bindPasswordVisibility(form);
      form.onsubmit=async event=>{
        event.preventDefault();
        if (form.getAttribute("aria-busy")==="true") return;
        if (!address.reportValidity()) return;
        if (!validNewPasswordInput(secret.value)) {say(weakness(secret.value));secret.focus();return;}
        email=address.value.trim().toLowerCase();password=secret.value;
        await askCode(root);
      };
    },
    code(root) {
      const form=root.querySelector("form"),resend=root.querySelector("#signupResend");
      const squares=codeSquares(uiText("Código de 6 números"),()=>form.requestSubmit(),()=>{if (form.dataset.state==="wrong") {form.dataset.state="";say("");}});
      squares.code.dataset.first="";form.prepend(squares.row);
      const clock=()=>{
        const left=Math.ceil(((authEmailSendTimes.get(onlineRoom.config)?.get("signup:"+email)||0)-Date.now())/1000);
        if (!resend.isConnected) return clearInterval(timer);
        resend.disabled=left>0||root.getAttribute("aria-busy")==="true";
        resend.textContent=left>0?uiText("Enviar outro ({time})",{time:Math.floor(left/60)+":"+String(left%60).padStart(2,"0")}):uiText("Enviar outro");
      };
      clearInterval(timer);timer=setInterval(clock,1000);clock();
      root.querySelector("#entryChange").onclick=()=>go("email");
      resend.onclick=async()=>{
        const present=here(root);
        busy(root,true);say("Enviando…",false);
        const answer=await newAccount.resend(email);
        if (!present()) return;
        busy(root,false);squares.clear();clock();
        if (answer==="sent") say("Enviamos outro código. Vale só o mais novo.",false);
        else say(answer==="limit"?"O servidor chegou ao limite por agora. O que é deste aparelho continua funcionando.":answer==="offline"?"Não deu para falar com o servidor. Confira a internet e tente de novo.":"Muitas tentativas. Espere um pouco e tente de novo.");
        squares.code.focus();
      };
      form.onsubmit=async event=>{
        event.preventDefault();
        if (root.getAttribute("aria-busy")==="true") return;
        if (squares.code.value.length<6) {squares.code.focus();return;}
        const present=here(root);
        busy(root,true);form.dataset.state="checking";say("Verificando…",false);
        const answer=await newAccount.confirm({email,code:squares.code.value,password});
        if (answer==="in") {
          password="";onlineRoom.session.fresh=true;
          if (present()) {form.dataset.state="right";say("Código certo. Abrindo…",false);}
          newAccount.arrive();return;
        }
        if (!present()) return;
        busy(root,false);clock();
        // Without an answer the code may still be right: it stays written.
        if (answer==="wrong") {squares.clear();form.dataset.state="wrong";say("Código errado ou vencido. Confira os números ou peça outro.");}
        else {form.dataset.state="";say(answer==="limit"?"O servidor chegou ao limite por agora. O que é deste aparelho continua funcionando.":answer==="busy"?"Muitas tentativas. Espere um pouco e tente de novo.":"Não deu para falar com o servidor. Confira a internet e tente de novo.");}
        squares.code.focus();
      };
    },
    name(root) {
      const form=root.querySelector("form"),input=form.elements.username,next=()=>hasProgress()?go("copy"):finish();
      root.querySelector("#entryLater").onclick=next;
      form.onsubmit=async event=>{
        event.preventDefault();
        if (root.getAttribute("aria-busy")==="true") return;
        const username=input.value.trim().replace(/^@/,"").toLowerCase();
        if (!/^[a-z0-9_]{3,24}$/.test(username)) {say("De 3 a 24 letras e números, sem espaço nem acento.");input.focus();return;}
        const present=here(root),session=signedIn();
        busy(root,true);say("Salvando…",false);
        try {
          await roomAuthorized("/functions/v1/rooms",{type:"profileSave",username,avatar:"knight",discoverable:false},AbortSignal.timeout(12000),session,true);
          if (present()) next();
        } catch (error) {
          if (!present()) return;
          busy(root,false);
          say(/já está em uso/.test(error.message)?"Este apelido já é de outra pessoa. Tente outro.":error.status===402?error.message:"Não deu para falar com o servidor. Confira a internet e tente de novo.");
          input.focus();
        }
      };
    },
    copy(root) {
      root.querySelector("#entryNoCopy").onclick=()=>{void accountSync.turn(false);finish();};
      root.querySelector("#entryCopy").onclick=async()=>{
        const present=here(root);
        busy(root,true);say("Guardando sua cópia…",false);
        const kept=await syncFirstCopy().catch(()=>false);
        if (!present()) return;
        if (kept) return finish();
        busy(root,false);say("Não deu para guardar tudo agora. Tente de novo ou deixe para depois, em Conta e dados, Sincronização.");
      };
    }
  };
  const hasProgress=()=>H.length>0||Boolean(studyDays.own())||DATA_KEYS.some(key=>!["lcPrefs","lcCourse","lcContentReports","lcDays"].includes(key)&&![null,"[]","{}"].includes(localStorage.getItem(key)));
  /* Came in through "Entrar" with Google, is new and is not 18: the account goes away at once. The sign-in itself is the proof the
     server asks for; when it is no longer recent, Google is asked again. */
  async function refuse(root) {
    const session=signedIn(),present=here(root);
    const remove=async proof=>{
      busy(root,true);say("Apagando a conta…",false);
      try {
        const answer=await roomAuthorized("/functions/v1/rooms",{type:"deleteAccount",confirmation:"EXCLUIR",googleProof:proof},AbortSignal.timeout(12000),session,true);
        if (answer?.deleted!==true) throw new Error();
        void accountSession.signOut();
        onlineRoom.session=null;onlineRoom.error="";wait("");deleted=true;
        if (present()) go("minor");
      } catch (error) {
        if (!present()) return;
        busy(root,false);late=error.status===409;
        say("Não deu para apagar a conta agora. Toque de novo em “Ainda não”.");
      }
    };
    if (late) proveGoogleAccount(token=>remove(token),$("#roomStatus"));
    else await remove(session.token);
  }

  function render(target) {
    const shown=target.querySelector(".entry-page");
    if (shown?.dataset.step===step&&shown.dataset.language===uiLanguage) return;
    target.innerHTML=SCREENS[step]();
    target.lang=uiLanguage;
    place(target);
    BIND[step](target.querySelector(".entry-page"));
  }
  // The account screen without the service: nothing of it could be read.
  function unavailable(target) {
    // Still being read, for the first time: not a failure.
    if (!onlineRoom.asked) {target.innerHTML='<p class="entry-text" role="status">'+words("Carregando…")+'</p>';return;}
    problem="none";
    target.innerHTML=SCREENS.trouble();
    target.lang=uiLanguage;
    again=async()=>{
      const epoch=onlineRoom.epoch;
      busy(target.querySelector(".entry-page"),true);say("Tentando de novo…",false);
      await roomOpen();
      if (epoch===onlineRoom.epoch&&tab==="online"&&!onlineRoom.config) {say("Ainda não deu. Tente de novo daqui a pouco.");target.querySelector("#entryRetry")?.focus();}
    };
    place(target,leave);
    BIND.trouble(target.querySelector(".entry-page"));
  }
  // In the first access the arrow is beside the logo; inside the app, beside the title, like everywhere.
  function place(target,leave=back) {
    const control=target.querySelector("#roomBack");
    if (!control) return;
    control.onclick=leave;
    if (!document.body.dataset.entry) {control.setAttribute("aria-label",uiText("Voltar"));control.textContent=uiText("Voltar");screenBack(control);}
  }
  function signIn(target) {
    const state=onlineRoom,ways=newAccount.ways();
    target.innerHTML='<div class="auth-shell entry-page" data-step="signin">'+top()+'<form id="roomLogin" class="entry-body"><h2 tabindex="-1">'+words(state.accountView?"Entrar":"Entrar para jogar online")+'</h2>'+
      '<p class="entry-text">'+words(state.newMatch?"Depois de entrar, você escolhe o ritmo e busca um adversário.":"Use a mesma conta em todos os seus aparelhos.")+'</p>'+
      (googleAccountAvailable()?googleButton()+divider():"")+
      field("E-mail",'<input type="email" name="email" autocomplete="email" required>')+passwordFieldMarkup("Senha","password","current-password")+status()+
      '<button type="submit" class="entry-button auth-primary">'+words("Entrar")+'</button>'+
      (state.config.emailRecovery&&location.protocol==="https:"&&isSecureContext?link("roomRecover","Esqueci minha senha"):"")+
      '<p class="entry-note">'+(ways.google||ways.email?words("Ainda não tem conta?")+" "+link("roomSignup","Criar conta"):words("Contas novas ainda não estão abertas. Sem conta, você estuda e joga contra o app normalmente."))+'</p></form></div>';
    target.lang=uiLanguage;
    const form=$("#roomLogin"),google=$("#roomGoogle");
    form.onsubmit=event=>{event.preventDefault();roomLogin(form);};
    bindPasswordVisibility(form);
    if (google) {google.onclick=()=>startGoogleAccount(false);bindGoogleCancel(google);}
    if ($("#roomRecover")) $("#roomRecover").onclick=openPasswordRecovery;
    if ($("#roomSignup")) $("#roomSignup").onclick=()=>open(true);
    place(target,()=>state.accountView?returnFromAccount():returnFromNetwork());
  }
  // A version without accounts (the site and Linux) does not offer them.
  let service=null;
  const served=()=>service??=window.LanceFiles&&!window.LanceOnline?Promise.resolve(false):
    fetch("./raw/online.json",{signal:AbortSignal.timeout(3000)}).then(answer=>answer.json()).then(config=>Boolean(roomConfig(config))).catch(()=>false);
  return {active,arrived,refused,unavailable,dress,sender,hint,count,weakness,words,back:()=>active()&&!signedIn()&&(back(),true),forget,open,render,signIn,
    /* The pair of buttons of Perfil and of Conta e dados. */
    buttons:signInId=>(offered()||!onlineRoom.config?'<button type="button" data-entry-open="new" class="primary">'+words("Criar conta")+'</button>':"")+'<button type="button" data-entry-open="signin" id="'+signInId+'">'+words("Entrar")+'</button>',
    bind(root,enter) {
      const pair=root.querySelector(".entry-choice");
      if (!onlineRoom.config&&!onlineRoom.lan) void served().then(found=>{
        if (found||!pair.isConnected) return;
        const text=document.createElement("p");text.className="lede entry-nowhere";text.textContent=uiText("Esta versão do app não tem contas. Elas existem no app do Android e no site.");pair.replaceWith(text);
      });
      for (const control of root.querySelectorAll("[data-entry-open]")) control.onclick=async()=>{
        enter();
        if (control.dataset.entryOpen!=="new") return $("#roomLogin [name=email]")?.focus();
        // The service may still be loading the first time.
        const epoch=onlineRoom.epoch;
        for (let turn=0;!onlineRoom.config&&turn<40&&epoch===onlineRoom.epoch&&tab==="online";turn++) await new Promise(done=>setTimeout(done,50));
        if (epoch===onlineRoom.epoch&&tab==="online"&&onlineRoom.accountView) open();
      };
    }};
})();
