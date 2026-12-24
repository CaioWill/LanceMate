// SPDX-License-Identifier: AGPL-3.0-only
// Test fixtures exclusively; no hosted service or actual account.
const A="a0000000-0000-4000-8000-000000000001",B="b0000000-0000-4000-8000-000000000002";
const host="https://recognitionfixture.supabase.co";
async function recognitionRoutes(context,base){
  const origin=new URL(base).origin;
  const state={denied:false,unavailable:false,calls:[]};
  await context.route("**/*",async route=>{
    const request=route.request(),u=new URL(request.url());
    if(u.origin===origin&&u.pathname.endsWith("/raw/online.json"))return route.fulfill({json:{url:host,publishableKey:"sb_publishable_test_only_0000000000000"}});
    if(u.origin===origin)return route.continue();
    if(u.origin!==host)return route.abort();
    const action=request.postDataJSON()||{},token=request.headers().authorization;
    if(u.pathname==="/auth/v1/token"){
      if(state.denied)return route.fulfill({status:401,json:{}});
      const id=action.email?.startsWith("b@")||action.refresh_token==="fixture-refresh-b"?B:A;
      return route.fulfill({json:{access_token:"fixture-"+id,refresh_token:"fixture-refresh-"+(id===A?"a":"b"),expires_in:3600,user:{id}}});
    }
    if(u.pathname==="/auth/v1/logout")return route.fulfill({status:204,body:""});
    if(token!=="Bearer fixture-"+A&&token!=="Bearer fixture-"+B)return route.fulfill({status:401,json:{}});
    state.calls.push({type:action.type,id:token.endsWith(A)?"a":"b"});
    if(state.denied)return route.fulfill({status:401,json:{}});
    if(state.unavailable)return route.fulfill({status:503,json:{}});
    if(action.type==="recognition"&&state.recognition)return route.fulfill({json:state.recognition});
    if(action.type==="ratingSummary")return route.fulfill({json:{ratings:[]}});
    if(action.type==="socialState")return route.fulfill({json:{profile:null,contacts:[],blocked:[],invites:[]}});
    if(action.type==="matchState")return route.fulfill({json:{queue:"idle"}});
    return route.fulfill({status:400,json:{}});
  });
  return state;
}
async function signRecognition(page,id="a",real=false){
  if(real){
    await page.evaluate(()=>selectTab("online",{account:true}));
    const form=page.locator("#roomLogin");
    await form.locator("[name=email]").fill(id+"@example.org");
    await form.locator("[name=password]").fill("fixture-only-password");
    await form.locator("button[type=submit],button:not([type])").first().click();
    await page.waitForFunction(()=>Boolean(recognitionScope()));
  }else{
    await page.evaluate(({id,host,A,B})=>{
      onlineRoom.config={url:host,key:"fixture"};
      onlineRoom.lan=false;
      const uuid=id==="a"?A:B;
      onlineRoom.session=roomSession({access_token:"fixture-"+uuid,refresh_token:"fixture-refresh-"+id,expires_in:3600,user:{id:uuid}});
    },{id,host,A,B});
  }
}
async function openRecognition(page){
  await page.evaluate(()=>selectTab("achievements"));
  await page.locator("#recognitionCatalog").waitFor();
}
async function realLocalMatch(page,click=true){
  await page.evaluate(()=>{selectTab("jogar");mode="2p";timeChoice=[0,0];newGame()});
  if(click){
    for(const [a,b] of [["f2","f3"],["e7","e5"],["g2","g4"],["d8","h4"]]){
      await page.locator('[data-square="'+a+'"]').click();
      await page.locator('[data-square="'+b+'"]').click();
    }
  }else await page.evaluate(()=>{for(const move of ["f3","e5","g4","Qh4#"])fmove(move)});
  await page.evaluate(()=>historyWrites);
}
async function seedRecognitionPresentation(page,n=1){
  // Presentation fixture: use the bounded local ledger, not legacy aggregate data.
  await page.evaluate(async n=>{
    const scope=recognitionScope(),date=Date.now();
    await recognitionTransaction(scope,data=>{
      data.events=[];data.awards=[];data.showcase=[];data.avatar="";data.frame="";data.celebrate=true;
      if(n>=1){
        const games=n>=4?50:1;
        for(let i=0;i<games;i++){
          const criteria=["veterano"];if(i===0){criteria.push("primeiro");if(n>=2)criteria.push("maia")}
          data.events.push({id:(i+1).toString(16).padStart(32,"0"),source:"local-game",criteria,version:1,authority:"local",state:"confirmed-local",date,conditions:{mode:n>=2?"bot":"2p",terminal:true,plies:4,maia:n>=2?2:0},provenance:"issued-grant+authenticated-read+source-v1",dependencies:["rules-engine","history-write"]});
        }
        data.awards.push({id:"primeiro",version:1,date,seen:true});
        if(n>=2)data.awards.push({id:"maia",version:1,date,seen:true});
        if(n>=3){
          data.events.push({id:"library:0",source:"library-exercise",criteria:["biblioteca"],version:1,authority:"local",state:"confirmed-local",date,conditions:{correct:true},provenance:"issued-grant+authenticated-read+source-v1",dependencies:["library-exercise","library-write"]});
          data.awards.push({id:"biblioteca",version:1,date,seen:true});
        }
        if(n>=4)data.awards.push({id:"veterano",version:1,date,seen:true});
      }
      return {changed:true,result:null};
    });
  },n);
}
module.exports={recognitionRoutes,signRecognition,openRecognition,realLocalMatch,seedRecognitionPresentation};
