/* SPDX-License-Identifier: AGPL-3.0-only */
// LivePix tells here that a donation arrived. The notice is not signed, so nothing in it is believed: only the identifier is used, and the
// amount is asked from the LivePix API. The name and the message of who donated are never kept, returned or written to a log.
export const API="https://api.livepix.gg", TOKEN="https://oauth.livepix.gg/oauth2/token", SCOPE="payments:read messages:read webhooks";
// The list of notices has a limit that LivePix shares among accounts, so it is often full. HOLD is what fits in one request of the app, which gives
// up after 12 seconds; a longer wait is told to the screen, which counts it and asks again.
export const HOLD=5;
const ID=/^[A-Za-z0-9_-]{8,64}$/;

class Unavailable extends Error {}
const rest=ms=>new Promise(done=>setTimeout(done,ms));
const secondsOf=answer=>{const text=answer.headers?.get("retry-after")??"";return /^\d{1,6}$/.test(text)?Number(text):60;};
const same=(a,b)=>{if(typeof a!=="string"||a.length!==b.length)return false;let odd=0;for(let i=0;i<b.length;i++)odd|=a.charCodeAt(i)^b.charCodeAt(i);return odd===0;};

/* rpc(name,args) runs with the service key and throws on failure. client {id,secret} comes from the secrets of the function. */
export function livePix({rpc,client,fetch}) {
  const ask=(url,options)=>fetch(url,{...options,redirect:"error",signal:AbortSignal.timeout(8000)}).catch(()=>{throw new Unavailable("network");});
  async function token() {
    const kept=await rpc("lance_support_token");
    if(kept.token)return kept.token;
    if(!kept.ask)throw new Unavailable("wait");
    const answer=await ask(TOKEN,{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},
      body:new URLSearchParams({grant_type:"client_credentials",client_id:client.id,client_secret:client.secret,scope:SCOPE}).toString()});
    const data=await answer.json().catch(()=>null);
    if(!answer.ok||typeof data?.access_token!=="string"||data.access_token.length>8000)throw Object.assign(new Unavailable("token"),{refused:answer.status>=400&&answer.status<500&&answer.status!==429});
    await rpc("lance_support_keep",{pass:data.access_token,seconds:Number.isFinite(data.expires_in)?Math.floor(data.expires_in):600});
    return data.access_token;
  }
  async function call(path,options={}) {
    const answer=await ask(API+path,{...options,headers:{authorization:"Bearer "+await token(),accept:"application/json",...(options.body&&{"content-type":"application/json"})}});
    if(answer.status===401)await rpc("lance_support_keep",{pass:null,seconds:0}); // the next one asks for a fresh pass
    return {status:answer.status,ok:answer.ok,seconds:answer.status===429?secondsOf(answer):0,data:(await answer.json().catch(()=>null))?.data};
  }
  return {call};
}

// What counts of a donation, or null. When the donor pays the fee, the fee is not a donation.
export function amountOf(kind,data) {
  if(data?.currency!=="BRL"||!Number.isSafeInteger(data.amount))return null;
  const cents=kind==="message"&&data.coverFees===true&&Number.isSafeInteger(data.fee)?data.amount-data.fee:data.amount;
  const at=typeof data.createdAt==="string"?new Date(data.createdAt):null;
  return cents>0&&cents<=100000000&&at&&Number.isFinite(at.getTime())?{cents,at:at.toISOString()}:null;
}

export async function handleNotice({key,text,rpc,client,fetch}) {
  const link=await rpc("lance_support_link");
  if(!same(key,link.key))return {status:404,body:{error:"Não encontrado."}};
  let notice;try{notice=JSON.parse(text);}catch{return {status:400,body:{error:"Aviso inválido."}};}
  const id=notice?.resource?.id;
  if(typeof id!=="string"||!ID.test(id))return {status:400,body:{error:"Aviso inválido."}};
  if(notice.event!=="new"||notice.resource.type!==link.source||notice.clientId!==client.id)return {status:200,body:{message:"ignored"}};
  if(!await rpc("lance_support_look"))return {status:429,body:{error:"Espere."}};
  const found=await livePix({rpc,client,fetch}).call("/v2/"+link.source+"s/"+id);
  // Anything but 200 makes LivePix tell again later.
  if(!found.ok)return {status:found.status===404?404:503,body:{error:"Consulta indisponível."}};
  if(found.data?.id!==id)return {status:503,body:{error:"Consulta indisponível."}};
  const amount=amountOf(link.source,found.data);
  if(!amount)return {status:200,body:{message:"ignored"}};
  return {status:200,body:{message:await rpc("lance_support_record",{donation:id,cents:amount.cents,made_at:amount.at})}};
}

// The owner turns the notices on. Safe to repeat: what was found out is kept, and the address is registered only when it is missing.
export async function handleConnect({allowed,address,rpc,client,fetch,sleep=rest}) {
  if(!await allowed())return {status:403,body:{error:"Acesso administrativo indisponível.",code:"42501"}};
  if(!client.id||!client.secret)return {status:409,body:{error:"missing"}};
  const {call}=livePix({rpc,client,fetch}),link=await rpc("lance_support_link");
  const busy=answer=>answer.status===429?{status:409,body:{error:"wait",seconds:answer.seconds}}:{status:502,body:{error:"livepix"}};
  let kind=link.source,hold=HOLD;
  // Right after the time LivePix asked for, before the others use the limit up again.
  const hooked=async options=>{
    const answer=await call("/v2/webhooks",options);
    if(answer.status!==429||answer.seconds>hold)return answer;
    hold-=answer.seconds+1;await sleep(answer.seconds*1000+100+Math.floor(Math.random()*200));
    return call("/v2/webhooks",options);
  };
  if(!kind){
    // The documentation does not say if a donation made on the page is a payment or only a message: see which list has it.
    const payments=await call("/v2/payments?limit=1");if(!payments.ok)return busy(payments);
    if(payments.data?.length)kind="payment";
    else{
      const messages=await call("/v2/messages?limit=1");if(!messages.ok)return busy(messages);
      // Without any donation to look at, choosing would be a guess.
      if(!messages.data?.length)return {status:409,body:{error:"empty"}};
      kind="message";
    }
    await rpc("lance_support_linked",{kind,done:false});
  }
  const url=address+"/"+link.key,hooks=await hooked();
  if(!hooks.ok)return busy(hooks);
  if(!(Array.isArray(hooks.data)&&hooks.data.some(hook=>hook?.url===url))){
    const made=await hooked({method:"POST",body:JSON.stringify({url})});
    if(!made.ok)return busy(made);
  }
  await rpc("lance_support_linked",{kind,done:true});
  return {status:200,body:{connected:true}};
}

// GitHub Sponsors tells when a donation starts, changes or ends, and signs what it says. It sends nothing for each month of a monthly one: the
// Administration shows those to the owner. Who donated is read by nobody: only the two scrambled codes, the amount and the date leave here.
const hex=bytes=>[...new Uint8Array(bytes)].map(byte=>byte.toString(16).padStart(2,"0")).join("");
const scramble=async text=>hex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text)));
export async function handleGithub({signature,text,secret,rpc}) {
  if(!secret)return {status:503,body:{error:"unavailable"}};
  const signed=/^sha256=([a-f0-9]{64})$/.exec(signature??"");if(!signed)return {status:401,body:{error:"Assinatura inválida."}};
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["verify"]);
  if(!await crypto.subtle.verify("HMAC",key,Uint8Array.from(signed[1].match(/../g),pair=>parseInt(pair,16)),new TextEncoder().encode(text)))return {status:401,body:{error:"Assinatura inválida."}};
  let notice;try{notice=JSON.parse(text);}catch{return {status:400,body:{error:"Aviso inválido."}};}
  const gift=notice?.sponsorship,none={sponsorship:null,gift:null,usd:null,monthly:null,made_at:null};
  if(!gift)return typeof notice?.zen==="string"?{status:200,body:{message:await rpc("lance_support_github",{event:"ping",...none})}}:{status:400,body:{error:"Aviso inválido."}};
  if(!["created","tier_changed","cancelled"].includes(notice.action))return {status:200,body:{message:"ignored"}};
  const {node_id,created_at,tier}=gift,usd=tier?.monthly_price_in_cents,at=typeof created_at==="string"?new Date(created_at):null;
  if(typeof node_id!=="string"||!node_id||node_id.length>200||!Number.isSafeInteger(usd)||usd<1||usd>100000000||typeof tier.is_one_time!=="boolean"||!at||!Number.isFinite(at.getTime()))return {status:400,body:{error:"Aviso inválido."}};
  return {status:200,body:{message:await rpc("lance_support_github",{event:notice.action,sponsorship:await scramble("sponsorship|"+node_id),
    gift:await scramble(["gift",node_id,at.toISOString(),usd,tier.node_id??"",tier.created_at??""].join("|")),usd,monthly:!tier.is_one_time,made_at:at.toISOString()})}};
}

export async function guarded(run) {
  try{return await run();}
  catch(error){return error?.refused?{status:409,body:{error:"refused"}}:{status:503,body:{error:"unavailable"}};} // no detail: it could carry what LivePix answered
}
