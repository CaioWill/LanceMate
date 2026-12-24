/* SPDX-License-Identifier: AGPL-3.0-only */
/* Envio dos relatos de conteúdo, igual no xadrez e no inglês. Só funciona quando raw/online.json diz "reports": true.
   Estados de um relato: "guardado" (só neste aparelho), "fila" (a pessoa mandou enviar), "enviado" e "recusado".
   Sem internet ou com o servidor parado, o relato espera na fila; mandar de novo não repete, porque o id é o mesmo. */
(function(root){
"use strict";
const PATH="/rest/v1/rpc/lance_report_content",FIELDS=["v","id","curso","unidade","item","parte","categoria","trecho","esperado","texto","resposta","versao","idioma"];
const SENDER="lcReportSender",PAUSE="lcReportPause",UUID=/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const read=(s,k)=>{try{return s.getItem(k);}catch(e){return null;}},write=(s,k,v)=>{try{v===null?s.removeItem(k):s.setItem(k,v);}catch(e){}};
/* número aleatório só dos relatos: não identifica a pessoa nem o aparelho, não vai no backup e some ao reinstalar */
function sender(store){const old=read(store,SENDER);if(UUID.test(old||""))return old;const id=crypto.randomUUID();write(store,SENDER,id);return id;}
/* só o que a pessoa viu na tela; data e estado ficam no aparelho */
function payload(x){const out={};for(const k of FIELDS)if(x[k]!==undefined&&(k!=="resposta"||x.categoria==="resposta"&&x.resposta))out[k]=x[k];return out;}
const day=t=>new Date(t).toLocaleDateString("en-CA",{timeZone:"America/Sao_Paulo"});
/* pausa: "daily" e "full" valem até o dia virar; "blocked", até a data do servidor; "later" (sem internet), dez minutos */
function paused(store,now){
  let p=null;try{p=JSON.parse(read(store,PAUSE)||"null");}catch(e){}
  if(!p||typeof p!=="object")return null;
  const on=p.why==="daily"||p.why==="full"?p.day===day(now):p.why==="blocked"?p.until===null||p.until>now:p.why==="later"?Number.isFinite(p.at)&&now-p.at>=0&&now-p.at<6e5:false;
  if(!on){write(store,PAUSE,null);return null;}
  return p;
}
/* post(path, body, token) devolve {ok, status, json()} ou lança quando não há conexão */
async function flush(list,{post,store,save=()=>{},token="",now=Date.now,force=false}){
  const wait=()=>list.filter(x=>x.estado==="fila"),held=paused(store,now());let sent=0;
  if(held&&!token&&!(force&&(held.why==="later"||held.why==="blocked")))return {sent,left:wait().length,why:held.why,until:held.until??null};
  const stop=(why,until=null)=>{write(store,PAUSE,JSON.stringify({why,day:day(now()),at:now(),until}));return {sent,left:wait().length,why,until};};
  const id=sender(store);
  for(const x of wait()){
    let answer,data=null;const body=JSON.stringify({sender_code:id,report:payload(x)});
    try{
      answer=await post(PATH,body,token);if(answer.status===401&&token){token="";answer=await post(PATH,body,"");}
      data=await answer.json().catch(()=>null);
    }catch(e){return stop("later");}
    if(answer.ok&&/^(sent|repeated)$/.test(data?.status)){x.estado="enviado";sent++;save();continue;}
    if(answer.ok&&/^(daily|full|blocked)$/.test(data?.status)){const t=data.until?Date.parse(data.until):NaN;return stop(data.status,Number.isFinite(t)?t:null);}
    if(answer.status===400&&/^(22023|22P05|22P02)$/.test(data?.code)){x.estado="recusado";save();continue;}   // o servidor não aceita este formato: não insiste
    return stop("later");
  }
  write(store,PAUSE,null);return {sent,left:0,why:null,until:null};
}
/* o que dizer depois de mandar; "left" é quantos ficaram */
const SAY={
  "pt-BR":{one:"Relato enviado. Obrigado!",many:"{n} relatos enviados. Obrigado!",none:"Nada para enviar.",daily:"Você já mandou 5 hoje.",full:"Hoje já chegaram muitos relatos.",
    rest1:"Este fica guardado e vai amanhã.",rest:"Os outros {n} ficam guardados e vão amanhã.",until:"O envio de relatos está pausado até {day}. O resto do app continua igual.",paused:"O envio de relatos está pausado. O resto do app continua igual.",
    later1:"Relato guardado neste aparelho. Ele vai quando a conexão voltar.",later:"{n} relatos guardados neste aparelho. Eles vão quando a conexão voltar."},
  en:{one:"Report sent. Thank you!",many:"{n} reports sent. Thank you!",none:"Nothing to send.",daily:"You have already sent 5 today.",full:"Many reports have already arrived today.",
    rest1:"This one is saved and goes tomorrow.",rest:"The other {n} are saved and go tomorrow.",until:"Sending reports is paused until {day}. The rest of the app stays the same.",paused:"Sending reports is paused. The rest of the app stays the same.",
    later1:"Report saved on this device. It goes when the connection is back.",later:"{n} reports saved on this device. They go when the connection is back."},
  es:{one:"Informe enviado. ¡Gracias!",many:"{n} informes enviados. ¡Gracias!",none:"Nada que enviar.",daily:"Ya enviaste 5 hoy.",full:"Hoy ya llegaron muchos informes.",
    rest1:"Este queda guardado y se envía mañana.",rest:"Los otros {n} quedan guardados y se envían mañana.",until:"El envío de informes está en pausa hasta el {day}. El resto de la app sigue igual.",paused:"El envío de informes está en pausa. El resto de la app sigue igual.",
    later1:"Informe guardado en este dispositivo. Se envía cuando vuelva la conexión.",later:"{n} informes guardados en este dispositivo. Se envían cuando vuelva la conexión."}};
function message({sent,left,why,until},language="pt-BR"){
  const S=SAY[language]||SAY["pt-BR"],put=(t,n)=>t.replace("{n}",n);
  if(!why)return sent?sent===1?S.one:put(S.many,sent):S.none;
  if(why==="blocked")return until?S.until.replace("{day}",new Date(until).toLocaleDateString(language,{timeZone:"America/Sao_Paulo"})):S.paused;
  if(why==="later")return left===1?S.later1:put(S.later,left);
  return S[why==="full"?"full":"daily"]+" "+(left===1?S.rest1:put(S.rest,left));
}
const NOTICE="Mande só problemas de verdade. Quem usar para brincadeira ou ofensa pode ser bloqueado.";
/* o endereço do servidor; null quando o envio está desligado */
async function config(get=root.fetch,base="./raw/"){
  try{
    const r=await get(base+"online.json",{signal:AbortSignal.timeout(3000)});if(!r.ok)return null;const c=await r.json(),url=new URL(c.url);
    return c.reports===true&&/^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(url.href)&&/^sb_publishable_[A-Za-z0-9_-]{15,180}$/.test(c.publishableKey)?{url:url.origin,key:c.publishableKey}:null;
  }catch(e){return null;}
}
function transport(c){
  return (path,body,token)=>root.LanceOnline?root.nativeOnlineExchange(path,body,AbortSignal.timeout(15000),token):
    root.fetch(c.url+path,{method:"POST",body,headers:{"Content-Type":"application/json",apikey:c.key,...(token?{Authorization:"Bearer "+token}:{})},signal:AbortSignal.timeout(15000),credentials:"omit",redirect:"error",referrerPolicy:"no-referrer"});
}
root.LanceReports={PATH,NOTICE,sender,payload,paused,flush,message,config,transport};
if(typeof module!=="undefined")module.exports=root.LanceReports;
})(typeof window==="undefined"?globalThis:window);
