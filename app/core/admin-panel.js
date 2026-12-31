/* SPDX-License-Identifier: AGPL-3.0-only */
// Administration screens shared by the app (mobile-admin.js) and the web panel (online/admin/panel.js).
// The server decides who may do what; this file only shows and asks. Text written by people is never translated.
const ADMIN_AREAS=[
  ["reports","Denúncias","reports.review"],
  ["contributions","Sugestões","community.review"],
  ["content","Relatos de conteúdo","community.review"],
  ["faults","Falhas do app","community.review"],
  ["staff","Equipe","staff.manage"],
  ["capacity","Servidor","owner"],
  ["support","Apoio","owner"],
  ["tests","Testes do app","tests"],
  ["audit","Histórico","audit.read"]
];
const ADMIN_ICONS={
  faults:"M12 3 2.500 20h19zM12 10v4M12 17h.01",
  content:"M12 7v6M12 16.500h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18",
  reports:"M5 21V4h13l-3 4 3 4H5",contributions:"M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10c1 1 1 2 1 2h6s0-1 1-2a6 6 0 0 0-4-10",
  staff:"M16 20v-1a5 5 0 0 0-10 0v1M11 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M21 19v-1a4 4 0 0 0-3-4M16 3a4 4 0 0 1 0 7",
  capacity:"M4 5h16v5H4zM4 14h16v5H4zM8 7.5h.01M8 16.5h.01",tests:"m4 12 5 5L20 6",audit:"M3 12a9 9 0 1 0 3-7L3 8V3m0 5h5M12 7v5l4 2",
  support:"M12 20.500S3.500 15.500 3.500 9.300A4.600 4.600 0 0 1 12 6.800a4.600 4.600 0 0 1 8.500 2.500c0 6.200-8.500 11.200-8.500 11.200",
  up:"m6 15 6-6 6 6",down:"m6 9 6 6 6-6",
  back:"m15 5-7 7 7 7",go:"m9 5 7 7-7 7"
};
const ADMIN_ID=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const ADMIN_CONTENT_KINDS={resposta:"Minha resposta estava certa",portugues:"O português está errado",ingles:"O inglês está errado",desenho:"O desenho não combina",som:"O som está errado",
  texto:"Texto mal escrito",traducao:"Tradução errada",conceito:"Explicação errada",posicao:"Posição ou lance errado",solucao:"Solução errada",incompleto:"Falta alguma coisa",acessibilidade:"Difícil de ler ou usar",creditos:"Crédito errado",outro:"Outra coisa"};
const ADMIN_FAULT_KINDS={test:"Teste do app",error:"Erro na tela",promise:"Erro na tela",file:"Arquivo",closed:"O app fechou",frozen:"O app travou",screen:"A tela parou"};
const ADMIN_TEXT={
  "Estes números ficam na tela inicial do aparelho por 24 horas depois do código. Para pôr lá: segure um espaço vazio, toque em Widgets, procure LanceMate e escolha Administração.":["These numbers stay on your home screen for 24 hours after the code. To put them there: hold an empty space, tap Widgets, look for LanceMate and choose Administration.","Estos números quedan en la pantalla de inicio durante 24 horas después del código. Para ponerlos allí: mantén pulsado un espacio vacío, toca Widgets, busca LanceMate y elige Administración."],
  "Apoio":["Support","Apoyo"],"{money} este mês":["{money} this month","{money} este mes"],"Este mês":["This month","Este mes"],"Entrou {money}.":["{money} came in.","Entraron {money}."],"Nada entrou ainda.":["Nothing came in yet.","Aún no ha entrado nada."],
  "Sobrou {money} dos meses passados.":["{money} left over from past months.","Sobraron {money} de los meses pasados."],"Faltam {money} de devoluções.":["{money} still to cover from money given back.","Faltan {money} por devoluciones."],
  "{raised} de {target}":["{raised} of {target}","{raised} de {target}"],"Cada meta só começa a encher quando a de cima está cheia.":["Each goal only starts to fill when the one above is full.","Cada meta solo empieza a llenarse cuando la de arriba está llena."],
  "Avisos do LivePix":["LivePix notices","Avisos de LivePix"],"Ligados. Cada doação entra sozinha.":["On. Each donation comes in by itself.","Activados. Cada donación entra sola."],"Desligados. Só entram as doações que você somar aqui.":["Off. Only the donations you add here come in.","Desactivados. Solo entran las donaciones que sumes aquí."],
  "Ligar os avisos":["Turn notices on","Activar los avisos"],"Ligar de novo":["Turn on again","Activar de nuevo"],"O LivePix vai avisar o servidor a cada doação.":["LivePix will tell the server about each donation.","LivePix avisará al servidor de cada donación."],"Avisos ligados.":["Notices on.","Avisos activados."],"Para ligar, abra a Administração dentro do app.":["To turn them on, open the Administration in the app.","Para activarlos, abre la Administración dentro de la app."],
  "Falta colocar a chave do LivePix nos segredos do servidor.":["The LivePix key is still missing from the server secrets.","Falta poner la clave de LivePix en los secretos del servidor."],"O LivePix não aceitou a chave. Confira os dois segredos.":["LivePix did not accept the key. Check both secrets.","LivePix no aceptó la clave. Revisa los dos secretos."],
  "Ainda não há nenhuma doação no LivePix para conferir. Faça uma de teste e tente de novo.":["There is no donation on LivePix to check yet. Make a test one and try again.","Aún no hay ninguna donación en LivePix para comprobar. Haz una de prueba e inténtalo de nuevo."],
  "O LivePix pediu para esperar {n} segundos. O app tenta de novo sozinho.":["LivePix asked to wait {n} seconds. The app tries again by itself.","LivePix pidió esperar {n} segundos. La app lo intenta de nuevo sola."],"{n} s":["{n} s","{n} s"],"Parar":["Stop","Detener"],
  "O LivePix continua ocupado. Tente de novo daqui a pouco.":["LivePix is still busy. Try again in a little while.","LivePix sigue ocupado. Inténtalo de nuevo en un rato."],"O LivePix pediu uma espera longa. Tente de novo mais tarde.":["LivePix asked for a long wait. Try again later.","LivePix pidió una espera larga. Inténtalo más tarde."],
  "Quanto vale 1 dólar, em reais":["What 1 dollar is worth, in reais","Cuánto vale 1 dólar, en reales"],"Guardar cotação":["Save rate","Guardar cotización"],"Cartão, pelo GitHub":["Card, through GitHub","Tarjeta, por GitHub"],
  "Avisos ligados. O começo de cada doação entra sozinho.":["Notices on. The start of each donation comes in by itself.","Avisos activados. El comienzo de cada donación entra solo."],
  "Avisos desligados. Falta criar o aviso no GitHub e a chave no servidor.":["Notices off. The notice on GitHub and the key on the server are still missing.","Avisos desactivados. Falta crear el aviso en GitHub y la clave en el servidor."],
  "{money} esperando a cotação para entrar.":["{money} waiting for the rate to come in.","{money} esperando la cotización para entrar."],
  "Falta 1 doação mensal neste mês: {usd}. O GitHub não avisa a cada mês: confira lá e some quando tiver sido paga.":["1 monthly donation is missing this month: {usd}. GitHub does not tell each month: check there and add it once it was paid.","Falta 1 donación mensual este mes: {usd}. GitHub no avisa cada mes: compruébalo allí y súmala cuando se haya pagado."],
  "Faltam {n} doações mensais neste mês: {usd}. O GitHub não avisa a cada mês: confira lá e some quando todas tiverem sido pagas.":["{n} monthly donations are missing this month: {usd}. GitHub does not tell each month: check there and add them once all were paid.","Faltan {n} donaciones mensuales este mes: {usd}. GitHub no avisa cada mes: compruébalo allí y súmalas cuando todas se hayan pagado."],
  "Somar {money}":["Add {money}","Sumar {money}"],"Doações mensais":["Monthly donations","Donaciones mensuales"],"As doações deste mês já tinham entrado.":["This month's donations had already come in.","Las donaciones de este mes ya habían entrado."],
  "1 doação mensal, já somada neste mês.":["1 monthly donation, already added this month.","1 donación mensual, ya sumada este mes."],"{n} doações mensais, já somadas neste mês.":["{n} monthly donations, already added this month.","{n} donaciones mensuales, ya sumadas este mes."],
  "Vale para as próximas. O que já entrou não muda.":["It counts for the next ones. What came in does not change.","Vale para las próximas. Lo que ya entró no cambia."],"1 dólar passa a valer {money}.":["1 dollar is now worth {money}.","1 dólar pasa a valer {money}."],
  "Cotação guardada.":["Rate saved.","Cotización guardada."],"Escreva quanto vale 1 dólar, de 1 a 100 reais. Exemplo: {example}":["Write what 1 dollar is worth, from 1 to 100 reais. Example: {example}","Escribe cuánto vale 1 dólar, de 1 a 100 reales. Ejemplo: {example}"],
  "Cotação do dólar":["Dollar rate","Cotización del dólar"],"Automática":["Automatic","Automática"],"Na mão":["By hand","A mano"],"Trocar na mão":["Change by hand","Cambiar a mano"],"Voltar para a automática":["Back to automatic","Volver a la automática"],
  "Banco Central do Brasil, {day}. Muda sozinha uma vez por dia.":["Central Bank of Brazil, {day}. It changes by itself once a day.","Banco Central de Brasil, {day}. Cambia sola una vez al día."],
  "Guardada por você. A do Banco Central entra sozinha.":["Saved by you. The one from the Central Bank comes in by itself.","Guardada por ti. La del Banco Central entra sola."],"O servidor busca no Banco Central uma vez por dia.":["The server gets it from the Central Bank once a day.","El servidor la busca en el Banco Central una vez al día."],
  "Desde {day}. Fica assim até você voltar para a automática.":["Since {day}. It stays until you go back to automatic.","Desde el {day}. Sigue así hasta que vuelvas a la automática."],"A do Banco Central é {money}, de {day}.":["The one from the Central Bank is {money}, from {day}.","La del Banco Central es {money}, del {day}."],
  "O Banco Central mandou {money} em {day}, muito diferente da anterior. Continua valendo a última boa. Se for isso mesmo, troque na mão.":["The Central Bank sent {money} on {day}, very different from the one before. The last good one still counts. If it is right, change it by hand.","El Banco Central envió {money} el {day}, muy distinta de la anterior. Sigue valiendo la última buena. Si es correcta, cámbiala a mano."],
  "Sem resposta do Banco Central desde {day}. Continua valendo a última boa.":["No answer from the Central Bank since {day}. The last good one still counts.","Sin respuesta del Banco Central desde el {day}. Sigue valiendo la última buena."],
  "1 dólar volta a valer o que o Banco Central diz.":["1 dollar is worth what the Central Bank says again.","1 dólar vuelve a valer lo que dice el Banco Central."],"Cotação automática de novo.":["Automatic rate again.","Cotización automática de nuevo."],
  "Automática, do Banco Central, {day}.":["Automatic, from the Central Bank, {day}.","Automática, del Banco Central, {day}."],"A que você guardou.":["The one you saved.","La que guardaste."],"Na mão, só nesta doação.":["By hand, only for this donation.","A mano, solo en esta donación."],"Usar a guardada":["Use the saved one","Usar la guardada"],
  "Você voltou para a cotação automática":["You went back to the automatic rate","Volviste a la cotización automática"],"{who} voltou para a cotação automática":["{who} went back to the automatic rate","{who} volvió a la cotización automática"],
  "De onde veio":["Where it came from","De dónde vino"],"Pix por fora":["Pix, outside LivePix","Pix, fuera de LivePix"],"GitHub":["GitHub","GitHub"],"Valor em dólar":["Amount in dollars","Importe en dólares"],"Dá {money}.":["That is {money}.","Son {money}."],
  "Escreva um valor de 1 dólar a 1 milhão. Exemplo: {example}":["Write an amount from 1 dollar to 1 million. Example: {example}","Escribe un importe de 1 dólar a 1 millón. Ejemplo: {example}"],
  "{usd}, com o dólar a {rate}: vai somar {money} neste mês.":["{usd}, with the dollar at {rate}: this adds {money} to this month.","{usd}, con el dólar a {rate}: se sumarán {money} a este mes."],
  "Para o que não entrou sozinho. O nome de quem doou não é guardado.":["For what did not come in by itself. The donor's name is not kept.","Para lo que no entró solo. El nombre de quien donó no se guarda."],
  "Isto já tinha mudado. Confira como está agora.":["This had already changed. Check how it is now.","Esto ya había cambiado. Revisa cómo está ahora."],"Selo até":["Badge until","Insignia hasta"],"Pix":["Pix","Pix"],"Cartão":["Card","Tarjeta"],"Confirmar apoio":["Confirm support","Confirmar apoyo"],
  "{person} ganha o selo até {day} e as conquistas Apoiador e Patrocinador.":["{person} gets the badge until {day} and the Supporter and Sponsor achievements.","{person} recibe la insignia hasta el {day} y los logros Donante y Patrocinador."],
  "{person} ganha a conquista Apoiador.":["{person} gets the Supporter achievement.","{person} recibe el logro Donante."],"Apoio confirmado.":["Support confirmed.","Apoyo confirmado."],"Recusar":["Decline","Rechazar"],"Recusar pedido":["Decline request","Rechazar solicitud"],
  "O pedido some, sem aviso. A pessoa pode pedir de novo.":["The request disappears, without a notice. The person can ask again.","La solicitud desaparece, sin aviso. La persona puede pedirlo de nuevo."],"Pedido recusado.":["Request declined.","Solicitud rechazada."],
  "Pedidos de selo":["Badge requests","Solicitudes de insignia"],"“Já apoiei” volta a aparecer no app.":["“I have donated” shows in the app again.","“Ya apoyé” vuelve a aparecer en la app."],
  "“Já apoiei” some do app. Quem tem selo continua com ele.":["“I have donated” leaves the app. Whoever has a badge keeps it.","“Ya apoyé” desaparece de la app. Quien tiene insignia la conserva."],"Pedidos abertos.":["Requests open.","Solicitudes abiertas."],
  "Pedidos fechados.":["Requests closed.","Solicitudes cerradas."],"Aceitar pedidos de selo no app":["Accept badge requests in the app","Aceptar solicitudes de insignia en la app"],
  "Antes de confirmar, confira no LivePix ou no GitHub se a doação existe.":["Before confirming, check on LivePix or GitHub that the donation exists.","Antes de confirmar, comprueba en LivePix o GitHub que la donación existe."],"Nenhum pedido agora.":["No requests now.","No hay solicitudes ahora."],
  "Dar selo a alguém":["Give someone a badge","Dar una insignia a alguien"],"Venceu em {day}":["Ended on {day}","Venció el {day}"],"Vale até {day}":["Good until {day}","Vale hasta el {day}"],"Renovar por mais um mês":["Renew for one more month","Renovar por un mes más"],
  "O selo de {person} vale por mais um mês.":["{person}'s badge lasts one more month.","La insignia de {person} vale un mes más."],"Selo renovado.":["Badge renewed.","Insignia renovada."],"Tirar selo":["Remove badge","Quitar insignia"],
  "O selo de {person} some agora. As conquistas ficam.":["{person}'s badge disappears now. The achievements stay.","La insignia de {person} desaparece ahora. Los logros se quedan."],"Selo tirado.":["Badge removed.","Insignia quitada."],
  "Selos perto de vencer":["Badges about to end","Insignias por vencer"],"Como apoiou":["How they supported","Cómo apoyó"],"Voltar para o apoio":["Back to support","Volver al apoyo"],
  "Escolha um dia de hoje até daqui a um ano.":["Choose a day from today to a year from now.","Elige un día entre hoy y dentro de un año."],"1 pedido de selo":["1 badge request","1 solicitud de insignia"],"{n} pedidos de selo":["{n} badge requests","{n} solicitudes de insignia"],
  "Você mudou a cotação do dólar":["You changed the dollar rate","Cambiaste la cotización del dólar"],"{who} mudou a cotação do dólar":["{who} changed the dollar rate","{who} cambió la cotización del dólar"],
  "Você somou as doações mensais":["You added the monthly donations","Sumaste las donaciones mensuales"],"{who} somou as doações mensais":["{who} added the monthly donations","{who} sumó las donaciones mensuales"],
  "Você reconheceu o apoio de {person}":["You recognized {person}'s support","Reconociste el apoyo de {person}"],"{who} reconheceu o apoio de {person}":["{who} recognized {person}'s support","{who} reconoció el apoyo de {person}"],
  "Você recusou um pedido de selo":["You declined a badge request","Rechazaste una solicitud de insignia"],"{who} recusou um pedido de selo":["{who} declined a badge request","{who} rechazó una solicitud de insignia"],
  "Você tirou o selo de {person}":["You removed {person}'s badge","Quitaste la insignia de {person}"],"{who} tirou o selo de {person}":["{who} removed {person}'s badge","{who} quitó la insignia de {person}"],
  "Você mudou os pedidos de selo":["You changed the badge requests","Cambiaste las solicitudes de insignia"],"{who} mudou os pedidos de selo":["{who} changed the badge requests","{who} cambió las solicitudes de insignia"],
  "Metas":["Goals","Metas"],"Nome da meta":["Goal name","Nombre de la meta"],"Valor em reais":["Amount in reais","Importe en reales"],"Tipo":["Type","Tipo"],"Todo mês":["Every month","Cada mes"],"Uma vez só":["Only once","Una sola vez"],
  "Subir":["Move up","Subir"],"Descer":["Move down","Bajar"],"Tirar":["Remove","Quitar"],"Nova meta":["New goal","Nueva meta"],"Adicionar meta":["Add goal","Añadir meta"],"Mostrar a tela de apoio no app":["Show the support screen in the app","Mostrar la pantalla de apoyo en la app"],
  "Guardar metas":["Save goals","Guardar metas"],"Todo mundo vai ver estas metas no app.":["Everyone will see these goals in the app.","Todos verán estas metas en la app."],"A tela de apoio vai sumir do app.":["The support screen will disappear from the app.","La pantalla de apoyo desaparecerá de la app."],
  "Metas guardadas.":["Goals saved.","Metas guardadas."],"Escreva o nome de cada meta.":["Write the name of each goal.","Escribe el nombre de cada meta."],"Escreva um valor de 1 real a 1 milhão. Exemplo: {example}":["Write an amount from 1 real to 1 million. Example: {example}","Escribe un importe de 1 real a 1 millón. Ejemplo: {example}"],
  "As metas já tinham mudado. Confira como estão agora.":["The goals had already changed. Check how they are now.","Las metas ya habían cambiado. Revisa cómo están ahora."],
  "Somar uma doação":["Add a donation","Sumar una donación"],"Somar":["Add","Sumar"],"Vai somar {money} neste mês.":["This adds {money} to this month.","Se sumarán {money} a este mes."],"{money} somados.":["{money} added.","{money} sumados."],
  "Doações recebidas":["Donations received","Donaciones recibidas"],"LivePix":["LivePix","LivePix"],"Somada à mão":["Added by hand","Sumada a mano"],"Desfeita":["Undone","Deshecha"],"Desfazer uma doação":["Undo a donation","Deshacer una donación"],"Vai tirar {money} da conta deste mês. Use quando o dinheiro foi devolvido.":["This takes {money} out of this month. Use it when the money was given back.","Se restarán {money} de este mes. Úsalo cuando el dinero fue devuelto."],
  "Doação desfeita.":["Donation undone.","Donación deshecha."],"Esta doação já tinha sido desfeita.":["This donation had already been undone.","Esta donación ya se había deshecho."],
  "O app funciona normalmente. Falta só instalar o apoio no servidor.":["The app works normally. Only the support part is missing on the server.","La app funciona con normalidad. Solo falta instalar el apoyo en el servidor."],"O apoio ainda não foi ligado":["Support is not turned on yet","El apoyo aún no está activado"],
  "Você mudou as metas de apoio":["You changed the support goals","Cambiaste las metas de apoyo"],"{who} mudou as metas de apoio":["{who} changed the support goals","{who} cambió las metas de apoyo"],"Você somou uma doação":["You added a donation","Sumaste una donación"],"{who} somou uma doação":["{who} added a donation","{who} sumó una donación"],
  "Você desfez uma doação":["You undid a donation","Deshiciste una donación"],"{who} desfez uma doação":["{who} undid a donation","{who} deshizo una donación"],"Você pediu para ligar os avisos do LivePix":["You asked to turn on LivePix notices","Pediste activar los avisos de LivePix"],"{who} pediu para ligar os avisos do LivePix":["{who} asked to turn on LivePix notices","{who} pidió activar los avisos de LivePix"],
  "Contas novas":["New accounts","Cuentas nuevas"],"Com o Google":["With Google","Con Google"],"Com e-mail e senha":["With email and password","Con correo y contraseña"],"Aberto":["Open","Abierto"],"Fechado":["Closed","Cerrado"],
  "1 conta nova hoje.":["1 new account today.","1 cuenta nueva hoy."],"{n} contas novas hoje.":["{n} new accounts today.","{n} cuentas nuevas hoy."],
  "Na última hora":["In the last hour","En la última hora"],"Nas últimas 24 horas":["In the last 24 hours","En las últimas 24 horas"],
  "O banco de dados está quase cheio. Nenhuma conta nova entra até sobrar lugar.":["The database is almost full. No new account gets in until there is room.","La base de datos está casi llena. Ninguna cuenta nueva entra hasta que haya espacio."],
  "Fechar cadastro":["Close sign-up","Cerrar registro"],"Abrir com o Google":["Open with Google","Abrir con Google"],"Abrir com e-mail e senha":["Open with email and password","Abrir con correo y contraseña"],
  "Fechar o cadastro":["Close sign-up","Cerrar el registro"],"Ninguém mais cria conta. Quem já tem conta continua entrando.":["Nobody else can create an account. People who have one keep signing in.","Nadie más podrá crear una cuenta. Quien ya tiene una sigue entrando."],
  "Abrir o cadastro":["Open sign-up","Abrir el registro"],"Qualquer pessoa vai poder criar conta com o Google.":["Anyone will be able to create an account with Google.","Cualquier persona podrá crear una cuenta con Google."],
  "Qualquer pessoa vai poder criar conta com e-mail e senha.":["Anyone will be able to create an account with email and password.","Cualquier persona podrá crear una cuenta con correo y contraseña."],
  "Cadastro fechado.":["Sign-up closed.","Registro cerrado."],"Cadastro aberto.":["Sign-up open.","Registro abierto."],"O cadastro já tinha mudado. Confira como está agora.":["Sign-up had already changed. Check how it is now.","El registro ya había cambiado. Revisa cómo está ahora."],
  "Você abriu o cadastro":["You opened sign-up","Abriste el registro"],"{who} abriu o cadastro":["{who} opened sign-up","{who} abrió el registro"],"Você fechou o cadastro":["You closed sign-up","Cerraste el registro"],"{who} fechou o cadastro":["{who} closed sign-up","{who} cerró el registro"],
  "Falhas do app":["App faults","Fallos de la app"],"Teste do app":["App test","Prueba de la app"],"Erro na tela":["Screen error","Error en la pantalla"],"Arquivo":["File","Archivo"],"O app fechou":["The app closed","La app se cerró"],"O app travou":["The app froze","La app se congeló"],"A tela parou":["The screen stopped","La pantalla se detuvo"],
  "Resolvidas":["Resolved","Resueltas"],"Testes":["Tests","Pruebas"],"Nenhuma falha esperando.":["No faults waiting.","No hay fallos en espera."],"Nenhuma falha aqui ainda.":["No faults here yet.","Aún no hay fallos aquí."],"Nenhum teste recebido ainda.":["No tests received yet.","Aún no se recibieron pruebas."],
  "1 vez":["1 time","1 vez"],"{n} vezes":["{n} times","{n} veces"],"1 aparelho":["1 device","1 dispositivo"],"{n} aparelhos":["{n} devices","{n} dispositivos"],"Primeira vez em {day}":["First seen on {day}","Primera vez el {day}"],"Versões":["Versions","Versiones"],"Aparelhos":["Devices","Dispositivos"],"Detalhes":["Details","Detalles"],
  "Falha marcada como resolvida.":["Fault marked as resolved.","Fallo marcado como resuelto."],"Falha reaberta.":["Fault reopened.","Fallo reabierto."],"Copiar estas falhas":["Copy these faults","Copiar estos fallos"],"Falhas copiadas.":["Faults copied.","Fallos copiados."],"Passaram {n} de {total}":["{n} of {total} passed","Pasaron {n} de {total}"],"Não passaram":["Did not pass","No pasaron"],
  "Você cuidou de falhas do app":["You handled app faults","Atendiste fallos de la app"],"{who} cuidou de falhas do app":["{who} handled app faults","{who} atendió fallos de la app"],
  "Relatos de conteúdo":["Content reports","Informes de contenido"],"Xadrez":["Chess","Ajedrez"],"Inglês":["English","Inglés"],"Todos":["All","Todos"],
  "Minha resposta estava certa":["My answer was right","Mi respuesta era correcta"],"O português está errado":["The Portuguese is wrong","El portugués está mal"],"O inglês está errado":["The English is wrong","El inglés está mal"],
  "O desenho não combina":["The picture does not match","El dibujo no corresponde"],"O som está errado":["The sound is wrong","El sonido está mal"],"Texto mal escrito":["Badly written text","Texto mal escrito"],"Tradução errada":["Wrong translation","Traducción incorrecta"],
  "Explicação errada":["Wrong explanation","Explicación incorrecta"],"Posição ou lance errado":["Wrong position or move","Posición o jugada incorrecta"],"Solução errada":["Wrong solution","Solución incorrecta"],"Falta alguma coisa":["Something is missing","Falta algo"],
  "Difícil de ler ou usar":["Hard to read or use","Difícil de leer o usar"],"Crédito errado":["Wrong credit","Crédito incorrecto"],"Outra coisa":["Something else","Otra cosa"],
  "Resolvidos":["Resolved","Resueltos"],"Não procedem":["Not valid","No proceden"],"Nenhum relato esperando.":["No reports waiting.","No hay informes en espera."],"Nenhum relato aqui ainda.":["No reports here yet.","Aún no hay informes aquí."],
  "Resolvido":["Resolved","Resuelto"],"Não procede":["Not valid","No procede"],"1 relato":["1 report","1 informe"],"{n} relatos":["{n} reports","{n} informes"],"{n} pessoas diferentes":["{n} different people","{n} personas distintas"],
  "O app esperava":["The app expected","La app esperaba"],"Resposta da pessoa":["The person's answer","Respuesta de la persona"],"da equipe":["from the team","del equipo"],"versão {v}":["version {v}","versión {v}"],
  "Marcado como resolvido.":["Marked as resolved.","Marcado como resuelto."],"Marcado como não procede.":["Marked as not valid.","Marcado como no procede."],"Relato reaberto.":["Report reopened.","Informe reabierto."],"Desfazer":["Undo","Deshacer"],
  "Copiar estes relatos":["Copy these reports","Copiar estos informes"],"Relatos copiados.":["Reports copied.","Informes copiados."],"Não deu para copiar.":["Could not copy.","No se pudo copiar."],
  "Impedir esta pessoa de mandar relatos":["Stop this person from sending reports","Impedir que esta persona envíe informes"],"Só os relatos param. Estudar, jogar e a conta continuam iguais.":["Only reports stop. Studying, playing and the account stay the same.","Solo se detienen los informes. Estudiar, jugar y la cuenta siguen igual."],
  "Por quê?":["Why?","¿Por qué?"],"Por quanto tempo?":["For how long?","¿Por cuánto tiempo?"],"7 dias":["7 days","7 días"],"30 dias":["30 days","30 días"],"Até alguém liberar":["Until someone allows it","Hasta que alguien lo permita"],
  "Pessoa impedida de mandar relatos.":["This person can no longer send reports.","Esta persona ya no puede enviar informes."],"Impedida até {day}":["Stopped until {day}","Impedida hasta {day}"],"Impedida até alguém liberar":["Stopped until someone allows it","Impedida hasta que alguien lo permita"],
  "Permitir de novo":["Allow again","Permitir de nuevo"],"A pessoa pode mandar relatos de novo.":["This person can send reports again.","La persona puede enviar informes de nuevo."],"Pessoas impedidas":["Stopped people","Personas impedidas"],"Confirmar impedimento":["Confirm","Confirmar"],
  "Você cuidou de relatos de conteúdo":["You handled content reports","Atendiste informes de contenido"],"{who} cuidou de relatos de conteúdo":["{who} handled content reports","{who} atendió informes de contenido"],
  "Você impediu alguém de mandar relatos":["You stopped someone from sending reports","Impediste que alguien enviara informes"],"{who} impediu alguém de mandar relatos":["{who} stopped someone from sending reports","{who} impidió que alguien enviara informes"],
  "Avisar ou suspender":["Warn or suspend","Avisar o suspender"],"O que fazer com {name}?":["What to do about {name}?","¿Qué hacer con {name}?"],"Só avisar":["Only warn","Solo avisar"],"Suspender 1 dia":["Suspend for 1 day","Suspender 1 día"],"Suspender 7 dias":["Suspend for 7 days","Suspender 7 días"],"Suspender 30 dias":["Suspend for 30 days","Suspender 30 días"],
  "O que a pessoa vai ler":["What the person will read","Lo que leerá la persona"],"Você ofendeu outra pessoa durante uma partida online. Trate bem quem joga com você.":["You insulted someone during an online game. Treat the people you play with well.","Ofendiste a otra persona durante una partida online. Trata bien a quien juega contigo."],
  "Recebemos uma denúncia sobre as suas partidas online e ela foi confirmada. Jogue sem ajuda de programa ou de outra pessoa.":["We received a report about your online games and it was confirmed. Play without help from a program or another person.","Recibimos una denuncia sobre tus partidas online y fue confirmada. Juega sin ayuda de un programa ni de otra persona."],
  "Recebemos uma denúncia sobre você nas partidas online e ela foi confirmada.":["We received a report about you in online games and it was confirmed.","Recibimos una denuncia sobre ti en las partidas online y fue confirmada."],
  "A pessoa vê o aviso ao abrir o jogo online. Nada mais muda.":["The person sees the warning when opening online play. Nothing else changes.","La persona ve el aviso al abrir el juego online. Nada más cambia."],"A pessoa não começa partida online nova até o prazo acabar. Quem está jogando termina a partida. Estudar, jogar no aparelho e a conta continuam iguais.":["The person cannot start a new online game until the time ends. A game in progress finishes. Studying, playing on the device and the account stay the same.","La persona no empieza una partida online nueva hasta que termine el plazo. La partida en curso termina. Estudiar, jugar en el dispositivo y la cuenta siguen iguales."],
  "Enviar aviso":["Send warning","Enviar aviso"],"Suspender":["Suspend","Suspender"],"Aviso enviado.":["Warning sent.","Aviso enviado."],"Pessoa suspensa das partidas online.":["Person suspended from online games.","Persona suspendida de las partidas online."],"Você não pode fazer isto com esta conta.":["You cannot do this to this account.","No puedes hacer esto con esta cuenta."],
  "{name} respondeu":["{name} answered","{name} respondió"],"A equipe escreveu":["The team wrote","El equipo escribió"],"Marcar como lida":["Mark as read","Marcar como leída"],"Resposta lida.":["Answer read.","Respuesta leída."],"Suspensão":["Suspension","Suspensión"],
  "Aviso":["Warning","Aviso"],"Suspensão até {day}":["Suspension until {day}","Suspensión hasta {day}"],"Suspensão que terminou":["Suspension that ended","Suspensión terminada"],"Retirado":["Removed","Retirado"],"Por que desfazer? A pessoa vai ler.":["Why undo it? The person will read this.","¿Por qué deshacerlo? La persona lo leerá."],
  "Aviso retirado.":["Warning removed.","Aviso retirado."],"Suspensão retirada. A pessoa já pode jogar online.":["Suspension removed. The person can play online again.","Suspensión retirada. La persona ya puede jugar online."],"Outra pessoa da equipe precisa desfazer.":["Someone else on the team has to undo it.","Otra persona del equipo debe deshacerlo."],
  "Decisão registrada. Para avisar ou suspender, abra Resolvidas.":["Decision saved. To warn or suspend, open Resolved.","Decisión registrada. Para avisar o suspender, abre Resueltas."],
  "Você avisou {person}":["You warned {person}","Avisaste a {person}"],"{who} avisou {person}":["{who} warned {person}","{who} avisó a {person}"],"Você suspendeu {person}":["You suspended {person}","Suspendiste a {person}"],"{who} suspendeu {person}":["{who} suspended {person}","{who} suspendió a {person}"],"Você desfez um aviso ou uma suspensão":["You undid a warning or suspension","Deshiciste un aviso o una suspensión"],"{who} desfez um aviso ou uma suspensão":["{who} undid a warning or suspension","{who} deshizo un aviso o una suspensión"],
  "Você permitiu relatos de novo":["You allowed reports again","Permitiste informes de nuevo"],"{who} permitiu relatos de novo":["{who} allowed reports again","{who} permitió informes de nuevo"],
  "A mesma pessoa mandou {n} no total":["The same person sent {n} in total","La misma persona envió {n} en total"],"Ainda não ligado":["Not turned on yet","Aún no activado"],
  "Administração":["Administration","Administración"],"Voltar":["Back","Volver"],"Cancelar":["Cancel","Cancelar"],
  "Denúncias":["Reports","Denuncias"],"Sugestões":["Suggestions","Sugerencias"],"Equipe":["Team","Equipo"],"Servidor":["Server","Servidor"],
  "Testes do app":["App tests","Pruebas de la app"],"Histórico":["History","Historial"],
  "Proprietário":["Owner","Propietario"],"Administrador":["Administrator","Administrador"],"Moderador":["Moderator","Moderador"],"Colaborador":["Contributor","Colaborador"],
  "Conferindo…":["Checking…","Comprobando…"],"Carregando…":["Loading…","Cargando…"],"Verificando…":["Verifying…","Verificando…"],
  "Tudo em dia":["All caught up","Todo al día"],"1 coisa espera por você":["1 thing is waiting for you","1 cosa te espera"],
  "{n} coisas esperam por você":["{n} things are waiting for you","{n} cosas te esperan"],
  "Não deu para conferir tudo":["Could not check everything","No se pudo comprobar todo"],
  "Nenhuma esperando":["None waiting","Ninguna en espera"],"1 esperando resposta":["1 waiting for an answer","1 espera respuesta"],"{n} esperando resposta":["{n} waiting for an answer","{n} esperan respuesta"],
  "Só você, por enquanto":["Only you for now","Solo tú por ahora"],"1 pessoa":["1 person","1 persona"],"{n} pessoas":["{n} people","{n} personas"],
  "O que a equipe fez":["What the team did","Lo que hizo el equipo"],"Confira se tudo funciona neste aparelho":["Check that everything works on this device","Comprueba que todo funcione en este dispositivo"],
  "O app foi atualizado. Vale um teste rápido.":["The app was updated. A quick test is worthwhile.","La app se actualizó. Conviene una prueba rápida."],
  "Tudo certo":["All good","Todo bien"],"Atenção":["Watch","Atención"],"Perto do limite":["Near the limit","Cerca del límite"],"Sem medição":["Not measured","Sin medición"],
  "Medição ainda não ligada":["Measurement not turned on yet","La medición aún no está activada"],
  "Não carregou":["Did not load","No se cargó"],"Tentar de novo":["Try again","Intentar de nuevo"],
  "Código do autenticador":["Authenticator code","Código del autenticador"],"Confirme que é você":["Confirm it is you","Confirma que eres tú"],
  "Digite os 6 números que aparecem agora no seu aplicativo autenticador.":["Type the 6 digits your authenticator app shows now.","Escribe los 6 números que muestra ahora tu aplicación de autenticación."],
  "O código troca a cada 30 segundos.":["The code changes every 30 seconds.","El código cambia cada 30 segundos."],"Código certo. Abrindo…":["Right code. Opening…","Código correcto. Abriendo…"],
  "Não estou com o autenticador":["I do not have the authenticator with me","No tengo el autenticador conmigo"],
  "O código fica no aplicativo autenticador que você ligou à sua conta. Sem ele, a Administração não abre. Se você trocou de celular ou perdeu o aplicativo, fale com quem cuida do LanceMate.":["The code is in the authenticator app you connected to your account. Without it, Administration does not open. If you changed phones or lost the app, talk to whoever looks after LanceMate.","El código está en la aplicación de autenticación que conectaste a tu cuenta. Sin él, la Administración no se abre. Si cambiaste de móvil o perdiste la aplicación, habla con quien cuida de LanceMate."],
  "Abra seu aplicativo autenticador e digite os seis números.":["Open your authenticator app and type the six digits.","Abre tu aplicación de autenticación y escribe los seis números."],
  "Autenticador":["Authenticator","Autenticador"],"Autenticador {n}":["Authenticator {n}","Autenticador {n}"],"Confirmar":["Confirm","Confirmar"],
  "Código errado ou vencido. Tente com o código que aparece agora.":["Wrong or expired code. Try the code shown now.","Código incorrecto o vencido. Prueba con el código que aparece ahora."],
  "Por segurança, confirme de novo. O que você escreveu continua aqui.":["For safety, confirm again. What you wrote is still here.","Por seguridad, confirma de nuevo. Lo que escribiste sigue aquí."],
  "Sem internet. Tente de novo quando a conexão voltar.":["No internet. Try again when the connection is back.","Sin internet. Inténtalo de nuevo cuando vuelva la conexión."],
  "Sua sessão terminou. Entre de novo na sua conta.":["Your session ended. Sign in again.","Tu sesión terminó. Vuelve a entrar en tu cuenta."],
  "Sua conta não tem mais acesso a esta área.":["Your account no longer has access to this area.","Tu cuenta ya no tiene acceso a esta área."],
  "Sua conta não tem acesso à administração.":["Your account has no access to administration.","Tu cuenta no tiene acceso a la administración."],
  "Esta parte ainda não foi ligada no servidor.":["This part is not turned on in the server yet.","Esta parte aún no está activada en el servidor."],
  "Este item não existe mais. A lista foi atualizada.":["This item no longer exists. The list was updated.","Este elemento ya no existe. La lista se actualizó."],
  "Outra pessoa mexeu neste item antes. A lista foi atualizada.":["Someone else changed this item first. The list was updated.","Otra persona cambió este elemento antes. La lista se actualizó."],
  "Esta sugestão é sua. Outra pessoa da equipe precisa responder.":["This suggestion is yours. Someone else on the team has to answer it.","Esta sugerencia es tuya. Otra persona del equipo debe responder."],
  "Esta denúncia é contra a sua conta. Outra pessoa da equipe precisa decidir.":["This report is about your account. Someone else on the team has to decide.","Esta denuncia es contra tu cuenta. Otra persona del equipo debe decidir."],
  "Conta não encontrada.":["Account not found.","No se encontró la cuenta."],
  "Muitas tentativas. Espere um pouco e tente de novo.":["Too many attempts. Wait a little and try again.","Demasiados intentos. Espera un poco e inténtalo de nuevo."],
  "Não deu certo. Tente de novo.":["That did not work. Try again.","No funcionó. Inténtalo de nuevo."],
  "Esperando":["Waiting","En espera"],"Respondidas":["Answered","Respondidas"],
  "Nenhuma denúncia esperando.":["No reports waiting.","No hay denuncias en espera."],"Nenhuma denúncia resolvida ainda.":["No resolved reports yet.","Aún no hay denuncias resueltas."],
  "Nenhuma sugestão esperando.":["No suggestions waiting.","No hay sugerencias en espera."],"Nenhuma sugestão respondida ainda.":["No answered suggestions yet.","Aún no hay sugerencias respondidas."],
  "Há palavrão no texto. A sugestão não pode aparecer na Comunidade.":["There is a bad word in the text. The suggestion cannot appear in the Community.","Hay una palabrota en el texto. La sugerencia no puede aparecer en la Comunidad."],
  "Mostrar o texto":["Show the text","Mostrar el texto"],"Esconder o texto":["Hide the text","Ocultar el texto"],"Nomes com palavrão":["Names with bad words","Nombres con palabrotas"],"São de antes do filtro. Nada muda sozinho: você decide.":["They are from before the filter. Nothing changes by itself: you decide.","Son de antes del filtro. Nada cambia solo: tú decides."],
  "Mostrar mais":["Show more","Mostrar más"],"Ver detalhes":["See details","Ver detalles"],
  "Ofensa ou abuso":["Insult or abuse","Ofensa o abuso"],"Suspeita de trapaça":["Suspected cheating","Sospecha de trampa"],"Outro motivo":["Another reason","Otro motivo"],
  "Contra {name}":["About {name}","Contra {name}"],"Conta sem nome disponível":["Account without an available name","Cuenta sin nombre disponible"],"A pessoa não escreveu nada.":["The person did not write anything.","La persona no escribió nada."],
  "Não é problema":["Not a problem","No es un problema"],"É problema":["It is a problem","Es un problema"],
  "Conversa normal":["Normal conversation","Conversación normal"],"Jogo normal":["Normal play","Juego normal"],"Falta de prova":["Not enough evidence","Falta de pruebas"],"Ofensa clara":["Clear insult","Ofensa clara"],"Trapaça clara":["Clear cheating","Trampa clara"],"Outro":["Other","Otro"],
  "Por quê? Um toque já registra.":["Why? One tap records it.","¿Por qué? Un toque ya lo registra."],"Quer acrescentar algo? (opcional)":["Anything to add? (optional)","¿Quieres añadir algo? (opcional)"],
  "Escreva o motivo no campo acima.":["Write the reason in the field above.","Escribe el motivo en el campo de arriba."],
  "Isto só registra a decisão. Ninguém é avisado, suspenso nem perde pontos.":["This only records the decision. Nobody is notified, suspended or loses points.","Esto solo registra la decisión. Nadie recibe aviso, suspensión ni pierde puntos."],
  "Decisão registrada.":["Decision recorded.","Decisión registrada."],"Reabrir":["Reopen","Reabrir"],"Denúncia reaberta.":["Report reopened.","Denuncia reabierta."],"Reaberta para conferir de novo.":["Reopened to check again.","Reabierta para revisarla de nuevo."],
  "Por {name}":["By {name}","Por {name}"],"Decisões anteriores":["Previous decisions","Decisiones anteriores"],"Reaberta":["Reopened","Reabierta"],
  "Conta: {id}":["Account: {id}","Cuenta: {id}"],"Denúncia: {id}":["Report: {id}","Denuncia: {id}"],"Sugestão: {id}":["Suggestion: {id}","Sugerencia: {id}"],
  "Aceitar":["Accept","Aceptar"],"Já existe":["Already exists","Ya existe"],"Não vai dar":["Will not happen","No se podrá"],"Mais opções":["More options","Más opciones"],
  "Só avisar que estamos olhando":["Just say we are looking at it","Solo avisar que lo estamos viendo"],"Marcar como planejada":["Mark as planned","Marcar como planeada"],"Marcar como feita":["Mark as done","Marcar como hecha"],
  "Resposta para quem enviou":["Reply to the person who sent it","Respuesta para quien la envió"],"Enviar resposta":["Send reply","Enviar respuesta"],"Resposta enviada.":["Reply sent.","Respuesta enviada."],
  "Quem enviou vai ler esta resposta. O app não muda sozinho.":["The person who sent it will read this reply. The app does not change by itself.","Quien la envió leerá esta respuesta. La app no cambia sola."],
  "Boa ideia! Vamos fazer. Obrigado por ajudar.":["Good idea! We will do it. Thank you for helping.","¡Buena idea! Lo haremos. Gracias por ayudar."],
  "Isso já existe no app. Obrigado por avisar.":["The app already has this. Thank you for telling us.","Esto ya existe en la app. Gracias por avisar."],
  "Obrigado pela ideia. Por enquanto não vai dar para fazer.":["Thank you for the idea. We cannot do it for now.","Gracias por la idea. Por ahora no podremos hacerlo."],
  "Recebemos e estamos olhando. Obrigado por ajudar.":["We got it and are looking at it. Thank you for helping.","La recibimos y la estamos viendo. Gracias por ayudar."],
  "Está nos planos. Obrigado por ajudar.":["It is in our plans. Thank you for helping.","Está en los planes. Gracias por ayudar."],"Pronto, já está no app. Obrigado por ajudar.":["Done, it is in the app now. Thank you for helping.","Listo, ya está en la app. Gracias por ayudar."],
  "Vamos olhar de novo.":["We will look at it again.","Lo veremos de nuevo."],"Mais votadas":["Most voted","Más votadas"],"Ninguém deixou uma sugestão ir para a Comunidade ainda.":["Nobody has let a suggestion go to the Community yet.","Nadie ha dejado aún que una sugerencia vaya a la Comunidad."],
  "Na Comunidade · {ups} a favor · {downs} contra":["In the Community · {ups} in favor · {downs} against","En la Comunidad · {ups} a favor · {downs} en contra"],
  "Quem enviou deixa mostrar na Comunidade. Leia antes: não pode ter nome, contato nem dado de outra pessoa.":["The author allows it in the Community. Read it first: it cannot have a name, a contact or details of another person.","Quien la envió permite mostrarla en la Comunidad. Léela antes: no puede tener nombre, contacto ni datos de otra persona."],
  "Quem enviou tirou da Comunidade.":["The author took it out of the Community.","Quien la envió la quitó de la Comunidad."],
  "Mostrar na Comunidade":["Show in the Community","Mostrar en la Comunidad"],"Tirar da Comunidade":["Remove from the Community","Quitar de la Comunidad"],
  "Agora ela aparece na Comunidade.":["It now appears in the Community.","Ahora aparece en la Comunidad."],"Ela saiu da Comunidade.":["It left the Community.","Salió de la Comunidad."],
  "{who} mostrou uma sugestão na Comunidade":["{who} showed a suggestion in the Community","{who} mostró una sugerencia en la Comunidad"],"Você mostrou uma sugestão na Comunidade":["You showed a suggestion in the Community","Mostraste una sugerencia en la Comunidad"],
  "{who} tirou uma sugestão da Comunidade":["{who} removed a suggestion from the Community","{who} quitó una sugerencia de la Comunidad"],"Você tirou uma sugestão da Comunidade":["You removed a suggestion from the Community","Quitaste una sugerencia de la Comunidad"],
  "Sugestão reaberta.":["Suggestion reopened.","Sugerencia reabierta."],
  "Nova":["New","Nueva"],"Olhando":["Being reviewed","En revisión"],"Aceita":["Accepted","Aceptada"],"Planejada":["Planned","Planeada"],"Feita":["Done","Hecha"],"Já existia":["Already existed","Ya existía"],"Recusada":["Declined","Rechazada"],
  "Ideia":["Idea","Idea"],"Falha no app":["App problem","Fallo en la app"],"Acessibilidade":["Accessibility","Accesibilidad"],"Aparência":["Look","Apariencia"],"Código":["Code","Código"],"Tradução":["Translation","Traducción"],"Aulas e conteúdo":["Lessons and content","Lecciones y contenido"],"Teste":["Test","Prueba"],
  "Resposta":["Reply","Respuesta"],
  "Adicionar pessoa":["Add a person","Añadir persona"],"Ainda não há ninguém na equipe além do proprietário.":["There is nobody on the team besides the owner yet.","Aún no hay nadie en el equipo además del propietario."],
  "Mudar":["Change","Cambiar"],"Remover":["Remove","Quitar"],"Remover {name}":["Remove {name}","Quitar a {name}"],"Mudar {name}":["Change {name}","Cambiar a {name}"],
  "{name} vai sair da equipe e perder o acesso agora.":["{name} will leave the team and lose access now.","{name} saldrá del equipo y perderá el acceso ahora."],
  "{name} saiu da equipe.":["{name} left the team.","{name} salió del equipo."],"Pronto. {name} já pode entrar na Administração.":["Done. {name} can now open Administration.","Listo. {name} ya puede entrar en Administración."],
  "Pronto. O acesso de {name} mudou.":["Done. Access for {name} changed.","Listo. El acceso de {name} cambió."],
  "Nome de usuário":["Username","Nombre de usuario"],"Procurar":["Search","Buscar"],"Nome de usuário ou código da conta":["Username or account code","Nombre de usuario o código de la cuenta"],"Use só letras, números e sublinhado.":["Use only letters, numbers and underscores.","Usa solo letras, números y guion bajo."],"Procurar jogador":["Find a player","Buscar jugador"],"Procurar outra pessoa":["Find someone else","Buscar a otra persona"],"1 pessoa encontrada.":["1 person found.","1 persona encontrada."],"{n} pessoas encontradas.":["{n} people found.","{n} personas encontradas."],"Ninguém com esse nome.":["Nobody with that name.","Nadie con ese nombre."],
  "Código da conta":["Account code","Código de la cuenta"],
  "Esse código não está completo.":["That code is not complete.","Ese código no está completo."],"Continuar":["Continue","Continuar"],
  "Esta pessoa":["This person","Esta persona"],"O que esta pessoa vai fazer?":["What will this person do?","¿Qué hará esta persona?"],"O que {name} vai fazer?":["What will {name} do?","¿Qué hará {name}?"],"Cuida das denúncias":["Handles reports","Se ocupa de las denuncias"],"Cuida das sugestões e dos relatos":["Handles suggestions and content reports","Se ocupa de las sugerencias y los informes"],
  "Personalizar":["Customise","Personalizar"],"Ler e decidir denúncias":["Read and decide reports","Leer y decidir denuncias"],"Ler e responder sugestões e relatos de conteúdo":["Read and answer suggestions and content reports","Leer y responder sugerencias e informes de contenido"],"Ver o histórico da equipe":["See the team history","Ver el historial del equipo"],
  "Usar esta escolha":["Use this choice","Usar esta opción"],
  "{name} vai poder {list}.":["{name} will be able to {list}.","{name} podrá {list}."],"{name} vai aparecer na equipe, sem acesso ao painel.":["{name} will be listed on the team, without access to the panel.","{name} aparecerá en el equipo, sin acceso al panel."],
  "ler e decidir denúncias":["read and decide reports","leer y decidir denuncias"],"ler e responder sugestões e relatos de conteúdo":["read and answer suggestions and content reports","leer y responder sugerencias e informes de contenido"],"ver o histórico da equipe":["see the team history","ver el historial del equipo"],
  "Pode {list}":["Can {list}","Puede {list}"],"Sem acesso ao painel":["No access to the panel","Sin acceso al panel"],"e":["and","y"],
  "Esta conta já é sua.":["This is your own account.","Esta cuenta ya es tuya."],
  "O servidor tem folga.":["The server has room to spare.","El servidor tiene margen."],"O que foi medido está com folga. Falta medição em parte dos itens.":["What was measured has room to spare. Some items are not measured.","Lo que se midió tiene margen. Falta medir algunos elementos."],
  "{name}: {p}% do limite.":["{name}: {p}% of the limit.","{name}: {p}% del límite."],"Ainda não há medição recente para mostrar.":["There is no recent measurement to show yet.","Aún no hay medición reciente para mostrar."],
  "A medição do servidor ainda não foi ligada":["Server measurement is not turned on yet","La medición del servidor aún no está activada"],
  "O app funciona normalmente. Falta só instalar a medição no servidor para ver o consumo aqui.":["The app works normally. Usage will show here once measurement is installed on the server.","La app funciona con normalidad. Solo falta instalar la medición en el servidor para ver el consumo aquí."],
  "Banco de dados":["Database","Base de datos"],"Tráfego do mês":["Traffic this month","Tráfico del mes"],"Conexões ao mesmo tempo":["Connections at the same time","Conexiones simultáneas"],"Contas":["Accounts","Cuentas"],
  "{used} de {total}":["{used} of {total}","{used} de {total}"],"Medido {when}":["Measured {when}","Medido {when}"],"1 aviso não lido":["1 unread alert","1 aviso sin leer"],"{n} avisos não lidos":["{n} unread alerts","{n} avisos sin leer"],
  "Cópias do histórico":["History copies","Copias del historial"],"Arquivos":["Files","Archivos"],"Tráfego repetido":["Repeated traffic","Tráfico repetido"],"Contas ativas no mês":["Accounts active this month","Cuentas activas en el mes"],"Mensagens ao vivo":["Live messages","Mensajes en vivo"],"Pedidos ao servidor":["Server requests","Solicitudes al servidor"],"E-mails de conta":["Account e-mails","Correos de cuenta"],"Disco":["Disk","Disco"],"Processamento":["Processing","Procesamiento"],"Um item do servidor":["A server item","Un elemento del servidor"],
  "Detalhes do servidor":["Server details","Detalles del servidor"],
  "Nada registrado ainda.":["Nothing recorded yet.","Aún no hay nada registrado."],"Você":["You","Tú"],"Alguém da equipe":["Someone on the team","Alguien del equipo"],"uma pessoa":["a person","una persona"],
  "Registro {id}":["Record {id}","Registro {id}"],"Quem fez: {id}":["Done by: {id}","Quién lo hizo: {id}"],"Sobre: {id}":["About: {id}","Sobre: {id}"],
  "hoje às {time}":["today at {time}","hoy, {time}"],"ontem às {time}":["yesterday at {time}","ayer, {time}"],"{day} às {time}":["{day} at {time}","{day}, {time}"],
  "Você arquivou uma denúncia":["You closed a report","Archivaste una denuncia"],"{who} arquivou uma denúncia":["{who} closed a report","{who} archivó una denuncia"],
  "Você confirmou uma denúncia":["You confirmed a report","Confirmaste una denuncia"],"{who} confirmou uma denúncia":["{who} confirmed a report","{who} confirmó una denuncia"],
  "Você reabriu uma denúncia":["You reopened a report","Reabriste una denuncia"],"{who} reabriu uma denúncia":["{who} reopened a report","{who} reabrió una denuncia"],
  "Você aceitou uma sugestão":["You accepted a suggestion","Aceptaste una sugerencia"],"{who} aceitou uma sugestão":["{who} accepted a suggestion","{who} aceptó una sugerencia"],
  "Você recusou uma sugestão":["You declined a suggestion","Rechazaste una sugerencia"],"{who} recusou uma sugestão":["{who} declined a suggestion","{who} rechazó una sugerencia"],
  "Você respondeu a uma sugestão":["You answered a suggestion","Respondiste a una sugerencia"],"{who} respondeu a uma sugestão":["{who} answered a suggestion","{who} respondió a una sugerencia"],
  "Você colocou {person} na equipe":["You added {person} to the team","Añadiste a {person} al equipo"],"{who} colocou {person} na equipe":["{who} added {person} to the team","{who} añadió a {person} al equipo"],
  "Você tirou {person} da equipe":["You removed {person} from the team","Quitaste a {person} del equipo"],"{who} tirou {person} da equipe":["{who} removed {person} from the team","{who} quitó a {person} del equipo"],
  "Você mudou o acesso de {person}":["You changed access for {person}","Cambiaste el acceso de {person}"],"{who} mudou o acesso de {person}":["{who} changed access for {person}","{who} cambió el acceso de {person}"],
  "Você mudou os limites do servidor":["You changed the server limits","Cambiaste los límites del servidor"],"{who} mudou os limites do servidor":["{who} changed the server limits","{who} cambió los límites del servidor"],
  "Você virou proprietário":["You became the owner","Te convertiste en propietario"],"{who} virou proprietário":["{who} became the owner","{who} pasó a ser propietario"],"A propriedade passou para outra conta":["Ownership moved to another account","La propiedad pasó a otra cuenta"],
  "Você fez uma mudança na administração":["You made an administration change","Hiciste un cambio en la administración"],"{who} fez uma mudança na administração":["{who} made an administration change","{who} hizo un cambio en la administración"]
};
const ADMIN_REPORT_KINDS={abuse:"Ofensa ou abuso",fair_play:"Suspeita de trapaça",other:"Outro motivo"};
const ADMIN_REPORT_STATES={dismissed:"Não é problema",substantiated:"É problema",open:"Reaberta"};
const ADMIN_SUGGESTION_KINDS={idea:"Ideia",bug:"Falha no app",accessibility:"Acessibilidade",interface:"Aparência",code:"Código",translation:"Tradução",content:"Aulas e conteúdo",testing:"Teste"};
const ADMIN_SUGGESTION_STATES={received:"Nova",reviewing:"Olhando",accepted:"Aceita",planned:"Planejada",implemented:"Feita",duplicate:"Já existia",declined:"Recusada"};
const ADMIN_REPLIES={accepted:"Boa ideia! Vamos fazer. Obrigado por ajudar.",duplicate:"Isso já existe no app. Obrigado por avisar.",declined:"Obrigado pela ideia. Por enquanto não vai dar para fazer.",
  reviewing:"Recebemos e estamos olhando. Obrigado por ajudar.",planned:"Está nos planos. Obrigado por ajudar.",implemented:"Pronto, já está no app. Obrigado por ajudar."};
// What each state may become; the server checks the same table. "accepted" from "received" takes two steps there.
const ADMIN_SUGGESTION_MOVES={received:["accepted","duplicate","declined","reviewing"],reviewing:["accepted","duplicate","declined"],accepted:["planned","implemented"],planned:["implemented"],implemented:[],duplicate:[],declined:[]};
const ADMIN_MOVE_LABELS={accepted:"Aceitar",duplicate:"Já existe",declined:"Não vai dar",reviewing:"Só avisar que estamos olhando",planned:"Marcar como planejada",implemented:"Marcar como feita"};
const ADMIN_RESOURCES={history_segments:"Cópias do histórico",storage:"Arquivos",cached_egress:"Tráfego repetido",mau:"Contas ativas no mês",realtime_messages:"Mensagens ao vivo",edge_invocations:"Pedidos ao servidor",auth_email:"E-mails de conta",disk:"Disco",compute:"Processamento"};
const ADMIN_ROLES={owner:"Proprietário",administrator:"Administrador",moderator:"Moderador",contributor:"Colaborador"};
const ADMIN_GRANTS=[["reports.review","Ler e decidir denúncias","ler e decidir denúncias"],["community.review","Ler e responder sugestões e relatos de conteúdo","ler e responder sugestões e relatos de conteúdo"],["audit.read","Ver o histórico da equipe","ver o histórico da equipe"]];

const adminSlot=language=>language.startsWith("en")?0:language.startsWith("es")?1:-1;
const adminWords=language=>(key,values={})=>{
  const slot=adminSlot(language()), phrase=slot<0?key:ADMIN_TEXT[key]?.[slot]??key;
  return phrase.replace(/\{(\w+)\}/g,(match,name)=>Object.hasOwn(values,name)?String(values[name]):match);
};
/* "Confirm it is you": the same in the app, over a task that was interrupted and in the web panel. The six squares are in code-squares.js.
   verify(factor,code) asks the server; explain(error) gives a sentence, or nothing when the code itself was refused. */
function adminCodeForm({t,factors,title,text,verify,explain,done,cancel,alive=()=>true}) {
  const make=(tag,className,words)=>{const item=document.createElement(tag);if(className)item.className=className;if(words)item.textContent=words;return item;};
  const draw=path=>{const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg"),line=document.createElementNS(ns,"path");svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");line.setAttribute("d",path);svg.append(line);return svg;};
  const form=make("form","adm-code"),shield=make("span","adm-shield"),heading=make("h2","",title),why=make("p","adm-code-text",text);
  const choose=document.createElement("select"),squares=codeSquares(t("Código do autenticador"),()=>form.requestSubmit(),()=>{if(form.dataset.state==="wrong")state("");}),{row,code}=squares;
  const hint=make("p","adm-code-note",t("O código troca a cada 30 segundos.")),fail=make("p","adm-code-note adm-error"),submit=make("button","adm-primary",t("Confirmar"));
  const lost=make("button","adm-link",t("Não estou com o autenticador")),help=make("p","adm-code-help",t("O código fica no aplicativo autenticador que você ligou à sua conta. Sem ele, a Administração não abre. Se você trocou de celular ou perdeu o aplicativo, fale com quem cuida do LanceMate."));
  shield.append(draw("M12 3l7.500 3v5.500c0 4.700-3.200 8-7.500 9.500-4.300-1.500-7.500-4.800-7.500-9.500V6zM8.800 12l2.300 2.300 4.200-4.400"));
  factors.forEach((factor,index)=>choose.add(new Option(factor.label||t("Autenticador {n}",{n:index+1}),factor.id)));
  choose.setAttribute("aria-label",t("Autenticador"));choose.hidden=factors.length<2;
  submit.type="submit";fail.setAttribute("role","alert");lost.type="button";help.hidden=true;
  lost.setAttribute("aria-expanded","false");lost.onclick=()=>{help.hidden=!help.hidden;lost.setAttribute("aria-expanded",String(!help.hidden));if(!help.hidden)help.scrollIntoView({block:"nearest"});};
  const state=(value,message="")=>{form.dataset.state=value;fail.textContent=value==="wrong"?message:"";hint.hidden=Boolean(fail.textContent);hint.textContent=t(value==="right"?"Código certo. Abrindo…":"O código troca a cada 30 segundos.");
    const waiting=["checking","right"].includes(value);code.readOnly=submit.disabled=waiting;submit.textContent=t(waiting?"Verificando…":"Confirmar");};
  form.onsubmit=async event=>{
    event.preventDefault();
    if(code.readOnly)return;
    if(!/^\d{6}$/.test(code.value)){code.focus();return;}
    const value=code.value;state("checking");
    try{await verify(choose.value,value);}
    catch(error){
      if(!alive()||error.name==="AbortError")return;
      squares.clear();state("wrong",explain(error)||t("Código errado ou vencido. Tente com o código que aparece agora."));code.focus();return;
    }
    if(!alive())return;
    state("right");done();
  };
  if(cancel){const leave=make("button","adm-code-back");leave.type="button";leave.setAttribute("aria-label",t("Voltar"));leave.append(draw(ADMIN_ICONS.back));leave.onclick=cancel;form.append(leave);}
  form.append(shield,heading,why,choose,row,hint,fail,submit,lost,help);
  state("");
  return Object.assign(form,{start:()=>code.focus()});
}
/* options: language() · user (own account id) · factors:[{id,label}] · confirmed (code already accepted) · rpc(name,body) · elevate(factor,code)
   title(text) · leave() or null · placeBack(button), beside the title · lost(message) · pending(number) · tests:{open(body,status),hint()} or null · capacityWrites · connectSupport() or nothing */
function createAdminPanel(root,options) {
  const t=adminWords(options.language);
  const node=(tag,text,className)=>{const item=document.createElement(tag);if(text!==undefined)item.textContent=text;if(className)item.className=className;return item;};
  const button=(text,action,className)=>{const item=node("button",text,className);item.type="button";item.onclick=action;return item;};
  const icon=name=>{
    const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg"),path=document.createElementNS(ns,"path");
    svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");path.setAttribute("d",ADMIN_ICONS[name]);svg.append(path);return svg;
  };
  const details=(label,...children)=>{const box=node("details",undefined,"adm-details"),body=node("div");body.append(...children);box.append(node("summary",t(label)),body);return box;};
  const group=(className,...children)=>{const box=node("div",undefined,className);box.append(...children);return box;};
  const status=node("p",undefined,"adm-status"),body=node("div",undefined,"adm-body"),backButton=button("",()=>back(),"adm-back");
  status.setAttribute("role","status");
  root.classList.add("adm");root.replaceChildren(status,body);

  let access=null,features=new Set(),community=null,place={area:null,step:null},turn=0,closed=false,asking=null,person=null,notice=null,capacityTimer=null;
  const shared=new Map(); // what the authors let others see: id -> row of lance_admin_community
  const names=new Map(),lists={reports:null,contributions:null,staff:null,audit:null},home=new Map();
  const say=text=>{status.replaceChildren();notice=null;if(text)status.textContent=text;};
  const announce=(text,label,action)=>{status.replaceChildren(node("span",text));notice=text;if(action)status.append(button(t(label),action));};
  const alive=mark=>!closed&&mark===turn;
  const rpc=(name,args={})=>{if(closed)throw stopped();return options.rpc(name,args);};
  const stopped=()=>Object.assign(new Error("stopped"),{stopped:true});
  const refused=error=>error.code==="42501"||error.status===403;
  const missing=error=>error.code==="PGRST202"||error.status===404&&error.code!=="P0404";
  const offline=error=>error instanceof TypeError||["TimeoutError","NetworkError"].includes(error.name)||!error.status&&!error.code;
  const explain=error=>t(error.status===401?"Sua sessão terminou. Entre de novo na sua conta.":refused(error)?"Sua conta não tem mais acesso a esta área.":
    missing(error)?"Esta parte ainda não foi ligada no servidor.":error.code==="P0404"?"Este item não existe mais. A lista foi atualizada.":error.code==="P0409"?"Outra pessoa mexeu neste item antes. A lista foi atualizada.":
    error.code==="P0422"?(place.area==="reports"?"Esta denúncia é contra a sua conta. Outra pessoa da equipe precisa decidir.":"Esta sugestão é sua. Outra pessoa da equipe precisa responder."):error.code==="23503"?"Conta não encontrada.":error.code==="P0451"?"Há palavrão no texto. A sugestão não pode aparecer na Comunidade.":
    error.status===429?"Muitas tentativas. Espere um pouco e tente de novo.":offline(error)?"Sem internet. Tente de novo quando a conexão voltar.":"Não deu certo. Tente de novo.");

  // ---- What people wrote: it always arrives, and a bad word comes covered until someone asks to see it (proposal 054)
  const rude=new Map();let asking054=null; // text -> the pieces to cover
  function written(tag,text,className,before="") {
    const item=node(tag,undefined,className);
    const paint=()=>{
      const bad=rude.get(text)??[];
      if(!bad.length){item.textContent=before+text;return;}
      const words=node("span"),look=button("",()=>{open=!open;draw();},"adm-look");let open=false;
      const draw=()=>{words.textContent=before+(open?text:text.split(/(\s+)/).map(piece=>bad.includes(piece)?"•••":piece).join(""));look.textContent=t(open?"Esconder o texto":"Mostrar o texto");look.setAttribute("aria-pressed",String(open));};
      draw();item.replaceChildren(words," ",look);
    };
    if(!text||features.has("no-rude")||rude.has(text))paint();
    else{item.textContent=before+"…";(asking054??=ask054()).push({text,paint});}
    return item;
  }
  // One question for everything that was drawn together.
  function ask054() {
    const all=[];
    void Promise.resolve().then(async()=>{
      asking054=null;
      const texts=[...new Set(all.map(one=>one.text))],size=text=>new TextEncoder().encode(JSON.stringify(text)).length;
      while(texts.length){
        const some=[];let total=0;
        while(texts.length&&some.length<100&&(!some.length||total+size(texts[0])<24000)){total+=size(texts[0]);some.push(texts.shift());}
        try{
          if(features.has("no-rude"))break;
          const found=await rpc("rude",{texts:some.map(text=>text.slice(0,4000))});
          some.forEach((text,at)=>rude.set(text,found.find(row=>row.place===at+1)?.bad??[]));
        }catch(error){if(missing(error))features.add("no-rude");} // without the answer the text is still shown: a report is never lost
      }
      for(const one of all)one.paint();
    });
    return all;
  }
  async function showRudeNames(box,mark) {
    try{const found=await rpc("rude_names");if(alive(mark)&&Array.isArray(found)&&found.length){box.replaceChildren(details("Nomes com palavrão",node("p",t("São de antes do filtro. Nada muda sozinho: você decide."),"adm-muted"),...found.map(row=>node("p",row.username,"adm-quote"))));box.hidden=false;}}catch(_){/* a server without the filter, or no access to reports: nothing to point at */}
  }

  // ---- Dates, names and lists
  function when(value) {
    const date=new Date(value),language=options.language();
    if(!value||!Number.isFinite(date.getTime()))return "";
    const time=date.toLocaleTimeString(language,{hour:"2-digit",minute:"2-digit"}),day=new Date(date).setHours(0,0,0,0),today=new Date().setHours(0,0,0,0),far=Math.round((today-day)/86400000);
    if(far===0)return t("hoje às {time}",{time});
    if(far===1)return t("ontem às {time}",{time});
    return t("{day} às {time}",{day:date.toLocaleDateString(language,{day:"numeric",month:"long",...(date.getFullYear()!==new Date().getFullYear()&&{year:"numeric"})}),time});
  }
  const nameOf=(id,known)=>known||names.get(id)||t("Conta sem nome disponível");
  const together=list=>list.length<2?list.join(""):list.slice(0,-1).join(", ")+" "+t("e")+" "+list.at(-1);
  const canDo=grants=>together(ADMIN_GRANTS.filter(([id])=>grants.includes(id)).map(([,,phrase])=>t(phrase)));
  async function learnNames(ids) {
    const unknown=[...new Set(ids)].filter(id=>ADMIN_ID.test(id??"")&&!names.has(id));
    if(!features.has("names")||!unknown.length)return;
    try{for(let from=0;from<unknown.length;from+=50)for(const row of await rpc("names",{ids:unknown.slice(from,from+50)}))if(row.username)names.set(row.user_id,row.username);}catch(error){if(error.stopped)throw error;}
  }
  // One server list read page by page. "last" is the cursor even when a row leaves the screen.
  function pages(size,key,load) {
    const list={rows:[],end:false,last:null,at:0,busy:null};
    list.more=()=>list.end?Promise.resolve():list.busy??=(async()=>{
      const page=await load(list.last);
      if(!Array.isArray(page))throw new Error("list");
      const seen=new Set(list.rows.map(row=>row[key]));
      list.rows.push(...page.filter(row=>!seen.has(row[key])));list.last=page.at(-1)??list.last;list.end=page.length<size;list.at=Date.now();
    })().finally(()=>{list.busy=null;});
    return list;
  }
  const LISTS={
    reports() {
      const load=async(name,args)=>{const rows=await rpc(name,args);if(Array.isArray(rows))await learnNames(rows.filter(row=>!row.reported_name).map(row=>row.reported));return rows;};
      if(!features.has("queue")){const all=pages(50,"case_id",last=>load("reports",{before_case:last?.case_id}));return {waiting:[all],done:[all]};}
      const part=resolved=>pages(50,"case_id",last=>load("report_queue",{resolved,before_case:last?.case_id}));
      return {waiting:[part(false)],done:[part(true)]};
    },
    contributions() {
      const part=state=>pages(25,"id",last=>rpc("contributions",{queue_state:state,before_id:last?.id}));
      return {waiting:["received","reviewing"].map(part),done:["accepted","planned","implemented","duplicate","declined"].map(part)};
    },
    staff() {return {all:[pages(50,"user_id",async last=>{const rows=await rpc("staff",{after_user:last?.user_id});if(Array.isArray(rows))await learnNames(rows.map(row=>row.user_id));return rows;})]};},
    audit() {return {all:[pages(50,"id",async last=>{const rows=await rpc("audit",{before_id:last?.id});if(Array.isArray(rows))await learnNames(rows.flatMap(row=>[row.actor,...(row.action.startsWith("staff.")?[row.subject]:[])]));return rows;})]};}
  };
  // The totals of the Community (proposal 052). A server without it is asked once and leaves the screen as it was.
  async function readShared(again=false) {
    if(community===false||community&&!again&&Date.now()-community<60000)return;
    try{const found=await rpc("community");shared.clear();for(const row of found)shared.set(row.id,{...row,ups:Number(row.ups)||0,downs:Number(row.downs)||0});community=Date.now();}
    catch(error){if(missing(error))community=false;else throw error;}
  }
  const waitingRow={reports:row=>row.decision==="open",contributions:row=>["received","reviewing"].includes(row.state)};
  const moment=row=>new Date(row.submitted_at??row.created_at??0).getTime();
  function rows(kind,tab="all") {
    const found=lists[kind][tab].flatMap(list=>list.rows);
    return tab==="all"?found:found.filter(row=>waitingRow[kind](row)===(tab==="waiting")).sort((a,b)=>moment(b)-moment(a));
  }
  const ended=(kind,tab="all")=>lists[kind][tab].every(list=>list.end);
  // Reads until the screen has something to show. A long list never loads whole by itself.
  async function fill(kind,tab="all",more=0) {
    lists[kind]??=LISTS[kind]();
    const own=lists[kind],before=rows(kind,tab).length;
    for(let round=0;round<4&&!ended(kind,tab);round++){
      if(own[tab].every(list=>list.at)&&rows(kind,tab).length>=(more?before+more:10))break;
      await Promise.all(own[tab].filter(list=>!list.end).map(list=>list.more()));
      if(lists[kind]!==own)throw stopped();
    }
  }
  const stale=kind=>!lists[kind]||Date.now()-Math.min(...Object.values(lists[kind]).flat().map(list=>list.at||Infinity))>60000;

  // ---- Authenticator code
  const codeForm=(title,text,done,cancel)=>adminCodeForm({t,factors:options.factors,title,text,done,cancel,verify:options.elevate,alive:()=>!closed,
    explain:error=>error.status===429||error.status===401&&error.code!=="mfa_verification_failed"||offline(error)&&error.name!=="Error"?explain(error):""});
  // Over the current screen, so nothing already written is lost.
  function askCode(title,text) {
    return asking??=new Promise(resolve=>{
      const dialog=node("dialog",undefined,"adm adm-dialog"),finish=answer=>{dialog.close();dialog.remove();resolve(answer);};
      const form=codeForm(title,text,()=>finish(true),()=>finish(false));
      dialog.classList.add("adm-ask");form.querySelector("h2").id="admDialogTitle";dialog.setAttribute("aria-labelledby","admDialogTitle");
      dialog.addEventListener("cancel",event=>{event.preventDefault();finish(false);});
      dialog.append(form);root.append(dialog);dialog.showModal();form.start();
    }).finally(()=>{asking=null;});
  }
  // An old code and a lost permission come back as the same refusal: ask for the code once, repeat once.
  async function guard(run,{fresh=null}={}) {
    if(fresh&&!await askCode(fresh.title,fresh.text))throw stopped();
    try{return await run();}
    catch(error){
      if(!refused(error)||error.status===401||closed)throw error;
      if(!fresh){
        if(!await askCode(t("Confirme que é você"),t("Por segurança, confirme de novo. O que você escreveu continua aqui.")))throw stopped();
        try{return await run();}catch(again){if(!refused(again))throw again;}
      }
      await recheck();throw stopped();
    }
  }
  async function readAccess() {
    const [row]=await rpc("access");
    if(!Object.hasOwn(ADMIN_ROLES,row?.member_role)||!Array.isArray(row.permissions))throw Object.assign(new Error(),{status:403});
    access=row;
  }
  async function recheck() {
    try{await readAccess();}
    catch(error){if(refused(error)||error.status===401)return end(t(error.status===401?"Sua sessão terminou. Entre de novo na sua conta.":"Sua conta não tem acesso à administração."));throw error;}
    lists.reports=lists.contributions=lists.staff=lists.audit=null;home.clear();go(null);say(t("Sua conta não tem mais acesso a esta área."));
  }
  const may=area=>{const need=ADMIN_AREAS.find(([id])=>id===area)?.[2];return Boolean(access)&&(need==="owner"?access.member_role==="owner":need==="tests"?Boolean(options.tests)&&["owner","administrator"].includes(access.member_role):access.permissions.includes(need));};

  // ---- Screens
  const titles={add:"Adicionar pessoa",find:"Procurar jogador",details:"Detalhes do servidor"};
  function go(area,step=null,{focus=true}={}) {
    if(closed)return;
    if(area&&!may(area)){area=null;step=null;}
    turn++;place={area,step};clearInterval(capacityTimer);say("");body.replaceChildren();body.className="adm-body";
    options.title(t(step?titles[step]:area?ADMIN_AREAS.find(([id])=>id===area)[1]:"Administração"),focus,place);
    placeBack(!area&&!options.leave);
    void ({reports:step==="find"?playerScreen:()=>queueScreen("reports","waiting"),contributions:()=>queueScreen("contributions","waiting"),content:()=>contentScreen("new"),faults:()=>faultScreen("new"),staff:step==="add"?addScreen:staffScreen,capacity:step==="details"?capacityDetails:capacityScreen,support:step==="find"?mark=>supportScreen(mark,true):supportScreen,
      tests:()=>options.tests.open(body,status),audit:auditScreen}[area]??homeScreen)(turn);
  }
  // The app has its own place for this button: the round arrow beside the title.
  function placeBack(hidden) {
    backButton.replaceChildren(icon("back"),node("span",t("Voltar")));backButton.hidden=hidden;
    options.placeBack?.(backButton);
  }
  function back() {
    if(asking)return true;
    if(place.step)go(place.area);
    else if(place.area)go(null);
    else if(options.leave)options.leave();
    else return false;
    return true;
  }
  function end(message) {if(closed)return;close();options.lost(message);}
  function close() {
    closed=true;turn++;clearInterval(capacityTimer);backButton.remove();root.classList.remove("adm");root.replaceChildren();
    for(const key of Object.keys(lists))lists[key]=null;
    names.clear();home.clear();person=null;access=null;
  }
  function failure(box,error,retry) {
    if(error.stopped||closed||error.name==="AbortError")return;
    if(error.status===401)return end(t("Sua sessão terminou. Entre de novo na sua conta."));
    const text=node("p",explain(error));text.setAttribute("role","alert");
    box.replaceChildren(group("adm-card adm-failed",text,button(t("Tentar de novo"),retry)));
  }
  // Reading an area: loads, and only this area shows an error.
  async function show(mark,box,load,render) {
    box.replaceChildren(node("p",t("Carregando…"),"adm-muted"));
    try{await guard(load);if(alive(mark)){box.replaceChildren();render();}}
    catch(error){if(alive(mark))failure(box,error,()=>show(mark,box,load,render));}
  }

  // ---- Home
  const HOME={
    async reports(){if(features.has("pending"))return {count:home.pending.reports};await fill("reports","waiting");while(!ended("reports","waiting")&&lists.reports.waiting[0].rows.length<200)await lists.reports.waiting[0].more();return {count:rows("reports","waiting").length,more:!ended("reports","waiting")};},
    async contributions(){if(features.has("pending"))return {count:home.pending.contributions};await fill("contributions","waiting");return {count:rows("contributions","waiting").length,more:!ended("contributions","waiting")};},
    async content(){try{return {count:Number(await rpc("content_waiting"))||0};}catch(error){if(missing(error))return {line:t("Ainda não ligado")};throw error;}},
    async faults(){try{return {count:Number(await rpc("faults_waiting"))||0};}catch(error){if(missing(error))return {line:t("Ainda não ligado")};throw error;}},
    async staff(){await fill("staff");const count=rows("staff").length;return {line:count?count===1?t("1 pessoa"):t("{n} pessoas",{n:count}):t("Só você, por enquanto")};},
    async capacity(){try{const data=await rpc("capacity"),state=capacityState(data);return {line:t(state.word),alarm:state.level>=3,unread:data.unread>0};}catch(error){if(missing(error))return {line:t("Medição ainda não ligada")};throw error;}},
    async support(){try{const [{raised},{requests}]=await Promise.all([rpc("support"),rpc("sponsors")]),line=t("{money} este mês",{money:reais(raised)});return {raised,seals:requests.length,line:requests.length?line+" · "+t(requests.length===1?"1 pedido de selo":"{n} pedidos de selo",{n:requests.length}):line};}catch(error){if(missing(error))return {line:t("Ainda não ligado")};throw error;}},
    async tests(){return {line:t(await options.tests.hint()?"O app foi atualizado. Vale um teste rápido.":"Confira se tudo funciona neste aparelho")};},
    async audit(){return {line:t("O que a equipe fez")};}
  };
  async function readPending() {
    try{const answer=await rpc("pending");home.pending=answer;features=new Set(["pending",...(Array.isArray(answer.features)?answer.features:[])]);}
    catch(error){if(!missing(error)&&!refused(error))throw error;features=new Set();}
  }
  async function homeScreen(mark) {
    const phrase=node("h2",t("Conferindo…"),"adm-headline"),list=group("adm-list"),role=node("p",t(ADMIN_ROLES[access.member_role]),"adm-muted"),result=new Map();
    phrase.setAttribute("aria-live","polite");body.append(phrase,role,list);
    if(options.widget)body.append(node("p",t("Estes números ficam na tela inicial do aparelho por 24 horas depois do código. Para pôr lá: segure um espaço vazio, toque em Widgets, procure LanceMate e escolha Administração."),"adm-muted"));
    const areas=ADMIN_AREAS.filter(([id])=>may(id));
    const lines=new Map(areas.map(([id,label])=>{
      const row=button(undefined,()=>go(id),"adm-row"),text=node("span",undefined,"adm-rowtext"),line=node("span",t("Conferindo…")),count=node("span",undefined,"adm-count"),mark=node("span",undefined,"adm-icon");
      count.hidden=true;mark.append(icon(id));text.append(node("strong",t(label)),line);row.dataset.area=id;row.append(mark,text,count,icon("go"));list.append(row);
      return [id,{line,count,row}];
    }));
    const total=()=>{
      if(result.size<areas.length)return;
      const done=[...result.values()],waiting=done.reduce((sum,item)=>sum+(item.count||0)+(item.alarm||item.unread?1:0),0);
      phrase.textContent=waiting?waiting===1?t("1 coisa espera por você"):t("{n} coisas esperam por você",{n:waiting}):done.some(item=>item.error)?t("Não deu para conferir tudo"):t("Tudo em dia");
      options.numbers?.({content:result.get("content")?.count,ideas:result.get("contributions")?.count,seals:result.get("support")?.seals,money:result.get("support")?.raised});
      if(!done.some(item=>item.error))options.pending?.(done.reduce((sum,item)=>sum+(item.count||0)+(item.unread?1:0),0));
    };
    const check=async id=>{
      const {line,count,row}=lines.get(id);row.nextElementSibling?.matches(".adm-retry")&&row.nextElementSibling.remove();
      line.textContent=t("Conferindo…");result.delete(id);
      try{
        const answer=await HOME[id]();
        if(!alive(mark))return;
        result.set(id,answer);
        line.textContent=answer.line??(answer.count?answer.count===1&&!answer.more?t("1 esperando resposta"):t("{n} esperando resposta",{n:answer.count+(answer.more?"+":"")}):t("Nenhuma esperando"));
        count.hidden=!(answer.count||answer.alarm);count.textContent=answer.alarm?"!":answer.count?answer.count+(answer.more?"+":""):"";count.setAttribute("aria-hidden","true");
      }catch(error){
        if(!alive(mark)||error.stopped)return;
        if(error.status===401)return end(t("Sua sessão terminou. Entre de novo na sua conta."));
        result.set(id,{error:true});line.textContent=t("Não carregou")+". "+explain(error);
        const again=button(t("Tentar de novo"),()=>check(id),"adm-retry");again.setAttribute("aria-label",t("Tentar de novo")+": "+t(ADMIN_AREAS.find(([key])=>key===id)[1]));row.after(again);
      }
      total();
    };
    for(const kind of ["reports","contributions","staff","audit"])if(lists[kind]&&stale(kind))lists[kind]=null;
    try{await readPending();}catch(error){if(alive(mark)&&error.status===401)return end(t("Sua sessão terminou. Entre de novo na sua conta."));features=new Set();}
    if(alive(mark))await Promise.all(areas.map(([id])=>check(id)));
  }

  // ---- Reports and suggestions: the same queue, one waiting and one finished tab
  const KIND={
    reports:{key:"case_id",done:"Resolvidas",empty:{waiting:"Nenhuma denúncia esperando.",done:"Nenhuma denúncia resolvida ainda."},card:reportCard},
    contributions:{key:"id",done:"Respondidas",empty:{waiting:"Nenhuma sugestão esperando.",done:"Nenhuma sugestão respondida ainda."},card:suggestionCard}
  };
  function queueTabs(kind,tab) {
    const tabs=group("adm-tabs"),list=[["waiting","Esperando"],["done",KIND[kind].done],...(kind==="contributions"&&community?[["community","Mais votadas"]]:[])];
    tabs.setAttribute("role","group");
    for(const [id,label] of list){const item=button(t(label),()=>{say("");if(id==="community")communityScreen();else queueScreen(kind,id);});item.setAttribute("aria-pressed",String(id===tab));item.dataset.tab=id;tabs.append(item);}
    return tabs;
  }
  function queueScreen(kind,tab,mark=turn) {
    if(tab==="community")return communityScreen(mark);
    const spec=KIND[kind],box=group("adm-cards");let tabs=queueTabs(kind,tab);
    if(lists[kind]&&stale(kind)&&!notice)lists[kind]=null;
    const seek=kind==="reports"?button(t("Procurar jogador"),()=>go("reports","find")):null;if(seek)seek.hidden=!features.has("measures")||!features.has("find");
    const replies=group("adm-cards"),named=group("adm-cards");replies.hidden=named.hidden=true;
    body.replaceChildren(tabs,...(seek?[seek]:[]),replies,named,box);body.dataset.tab=tab;
    if(kind==="reports"&&tab==="waiting")void showRudeNames(named,mark);
    if(kind==="reports"&&tab==="waiting"&&features.has("replies"))void showReplies(replies,mark);
    const paint=()=>{
      const shown=rows(kind,tab);
      box.replaceChildren(...shown.map(row=>spec.card(row,mark)));
      if(!shown.length&&ended(kind,tab))box.append(node("p",t(spec.empty[tab]),"adm-empty"));
      if(!ended(kind,tab)){
        const more=button(t("Mostrar mais"),async()=>{more.disabled=true;const at=shown.length;try{await guard(()=>fill(kind,tab,1));if(alive(mark)&&body.contains(box)){paint();box.querySelectorAll(".adm-card h2")[at]?.focus();}}catch(error){if(alive(mark)&&!error.stopped){more.disabled=false;say(explain(error));}}});
        box.append(more);
      }
    };
    KIND[kind].paint=paint;
    return show(mark,box,async()=>{if(kind==="reports"){await learnMeasures();if(alive(mark))seek.hidden=!features.has("measures")||!features.has("find");}else{const totals=readShared().catch(()=>{});await fill(kind,tab);await totals;if(alive(mark)&&tabs.isConnected){const fresh=queueTabs(kind,tab);if(fresh.childElementCount!==tabs.childElementCount){const held=tabs.contains(document.activeElement);tabs.replaceWith(fresh);tabs=fresh;if(held)tabs.querySelector('[aria-pressed="true"]').focus();}}}await fill(kind,tab);},paint);
  }
  // The most supported first, and before them the ones that wait to be read.
  function communityScreen(mark=turn) {
    const tabs=queueTabs("contributions","community"),box=group("adm-cards");
    body.replaceChildren(tabs,box);body.dataset.tab="community";
    const paint=()=>{
      const waits=row=>row.shared&&!row.shown,list=[...shared.values()].sort((a,b)=>waits(b)-waits(a)||(b.ups-b.downs)-(a.ups-a.downs));
      box.replaceChildren(...list.map(row=>suggestionCard(row,mark)));
      if(!list.length)box.append(node("p",t("Ninguém deixou uma sugestão ir para a Comunidade ainda."),"adm-empty"));
    };
    KIND.contributions.paint=paint;
    return show(mark,box,()=>readShared(true),paint);
  }
  const redraw=kind=>{if(place.area===kind&&!closed)KIND[kind].paint();};
  function focusable(item) {item.tabIndex=-1;return item;}
  const heading=text=>focusable(node("h2",text));
  // A stale card reloads the list; anything else keeps the card open, with the text untouched.
  function decideFailed(kind,error,fail,mark) {
    if(error.stopped||!alive(mark))return;
    if(error.status===401)return end(explain(error));
    if(["P0404","P0409"].includes(error.code)){lists[kind]=null;void queueScreen(kind,body.dataset.tab||"waiting");announce(explain(error));return;}
    fail.textContent=explain(error);
  }
  async function write(card,fail,kind,mark,run,after) {
    if(card.dataset.busy)return;
    card.dataset.busy="1";fail.textContent="";say("");
    const controls=[...card.querySelectorAll("button,textarea")].filter(item=>!item.disabled);controls.forEach(item=>{item.disabled=true;});
    const index=[...body.querySelectorAll(".adm-card")].indexOf(card);
    try{await guard(run);if(!alive(mark))return;after();redraw(kind);const cards=body.querySelectorAll(".adm-card h2");(cards[Math.min(index,cards.length-1)]??body.querySelector(".adm-tabs button"))?.focus({preventScroll:cards.length<1});}
    catch(error){decideFailed(kind,error,fail,mark);}
    finally{delete card.dataset.busy;controls.forEach(item=>{item.disabled=false;});}
  }
  // One action inside a card that stays where it is.
  async function perform(mark,holder,fail,run,after,words=explain) {
    if(holder.dataset.busy)return;
    holder.dataset.busy="1";fail.textContent="";say("");
    const controls=[...holder.querySelectorAll("button,textarea")].filter(item=>!item.disabled);controls.forEach(item=>{item.disabled=true;});
    try{await guard(run);lists.audit=null;if(alive(mark))after();}
    catch(error){if(!alive(mark)||error.stopped)return;if(error.status===401)return end(explain(error));fail.textContent=words(error);}
    finally{delete holder.dataset.busy;controls.forEach(item=>{item.disabled=false;});}
  }
  async function decideReport(row,resolution,explanation) {
    const revision=await rpc("review_report",{target_case:row.case_id,expected_revision:row.revision,resolution,explanation});
    Object.assign(row,{revision:Number.isInteger(revision)?revision:row.revision+1,decision:resolution,rationale:explanation,decided_at:new Date().toISOString(),decided_by:options.user,decided_by_name:null});
    move("reports",row,resolution==="open"?"waiting":"done");
  }
  // Separate server lists (waiting, resolved) need the row in the right one.
  function move(kind,row,tab) {
    const own=lists[kind],key=KIND[kind].key,target=own[tab][0];
    for(const list of [...own.waiting,...own.done])if(own.waiting[0]!==own.done[0])list.rows=list.rows.filter(item=>item[key]!==row[key]);
    if(!target.rows.includes(row))target.rows.unshift(row);
  }
  function reopenReport(row,mark) {
    return ()=>{const card=body.querySelector(".adm-tabs");const fail=node("p");void write(card,fail,"reports",mark,()=>decideReport(row,"open",t("Reaberta para conferir de novo.")),()=>announce(t("Denúncia reaberta."))).then(()=>{if(fail.textContent)announce(fail.textContent);});};
  }
  function reportCard(row,mark) {
    const card=node("article",undefined,"adm-card"),fail=node("p",undefined,"adm-error"),open=row.decision==="open",actions=group("adm-actions"),choice=group("adm-choice");
    fail.setAttribute("role","alert");choice.hidden=true;card.dataset.id=row.case_id;
    card.append(heading(t(ADMIN_REPORT_KINDS[row.category]??"Outro motivo")),node("p",[row.reported_name||names.get(row.reported)?t("Contra {name}",{name:nameOf(row.reported,row.reported_name)}):nameOf(row.reported),when(row.created_at)].filter(Boolean).join(" · "),"adm-muted"),
      row.note?written("p",row.note,"adm-quote"):node("p",t("A pessoa não escreveu nada."),"adm-muted"));
    if(!open)card.append(node("p",t(ADMIN_REPORT_STATES[row.decision]??"Outro motivo"),"adm-answer"),node("p",[row.rationale,when(row.decided_at),row.decided_by||row.decided_by_name?t("Por {name}",{name:row.decided_by===options.user?t("Você"):nameOf(row.decided_by,row.decided_by_name)}):""].filter(Boolean).join(" · "),"adm-muted"));
    const choose=resolution=>{
      const label=node("label",t("Quer acrescentar algo? (opcional)")),text=node("textarea");text.maxLength=440;text.rows=2;label.append(text);
      const abuse=row.category!=="fair_play",reasons=resolution==="dismissed"?[abuse?"Conversa normal":"Jogo normal","Falta de prova","Outro"]:[abuse?"Ofensa clara":"Trapaça clara","Outro"];
      const chips=group("adm-chips",...reasons.map(reason=>button(t(reason),()=>{
        const extra=text.value.trim();
        if(reason==="Outro"&&!extra){fail.textContent=t("Escreva o motivo no campo acima.");text.focus();return;}
        void write(card,fail,"reports",mark,()=>decideReport(row,resolution,reason==="Outro"?extra:t(reason)+(extra?". "+extra:"")),()=>announce(t(resolution==="substantiated"&&features.has("measures")?"Decisão registrada. Para avisar ou suspender, abra Resolvidas.":"Decisão registrada."),"Reabrir",reopenReport(row,mark)));
      })));
      const question=node("h3",t(ADMIN_REPORT_STATES[resolution]));question.tabIndex=-1;
      choice.replaceChildren(question,label,node("p",t("Por quê? Um toque já registra.")),chips,fail,node("p",t("Isto só registra a decisão. Ninguém é avisado, suspenso nem perde pontos."),"adm-muted"),
        button(t("Voltar"),()=>{choice.hidden=true;actions.hidden=false;fail.textContent="";actions.querySelector("button").focus();}));
      choice.hidden=false;actions.hidden=true;question.focus({preventScroll:true});choice.scrollIntoView({block:"nearest"});
    };
    if(open)actions.append(...[["dismissed","Não é problema"],["substantiated","É problema"]].map(([id,label])=>{const item=button(t(label),()=>choose(id));item.dataset.answer=id;return item;}));
    else actions.append(button(t("Reabrir"),()=>void write(card,fail,"reports",mark,()=>decideReport(row,"open",t("Reaberta para conferir de novo.")),()=>announce(t("Denúncia reaberta.")))));
    const more=details("Ver detalhes",node("p",t("Conta: {id}",{id:row.reported})),node("p",t("Denúncia: {id}",{id:row.case_id})));
    if(row.revision>0)more.addEventListener("toggle",()=>{if(more.open&&!more.dataset.read){more.dataset.read="1";void earlier(row,more.lastElementChild,mark);}});
    card.append(actions,choice,...(open?[]:[fail]),...(row.decision==="substantiated"&&features.has("measures")?[measuresOf(row,mark)]:[]),more);return card;
  }
  // Proposal 029. Asking about the own account answers an empty list, or that the server does not have it yet.
  async function learnMeasures() {
    if(features.has("measures")||features.has("no-measures"))return;
    try{await rpc("measures",{person:options.user});features.add("measures");}
    catch(error){if(missing(error))features.add("no-measures");else if(error.stopped||error.status===401)throw error;}
  }
  // What someone answered to a warning or suspension waits here until the team reads it (proposal 038).
  async function showReplies(box,mark) {
    const paint=found=>{box.replaceChildren(...found.map(row=>replyCard(row,mark,()=>paint(found.filter(item=>item!==row)))));box.hidden=!found.length;};
    try{const found=await guard(()=>rpc("measure_replies"));if(alive(mark)&&Array.isArray(found))paint(found);}
    catch(error){if(alive(mark)&&!error.stopped){box.hidden=false;failure(box,error,()=>void showReplies(box,mark));}}
  }
  function replyCard(row,mark,gone) {
    const card=node("article",undefined,"adm-card"),fail=node("p",undefined,"adm-error"),name=nameOf(row.person,row.username);fail.setAttribute("role","alert");card.dataset.reply=row.id;
    card.append(heading(t("{name} respondeu",{name})),node("p",[t(row.kind==="suspension"?"Suspensão":"Aviso"),when(row.replied_at)].filter(Boolean).join(" · "),"adm-muted"),node("p",t("A equipe escreveu")+": "+row.reason),written("p",row.reply,"adm-quote"),fail,
      group("adm-actions",button(t("Marcar como lida"),()=>void perform(mark,card,fail,()=>rpc("reply_seen",{measure:row.id}),()=>{gone();announce(t("Resposta lida."));(body.querySelector(".adm-card h2")??body.querySelector(".adm-tabs button")).focus();}),"adm-primary")),
      measuresOf({reported:row.person,reported_name:row.username,case_id:null},mark));
    return card;
  }
  function measuresOf(row,mark) {
    const box=details("Avisar ou suspender"),inside=box.lastElementChild,name=nameOf(row.reported,row.reported_name);box.dataset.measures="1";
    const blocked=text=>error=>error.code==="P0422"?t(text):explain(error);
    const past=item=>{
      const holder=group("adm-report"),fail=node("p",undefined,"adm-error"),suspension=item.kind==="suspension",over=suspension&&new Date(item.ends_at)<=new Date();fail.setAttribute("role","alert");
      holder.append(node("h3",suspension?over?t("Suspensão que terminou"):t("Suspensão até {day}",{day:new Date(item.ends_at).toLocaleDateString(options.language())}):t("Aviso")),node("p",item.reason,"adm-quote"),node("p",when(item.created_at),"adm-muted"));
      if(item.reply)holder.append(node("p",t("Resposta da pessoa")+": "+item.reply,"adm-answer"));
      if(item.lifted_at)holder.append(node("p",t("Retirado")+" · "+when(item.lifted_at)+" · "+item.lift_reason,"adm-answer"));
      else if(!over){
        const open=button(t("Desfazer"),()=>{open.hidden=true;form.hidden=false;why.focus();}),form=group("adm-choice"),label=node("label",t("Por que desfazer? A pessoa vai ler.")),why=node("textarea");form.hidden=true;why.maxLength=500;why.rows=2;label.append(why);
        form.append(label,fail,group("adm-actions",button(t("Confirmar"),()=>{
          const text=why.value.trim();if(!text){fail.textContent=t("Escreva o motivo no campo acima.");why.focus();return;}
          void perform(mark,holder,fail,()=>rpc("lift",{measure:item.id,why:text}),()=>{void load().then(()=>announce(t(suspension?"Suspensão retirada. A pessoa já pode jogar online.":"Aviso retirado.")));},blocked("Outra pessoa da equipe precisa desfazer."));
        },"adm-primary"),button(t("Voltar"),()=>{form.hidden=true;open.hidden=false;open.focus();})));holder.append(open,form);
      }
      return holder;
    };
    const fresh=()=>{
      const holder=group("adm-choice"),label=node("label",t("O que a pessoa vai ler")),text=node("textarea"),fail=node("p",undefined,"adm-error"),effect=node("p",undefined,"adm-muted"),chips=group("adm-chips");let days=null;
      text.maxLength=500;text.rows=4;label.append(text);fail.setAttribute("role","alert");
      text.value=t({abuse:"Você ofendeu outra pessoa durante uma partida online. Trate bem quem joga com você.",fair_play:"Recebemos uma denúncia sobre as suas partidas online e ela foi confirmada. Jogue sem ajuda de programa ou de outra pessoa."}[row.category]??(row.case_id?"Recebemos uma denúncia sobre você nas partidas online e ela foi confirmada.":""));
      const send=button("",()=>{
        const why=text.value.trim();if(!why){fail.textContent=t("Escreva o motivo no campo acima.");text.focus();return;}
        void perform(mark,holder,fail,()=>rpc("measure",{person:row.reported,days,why,report:row.case_id}),()=>{const done=t(days?"Pessoa suspensa das partidas online.":"Aviso enviado.");void load().then(()=>announce(done));},blocked("Você não pode fazer isto com esta conta."));
      },"adm-primary");
      const pick=value=>{days=value;for(const chip of chips.children)chip.setAttribute("aria-pressed",String(chip.dataset.days===String(value)));send.textContent=t(value?"Suspender":"Enviar aviso");
        effect.textContent=t(value?"A pessoa não começa partida online nova até o prazo acabar. Quem está jogando termina a partida. Estudar, jogar no aparelho e a conta continuam iguais.":"A pessoa vê o aviso ao abrir o jogo online. Nada mais muda.");};
      for(const [value,words] of [[null,"Só avisar"],[1,"Suspender 1 dia"],[7,"Suspender 7 dias"],[30,"Suspender 30 dias"]]){const chip=button(t(words),()=>pick(value));chip.dataset.days=String(value);chips.append(chip);}
      pick(null);holder.append(node("h3",t("O que fazer com {name}?",{name})),chips,effect,label,fail,send);return holder;
    };
    const load=async()=>{
      inside.replaceChildren(node("p",t("Carregando…"),"adm-muted"));
      try{const found=await guard(()=>rpc("measures",{person:row.reported}));if(!alive(mark))return;inside.replaceChildren(...found.map(past),...(row.reported===options.user?[]:[fresh()]));}
      catch(error){if(alive(mark)&&!error.stopped)inside.replaceChildren(node("p",explain(error),"adm-error"),button(t("Tentar de novo"),()=>void load()));}
    };
    box.addEventListener("toggle",()=>{if(box.open&&!box.dataset.read){box.dataset.read="1";void load();}});
    return box;
  }
  async function earlier(row,box,mark) {
    const list=node("ol");box.append(node("h3",t("Decisões anteriores")),list);
    let cursor;
    const load=async()=>{
      try{
        const found=await guard(()=>rpc("report_history",{target_case:row.case_id,before_revision:cursor}));
        if(!alive(mark))return;
        for(const item of found)list.append(node("li",t(ADMIN_REPORT_STATES[item.decision]??"Outro motivo")+" · "+when(item.decided_at)+" · "+item.rationale));
        cursor=found.at(-1)?.revision;
        if(found.length===50){const next=button(t("Mostrar mais"),()=>{next.remove();void load();});box.append(next);}
      }catch(error){if(alive(mark)&&!error.stopped)list.append(node("li",explain(error)));}
    };
    await load();
  }
  async function answerSuggestion(row,state,reply) {
    const step=async next=>{const revision=await rpc("review_contribution",{target:row.id,expected_revision:row.revision,next_state:next,reply});Object.assign(row,{state:next,response:reply,revision:Number.isInteger(revision)?revision:row.revision+1,updated_at:new Date().toISOString()});};
    if(row.state==="received"&&state==="accepted")await step("reviewing"); // the server only accepts what is under review
    await step(state);
    const open=shared.get(row.id);if(open&&open!==row)Object.assign(open,{state:row.state,response:row.response,revision:row.revision,updated_at:row.updated_at});
    if(!lists.contributions)return;
    if(row===open)lists.contributions=null;else move("contributions",row,["received","reviewing"].includes(state)?"waiting":"done");
  }
  function suggestionCard(row,mark) {
    const card=node("article",undefined,"adm-card"),fail=node("p",undefined,"adm-error"),actions=group("adm-actions"),choice=group("adm-choice"),moves=ADMIN_SUGGESTION_MOVES[row.state]??[],waiting=waitingRow.contributions(row);
    fail.setAttribute("role","alert");choice.hidden=true;card.dataset.id=row.id;
    card.append(focusable(written("h2",row.title)),node("p",[t(ADMIN_SUGGESTION_KINDS[row.category]??"Ideia"),t(ADMIN_SUGGESTION_STATES[row.state]??"Nova"),when(row.submitted_at)].filter(Boolean).join(" · "),"adm-muted"),written("p",row.description,"adm-quote"));
    if(row.response)card.append(node("p",t("Resposta")+": "+row.response,"adm-answer"));
    const open=shared.get(row.id);
    if(open){
      card.append(node("p",!open.shared?t("Quem enviou tirou da Comunidade."):open.shown?t("Na Comunidade · {ups} a favor · {downs} contra",open):t("Quem enviou deixa mostrar na Comunidade. Leia antes: não pode ter nome, contato nem dado de outra pessoa."),"adm-muted"));
      const next=!open.shown;
      const note=node("p",undefined,"adm-error");note.setAttribute("role","alert");
      if(open.shown||open.shared)card.append(group("adm-actions",button(t(next?"Mostrar na Comunidade":"Tirar da Comunidade"),()=>void write(card,note,"contributions",mark,async()=>{await rpc("show_contribution",{target:row.id,show:next});open.shown=next;},()=>announce(t(next?"Agora ela aparece na Comunidade.":"Ela saiu da Comunidade."))))),note);
    }
    const choose=state=>{
      const label=node("label",t("Resposta para quem enviou")),text=node("textarea");text.maxLength=500;text.rows=3;text.value=t(ADMIN_REPLIES[state]);label.append(text);
      const question=node("h3",t(ADMIN_MOVE_LABELS[state]));question.tabIndex=-1;
      const send=button(t("Enviar resposta"),()=>{
        const reply=text.value.trim();if(!reply){text.focus();return;}
        void write(card,fail,"contributions",mark,()=>answerSuggestion(row,state,reply),()=>announce(t("Resposta enviada."),"Reabrir",state==="reviewing"?null:()=>{const tabs=body.querySelector(".adm-tabs"),note=node("p");void write(tabs,note,"contributions",mark,()=>answerSuggestion(row,"reviewing",t("Vamos olhar de novo.")),()=>announce(t("Sugestão reaberta."))).then(()=>{if(note.textContent)announce(note.textContent);});}));
      },"adm-primary");
      choice.replaceChildren(question,label,fail,node("p",t("Quem enviou vai ler esta resposta. O app não muda sozinho."),"adm-muted"),group("adm-actions",send,button(t("Voltar"),()=>{choice.hidden=true;actions.hidden=false;extra.hidden=false;fail.textContent="";})));
      choice.hidden=false;actions.hidden=true;extra.hidden=true;question.focus({preventScroll:true});choice.scrollIntoView({block:"nearest"});
    };
    const option=state=>{const item=button(t(ADMIN_MOVE_LABELS[state]),()=>choose(state));item.dataset.answer=state;return item;};
    const main=moves.filter(state=>waiting?["accepted","duplicate","declined"].includes(state):true),others=moves.filter(state=>!main.includes(state));
    actions.append(...main.map(option));
    if(!waiting)actions.append(button(t("Reabrir"),()=>void write(card,fail,"contributions",mark,()=>answerSuggestion(row,"reviewing",t("Vamos olhar de novo.")),()=>announce(t("Sugestão reaberta.")))));
    const extra=details("Mais opções",...others.map(option),node("p",t("Sugestão: {id}",{id:row.id}),"adm-muted"));
    card.append(actions,choice,...(waiting?[]:[fail]),extra);return card;
  }

  // ---- What failed in the app: equal faults together, and the tests the team ran
  const FAULT_STATES=[["new","Esperando"],["resolved","Resolvidas"],["tests","Testes"]];
  const faultDay=value=>new Date(String(value).slice(0,10)+"T12:00:00Z").toLocaleDateString(options.language(),{timeZone:"UTC"});
  const faultTimes=row=>[Number(row.total)===1?t("1 vez"):t("{n} vezes",{n:Number(row.total)}),Number(row.people)===1?t("1 aparelho"):t("{n} aparelhos",{n:Number(row.people)})].join(" · ");
  const faultText=rows=>rows.map((row,index)=>[`${index+1}. ${t(ADMIN_FAULT_KINDS[row.kind]??"Erro na tela")}: ${row.name}`,row.place&&"   "+row.place,`   ${faultTimes(row)} · ${row.versions.join(", ")} · ${row.devices.join("; ")}`,...new Set((row.samples??[]).map(item=>item.detail&&"   "+item.detail))].filter(Boolean).join("\n")).join("\n\n");
  function faultScreen(state,mark=turn) {
    const tabs=group("adm-tabs"),tools=group("adm-actions"),box=group("adm-cards");let found=[],end=false;
    tabs.setAttribute("role","group");
    for(const [id,label] of FAULT_STATES){const item=button(t(label),()=>{say("");faultScreen(id);});item.setAttribute("aria-pressed",String(id===state));item.dataset.tab=id;tabs.append(item);}
    body.replaceChildren(tabs,tools,box);
    if(state==="tests"){
      let runs=[];
      return show(mark,box,async()=>{runs=await rpc("test_runs");},()=>{
        for(const run of runs){
          const item=node("article",undefined,"adm-card");
          item.append(heading(t("Passaram {n} de {total}",{n:run.passed,total:run.total})),node("p",[t("versão {v}",{v:run.app_version}),run.device,run.system,when(run.received_at)].filter(Boolean).join(" · "),"adm-muted"));
          if(run.failed.length)item.append(node("p",t("Não passaram")+": "+run.failed.join(", "),"adm-answer"));
          box.append(item);
        }
        if(!runs.length)box.append(node("p",t("Nenhum teste recebido ainda."),"adm-empty"));
      });
    }
    const key=row=>[row.kind,row.name,row.place].join("|");
    // What was decided here left the server list, so the next page is counted from what is still on the screen.
    const load=async()=>{
      for(let page=Math.floor(found.length/25);;page++){
        const rows=await rpc("faults",{queue_state:state,page});if(!Array.isArray(rows))throw new Error("list");
        const seen=new Set(found.map(key)),fresh=rows.filter(row=>!seen.has(key(row)));found.push(...fresh);end=rows.length<25;if(end||fresh.length)return;
      }
    };
    const paint=()=>{
      tools.replaceChildren(...(found.length?[button(t("Copiar estas falhas"),async()=>{try{await navigator.clipboard.writeText(faultText(found));announce(t("Falhas copiadas."));}catch(_){say(t("Não deu para copiar."));}})]:[]));
      box.replaceChildren(...found.map(card));if(!found.length)box.append(node("p",t(state==="new"?"Nenhuma falha esperando.":"Nenhuma falha aqui ainda."),"adm-empty"));
      if(!end){const more=button(t("Mostrar mais"),async()=>{more.disabled=true;try{await guard(load);if(alive(mark))paint();}catch(error){if(alive(mark)&&!error.stopped){more.disabled=false;say(explain(error));}}});box.append(more);}
    };
    const card=row=>{
      const item=node("article",undefined,"adm-card"),fail=node("p",undefined,"adm-error"),next=state==="new"?"resolved":"new";fail.setAttribute("role","alert");
      item.append(heading(row.name),node("p",[t(ADMIN_FAULT_KINDS[row.kind]??"Erro na tela"),row.place].filter(Boolean).join(" · "),"adm-muted"),node("p",faultTimes(row)+" · "+t("Primeira vez em {day}",{day:faultDay(row.first_on)}),"adm-answer"),
        node("p",t("Versões")+": "+row.versions.join(", ")),node("p",t("Aparelhos")+": "+row.devices.join("; ")));
      const lines=[...new Set((row.samples??[]).map(sample=>sample.detail).filter(Boolean))];
      if(lines.length)item.append(details("Detalhes",...lines.map(line=>written("p",line,"adm-quote"))));
      item.append(fail,group("adm-actions",button(t(state==="new"?"Resolvido":"Reabrir"),()=>void perform(mark,item,fail,()=>rpc("decide_faults",{targets:row.ids,next_state:next}),()=>{
        const at=found.indexOf(row),after=()=>{
          if(!alive(mark))return;paint();
          announce(t(next==="resolved"?"Falha marcada como resolvida.":"Falha reaberta."),"Desfazer",()=>{const note=node("p");void perform(mark,tabs,note,()=>rpc("decide_faults",{targets:row.ids,next_state:state}),()=>{void faultScreen(state);}).then(()=>{if(note.textContent)say(note.textContent);});});
          (box.querySelectorAll(".adm-card h2")[Math.min(at,found.length-1)]??tabs.querySelector("button")).focus({preventScroll:!found.length});
        };
        found.splice(at,1);if(found.length||end)after();else void guard(load).then(after,after);
      }))));
      return item;
    };
    return show(mark,box,load,paint);
  }

  // ---- Content reports: one card per item, the most repeated first
  const CONTENT_STATES=[["new","Esperando"],["resolved","Resolvidos"],["declined","Não procedem"]];
  let contentCourse=null;
  const contentPlace=row=>[t(row.course==="ingles"?"Inglês":"Xadrez"),row.item,row.part].filter(Boolean).join(" · ");
  // Ready to paste in a message: what, where, what the app expected and what the person said.
  const contentText=list=>list.map((row,index)=>[`${index+1}. ${contentPlace(row)} (${row.total})`,row.reports[0]?.excerpt&&"   "+row.reports[0].excerpt,row.reports[0]?.expected&&`   ${t("O app esperava")}: ${row.reports[0].expected}`,
    ...row.reports.map(item=>`   - ${t(ADMIN_CONTENT_KINDS[item.category]??"Outra coisa")}${item.answer?`. ${t("Resposta da pessoa")}: ${item.answer}`:""}${item.note?`. ${item.note.replace(/\s+/g," ")}`:""} (${item.app_version})`)].filter(Boolean).join("\n")).join("\n\n");
  function contentScreen(state,mark=turn) {
    const tabs=group("adm-tabs"),courses=group("adm-tabs"),tools=group("adm-actions"),box=group("adm-cards"),blocked=group("adm-cards");let found=[],end=false;
    for(const item of [tabs,courses])item.setAttribute("role","group");
    for(const [id,label] of CONTENT_STATES){const item=button(t(label),()=>{say("");contentScreen(id);});item.setAttribute("aria-pressed",String(id===state));item.dataset.tab=id;tabs.append(item);}
    for(const [id,label] of [[null,"Todos"],["xadrez","Xadrez"],["ingles","Inglês"]]){const item=button(t(label),()=>{contentCourse=id;say("");contentScreen(state);});item.setAttribute("aria-pressed",String(id===contentCourse));item.dataset.course=id??"all";courses.append(item);}
    body.replaceChildren(tabs,courses,tools,box,blocked);
    // What was decided here left the server list, so the next page is counted from what is still on the screen.
    const load=async()=>{
      for(let page=Math.floor(found.length/25);;page++){
        const rows=await rpc("content_reports",{queue_state:state,only_course:contentCourse,page});if(!Array.isArray(rows))throw new Error("list");
        const seen=new Set(found.map(row=>row.course+row.item+"|"+row.part)),fresh=rows.filter(row=>!seen.has(row.course+row.item+"|"+row.part));found.push(...fresh);end=rows.length<25;if(end||fresh.length)return;
      }
    };
    const paint=()=>{
      tools.replaceChildren(...(found.length?[button(t("Copiar estes relatos"),async()=>{try{await navigator.clipboard.writeText(contentText(found));announce(t("Relatos copiados."));}catch(_){say(t("Não deu para copiar."));}})]:[]));
      box.replaceChildren(...found.map(card));if(!found.length)box.append(node("p",t(state==="new"?"Nenhum relato esperando.":"Nenhum relato aqui ainda."),"adm-empty"));
      if(!end){const more=button(t("Mostrar mais"),async()=>{more.disabled=true;try{await guard(load);if(alive(mark))paint();}catch(error){if(alive(mark)&&!error.stopped){more.disabled=false;say(explain(error));}}});box.append(more);}
    };
    const act=(...step)=>perform(mark,...step);
    const card=row=>{
      const item=node("article",undefined,"adm-card"),fail=node("p",undefined,"adm-error"),actions=group("adm-actions"),first=row.reports[0]??{},total=Number(row.total),people=Number(row.people);fail.setAttribute("role","alert");item.dataset.item=row.item;
      item.append(heading(first.excerpt||row.item),node("p",[contentPlace(row),total===1?t("1 relato"):t("{n} relatos",{n:total}),people>1?t("{n} pessoas diferentes",{n:people}):"",when(row.last_at)].filter(Boolean).join(" · "),"adm-muted"));
      if(first.expected)item.append(node("p",t("O app esperava")+": "+first.expected));
      for(const report of row.reports)item.append(reportLine(report));
      const ids=row.reports.map(report=>report.id),move=(next,text)=>void act(item,fail,()=>rpc("decide_content",{targets:ids,next_state:next}),()=>{
        // The server sends thirty at a time for one item: the others of it come now.
        if(total>ids.length)return void contentScreen(state).then(()=>announce(t(text)));
        const at=found.indexOf(row),next=()=>{
          if(!alive(mark))return;paint();
          announce(t(text),"Desfazer",()=>{const note=node("p");void act(tabs,note,()=>rpc("decide_content",{targets:ids,next_state:state}),()=>{contentScreen(state).then(()=>announce(t("Relato reaberto.")));}).then(()=>{if(note.textContent)say(note.textContent);});});
          (box.querySelectorAll(".adm-card h2")[Math.min(at,found.length-1)]??tabs.querySelector("button")).focus({preventScroll:!found.length});
        };
        found.splice(at,1);if(found.length||end)next();else void guard(load).then(next,next);
      });
      if(state!=="new")actions.append(button(t("Reabrir"),()=>move("new","Relato reaberto.")));
      else for(const [id,label,text] of [["resolved","Resolvido","Marcado como resolvido."],["declined","Não procede","Marcado como não procede."]]){const choice=button(t(label),()=>move(id,text));choice.dataset.answer=id;actions.append(choice);}
      item.append(fail,actions);return item;
    };
    const reportLine=report=>{
      const line=group("adm-report"),label=t(ADMIN_CONTENT_KINDS[report.category]??"Outra coisa");
      line.append(node("h3",label));if(report.answer)line.append(written("p",report.answer,"adm-quote",t("Resposta da pessoa")+": "));if(report.note)line.append(written("p",report.note,"adm-quote"));
      line.append(node("p",[when(report.received_at),t("versão {v}",{v:report.app_version}),report.team?t("da equipe"):""].filter(Boolean).join(" · "),"adm-muted"));
      if(report.block_id)line.append(blockState(report.blocked_until));
      else if(!report.team)line.append(details("Ver detalhes",...(Number(report.same_person)>1?[node("p",t("A mesma pessoa mandou {n} no total",{n:Number(report.same_person)}))]:[]),blockForm(report)));
      return line;
    };
    const blockState=until=>node("p",until?t("Impedida até {day}",{day:new Date(until).toLocaleDateString(options.language())}):t("Impedida até alguém liberar"),"adm-answer");
    const blockForm=report=>{
      const holder=group("adm-block"),open=button(t("Impedir esta pessoa de mandar relatos"),()=>{open.hidden=true;form.hidden=false;reason.focus();}),form=group("adm-choice"),label=node("label",t("Por quê?")),reason=node("textarea"),fail=node("p",undefined,"adm-error"),terms=group("adm-chips");
      form.hidden=true;reason.maxLength=300;reason.rows=2;label.append(reason);fail.setAttribute("role","alert");let days=7;
      for(const [value,text] of [[7,"7 dias"],[30,"30 dias"],[null,"Até alguém liberar"]]){const chip=button(t(text),()=>{days=value;for(const other of terms.children)other.setAttribute("aria-pressed",String(other===chip));});chip.setAttribute("aria-pressed",String(value===days));terms.append(chip);}
      form.append(node("p",t("Só os relatos param. Estudar, jogar e a conta continuam iguais."),"adm-muted"),label,node("p",t("Por quanto tempo?")),terms,fail,group("adm-actions",button(t("Confirmar impedimento"),()=>{
        const why=reason.value.trim();if(!why){fail.textContent=t("Escreva o motivo no campo acima.");reason.focus();return;}
        void act(holder,fail,()=>rpc("block_reporter",{target:report.id,reason:why,days}),()=>{contentScreen(state).then(()=>announce(t("Pessoa impedida de mandar relatos.")));});
      },"adm-primary"),button(t("Voltar"),()=>{form.hidden=true;open.hidden=false;open.focus();})));
      holder.append(open,form);return holder;
    };
    const showBlocks=async()=>{
      const rows=await rpc("report_blocks");if(!alive(mark)||!Array.isArray(rows)||!rows.length)return;
      blocked.append(node("h2",t("Pessoas impedidas")),...rows.map(row=>{const item=node("article",undefined,"adm-card"),fail=node("p",undefined,"adm-error");fail.setAttribute("role","alert");
        item.append(node("p",row.reason,"adm-quote"),blockState(row.until),fail,group("adm-actions",button(t("Permitir de novo"),()=>void act(item,fail,()=>rpc("unblock_reporter",{target:row.id}),()=>{contentScreen(state).then(()=>announce(t("A pessoa pode mandar relatos de novo.")));}))));return item;}));
    };
    return show(mark,box,load,paint).then(()=>showBlocks().catch(()=>{}));
  }

  // ---- Team
  function staffScreen(mark) {
    const box=group("adm-cards"),add=button(t("Adicionar pessoa"),()=>{person=null;go("staff","add");},"adm-primary");
    body.append(add,box);if(lists.staff&&stale("staff"))lists.staff=null;
    return show(mark,box,async()=>{await fill("staff");},()=>{
      const people=rows("staff");
      if(!people.length)box.append(node("p",t("Ainda não há ninguém na equipe além do proprietário."),"adm-empty"));
      for(const row of people){
        const name=nameOf(row.user_id),card=node("article",undefined,"adm-card"),fail=node("p",undefined,"adm-error"),can=canDo(row.permissions);
        fail.setAttribute("role","alert");card.dataset.id=row.user_id;
        const change=button(t("Mudar"),()=>{person={id:row.user_id,name:names.get(row.user_id),row};go("staff","add");}),remove=button(t("Remover"),async()=>{
          try{
            await guard(()=>rpc("set_member",{target:row.user_id,new_role:null,grants:[]}),{fresh:{title:t("Remover {name}",{name}),text:t("{name} vai sair da equipe e perder o acesso agora.",{name})}});
            if(!alive(mark))return;
            lists.staff=lists.audit=null;go("staff");announce(t("{name} saiu da equipe.",{name}));
          }catch(error){if(alive(mark)&&!error.stopped)fail.textContent=explain(error);}
        },"adm-danger");
        change.setAttribute("aria-label",t("Mudar {name}",{name}));remove.setAttribute("aria-label",t("Remover {name}",{name}));
        card.append(heading(name),node("p",t(ADMIN_ROLES[row.member_role]??"Colaborador"),"adm-muted"),node("p",can?t("Pode {list}",{list:can})+".":t("Sem acesso ao painel")+"."),group("adm-actions",change,remove),fail,details("Ver detalhes",node("p",t("Conta: {id}",{id:row.user_id}))));
        box.append(card);
      }
      if(!ended("staff"))box.append(button(t("Mostrar mais"),()=>show(mark,box,()=>lists.staff.all[0].more(),()=>go("staff"))));
    });
  }
  async function addScreen(mark) {
    const box=group("adm-cards");body.append(box);
    if(person)return roleStep(box,mark);
    findPerson(box,mark,(id,name)=>{person={id,name,row:lists.staff&&rows("staff").find(row=>row.user_id===id)};go("staff","add");});
  }
  // The field that finds a person by name or by the code of the account. The code leads to the same row, so nobody is chosen without being seen.
  function findPerson(box,mark,pick) {
    const byName=features.has("find"),form=node("form",undefined,"adm-card"),label=node("label",t(byName?"Nome de usuário ou código da conta":"Código da conta")),input=node("input"),note=node("p",undefined,"adm-error"),found=group("adm-list");
    note.setAttribute("role","status");input.type="text";input.autocomplete="off";input.autocapitalize="none";input.spellcheck=false;input.maxLength=60;label.append(input);
    form.append(label,note);box.append(form,found);
    const search=playerFind({input,list:found,note,
      words:{none:t("Ninguém com esse nome."),one:t("1 pessoa encontrada."),many:n=>t("{n} pessoas encontradas.",{n}),fail:error=>alive(mark)&&!error.stopped?explain(error):""},
      check:value=>ADMIN_ID.test(value)||byName&&/^[a-z0-9_]{1,24}$/.test(value)?"":t(byName&&!/^[a-f0-9]{8}-/.test(value)?"Use só letras, números e sublinhado.":"Esse código não está completo."),
      search:async value=>{
        if(!ADMIN_ID.test(value))return guard(()=>rpc("find",{name_start:value}));
        await learnNames([value]);return [{user_id:value,username:names.get(value)}];
      },
      row:item=>{
        const mine=item.user_id===options.user,row=button(undefined,()=>{if(item.username)names.set(item.user_id,item.username);pick(item.user_id,item.username);},"adm-row"),text=node("span",undefined,"adm-rowtext");
        text.append(node("strong",item.username??t("Conta sem nome disponível")),node("span",mine?t("Esta conta já é sua."):item.member_role?t(ADMIN_ROLES[item.member_role]):""));
        row.disabled=mine;row.append(text,...(mine?[]:[icon("go")]));return row;
      }});
    form.onsubmit=event=>{event.preventDefault();void search();};
  }
  // Warning or suspending someone nobody reported yet.
  async function playerScreen(mark) {
    const box=group("adm-cards");body.append(box);
    findPerson(box,mark,(id,name)=>{
      const card=node("article",undefined,"adm-card"),title=heading(nameOf(id,name)),measures=measuresOf({reported:id,reported_name:name,case_id:null},mark);
      card.dataset.id=id;card.append(title,measures);box.replaceChildren(card,button(t("Procurar outra pessoa"),()=>go("reports","find")));measures.open=true;title.focus();
    });
  }
  function roleStep(box,mark) {
    const known=person.name||names.get(person.id),name=known||t("Esta pessoa"),before=person.row,question=heading(known?t("O que {name} vai fazer?",{name}):t("O que esta pessoa vai fazer?")),card=group("adm-card",question,...(known?[]:[node("p",t("Conta: {id}",{id:person.id}),"adm-muted")]));
    const confirm=(role,grants)=>{
      const can=canDo(grants),fail=node("p",undefined,"adm-error"),sentence=heading(can?t("{name} vai poder {list}.",{name,list:can}):t("{name} vai aparecer na equipe, sem acesso ao painel.",{name}));fail.setAttribute("role","alert");
      const yes=button(t("Confirmar"),async()=>{
        yes.disabled=true;
        try{
          await guard(()=>rpc("set_member",{target:person.id,new_role:role,grants}),role==="administrator"?{fresh:{title:t("Administrador"),text:t("{name} vai poder {list}.",{name,list:can})}}:{});
          if(!alive(mark))return;
          lists.staff=lists.audit=null;person=null;go("staff");announce(t(before||!can?"Pronto. O acesso de {name} mudou.":"Pronto. {name} já pode entrar na Administração.",{name}));
        }catch(error){if(alive(mark)){yes.disabled=false;if(!error.stopped)fail.textContent=explain(error);}}
      },"adm-primary");
      box.replaceChildren(group("adm-card",sentence,node("p",t(ADMIN_ROLES[role]),"adm-muted"),fail,group("adm-actions",yes,button(t("Voltar"),()=>{box.replaceChildren(card);question.focus();}))));sentence.focus();
    };
    const all=ADMIN_GRANTS.map(([id])=>id);
    for(const [label,role,grants] of [["Cuida das denúncias","moderator",["reports.review"]],["Cuida das sugestões e dos relatos","moderator",["community.review"]],["Administrador","administrator",all]]){
      const pick=button(undefined,()=>confirm(role,grants),"adm-row"),text=node("span",undefined,"adm-rowtext");text.append(node("strong",t(label)),node("span",canDo(grants)));pick.append(text,icon("go"));pick.dataset.role=role+":"+grants[0];
      if(before&&before.member_role===role&&before.permissions.length===grants.length&&grants.every(id=>before.permissions.includes(id)))pick.setAttribute("aria-current","true");
      card.append(pick);
    }
    const boxes=ADMIN_GRANTS.map(([id,label])=>{const row=node("label",undefined,"adm-check"),tick=node("input");tick.type="checkbox";tick.value=id;tick.checked=Boolean(before?.permissions.includes(id));row.append(tick,node("span",t(label)));return {row,tick};});
    card.append(details("Personalizar",...boxes.map(item=>item.row),button(t("Usar esta escolha"),()=>{const grants=boxes.filter(item=>item.tick.checked).map(item=>item.tick.value);confirm(grants.includes("audit.read")?"administrator":grants.length?"moderator":"contributor",grants);})));
    box.replaceChildren(card);question.focus({preventScroll:true});
  }

  // ---- Server
  function capacityState(data) {
    if(!Array.isArray(data?.resources))throw new Error("capacity");
    const find=id=>data.resources.find(item=>item.id===id),steps=[70,80,90,100],levelOf=percent=>steps.filter(limit=>percent>=limit).length;
    const bars=[["database","Banco de dados"],["egress","Tráfego do mês"],["realtime_connections","Conexões ao mesmo tempo"]].map(([id,label])=>{
      const item=find(id),ready=item?.availability==="fresh"&&item.used!=null&&item.budget>0;
      return {id,label,ready,used:item?.used,total:item?.budget,unit:item?.unit,percent:ready?100*item.used/item.budget:null,level:ready?item.level??levelOf(100*item.used/item.budget):0,at:item?.observed_at};
    });
    const people=find("registered"),limit=data.settings?.owner_limit,counted=people?.availability==="fresh"&&people.used!=null&&limit>0;
    bars.push({id:"registered",label:"Contas",ready:counted,used:people?.used,total:limit,unit:"",percent:counted?100*people.used/limit:null,level:counted?levelOf(100*people.used/limit):0,at:people?.observed_at});
    const others=data.resources.filter(item=>item.availability==="fresh"&&item.level>=1&&!bars.some(bar=>bar.id===item.id)).map(item=>({id:item.id,label:null,level:item.level,percent:item.percent,ready:true}));
    const worst=[...bars.filter(bar=>bar.ready),...others].sort((a,b)=>b.level-a.level||(b.percent??0)-(a.percent??0))[0],level=worst?.level??0;
    return {bars,worst,level,word:!worst?"Sem medição":level>=3?"Perto do limite":level?"Atenção":"Tudo certo",colour:!worst?"none":level>=3?"red":level?"yellow":"green"};
  }
  function amount(value,unit) {
    const language=options.language(),number=(n,digits=1)=>Number(n).toLocaleString(language,{maximumFractionDigits:digits});
    if(unit==="bytes")return value>=1e9?number(value/1e9)+" GB":number(value/1e6,0)+" MB";
    return number(value,0);
  }
  let capacity=null;
  const readCapacity=async()=>{capacity=await rpc("capacity");};
  // New accounts: open or closed, how many came in, and the owner's switch. A server without it shows nothing here.
  async function signupCard(mark,place) {
    let state;
    try{state=await rpc("signups");}catch(error){if(alive(mark)&&!missing(error)&&!error.stopped)failure(place,error,()=>signupCard(mark,place));return;}
    if(!alive(mark))return;
    const card=node("article",undefined,"adm-card"),fail=node("p",undefined,"adm-error"),actions=group("adm-actions");fail.setAttribute("role","alert");card.dataset.signups="";
    const way=(label,open)=>{const line=group("adm-barline",node("strong",t(label)),node("span",t(open?"Aberto":"Fechado")));line.dataset.open=String(open);return line;};
    const count=(label,used,total)=>{const line=group("adm-barline",node("span",t(label)),node("span",t("{used} de {total}",{used:amount(used),total:amount(total)})));return line;};
    card.append(heading(t("Contas novas")),way("Com o Google",state.google),way("Com e-mail e senha",state.email),
      node("p",state.today===1?t("1 conta nova hoje."):t("{n} contas novas hoje.",{n:amount(state.today)}),"adm-muted"),
      count("Na última hora",state.hour,state.hourly),count("Nas últimas 24 horas",state.day,state.daily));
    if(state.full)card.append(node("p",t("O banco de dados está quase cheio. Nenhuma conta nova entra até sobrar lugar."),"adm-answer"));
    const change=async(google,email,title,text,done)=>{
      if(card.dataset.busy)return;
      card.dataset.busy="1";fail.textContent="";say("");
      try{
        await guard(()=>rpc("signups_set",{open_google:google,open_email:email,seen_google:state.google,seen_email:state.email}),{fresh:{title:t(title),text:t(text)}});
        if(!alive(mark))return;
        lists.audit=null;await signupCard(mark,place);announce(t(done));place.querySelector("h2")?.focus({preventScroll:true});
      }catch(error){
        if(!alive(mark)||error.stopped)return;
        if(error.status===401)return end(explain(error));
        if(error.code==="P0409"){await signupCard(mark,place);announce(t("O cadastro já tinha mudado. Confira como está agora."));return;}
        fail.textContent=explain(error);
      }finally{delete card.dataset.busy;}
    };
    if(!state.google)actions.append(button(t("Abrir com o Google"),()=>change(true,state.email,"Abrir o cadastro","Qualquer pessoa vai poder criar conta com o Google.","Cadastro aberto.")));
    if(!state.email)actions.append(button(t("Abrir com e-mail e senha"),()=>change(state.google,true,"Abrir o cadastro","Qualquer pessoa vai poder criar conta com e-mail e senha.","Cadastro aberto.")));
    if(state.google||state.email)actions.append(button(t("Fechar cadastro"),()=>change(false,false,"Fechar o cadastro","Ninguém mais cria conta. Quem já tem conta continua entrando.","Cadastro fechado."),"adm-danger"));
    card.append(actions,fail);place.replaceChildren(card);
  }
  async function capacityScreen(mark) {
    const accounts=group("adm-cards"),box=group("adm-cards");body.append(accounts,box);void signupCard(mark,accounts);
    const paint=()=>{
      const state=capacityState(capacity),worst=state.worst,light=group("adm-card adm-light",node("span",undefined,"adm-lamp"),heading(t(state.word)));light.dataset.colour=state.colour;
      const label=worst&&(worst.label?t(worst.label):t(ADMIN_RESOURCES[worst.id]??"Um item do servidor"));
      light.append(node("p",state.level?t("{name}: {p}% do limite.",{name:label,p:Math.round(worst.percent)}):!worst?t("Ainda não há medição recente para mostrar."):t(state.bars.every(bar=>bar.ready)?"O servidor tem folga.":"O que foi medido está com folga. Falta medição em parte dos itens.")));
      const bars=group("adm-card adm-bars");
      for(const bar of state.bars){
        const row=node("div"),line=group("adm-barline",node("strong",t(bar.label)),node("span",bar.ready?t("{used} de {total}",{used:amount(bar.used,bar.unit),total:amount(bar.total,bar.unit)}):t("Sem medição")));row.append(line);
        if(bar.ready){const meter=node("progress");meter.max=100;meter.value=Math.min(100,bar.percent);meter.dataset.level=String(bar.level);meter.setAttribute("aria-label",t(bar.label)+": "+Math.round(bar.percent)+"%");row.append(meter);}
        bars.append(row);
      }
      box.append(light,bars);
      const times=state.bars.filter(bar=>bar.ready).map(bar=>bar.at).sort();
      if(times.length)box.append(node("p",t("Medido {when}",{when:when(times.at(-1))}),"adm-muted"));
      if(capacity.unread)box.append(node("p",capacity.unread===1?t("1 aviso não lido"):t("{n} avisos não lidos",{n:capacity.unread}),"adm-muted"));
      box.append(button(t("Ver detalhes"),()=>go("capacity","details")));
    };
    box.append(node("p",t("Carregando…"),"adm-muted"));
    try{await guard(readCapacity);if(alive(mark)){box.replaceChildren();paint();}}
    catch(error){
      if(!alive(mark))return;
      if(missing(error))box.replaceChildren(group("adm-card",heading(t("A medição do servidor ainda não foi ligada")),node("p",t("O app funciona normalmente. Falta só instalar a medição no servidor para ver o consumo aqui."))));
      else failure(box,error,()=>go("capacity"));
      return;
    }
    capacityTimer=setInterval(()=>{if(alive(mark)&&!document.hidden)void readCapacity().then(()=>{if(alive(mark)){box.replaceChildren();paint();}},()=>{});},120000);
  }
  async function capacityDetails(mark) {
    const box=node("div");body.append(box);
    const change=name=>async args=>{try{await guard(()=>rpc(name,args));if(alive(mark))go("capacity","details");}catch(error){if(alive(mark)&&!error.stopped)say(explain(error));}};
    await show(mark,box,async()=>{if(!capacity)await readCapacity();},()=>{
      const current=capacity;capacity=null;
      renderCapacityAdmin(box,current,{locale:options.language(),refresh:()=>go("capacity","details"),read:target_id=>change("capacity_read")({target_id}),
        ...(options.capacityWrites&&{change:change("capacity_config"),measure:change("capacity_measure"),plan:change("capacity_plan")})});
    });
  }

  // ---- Support: the goals, what came in and the LivePix notices. The server divides the money; amounts travel in cents of real.
  const reais=cents=>(cents/100).toLocaleString(options.language(),{style:"currency",currency:"BRL"});
  // "1.234,56", "1,234.56", "1234,5" and "R$ 150": the last mark with one or two digits after it is the cents.
  function centsOf(text) {
    const value=text.replace(/r\$|\s/gi,""),parts=/^(\d{1,3}(?:[.,]\d{3})+|\d{1,7})(?:[.,](\d{1,2}))?$/.exec(value);
    const cents=parts?Number(parts[1].replace(/[.,]/g,""))*100+Number((parts[2]??"0").padEnd(2,"0")):0;
    return cents>=100&&cents<=100000000?cents:null;
  }
  const plain=cents=>(cents/100).toLocaleString(options.language(),{minimumFractionDigits:cents%100?2:0,maximumFractionDigits:2});
  const amountFault=()=>t("Escreva um valor de 1 real a 1 milhão. Exemplo: {example}",{example:plain(15050)});
  const dollars=cents=>(cents/100).toLocaleString(options.language(),{style:"currency",currency:"USD"});
  // A rate travels in ten-thousandths of real: 5,4321 is 54321.
  const rateOf=text=>{const parts=/^(\d{1,3})(?:[.,](\d{1,4}))?$/.exec(text.replace(/r\$|\s/gi,"")),value=parts?Number(parts[1])*10000+Number((parts[2]??"").padEnd(4,"0")):0;return value>=10000&&value<=1000000?value:null;};
  const rateText=value=>(value/10000).toLocaleString(options.language(),{minimumFractionDigits:2,maximumFractionDigits:4});
  const rateMoney=value=>(value/10000).toLocaleString(options.language(),{style:"currency",currency:"BRL",maximumFractionDigits:4});
  const rateFault=()=>t("Escreva quanto vale 1 dólar, de 1 a 100 reais. Exemplo: {example}",{example:rateText(54321)});
  const GIFT_WAYS={pix:"Pix por fora",github:"GitHub",other:"Outro"};
  // Days without hours: "2026-12-25", as the server counts them.
  const dayOf=shift=>{const date=new Date();date.setDate(date.getDate()+shift);return [date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");};
  const dayText=day=>new Date(day+"T12:00:00").toLocaleDateString(options.language());
  function monthAfter(day) {
    const [year,month,date]=(day<dayOf(0)?dayOf(0):day).split("-").map(Number),last=new Date(year,month+1,0).getDate(),next=new Date(year,month,Math.min(date,last),12);
    return [next.getFullYear(),String(next.getMonth()+1).padStart(2,"0"),String(next.getDate()).padStart(2,"0")].join("-");
  }
  const limits=input=>{input.min=dayOf(0);input.max=dayOf(400);};
  const dated=(input,fail)=>{if(input.value&&input.value>=input.min&&input.value<=input.max)return input.value;fail.textContent=t("Escolha um dia de hoje até daqui a um ano.");input.focus();return undefined;};
  async function supportScreen(mark,seek=false) {
    const box=group("adm-cards");body.append(box);
    let state,crew,chosen=null,busy=false,halt=null;
    const reload=async()=>{state=await rpc("support");crew=await rpc("sponsors");};
    // One change at a time. Each one asks for a new code, and the answer is the whole screen.
    const change=async(fail,title,text,run,done,old)=>{
      // Another change gives up the wait for LivePix.
      if(halt){halt();await new Promise(done=>setTimeout(done));}
      if(busy)return;
      busy=true;fail.textContent="";say("");
      try{
        const next=await guard(run,{fresh:{title,text}});
        if(!alive(mark))return;
        lists.audit=null;if(next)state=next;else await reload();if(chosen)return go("support"),announce(done);
        if(!alive(mark))return;
        paint();announce(done);box.querySelector("h2").focus({preventScroll:true});
      }catch(error){
        if(!alive(mark)||error.stopped)return;
        if(error.status===401)return end(explain(error));
        if(old&&["P0409","P0404"].includes(error.code)){
          try{await reload();if(alive(mark)){paint();announce(old);}}catch(again){if(alive(mark))failure(box,again,()=>go("support"));}
          return;
        }
        fail.textContent=error.words??explain(error);
      }finally{busy=false;}
    };
    const problem=()=>{const fail=node("p",undefined,"adm-error");fail.setAttribute("role","alert");return fail;};
    function monthCard() {
      const card=group("adm-card adm-bars",heading(t("Este mês")),node("p",state.raised>0?t("Entrou {money}.",{money:reais(state.raised)}):t("Nada entrou ainda."),"adm-answer")),fail=problem();
      if(state.carry)card.append(node("p",t(state.carry>0?"Sobrou {money} dos meses passados.":"Faltam {money} de devoluções.",{money:reais(Math.abs(state.carry))}),"adm-muted"));
      for(const goal of state.goals){
        const row=node("div"),meter=node("progress");meter.max=goal.target;meter.value=goal.raised;meter.toggleAttribute("data-some",goal.raised>0);meter.setAttribute("aria-label",goal.name);
        row.append(group("adm-barline",node("strong",goal.name),node("span",t("{raised} de {target}",{raised:reais(goal.raised),target:reais(goal.target)}))),meter);card.append(row);
      }
      const wait=group("adm-wait"),turnOn=()=>options.connectSupport().then(()=>null,error=>{
        const words={missing:"Falta colocar a chave do LivePix nos segredos do servidor.",refused:"O LivePix não aceitou a chave. Confira os dois segredos.",empty:"Ainda não há nenhuma doação no LivePix para conferir. Faça uma de teste e tente de novo."}[error.message];
        throw words?Object.assign(error,{words:t(words)}):error;
      });
      // LivePix asks for some seconds: count them here and come back a little before, because the server holds the last ones. False: stopped.
      const pause=seconds=>new Promise(done=>{
        const until=Date.now()+seconds*1000,said=node("p",t("O LivePix pediu para esperar {n} segundos. O app tenta de novo sozinho.",{n:seconds})),left=node("strong");said.setAttribute("role","status");left.setAttribute("aria-hidden","true");
        const end=go=>{clearInterval(clock);halt=null;wait.replaceChildren();done(go);};
        const tick=()=>{const rest=Math.max(0,Math.ceil((until-Date.now())/1000));left.textContent=t("{n} s",{n:rest});if(!alive(mark))end(false);else if(rest<=4)end(true);};
        const clock=setInterval(tick,500);halt=()=>end(false);const stop=button(t("Parar"),()=>halt?.()),lost=[press,document.body].includes(document.activeElement);wait.replaceChildren(said,left,stop);press.hidden=true;if(lost)stop.focus({preventScroll:true});tick();
      });
      const persist=async()=>{
        try{
          for(let turns=0;;turns++){
            try{return await(turns?guard(turnOn):turnOn());}
            catch(error){
              if(error.message!=="wait")throw error;
              const seconds=error.seconds>=0?error.seconds:60;
              if(seconds>90||turns===5)throw Object.assign(error,{words:t(turns===5?"O LivePix continua ocupado. Tente de novo daqui a pouco.":"O LivePix pediu uma espera longa. Tente de novo mais tarde.")});
              if(!await pause(seconds))throw stopped();
            }
          }
        }finally{press.hidden=false;}
      };
      const press=options.connectSupport?button(t(state.connected?"Ligar de novo":"Ligar os avisos"),()=>change(fail,t("Avisos do LivePix"),t("O LivePix vai avisar o servidor a cada doação."),persist,t("Avisos ligados.")),state.connected?"":"adm-primary"):node("p",t("Para ligar, abra a Administração dentro do app."),"adm-muted");
      card.append(node("h3",t("Avisos do LivePix")),node("p",t(state.connected?"Ligados. Cada doação entra sozinha.":"Desligados. Só entram as doações que você somar aqui."),"adm-muted"),fail,wait,press);
      return card;
    }
    function goalsCard() {
      const card=node("form",undefined,"adm-card"),list=node("ol",undefined,"adm-goals"),fail=problem(),seen=node("input"),visible=node("label",undefined,"adm-check");card.noValidate=true;
      seen.type="checkbox";seen.checked=state.shown;visible.append(seen,node("span",t("Mostrar a tela de apoio no app")));
      const more=button(t("Adicionar meta"),()=>{const item=line({name:"",kind:"month",target:null});list.append(item);order();item.querySelector("input").focus();});
      const order=()=>{const items=[...list.children];items.forEach((item,index)=>{item.querySelector("[data-move=up]").disabled=index===0;item.querySelector("[data-move=down]").disabled=index===items.length-1;});more.hidden=items.length>=8;};
      function line(goal) {
        const item=node("li"),name=node("input"),value=node("input"),kind=node("select"),label=(text,field)=>{const box=node("label",t(text));box.append(field);return box;};
        name.maxLength=40;name.value=goal.name;name.name="name";name.autocomplete="off";value.name="target";value.inputMode="decimal";value.autocomplete="off";value.maxLength=14;value.value=goal.target?plain(goal.target):"";kind.name="kind";
        kind.add(new Option(t("Todo mês"),"month"));kind.add(new Option(t("Uma vez só"),"once"));kind.value=goal.kind;if(goal.id)item.dataset.goal=goal.id;
        const tool=(path,text,run)=>{const press=button(undefined,run,"adm-tool"),tell=()=>press.setAttribute("aria-label",t(text)+": "+(name.value.trim()||t("Nova meta")));press.append(icon(path));name.addEventListener("input",tell);tell();return press;};
        const move=way=>{const other=way==="up"?item.previousElementSibling:item.nextElementSibling;if(!other)return;way==="up"?other.before(item):other.after(item);order();const same=item.querySelector("[data-move="+way+"]");(same.disabled?item.querySelector("[data-move]:enabled"):same)?.focus();};
        const up=tool("up","Subir",()=>move("up")),down=tool("down","Descer",()=>move("down")),drop=button(t("Tirar"),()=>{const next=item.nextElementSibling??item.previousElementSibling;item.remove();order();(next?.querySelector("input")??more).focus();});
        up.dataset.move="up";down.dataset.move="down";drop.setAttribute("aria-label",t("Tirar")+": "+(goal.name||t("Nova meta")));
        item.append(label("Nome da meta",name),group("adm-pair",label("Valor em reais",value),label("Tipo",kind)),group("adm-tools",up,down,drop));return item;
      }
      list.append(...state.goals.map(line));order();
      const save=node("button",t("Guardar metas"),"adm-primary");save.type="submit";
      card.onsubmit=event=>{
        event.preventDefault();fail.textContent="";
        const goals=[];
        for(const item of list.children){
          const field=name=>item.querySelector("[name="+name+"]"),name=field("name").value.trim(),target=centsOf(field("target").value);
          if(!name){fail.textContent=t("Escreva o nome de cada meta.");field("name").focus();return;}
          if(!target){fail.textContent=amountFault();field("target").focus();return;}
          goals.push({id:item.dataset.goal??"",name,kind:field("kind").value,target});
        }
        void change(fail,t("Guardar metas"),t(seen.checked?"Todo mundo vai ver estas metas no app.":"A tela de apoio vai sumir do app."),()=>rpc("support_save",{seen:state.revision,visible:seen.checked,list:goals}),t("Metas guardadas."),t("As metas já tinham mudado. Confira como estão agora."));
      };
      card.append(heading(t("Metas")),node("p",t("Cada meta só começa a encher quando a de cima está cheia."),"adm-muted"),list,more,visible,fail,save);return card;
    }
    const field=(text,name,value="",type="text")=>{const box=node("label",t(text)),input=node("input");input.name=name;input.type=type;input.autocomplete="off";if(type==="text"){input.inputMode="decimal";input.maxLength=14;}input.value=value;box.append(input);return [box,input];};
    // What GitHub cannot say is written here: each month of a monthly donation, and how much a dollar is worth.
    function githubCard() {
      const {github,dollar}=state,card=node("form",undefined,"adm-card"),fail=problem(),[label,rate]=field("Quanto vale 1 dólar, em reais","dollar",dollar?rateText(dollar):""),save=node("button",t("Guardar cotação"),dollar?"":"adm-primary");card.noValidate=true;save.type="submit";
      card.append(heading(t("Cartão, pelo GitHub")),node("p",t(github.seen?"Avisos ligados. O começo de cada doação entra sozinho.":"Avisos desligados. Falta criar o aviso no GitHub e a chave no servidor."),"adm-muted"));
      if(github.waiting)card.append(node("p",t("{money} esperando a cotação para entrar.",{money:dollars(github.waiting)})));
      if(github.due){
        const money=dollar?reais(Math.max(1,Math.round(github.due_usd*dollar/10000))):dollars(github.due_usd);
        card.append(node("p",t(github.due===1?"Falta 1 doação mensal neste mês: {usd}. O GitHub não avisa a cada mês: confira lá e some quando tiver sido paga.":"Faltam {n} doações mensais neste mês: {usd}. O GitHub não avisa a cada mês: confira lá e some quando todas tiverem sido pagas.",{n:github.due,usd:dollars(github.due_usd)})));
        if(dollar)card.append(button(t("Somar {money}",{money}),()=>change(fail,t("Doações mensais"),t("Vai somar {money} neste mês.",{money}),()=>rpc("support_month"),t("{money} somados.",{money}),t("As doações deste mês já tinham entrado.")),"adm-primary"));
      }else if(github.monthly)card.append(node("p",t(github.monthly===1?"1 doação mensal, já somada neste mês.":"{n} doações mensais, já somadas neste mês.",{n:github.monthly}),"adm-muted"));
      const next=node("p",t("Vale para as próximas. O que já entrou não muda."),"adm-muted"),now=state.rate;
      if(now){
        // The server asks the Central Bank once a day. By hand is the exception, and one tap goes back.
        const money=value=>rateMoney(value*10000),swap=button(t("Trocar na mão"),()=>{for(const part of [label,next,save])part.hidden=false;swap.hidden=true;rate.focus();});
        for(const part of [label,next,save])part.hidden=true;
        card.append(node("h3",t("Cotação do dólar")),group("adm-barline",...(dollar?[node("strong",rateMoney(dollar))]:[]),node("span",t(now.auto?"Automática":"Na mão"))),
          node("p",now.bank?t("Banco Central do Brasil, {day}. Muda sozinha uma vez por dia.",{day:dayText(now.day)}):!now.auto?t("Desde {day}. Fica assim até você voltar para a automática.",{day:dayText(now.day)}):t(dollar?"Guardada por você. A do Banco Central entra sozinha.":"O servidor busca no Banco Central uma vez por dia."),"adm-muted"));
        if(now.odd!=null)card.append(node("p",t("O Banco Central mandou {money} em {day}, muito diferente da anterior. Continua valendo a última boa. Se for isso mesmo, troque na mão.",{money:money(now.odd),day:dayText(now.odd_day)})));
        if(now.seen&&Date.now()-Date.parse(now.seen)>3*86400000)card.append(node("p",t("Sem resposta do Banco Central desde {day}. Continua valendo a última boa.",{day:new Date(now.seen).toLocaleDateString(options.language())})));
        if(!now.auto){
          if(now.last)card.append(node("p",t("A do Banco Central é {money}, de {day}.",{money:rateMoney(now.last),day:dayText(now.last_day)}),"adm-muted"));
          card.append(button(t("Voltar para a automática"),()=>change(fail,t("Voltar para a automática"),t("1 dólar volta a valer o que o Banco Central diz."),()=>rpc("support_rate"),t("Cotação automática de novo.")),"adm-primary"));
        }
        card.append(swap);
      }
      card.append(label,next,fail,save);
      card.onsubmit=event=>{
        event.preventDefault();const value=rateOf(rate.value);
        if(!value){fail.textContent=rateFault();rate.focus();return;}
        void change(fail,t("Guardar cotação"),t("1 dólar passa a valer {money}.",{money:rateMoney(value)}),()=>rpc("support_dollar",{dollar:value}),t("Cotação guardada."));
      };
      return card;
    }
    function addCard() {
      const card=node("form",undefined,"adm-card"),origin=node("label",t("De onde veio")),way=node("select"),[real,cents]=field("Valor em reais","cents"),[foreign,usd]=field("Valor em dólar","usd"),[worth,rate]=field("Quanto vale 1 dólar, em reais","rate",state.dollar?rateText(state.dollar):""),
        pair=group("adm-pair",foreign,worth),whose=node("p",undefined,"adm-muted"),again=button(t(state.rate?.bank?"Voltar para a automática":"Usar a guardada"),()=>{rate.value=rateText(state.dollar);draw();rate.focus();}),sum=node("p",undefined,"adm-answer"),fail=problem(),send=node("button",t("Somar"));card.noValidate=true;
      const request=crypto.randomUUID(); // two taps, or a lost answer, add it once
      way.name="way";for(const [id,text] of Object.entries(GIFT_WAYS))way.add(new Option(t(text),id));origin.append(way);send.type="submit";sum.setAttribute("role","status");
      const total=()=>{const amount=centsOf(usd.value),value=rateOf(rate.value);return amount&&value?{amount,value,cents:Math.max(1,Math.round(amount*value/10000))}:null;};
      const draw=()=>{const github=way.value==="github",all=github&&total();real.hidden=github;pair.hidden=!github;sum.hidden=!all;sum.textContent=all?t("Dá {money}.",{money:reais(all.cents)}):"";
        const own=rateOf(rate.value)!==state.dollar;whose.hidden=!github||!state.rate||!state.dollar;again.hidden=whose.hidden||!own;whose.textContent=t(own?"Na mão, só nesta doação.":state.rate?.bank?"Automática, do Banco Central, {day}.":"A que você guardou.",{day:state.rate?.day?dayText(state.rate.day):""});};
      way.onchange=usd.oninput=rate.oninput=draw;draw();
      card.onsubmit=event=>{
        event.preventDefault();const github=way.value==="github",all=github&&total(),amount=github?all?.amount:centsOf(cents.value);
        if(!amount){const wrong=github?centsOf(usd.value)?rate:usd:cents;fail.textContent=wrong===rate?rateFault():wrong===usd?t("Escreva um valor de 1 dólar a 1 milhão. Exemplo: {example}",{example:plain(1050)}):amountFault();wrong.focus();return;}
        const money=reais(github?all.cents:amount);
        void change(fail,t("Somar uma doação"),github?t("{usd}, com o dólar a {rate}: vai somar {money} neste mês.",{usd:dollars(amount),rate:rateMoney(all.value),money}):t("Vai somar {money} neste mês.",{money}),
          ()=>rpc("support_gift",{way:way.value,amount,dollar:github?all.value:null,request}),t("{money} somados.",{money}));
      };
      card.append(heading(t("Somar uma doação")),node("p",t("Para o que não entrou sozinho. O nome de quem doou não é guardado."),"adm-muted"),origin,real,pair,whose,again,sum,fail,send);return card;
    }
    function receivedCard() {
      const list=node("ol",undefined,"adm-history"),fail=problem();
      for(const entry of state.entries){
        const item=node("li"),money=reais(entry.cents),from=t(entry.source==="livepix"?"LivePix":GIFT_WAYS[entry.way]??"Somada à mão")+(entry.usd?" · "+dollars(entry.usd):"");
        item.append(group("adm-barline",node("strong",money),node("span",when(entry.at))),group("adm-barline",node("span",entry.undone?t("Desfeita")+" · "+from:from)));
        if(!entry.undone){const undo=button(t("Desfazer"),()=>change(fail,t("Desfazer uma doação"),t("Vai tirar {money} da conta deste mês. Use quando o dinheiro foi devolvido.",{money}),()=>rpc("support_undo",{entry:entry.id}),t("Doação desfeita."),t("Esta doação já tinha sido desfeita.")));undo.setAttribute("aria-label",t("Desfazer")+": "+money);item.lastChild.append(undo);}
        list.append(item);
      }
      return group("adm-card",heading(t("Doações recebidas")),fail,list);
    }
    // ---- The badge. The person says how and when; the owner looks at LivePix or GitHub and decides. The request is gone after that.
    const crewed=(name,body)=>async()=>{crew=await rpc(name,body);return state;},moved=()=>t("Isto já tinha mudado. Confira como está agora.");
    function requestsCard() {
      const fail=problem(),list=node("ol",undefined,"adm-goals"),open=node("label",undefined,"adm-check"),box=node("input");
      for(const row of crew.requests){
        const item=node("li"),who=node("strong",nameOf(row.person,row.name)),monthly=row.kind==="month",[label,until]=field("Selo até","until",monthAfter(row.until&&row.until>row.day?row.until:row.day),"date");
        limits(until);item.dataset.person=row.person;
        item.append(who,node("p",[t(row.way==="pix"?"Pix":"Cartão"),t(monthly?"Todo mês":"Uma vez só"),dayText(row.day)].join(" · ")),...(monthly?[label]:[]),
          group("adm-pair",button(t("Confirmar"),()=>{
            const date=monthly?dated(until,fail):null;if(date===undefined)return;
            void change(fail,t("Confirmar apoio"),t(monthly?"{person} ganha o selo até {day} e as conquistas Apoiador e Patrocinador.":"{person} ganha a conquista Apoiador.",{person:who.textContent,day:date&&dayText(date)}),crewed("sponsor_give",{person:row.person,until:date,asked:true}),t("Apoio confirmado."),moved());
          },"adm-primary"),button(t("Recusar"),()=>change(fail,t("Recusar pedido"),t("O pedido some, sem aviso. A pessoa pode pedir de novo."),crewed("sponsor_refuse",{person:row.person}),t("Pedido recusado."),moved()))));
        list.append(item);
      }
      box.type="checkbox";box.checked=crew.open;box.onchange=()=>{const next=box.checked;box.checked=crew.open;void change(fail,t("Pedidos de selo"),t(next?"“Já apoiei” volta a aparecer no app.":"“Já apoiei” some do app. Quem tem selo continua com ele."),crewed("sponsor_open",{open:next}),t(next?"Pedidos abertos.":"Pedidos fechados."));};
      open.append(box,node("span",t("Aceitar pedidos de selo no app")));
      return group("adm-card",heading(t("Pedidos de selo")),node("p",t(crew.requests.length?"Antes de confirmar, confira no LivePix ou no GitHub se a doação existe.":"Nenhum pedido agora."),"adm-muted"),...(crew.requests.length?[list]:[]),fail,button(t("Dar selo a alguém"),()=>go("support","find")),open);
    }
    function endingCard() {
      const fail=problem(),list=node("ol",undefined,"adm-goals"),today=dayOf(0);
      for(const row of crew.ending){
        const item=node("li"),who=node("strong",nameOf(row.person,row.name));item.dataset.person=row.person;
        item.append(who,node("p",t(row.until<today?"Venceu em {day}":"Vale até {day}",{day:dayText(row.until)})),group("adm-pair",
          button(t("Renovar por mais um mês"),()=>change(fail,t("Renovar por mais um mês"),t("O selo de {person} vale por mais um mês.",{person:who.textContent}),crewed("sponsor_renew",{person:row.person,seen:row.until}),t("Selo renovado."),moved())),
          ...(row.until<today?[]:[button(t("Tirar selo"),()=>change(fail,t("Tirar selo"),t("O selo de {person} some agora. As conquistas ficam.",{person:who.textContent}),crewed("sponsor_end",{person:row.person}),t("Selo tirado."),moved()))])));list.append(item);
      }
      return group("adm-card",heading(t("Selos perto de vencer")),fail,list);
    }
    // Straight to a person, found by name.
    function giveCard(id,name) {
      const card=node("form",undefined,"adm-card"),title=heading(nameOf(id,name)),fail=problem(),kind=node("select"),box=node("label",t("Como apoiou")),[label,until]=field("Selo até","until",monthAfter(dayOf(0)),"date"),send=node("button",t("Confirmar"),"adm-primary");
      limits(until);card.noValidate=true;card.dataset.person=id;send.type="submit";kind.name="kind";kind.add(new Option(t("Todo mês"),"month"));kind.add(new Option(t("Uma vez só"),"once"));box.append(kind);kind.onchange=()=>{label.hidden=kind.value==="once";};
      card.onsubmit=event=>{
        event.preventDefault();const monthly=kind.value==="month",date=monthly?dated(until,fail):null;if(date===undefined)return;
        void change(fail,t("Confirmar apoio"),t(monthly?"{person} ganha o selo até {day} e as conquistas Apoiador e Patrocinador.":"{person} ganha a conquista Apoiador.",{person:title.textContent,day:date&&dayText(date)}),crewed("sponsor_give",{person:id,until:date}),t("Apoio confirmado."));
      };
      card.append(title,box,label,fail,send);return card;
    }
    const paint=()=>box.replaceChildren(...(chosen?[giveCard(...chosen),button(t("Voltar para o apoio"),()=>go("support"))]:[monthCard(),...(crew.requests.length?[requestsCard()]:[]),...(crew.ending.length?[endingCard()]:[]),githubCard(),addCard(),...(state.entries.length?[receivedCard()]:[]),goalsCard(),...(crew.requests.length?[]:[requestsCard()])]));
    box.append(node("p",t("Carregando…"),"adm-muted"));
    try{
      await guard(reload);if(!alive(mark))return;
      if(seek){box.replaceChildren();findPerson(box,mark,(id,name)=>{chosen=[id,name];paint();box.querySelector("h2").focus({preventScroll:true});});}else paint();
    }
    catch(error){
      if(!alive(mark))return;
      if(missing(error))box.replaceChildren(group("adm-card",heading(t("O apoio ainda não foi ligado")),node("p",t("O app funciona normalmente. Falta só instalar o apoio no servidor."))));
      else failure(box,error,()=>go("support"));
    }
  }

  // ---- History
  function sentence(row) {
    const mine=row.actor===options.user,who=nameOfStaff(row.actor),person=row.subject===options.user?t("Você"):names.get(row.subject)||t("uma pessoa"),d=row.details??{};
    const say=(own,other)=>t(mine?own:other,{who,person});
    if(row.action==="report.review"){const verb={dismissed:"arquivou",substantiated:"confirmou",open:"reabriu"}[d.decision];if(verb)return say("Você "+verb+" uma denúncia","{who} "+verb+" uma denúncia");}
    if(row.action==="community.show"){const verb=d.shown?"mostrou uma sugestão na Comunidade":"tirou uma sugestão da Comunidade";return say("Você "+verb,"{who} "+verb);}
    if(row.action==="community.review"){const verb=d.after==="accepted"?"aceitou uma sugestão":d.after==="declined"?"recusou uma sugestão":"respondeu a uma sugestão";return say("Você "+verb,"{who} "+verb);}
    if(row.action==="fault.review")return say("Você cuidou de falhas do app","{who} cuidou de falhas do app");
    if(row.action==="content.review")return say("Você cuidou de relatos de conteúdo","{who} cuidou de relatos de conteúdo");
    if(row.action==="content.block")return say("Você impediu alguém de mandar relatos","{who} impediu alguém de mandar relatos");
    if(row.action==="content.unblock")return say("Você permitiu relatos de novo","{who} permitiu relatos de novo");
    if(row.action==="player.measure")return d.days?say("Você suspendeu {person}","{who} suspendeu {person}"):say("Você avisou {person}","{who} avisou {person}");
    if(row.action==="player.lift")return say("Você desfez um aviso ou uma suspensão","{who} desfez um aviso ou uma suspensão");
    if(row.action==="staff.change")return !d.after?say("Você tirou {person} da equipe","{who} tirou {person} da equipe"):!d.before?say("Você colocou {person} na equipe","{who} colocou {person} na equipe"):say("Você mudou o acesso de {person}","{who} mudou o acesso de {person}");
    if(row.action==="signup.rules"){const open=(d.after?.google&&!d.before?.google)||(d.after?.email&&!d.before?.email);return open?say("Você abriu o cadastro","{who} abriu o cadastro"):say("Você fechou o cadastro","{who} fechou o cadastro");}
    const support={"support.goals":"mudou as metas de apoio","support.add":"somou uma doação","support.undo":"desfez uma doação","support.connect":"pediu para ligar os avisos do LivePix","support.dollar":"mudou a cotação do dólar","support.rate":"voltou para a cotação automática","support.month":"somou as doações mensais",
      "sponsor.give":"reconheceu o apoio de {person}","sponsor.refuse":"recusou um pedido de selo","sponsor.end":"tirou o selo de {person}","sponsor.open":"mudou os pedidos de selo"}[row.action];
    if(support)return say("Você "+support,"{who} "+support);
    if(row.action.startsWith("capacity."))return say("Você mudou os limites do servidor","{who} mudou os limites do servidor");
    if(row.action==="owner.bootstrap")return say("Você virou proprietário","{who} virou proprietário");
    if(row.action==="owner.recover")return t("A propriedade passou para outra conta");
    return say("Você fez uma mudança na administração","{who} fez uma mudança na administração");
  }
  const nameOfStaff=id=>names.get(id)||t("Alguém da equipe");
  function auditScreen(mark) {
    const box=group("adm-cards");body.append(box);if(lists.audit&&stale("audit"))lists.audit=null;
    const paint=()=>{
      const all=rows("audit"),list=node("ol",undefined,"adm-history");
      for(const row of all){
        const item=node("li"),after=row.action==="staff.change"&&row.details?.after,can=after&&canDo(after.permissions??[]);
        item.append(node("p",sentence(row)+", "+when(row.at)+"."));if(can)item.append(node("p",t(ADMIN_ROLES[after.role]??"Colaborador")+": "+can+".","adm-muted"));
        item.append(details("Ver detalhes",node("p",t("Registro {id}",{id:row.id})),...(row.actor?[node("p",t("Quem fez: {id}",{id:row.actor}))]:[]),node("p",t("Sobre: {id}",{id:row.subject})),...(row.details?.incident?[node("p",row.details.incident)]:[]),...(row.details?.reason?[node("p",row.details.reason)]:[])));list.append(item);
      }
      box.replaceChildren(all.length?list:node("p",t("Nada registrado ainda."),"adm-empty"));
      if(!ended("audit")){const more=button(t("Mostrar mais"),async()=>{more.disabled=true;try{await guard(()=>fill("audit","all",1));if(alive(mark))paint();}catch(error){if(alive(mark)&&!error.stopped){more.disabled=false;say(explain(error));}}});box.append(more);}
    };
    return show(mark,box,()=>fill("audit"),paint);
  }

  // ---- Entry
  async function enter(area=null) {
    const mark=++turn;say("");
    // The right code stays on the screen until the first screen is ready.
    if(!body.querySelector(".adm-code"))body.replaceChildren(node("p",t("Carregando…"),"adm-muted"));
    try{await readAccess();if(alive(mark)){options.entered?.();go(area);}}
    catch(error){
      if(!alive(mark)||error.stopped)return;
      if(refused(error)||error.status===401)return end(t(error.status===401?"Sua sessão terminou. Entre de novo na sua conta.":"Sua conta não tem acesso à administração."));
      failure(body,error,()=>enter(area));
    }
  }
  function start() {
    options.title(t("Administração"),true,place);placeBack(!options.leave);
    if(options.confirmed)return enter();
    const form=codeForm(t("Confirme que é você"),t("Digite os 6 números que aparecem agora no seu aplicativo autenticador."),()=>void enter(),null);
    body.replaceChildren(form);form.start();
  }
  start();
  return Object.freeze({back,close,go,
    redraw() {if(access)go(place.area,place.step,{focus:false});else if(!closed)start();},
    get area() {return place.area;},get closed() {return closed;},get allowed() {return ADMIN_AREAS.filter(([id])=>may(id)).map(([id])=>id);}});
}

/* Whoever has just been called to the team and has no authenticator yet. role · key() asks the server for a new key · elevate(factor,code)
   confirms the first code · done() · title(text) · placeBack(button) · leave(). The key lives only on this screen. */
Object.assign(ADMIN_TEXT,{
  "Você entrou para a equipe":["You joined the team","Entraste en el equipo"],
  "Seu papel é {role}. Falta só ligar um aplicativo autenticador, que mostra um código novo a cada 30 segundos e protege a Administração.":["Your role is {role}. You only need to turn on an authenticator app, which shows a new code every 30 seconds and protects the Administration.","Tu papel es {role}. Solo falta activar una aplicación de autenticación, que muestra un código nuevo cada 30 segundos y protege la Administración."],
  "Instale um autenticador, como o Google Authenticator. Se você já usa um, serve o mesmo.":["Install an authenticator, such as Google Authenticator. If you already use one, it will do.","Instala un autenticador, como Google Authenticator. Si ya usas uno, sirve el mismo."],
  "Volte aqui e toque em Criar minha chave.":["Come back here and tap Create my key.","Vuelve aquí y toca Crear mi clave."],
  "Criar minha chave":["Create my key","Crear mi clave"],"Criando a chave…":["Creating the key…","Creando la clave…"],
  "Sua chave":["Your key","Tu clave"],"Copiar chave":["Copy key","Copiar clave"],"Chave copiada.":["Key copied.","Clave copiada."],
  "Não deu para copiar. Segure o dedo na chave e copie.":["It could not be copied. Hold your finger on the key and copy it.","No se pudo copiar. Mantén el dedo sobre la clave y cópiala."],
  "No autenticador, toque em + e em Inserir chave de configuração.":["In the authenticator, tap + and then Enter a setup key.","En el autenticador, toca + y luego Ingresar clave de configuración."],
  "Em nome da conta, escreva LanceMate. Cole a chave e salve.":["As the account name, type LanceMate. Paste the key and save.","En el nombre de la cuenta, escribe LanceMate. Pega la clave y guarda."],
  "Com o app aberto em outro aparelho, dá para apontar a câmera do autenticador para este desenho.":["With the app open on another device, you can point the authenticator's camera at this drawing.","Con la app abierta en otro dispositivo, puedes apuntar la cámara del autenticador a este dibujo."],
  "Desenho da chave para a câmera":["Drawing of the key for the camera","Dibujo de la clave para la cámara"],
  "Não mostre a chave a ninguém. Quem tem ela consegue gerar os seus códigos.":["Do not show the key to anyone. Whoever has it can generate your codes.","No muestres la clave a nadie. Quien la tiene puede generar tus códigos."],
  "Agora o código":["Now the code","Ahora el código"],
  "Digite os 6 números que o autenticador mostra para LanceMate.":["Type the 6 numbers the authenticator shows for LanceMate.","Escribe los 6 números que muestra el autenticador para LanceMate."],
  "Esta chave não vale mais. Volte, crie outra e apague a antiga do autenticador.":["This key no longer works. Go back, create another and delete the old one from the authenticator.","Esta clave ya no sirve. Vuelve, crea otra y borra la antigua del autenticador."],
});
function createAdminWelcome(root,options) {
  const t=adminWords(options.language);let closed=false,turn=0,shown=false;
  const make=(tag,className,words)=>{const item=document.createElement(tag);if(className)item.className=className;if(words)item.textContent=words;return item;};
  const button=(words,act,className)=>{const item=make("button",className,words);item.type="button";item.onclick=act;return item;};
  const steps=(...lines)=>{const list=make("ol","adm-steps");for(const line of lines)list.append(make("li","",t(line)));return list;};
  const body=make("div","adm-body adm-welcome");root.classList.add("adm");root.replaceChildren(body);
  const offline=error=>!error.status;
  const place=()=>options.placeBack(button(t("Voltar"),()=>{if(!back())options.leave();}));
  function intro() {
    turn++;shown=false;options.title(t("Administração"));place();
    const heading=make("h2","",t("Você entrou para a equipe")),fail=make("p","adm-error"),create=button(t("Criar minha chave"),()=>void reveal(create,fail),"adm-primary");
    heading.tabIndex=-1;fail.setAttribute("role","alert");
    body.replaceChildren(heading,make("p","adm-muted",t("Seu papel é {role}. Falta só ligar um aplicativo autenticador, que mostra um código novo a cada 30 segundos e protege a Administração.",{role:t(ADMIN_ROLES[options.role]||"").toLocaleLowerCase()})),
      steps("Instale um autenticador, como o Google Authenticator. Se você já usa um, serve o mesmo.","Volte aqui e toque em Criar minha chave."),create,fail);
    heading.focus({preventScroll:true});
  }
  async function reveal(create,fail) {
    const mark=++turn;create.disabled=true;create.textContent=t("Criando a chave…");fail.textContent="";
    try{const key=await options.key();if(!closed&&mark===turn)keyScreen(key);}
    catch(error){
      if(closed||mark!==turn||error.name==="AbortError")return;
      create.disabled=false;create.textContent=t("Criar minha chave");
      fail.textContent=t(error.status===429?"Muitas tentativas. Espere um pouco e tente de novo.":offline(error)?"Sem internet. Tente de novo quando a conexão voltar.":"Não foi possível concluir a operação.");
    }
  }
  function keyScreen({id,secret,picture}) {
    shown=true;place();
    const card=make("section","adm-card adm-key"),name=make("h2","",t("Sua chave")),code=make("code","",secret.replace(/(.{4})(?=.)/g,"$1 ")),said=make("p","adm-muted");
    name.tabIndex=-1;said.setAttribute("role","status");
    const copy=button(t("Copiar chave"),async()=>{
      try{await navigator.clipboard.writeText(secret);said.textContent=t("Chave copiada.");}
      catch(_){said.textContent=t("Não deu para copiar. Segure o dedo na chave e copie.");}
    });
    card.append(name,code,copy,said);
    // The drawing comes from the account service. As the source of an image, nothing inside it runs.
    if(typeof picture==="string"&&/^\s*(?:<\?xml|<svg)/.test(picture)) {
      const drawing=make("img","adm-qr"),other=make("div","adm-other");drawing.alt=t("Desenho da chave para a câmera");drawing.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(picture);
      other.append(drawing,make("p","adm-muted",t("Com o app aberto em outro aparelho, dá para apontar a câmera do autenticador para este desenho.")));card.append(other);
    }
    const form=adminCodeForm({t,factors:[{id}],title:t("Agora o código"),text:t("Digite os 6 números que o autenticador mostra para LanceMate."),
      verify:options.elevate,alive:()=>!closed,done:()=>options.done(),
      explain:error=>error.status===404?t("Esta chave não vale mais. Volte, crie outra e apague a antiga do autenticador."):error.status===429?t("Muitas tentativas. Espere um pouco e tente de novo."):offline(error)?t("Sem internet. Tente de novo quando a conexão voltar."):""});
    form.classList.add("adm-first");
    body.replaceChildren(card,steps("No autenticador, toque em + e em Inserir chave de configuração.","Em nome da conta, escreva LanceMate. Cole a chave e salve."),
      make("p","adm-warn",t("Não mostre a chave a ninguém. Quem tem ela consegue gerar os seus códigos.")),form);
    name.focus({preventScroll:true});
  }
  function back() {if(!shown)return false;intro();return true;}
  intro();
  return Object.freeze({back,close(){closed=true;turn++;},redraw(){if(!closed&&!shown)intro();},go(){},area:"welcome",allowed:[],get closed(){return closed;}});
}
