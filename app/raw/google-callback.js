/* SPDX-License-Identifier: AGPL-3.0-only */
(() => {
  const url=new URL(location.href);
  const [flow,...otherFlows]=url.searchParams.getAll("flow");
  const codes=url.searchParams.getAll("code");
  const launching=url.searchParams.get("start")==="1";
  const projects=url.searchParams.getAll("project");
  const expected=projects.length===1&&/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(projects[0])?projects[0]:null;
  const status=document.getElementById("googleCallbackStatus");
  history.replaceState(null,"",url.pathname);
  if (otherFlows.length||!/^[A-Za-z0-9_-]{32}$/.test(flow??"")||typeof BroadcastChannel!=="function") return;
  const channel=new BroadcastChannel("lc-google-"+flow);
  if (!launching) {
    const said=url.searchParams.get("error_description")??"",refused=url.searchParams.get("error");
    const reason=/lance_account_exists/.test(said)?"exists":/lance_signup_busy/.test(said)?"busy":/lance_signup_/.test(said)?"closed":refused==="access_denied"?"cancelled":null;
    channel.postMessage({type:"return",code:codes.length===1?codes[0]:null,reason});
    channel.close();
    return;
  }
  if (!expected) {channel.close();return;}
  status.textContent="Conectando ao Google…";
  const timer=setTimeout(failed,15000);
  function failed() {
    clearTimeout(timer);
    channel.close();
    status.textContent="Não foi possível conectar. Volte à aba do LanceMate e inicie novamente.";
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
