// SPDX-License-Identifier: AGPL-3.0-only
// Bateria de segurança: sobe uma cópia local do servidor (pglite, sem Docker, sem tocar no servidor de verdade)
// e ataca cada superfície que um cliente logado ou anônimo alcança, como um invasor faria. Só leitura de código
// não basta: aqui cada defesa é testada com uma tentativa real. Dados fictícios. NUNCA aponte para produção.
import {readFile} from "node:fs/promises";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,carla,dan,init} from "../db-fixture.mjs";

const file=(folder,name)=>readFile(new URL("../supabase/"+folder+"/"+name,import.meta.url),"utf8");
const ADMIN=["202612120019_admin_roles.sql","202612120020_report_review.sql","202612130021_owner_recovery.sql",
  "202612130022_community_contributions.sql","202612130024_google_manual_link.sql","202612130025_admin_entry.sql","202612160026_admin_session_expiry.sql"];
const OPTIONAL=["027_capacity.sql","028_admin_people.sql","029_player_measures.sql","030_content_reports.sql",
  "031_closed_app_notices.sql","032_english_progress.sql","033_find_players.sql","034_match_strength.sql",
  "035_recognition.sql","036_find_for_moderation.sql","037_local_awards.sql","038_measure_replies.sql","039_panel_reads.sql","040_app_faults.sql","041_new_accounts.sql","042_accounts_control.sql","043_admin_welcome.sql","044_support.sql","045_sponsors.sql","046_dollar_rate.sql","047_study_days.sql"];
// What the account service has and these rules read.
export const accountTables=`create role supabase_auth_admin;grant usage on schema auth to supabase_auth_admin;
  alter table auth.users add column email text,add column encrypted_password text,add column email_confirmed_at timestamptz,add column phone text,add column phone_confirmed_at timestamptz,
    add column confirmation_sent_at timestamptz,add column invited_at timestamptz,add column last_sign_in_at timestamptz,add column created_at timestamptz not null default now(),
    add column is_sso_user boolean not null default false,add column is_anonymous boolean not null default false;
  create table auth.identities(provider text,provider_id text,user_id uuid references auth.users(id) on delete cascade,identity_data jsonb,primary key(provider,provider_id));
  create table auth.flow_state(id int primary key,user_id uuid,linking_target_id uuid,provider_type text,authentication_method text,code_challenge_method text,auth_code_issued_at timestamptz);`;

export async function buildDb() {
  const db=new PGlite(), session=id=>id.replace(/^a/,"b");
  await init(db);
  await db.exec(`create table auth.sessions(id uuid primary key,user_id uuid not null references auth.users(id),aal text,factor_id uuid,not_after timestamptz);
    create table auth.mfa_factors(user_id uuid not null references auth.users(id),factor_type text,status text,id uuid primary key default gen_random_uuid());
    create table auth.mfa_amr_claims(session_id uuid,authentication_method text,updated_at timestamptz);
    create function auth.jwt() returns jsonb language sql stable set search_path='' as $$select nullif(current_setting('request.jwt.claims',true),'')::jsonb$$;
    grant usage on schema auth to anon;`);
  for (const id of [ana,bia,carla,dan]) {
    await db.query("insert into auth.sessions(id,user_id) values($1,$2)",[session(id),id]);
    await db.query("insert into auth.mfa_factors(user_id,factor_type,status) values($1,'totp','verified')",[id]);
  }
  await db.exec(accountTables);
  for (const name of ADMIN) await db.exec(await file("migrations",name));
  for (const name of OPTIONAL) await db.exec(await file("optional",name));
  await db.query("select lance_admin.bootstrap_owner($1)",[ana]);

  const rows=async(sql,args=[])=>(await db.query(sql,args)).rows;
  const asService=async()=>{await db.exec("reset role");await db.query("select set_config('request.jwt.claim.sub','',false),set_config('request.jwt.claims','',false)");}; // dono do banco: para semear e para ler o catálogo, nunca é a superfície atacada
  const asUser=async(id,age=0)=>{await db.exec("reset role;set role authenticated;");await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claims',$2,false)",[id,JSON.stringify({sub:id,session_id:session(id),aal:"aal2",amr:[{method:"totp",timestamp:Math.floor(Date.now()/1000)-age}]})]);};
  const asGuest=async(address="203.0.113.9")=>{await db.exec("reset role");await db.query("select set_config('request.jwt.claim.sub','',false),set_config('request.jwt.claims','',false),set_config('request.headers',$1,false)",[JSON.stringify({"cf-connecting-ip":address,"x-forwarded-for":"198.51.100.1"})]);await db.exec("set role anon");};
  return {db,rows,asService,asUser,asGuest,ids:{ana,bia,carla,dan}};
}

export function makeReport() {
  const found=[];
  return {
    async blocked(area,attempt,run,{sev="alta",codes=["42501"]}={}) {
      let outcome="barrou", vuln=false, detail="";
      try { const r=await run(); outcome="PASSOU SEM BARRAR"; vuln=true; detail=(JSON.stringify(r)||"").slice(0,120); }
      catch (e) { outcome="barrou ("+(e.code||(e.message||"").slice(0,40))+")"; if (codes&&e.code&&!codes.includes(e.code)) detail="barrou por "+e.code; }
      found.push({area,attempt,vuln,sev:vuln?sev:"-",outcome,detail});
      return !vuln;
    },
    note(area,attempt,vuln,sev,outcome,detail=""){found.push({area,attempt,vuln,sev:vuln?sev:"-",outcome,detail});},
    get all(){return found;},
    get vulns(){return found.filter(f=>f.vuln);}
  };
}
