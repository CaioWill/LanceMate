// SPDX-License-Identifier: AGPL-3.0-only
// A small server in memory with the same rules the database has. Fictional data, used only by tests.
const {capacityFixture}=require("./capacity-fixture.cjs");
const id=(group,number)=>group+"0000000-0000-4000-8000-"+String(number).padStart(12,"0");
const USER=id("1",1),FACTOR=id("1",2),CHALLENGE=id("1",3),PEOPLE={ana:id("2",1),bia:id("2",2),caua:id("2",3),duda:id("2",4)};
const LIMIT={owner:["staff.manage","reports.review","audit.read","community.review"],administrator:["reports.review","audit.read","community.review"],moderator:["reports.review","community.review"]};
const NOTES=["Ele escreveu ofensas no chat depois de perder.","Os lances eram perfeitos demais.",""];
function adminServer(options={}) {
  const role=options.role??"owner",now=Date.now(),ago=hours=>new Date(now-hours*3600000).toISOString();
  const s={role,invited:options.invited??null,noInvite:options.noInvite??false,permissions:options.permissions??LIMIT[role]??[],member:options.member??true,features:options.features??false,capacity:options.capacity===undefined?capacityFixture():options.capacity,
    codes:0,level:0,codeAt:0,sessions:0,down:new Set(),denied:false,expired:false,calls:[],writes:[],goodCode:"123456"};
  const report=(number,decision="open")=>({case_id:id("c",number),reported:Object.values(PEOPLE)[number%4],category:["abuse","fair_play","other"][number%3],note:NOTES[number%3],created_at:ago(number*5+1),revision:decision==="open"?0:1,decision,rationale:decision==="open"?null:"Falta de prova"});
  s.reports=options.reports??Array.from({length:options.many??2},(_,index)=>report(index+1)).concat(options.many===0?[]:[report((options.many??2)+1,"dismissed")]);
  s.reports.sort((a,b)=>b.created_at.localeCompare(a.created_at));
  s.history=new Map(s.reports.filter(row=>row.revision).map(row=>[row.case_id,[{revision:1,decision:row.decision,rationale:row.rationale,decided_at:ago(1)}]]));
  const suggestion=(number,state="received")=>({id:id("d",number),title:["Tabuleiro com contraste maior","Repetir o último áudio","Mais finais de torre"][number%3],category:["accessibility","idea","content"][number%3],description:"Seria bom ter isto no app. Ajudaria bastante quem está começando.",state,response:state==="received"?null:"Recebemos e estamos olhando.",submitted_at:ago(number*9),updated_at:ago(number),revision:state==="received"?0:1});
  s.suggestions=options.suggestions??(options.many===0?[]:[suggestion(1),suggestion(2,"reviewing"),suggestion(3,"accepted")]);
  s.own=options.own??null; // a suggestion or report that belongs to the person deciding
  s.staff=options.staff??(options.many===0?[]:[{user_id:PEOPLE.ana,member_role:"moderator",permissions:["reports.review"]},{user_id:PEOPLE.bia,member_role:"administrator",permissions:LIMIT.administrator}]);
  s.audit=options.audit??(options.many===0?[]:[{id:9,action:"report.review",actor:USER,subject:id("c",3),at:ago(1),details:{decision:"dismissed",revision:1}},{id:8,action:"community.review",actor:PEOPLE.bia,subject:id("d",3),at:ago(26),details:{before:"reviewing",after:"accepted",revision:2}},
    {id:7,action:"staff.change",actor:USER,subject:PEOPLE.ana,at:ago(400),details:{before:null,after:{role:"moderator",permissions:["reports.review"]}}},{id:1,action:"owner.bootstrap",actor:USER,subject:USER,at:ago(9000),details:{}}]);
  const record=(action,subject,details)=>s.audit.unshift({id:(s.audit[0]?.id??0)+1,action,actor:USER,subject,at:new Date().toISOString(),details});
  // Content reports (proposal 030). Without them the server answers as today: the function does not exist.
  s.content=options.content??null;s.blocks=[];
  // New accounts (proposal 042), absent unless the test asks for them.
  s.signups=options.signups??null;
  // Support goals (proposal 044), the same.
  s.support=options.support??null;s.sponsors=options.sponsors??null;
  // Warnings and suspensions (proposal 029), also absent unless the test asks for them.
  s.measures=options.measures??null;
  const page=(rows,key,last,size)=>{const from=last?rows.findIndex(row=>row[key]===last)+1:0;return rows.slice(from,from+size);};
  const nameOf=user=>Object.entries(PEOPLE).find(([,value])=>value===user)?.[0]??null;
  const no=(status,code)=>({status,json:{code}}),yes=json=>json===undefined?{status:204}:{status:200,json};
  s.token=()=>{const part=value=>Buffer.from(JSON.stringify(value)).toString("base64url");return part({alg:"none"})+"."+part({aal:s.level?"aal2":"aal1",session_id:id("5",s.sessions),n:s.codes})+".signature";};
  s.auth=()=>({access_token:s.token(),refresh_token:"test-refresh-"+s.codes+"-"+s.sessions,expires_in:3600,user:{id:USER}});
  s.respond=(name,body={})=>{
    if(name==="lance_support")return yes({shown:true,started:false,goals:[]});   // the public goals, asked by "Mais": not the Administration
    s.calls.push(name);
    if(s.down.has(name)||s.down.has("*"))return {abort:true};
    if(s.expired)return no(401,"PGRST301");
    if(name==="challenge")return yes({id:CHALLENGE});
    if(name==="verify"){if(body.code!==s.goodCode)return no(422,"mfa_verification_failed");s.codes++;s.level=2;s.invited=null;s.codeAt=Date.now();return yes(s.auth());}
    if(name==="entry")return yes(s.member&&!s.invited?[{factor_id:FACTOR}]:[]);
    if(name==="invited")return s.noInvite?no(404,"PGRST202"):yes(s.invited?[{member_role:s.invited}]:[]);
    // Like the account service: the drawing comes as plain SVG, and a second key with the same name is refused.
    if(name==="factors"){const named=body.friendly_name??"";s.named??=[];if(s.named.includes(named))return no(422,"mfa_factor_name_conflict");s.named.push(named);s.keys=(s.keys??0)+1;return yes({id:FACTOR,type:"totp",totp:{secret:"JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP",uri:"otpauth://totp/LanceMate",qr_code:"<?xml version=\"1.0\"?>\n<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 9 9'><path d='M0 0h3v3H0zM6 0h3v3H6zM0 6h3v3H0zM4 4h1v1H4z'/></svg>"}});}
    const need={reports:"reports.review",report_queue:"reports.review",report_history:"reports.review",review_report:"reports.review",contributions:"community.review",review_contribution:"community.review",audit:"audit.read",staff:"staff.manage",set_member:"staff.manage"}[name];
    if(!s.level||s.denied||!s.member||need&&!s.permissions.includes(need)||(name.startsWith("capacity")||name.startsWith("signups")||name.startsWith("support")||name.startsWith("sponsor"))&&s.role!=="owner")return no(403,"42501");
    if(["review_report","review_contribution","set_member"].includes(name)){if(Date.now()-s.codeAt>300000)return no(403,"42501");s.writes.push([name,body]);}
    const content=["content_reports","decide_content","block_reporter","unblock_reporter","report_blocks","content_waiting"].includes(name);
    if(content&&!s.content)return no(404,"PGRST202");if(content&&!s.permissions.includes("community.review"))return no(403,"42501");
    if(["block_reporter","unblock_reporter"].includes(name)&&Date.now()-s.codeAt>300000)return no(403,"42501");if(["decide_content","block_reporter","unblock_reporter"].includes(name))s.writes.push([name,body]);
    if(["faults","faults_waiting","test_runs","decide_faults"].includes(name)){
      if(!s.faults)return no(404,"PGRST202");if(!s.permissions.includes("community.review"))return no(403,"42501");
      if(name==="faults_waiting")return yes(s.faults.filter(row=>row.state==="new").length);
      if(name==="test_runs")return yes(s.runs??[]);
      if(name==="faults")return yes(s.faults.filter(row=>row.state===body.queue_state).slice(body.page*25,body.page*25+25).map(({state,...row})=>row));
      s.writes.push([name,body]);const hit=s.faults.filter(row=>row.ids.some(id=>body.targets.includes(id)));for(const row of hit)row.state=body.next_state;return yes(hit.length);
    }
    if(["measures","measure","lift","measure_replies","reply_seen"].includes(name)){
      if(!s.measures)return no(404,"PGRST202");if(!s.permissions.includes("reports.review"))return no(403,"42501");
      if(["measure","lift"].includes(name)){if(Date.now()-s.codeAt>300000)return no(403,"42501");s.writes.push([name,body]);}
    }
    if(["pending","names","find","report_queue"].includes(name)&&!s.features)return no(404,"PGRST202");
    const waiting=s.reports.filter(row=>row.decision==="open").length+0;
    switch(name) {
      case "access":return yes([{member_role:s.role,permissions:s.permissions}]);
      case "pending":return yes({reports:s.permissions.includes("reports.review")?waiting+(s.measures??[]).filter(row=>row.reply&&!row.seen).length:0,contributions:s.permissions.includes("community.review")?s.suggestions.filter(row=>["received","reviewing"].includes(row.state)).length:0,features:["names","find","queue",...(s.measures?["replies"]:[])]});
      case "rude":return s.rude?yes(body.texts.flatMap((text,at)=>{const bad=text.split(/\s+/).filter(piece=>s.rude.includes(piece));return bad.length?[{place:at+1,bad}]:[];})):no(404,"PGRST202");
      case "rude_names":return s.rude?yes([{user_id:PEOPLE.ana,username:"zorbo_antigo"}]):no(404,"PGRST202");
      case "names":return yes(body.ids.filter(nameOf).map(user_id=>({user_id,username:nameOf(user_id)})));
      case "find":if(!s.permissions.some(grant=>["staff.manage","reports.review"].includes(grant)))return no(403,"42501");return yes(Object.entries(PEOPLE).filter(([name])=>name.startsWith(body.name_start)).map(([username,user_id])=>({user_id,username,avatar:"knight",member_role:s.staff.find(row=>row.user_id===user_id)?.member_role??null})));
      case "reports":return yes(page(s.reports,"case_id",body.before_case,50));
      case "report_queue":return yes(page(s.reports.filter(row=>(row.decision!=="open")===body.resolved),"case_id",body.before_case,50).map(row=>({...row,reported_name:nameOf(row.reported),decided_at:row.revision?ago(1):null,decided_by:row.revision?PEOPLE.bia:null,decided_by_name:row.revision?"bia":null})));
      case "report_history":return yes([...(s.history.get(body.target_case)??[])].reverse());
      case "review_report":{
        const row=s.reports.find(item=>item.case_id===body.target_case);if(!row)return no(500,"P0404");if(s.own===row.case_id)return no(500,"P0422");if(row.revision!==body.expected_revision)return no(500,"P0409");if(!body.explanation?.trim())return no(400,"22023");
        Object.assign(row,{revision:row.revision+1,decision:body.resolution,rationale:body.explanation});s.history.set(row.case_id,[...(s.history.get(row.case_id)??[]),{revision:row.revision,decision:row.decision,rationale:row.rationale,decided_at:new Date().toISOString()}]);
        record("report.review",row.case_id,{decision:row.decision,revision:row.revision});return yes(row.revision);
      }
      case "contributions":return yes(page(s.suggestions.filter(row=>row.state===body.queue_state),"id",body.before_id,25));
      // The Community (proposal 052). Without it the server does not know the call and the screen stays as it was.
      case "community":return s.community?yes(s.community):no(404,"PGRST202");
      case "show_contribution":{const row=s.community?.find(item=>item.id===body.target);if(!row)return no(404,"PGRST202");row.shown=body.show;s.writes.push([name,body]);return yes(row.shown);}
      case "review_contribution":{
        const row=s.suggestions.find(item=>item.id===body.target),moves={received:["reviewing","duplicate","declined"],reviewing:["accepted","duplicate","declined"],accepted:["planned","implemented","reviewing"],planned:["implemented","reviewing"]};
        if(!row)return no(500,"P0404");if(s.own===row.id)return no(500,"P0422");if(row.revision!==body.expected_revision)return no(500,"P0409");if(!(moves[row.state]??["reviewing"]).includes(body.next_state))return no(400,"22023");
        record("community.review",row.id,{before:row.state,after:body.next_state,revision:row.revision+1});Object.assign(row,{state:body.next_state,response:body.reply,revision:row.revision+1});return yes(row.revision);
      }
      case "content_waiting":return yes(s.content.filter(row=>row.state==="new").length);
      case "content_reports":{
        const groups=new Map();for(const row of s.content.filter(row=>row.state===body.queue_state&&(!body.only_course||row.course===body.only_course))){const key=row.course+row.item+row.part;groups.set(key,[...(groups.get(key)??[]),row]);}
        const list=[...groups.values()].map(rows=>({course:rows[0].course,unit:rows[0].unit,item:rows[0].item,part:rows[0].part,total:rows.length,people:new Set(rows.map(row=>row.sender)).size,last_at:rows[0].received_at,
          reports:rows.slice(0,30).map(({sender,state,course,unit,item,part,...row})=>{const block=s.blocks.find(entry=>entry.sender===sender);return {...row,same_person:s.content.filter(other=>other.sender===sender).length,block_id:block?.id??null,blocked_until:block?.until??null};})}));
        return yes(list.sort((a,b)=>b.total-a.total).slice(body.page*25,body.page*25+25));
      }
      case "decide_content":{let changed=0;for(const row of s.content)if(body.targets.includes(row.id)&&row.state!==body.next_state){row.state=body.next_state;changed++;}record("content.review",body.targets[0],{state:body.next_state,total:changed});return yes(changed);}
      case "block_reporter":{const row=s.content.find(item=>item.id===body.target);if(!row)return no(500,"P0404");const block={id:id("e",s.blocks.length+1),sender:row.sender,reason:body.reason,until:body.days?new Date(Date.now()+body.days*864e5).toISOString():null,created_at:ago(0)};s.blocks.push(block);record("content.block",block.id,{reason:body.reason,days:body.days});return yes(block.id);}
      case "unblock_reporter":s.blocks=s.blocks.filter(row=>row.id!==body.target);record("content.unblock",body.target,{});return yes(true);
      case "report_blocks":return yes(s.blocks.map(({sender,...row})=>row));
      case "measures":return yes(s.measures.filter(row=>row.target===body.person&&body.person!==USER).map(({target,...row})=>row));
      case "measure_replies":return yes(s.measures.filter(row=>row.reply&&!row.seen).map(row=>({id:row.id,person:row.target,username:nameOf(row.target),kind:row.kind,reason:row.reason,created_at:row.created_at,reply:row.reply,replied_at:row.replied_at??row.created_at})));
      case "reply_seen":{const row=s.measures.find(item=>item.id===body.measure);if(row)row.seen=true;return yes();}
      case "measure":{
        if(body.person===USER||s.untouchable===body.person)return no(500,"P0422");if(!body.why?.trim()||body.days!==null&&!(body.days>=1&&body.days<=30))return no(400,"22023");
        const row={target:body.person,id:id("f",s.measures.length+1),kind:body.days?"suspension":"warning",reason:body.why,created_at:new Date().toISOString(),created_by:USER,ends_at:body.days?new Date(Date.now()+body.days*864e5).toISOString():null,lifted_at:null,lift_reason:null,reply:null,replied_at:null};
        s.measures.unshift(row);record("player.measure",body.person,{measure:row.id,days:body.days});return yes(row.id);
      }
      case "lift":{const row=s.measures.find(item=>item.id===body.measure);if(!row||row.lifted_at)return no(500,"P0404");if(row.higher)return no(500,"P0422");Object.assign(row,{lifted_at:new Date().toISOString(),lift_reason:body.why});record("player.lift",row.target,{measure:row.id});return yes();}
      case "staff":return yes(page(s.staff,"user_id",body.after_user,50));
      case "set_member":{
        const old=s.staff.find(row=>row.user_id===body.target);if(body.target===id("9",9))return no(409,"23503");
        s.staff=s.staff.filter(row=>row!==old);if(body.new_role)s.staff.push({user_id:body.target,member_role:body.new_role,permissions:body.grants});
        record("staff.change",body.target,{before:old?{role:old.member_role,permissions:old.permissions}:null,after:body.new_role?{role:body.new_role,permissions:body.grants}:null});return yes();
      }
      case "audit":return yes(page(s.audit,"id",body.before_id,50));
      case "signups":return s.signups?yes(s.signups):no(404,"PGRST202");
      case "signups_set":
        if(!s.signups)return no(404,"PGRST202");
        if(Date.now()-s.codeAt>300000)return no(403,"42501");
        if((body.open_google||body.open_email)&&(body.seen_google!==s.signups.google||body.seen_email!==s.signups.email))return no(409,"P0409");
        s.writes.push([name,body]);record("signup.rules",USER,{before:{google:s.signups.google,email:s.signups.email},after:{google:body.open_google,email:body.open_email}});
        Object.assign(s.signups,{google:body.open_google,email:body.open_email});return yes(s.signups);
      case "support":return s.support?yes(s.support):no(404,"PGRST202");
      case "sponsors":return s.sponsors?yes(s.sponsors):no(404,"PGRST202");
      case "sponsor_give":case "sponsor_refuse":case "sponsor_renew":case "sponsor_end":case "sponsor_open":{
        if(Date.now()-s.codeAt>300000)return no(403,"42501");
        const own=s.sponsors,at=own.requests.findIndex(row=>row.person===body.person),due=own.ending.find(row=>row.person===body.person);
        if(name==="sponsor_open")own.open=body.open;
        else if(name==="sponsor_give"){if(body.asked&&at<0)return no(409,"P0409");if(at>=0)own.requests.splice(at,1);if(body.until)own.active++;}
        else if(name==="sponsor_refuse"){if(at<0)return no(409,"P0409");own.requests.splice(at,1);}
        else{if(!due||name==="sponsor_renew"&&due.until!==body.seen)return no(409,"P0409");own.ending=own.ending.filter(row=>row!==due);}
        s.writes.push([name,body]);record({sponsor_give:"sponsor.give",sponsor_renew:"sponsor.give",sponsor_refuse:"sponsor.refuse",sponsor_end:"sponsor.end",sponsor_open:"sponsor.open"}[name],body.person??USER,{});return yes(own);
      }
      case "support_save":case "support_gift":case "support_undo":case "support_dollar":case "support_rate":case "support_month":{
        if(!s.support)return no(404,"PGRST202");if(Date.now()-s.codeAt>300000)return no(403,"42501");
        const own=s.support;
        if(name==="support_save"){if(body.seen!==own.revision)return no(409,"P0409");Object.assign(own,{revision:own.revision+1,shown:body.visible,goals:body.list.map((goal,index)=>({...goal,id:goal.id||id("7",index+1),key:"g",raised:0}))});record("support.goals",USER,{});}
        else if(name==="support_dollar"){own.dollar=body.dollar;own.raised+=Math.round(own.github.waiting*own.dollar/10000);own.github.waiting=0;if(own.rate)Object.assign(own.rate,{auto:false,bank:false,day:"2026-12-25"});record("support.dollar",USER,{});}
        else if(name==="support_rate"){own.dollar=own.rate.last;Object.assign(own.rate,{auto:true,bank:true,day:own.rate.last_day});record("support.rate",USER,{});}
        else if(name==="support_month"){if(!own.github.due)return no(409,"P0409");own.raised+=Math.round(own.github.due_usd*own.dollar/10000);own.github.due=own.github.due_usd=0;record("support.month",USER,{});}
        else if(name==="support_gift"){const cents=body.dollar?Math.round(body.amount*body.dollar/10000):body.amount;own.entries.unshift({id:body.request,source:"hand",way:body.way,usd:body.dollar?body.amount:null,cents,at:new Date().toISOString(),undone:false});own.raised+=cents;record("support.add",USER,{});}
        else{const entry=own.entries.find(row=>row.id===body.entry);if(!entry)return no(400,"P0404");if(entry.undone)return no(400,"P0409");entry.undone=true;own.raised-=entry.cents;record("support.undo",USER,{});}
        s.writes.push([name,body]);return yes(own);
      }
      case "capacity":return s.capacity?yes(s.capacity):no(404,"PGRST202");
      case "capacity_read":for(const item of s.capacity.alerts)if(body.target_id===null||item.id===body.target_id)item.read=true;s.capacity.unread=s.capacity.alerts.filter(item=>!item.read).length;return yes();
      case "capacity_config":s.writes.push([name,body]);return yes();
    }
    throw new Error("unexpected "+name);
  };
  return s;
}
// The app signed in with that server, on the "Mais" screen.
async function signedApp(browser,openWorkspace,base,server,{width=390,height=844,language="pt-BR",theme="light",scale,init,stay=false,timezoneId}={}) {
  const project="https://testlance.supabase.co",context=await browser.newContext({viewport:{width,height},timezoneId,hasTouch:true,colorScheme:theme,serviceWorkers:"block"}),page=await context.newPage(),errors=[];
  page.setDefaultTimeout(15000);page.on("pageerror",error=>errors.push(error.message));
  if(init)await context.addInitScript(init);
  await context.route("**/raw/online.json",route=>route.fulfill({json:{url:project,publishableKey:"sb_publishable_test_only_0000000000000"}}));
  await context.route(project+"/**",route=>{
    const request=route.request(),action=new URL(request.url()).pathname.split("/").at(-1).replace("lance_admin_","");
    if(server.down.has("*"))return route.abort("internetdisconnected");
    if(action==="token"){server.level=0;server.sessions++;return route.fulfill({json:server.auth()});}
    if(["rooms","logout"].includes(action))return route.fulfill({json:{}});
    if(action==="lance_waiting")return route.fulfill({json:{invites:0,invite_mark:"",contacts:0,contact_mark:""}}); // is a friend calling: not of the Administration
    if(action==="lance_sponsor")return route.fulfill({status:404,json:{code:"PGRST202"}}); // the badge of who supports, asked by the profile: not of the Administration
    if(new URL(request.url()).pathname==="/functions/v1/support"){server.calls.push("connect");const wait=server.waits?.shift();if(wait!==undefined)return route.fulfill({status:409,json:{error:"wait",...(wait!==null&&{seconds:wait})}});const word=server.connect??"";if(!word)server.support.connected=new Date().toISOString();return route.fulfill(word?{status:409,json:{error:word}}:{json:{connected:true}});}
    const answer=server.respond(action,request.postDataJSON()??{});
    return answer.abort?route.abort("internetdisconnected"):route.fulfill(answer);
  });
  await openWorkspace(page,base);
  await page.evaluate(({language,theme,scale})=>{prefs.language=language;prefs.appearance=theme;if(scale)prefs.textSize=scale;applyPrefs();},{language,theme,scale});
  const login=async()=>{
    await page.evaluate(()=>selectTab("more"));await page.locator("#moreProfile").click();await page.locator("#profileSignIn").click();
    await page.locator("#roomLogin [name=email]").fill("staff-test@example.org");await page.locator("#roomLogin [name=password]").fill("test-password-only");
    await page.locator("#roomLogin button[type=submit]").click();await page.locator("#profileSignIn").waitFor({state:"detached"});await page.evaluate(()=>selectTab("more"));
  };
  if(!stay)await login();
  return {context,page,errors,login,panel:page.locator("#mobileAdmin")};
}
module.exports={adminServer,signedApp,USER,FACTOR,CHALLENGE,PEOPLE,id};
