/* SPDX-License-Identifier: AGPL-3.0-only */
(() => {
  const url=new URL(location.href);
  const [flow,...otherFlows]=url.searchParams.getAll("flow");
  const codes=url.searchParams.getAll("code");
  const launching=url.searchParams.get("start")==="1";
  const projects=url.searchParams.getAll("project");
  const expected=projects.length===1&&/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(projects[0])?projects[0]:null;
  const root=document.documentElement, status=document.getElementById("googleCallbackStatus"), wait=document.getElementById("googleCallbackWait"), button=document.getElementById("googleCallbackBack");
  const WORDS={
    "pt-BR":{open:"Conectando ao Google…",back:"Voltando ao LanceMate…",late:"Volte ao LanceMate para continuar.",gone:"O LanceMate não está mais aberto na outra janela. Abra de novo e entre com o Google.",
      done:"Pronto. Pode voltar ao LanceMate.",cancelled:"Você cancelou a entrada com o Google. Volte ao LanceMate para tentar de novo.",failed:"Não deu para concluir com o Google. Volte ao LanceMate para tentar de novo.",button:"Voltar ao LanceMate"},
    en:{open:"Connecting to Google…",back:"Returning to LanceMate…",late:"Go back to LanceMate to continue.",gone:"LanceMate is no longer open in the other window. Open it again and sign in with Google.",
      done:"Done. You can go back to LanceMate.",cancelled:"You cancelled the Google sign-in. Go back to LanceMate to try again.",failed:"Google sign-in could not be completed. Go back to LanceMate to try again.",button:"Back to LanceMate"},
    es:{open:"Conectando con Google…",back:"Volviendo a LanceMate…",late:"Vuelve a LanceMate para continuar.",gone:"LanceMate ya no está abierto en la otra ventana. Ábrelo de nuevo y entra con Google.",
      done:"Listo. Puedes volver a LanceMate.",cancelled:"Cancelaste la entrada con Google. Vuelve a LanceMate para intentarlo de nuevo.",failed:"No se pudo completar con Google. Vuelve a LanceMate para intentarlo de nuevo.",button:"Volver a LanceMate"}
  }[root.lang];
  // From here on this window has no way to touch the one that opened it: they only talk by the channel of this attempt.
  try {window.opener=null;} catch (_) {}
  if (root.dataset.season) document.getElementById("googleCallbackMark").src="./seasonal-brand/"+root.dataset.season+"-"+root.dataset.theme+".svg";
  button.textContent=WORDS.button;
  const say=(word,waiting=false)=>{status.textContent=WORDS[word];wait.hidden=!waiting;button.hidden=waiting;if (!waiting) button.focus();};
  // The page of the app that waits is still there: close and it appears. When it is not, or the browser does not close, the app opens here.
  const homeOpen=async()=>{try {return (await navigator.locks.query()).held.some(lock=>lock.name==="lc-google-home");} catch (_) {return false;}};
  const openHere=()=>location.replace(new URL("../index.html",location.href).href);
  button.onclick=async()=>{if (!await homeOpen()) return openHere();window.close();setTimeout(openHere,400);};
  history.replaceState(null,"",url.pathname);
  if (otherFlows.length||!/^[A-Za-z0-9_-]{32}$/.test(flow??"")||typeof BroadcastChannel!=="function") {say("late");return;}
  const channel=new BroadcastChannel("lc-google-"+flow);
  if (!launching) {
    const said=url.searchParams.get("error_description")??"",refused=url.searchParams.get("error");
    const reason=/lance_account_exists/.test(said)?"exists":/lance_signup_busy/.test(said)?"busy":/lance_signup_/.test(said)?"closed":refused==="access_denied"?"cancelled":null;
    let ended=false;
    say("back",true);
    // Only the page that started this attempt answers, and only it says how it ended.
    const late=setTimeout(async()=>{const home=await homeOpen();if (!ended) say(home?reason==="cancelled"?"cancelled":"late":"gone");},4000);
    channel.onmessage=({data})=>{
      if (data?.type==="received") {clearTimeout(late);window.close();}
      else if (data?.type==="result") {ended=true;clearTimeout(late);channel.close();window.close();say(data.outcome==="done"?"done":reason==="cancelled"?"cancelled":"failed");}
    };
    channel.postMessage({type:"return",code:codes.length===1?codes[0]:null,reason});
    return;
  }
  if (!expected) {channel.close();say("failed");return;}
  say("open",true);
  const timer=setTimeout(failed,15000);
  function failed() {
    clearTimeout(timer);
    channel.close();
    say("failed");
  }
  channel.onmessage=({data})=>{
    if (data?.type!=="navigate") {failed();return;}
    try {
      const next=new URL(data.url);
      const project=next.origin===expected&&next.pathname==="/auth/v1/authorize";
      const google=next.origin==="https://accounts.google.com"&&["/o/oauth2/v2/auth","/o/oauth2/auth"].includes(next.pathname)&&
        next.searchParams.getAll("redirect_uri").length===1&&next.searchParams.get("redirect_uri")===expected+"/auth/v1/callback"&&next.searchParams.get("response_type")==="code";
      if (next.protocol!=="https:"||next.username||next.password||next.port||next.hash||!(project||google)) return failed();
      clearTimeout(timer);
      channel.close();
      location.replace(next.href);
    } catch (_) {failed();}
  };
  channel.postMessage({type:"ready"});
})();
