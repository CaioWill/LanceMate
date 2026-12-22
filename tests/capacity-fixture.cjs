// SPDX-License-Identifier: AGPL-3.0-only
// Clearly fictional data used only by tests/preview, never by the shipped client.
function capacityFixture(){
 const now=new Date().toISOString(),past=new Date(Date.now()-86400000).toISOString(),future=new Date(Date.now()+86400000*20).toISOString();
 const rows=[
  ["database","Supabase","bytes",500000000,450000000,382500000,"fresh","local_sql","point"],
  ["history_segments","LanceMate","bytes",134217728,120000000,114000000,"fresh","local_sql","point"],
  ["storage","Supabase","bytes",1000000000,900000000,0,"fresh","owner_report","point"],
  ["egress","Supabase","bytes",5000000000,4500000000,2700000000,"fresh","owner_report","billing"],
  ["cached_egress","Supabase","bytes",5000000000,4500000000,null,"unknown",null,"billing"],
  ["mau","Supabase","users",50000,45000,120,"fresh","owner_report","billing"],
  ["realtime_connections","Supabase","connections",200,180,126,"fresh","owner_report","billing_peak"],
  ["realtime_messages","Supabase","messages",2000000,1800000,100000,"stale","owner_report","billing"],
  ["edge_invocations","Supabase","requests",500000,450000,450000,"fresh","owner_report","billing"],
  ["auth_email","Supabase Auth","emails",2,2,null,"unavailable","owner_report","hour"],
  ["google_oauth","Google","users",null,null,null,"unknown",null,"unknown"],
  ["registered","LanceMate","users",null,null,120,"fresh","local_sql","point"],
  ["player_logical_bytes","LanceMate","bytes",null,null,70000000,"fresh","local_sql","point"],
  ["postgres_connections","PostgreSQL","connections",null,null,5,"fresh","local_sql","point"],
  ["disk","Supabase","bytes",2000000000,1800000000,null,"unknown",null,"point"],
  ["compute","Supabase","percent",null,null,28,"fresh","owner_report","point"]
 ];
 const resources=rows.map(([id,service,unit,quota,budget,used,availability,source,window_kind])=>{
  const percent=budget!=null&&used!=null?100*used/budget:null;
  return {id,service,unit,quota,budget,used,availability,source,window_kind,percent,
   source_kind:source==="local_sql"?"local":"manual",observed_at:source?(availability==="stale"?past:now):null,
   window_start:source&&window_kind.startsWith("billing")?past:null,window_end:source&&window_kind.startsWith("billing")?future:null,
   level:percent>=100?4:percent>=90?3:percent>=80?2:percent>=70?1:0,
   attention:70,warning:80,critical:90,interval_minutes:60,protect:id==="history_segments",revision:0};
 });
 return {resources,settings:{player_budget:1000000,reserve_bytes:100000000,pending_bytes:0,growth_bytes:0,owner_limit:250,revision:0},
  estimate:{additional:0,registered:120,logical_bytes:70000000,headroom:0,denominator:1000000,existing_gap:120000000},unread:2,
  alerts:[{id:3,resource_id:"history_segments",kind:"level",level:3,availability:"fresh",used:114000000,budget:120000000,quota:134217728,percent:95,at:now,read:false,occurrences:2},
  {id:2,resource_id:"realtime_messages",kind:"availability",level:0,availability:"stale",used:100000,budget:1800000,quota:2000000,percent:5.56,at:now,read:false,occurrences:1},
  {id:1,resource_id:"database",kind:"level",level:2,availability:"fresh",used:382500000,budget:450000000,quota:500000000,percent:85,at:past,read:true,occurrences:1}]};
}
module.exports={capacityFixture};
