// SPDX-License-Identifier: AGPL-3.0-only
// Banco local com a administração de hoje e a proposta 030, para os testes dos relatos. Dados fictícios.
import {readFile} from "node:fs/promises";
import {PGlite} from "@electric-sql/pglite";
import {ana,bia,carla,dan,init} from "./db-fixture.mjs";

export const file=(folder,name)=>readFile(new URL("supabase/"+folder+"/"+name,import.meta.url),"utf8");
export async function database() {
  const db=new PGlite(),session=id=>id.replace(/^a/,"b"),rows=async(sql,args=[])=>(await db.query(sql,args)).rows;
  await init(db);
  await db.exec(`create table auth.sessions(id uuid primary key,user_id uuid not null references auth.users(id),aal text,factor_id uuid,not_after timestamptz);
    create table auth.mfa_factors(user_id uuid not null references auth.users(id),factor_type text,status text,id uuid primary key default gen_random_uuid());
    create table auth.mfa_amr_claims(session_id uuid,authentication_method text,updated_at timestamptz);
    create function auth.jwt() returns jsonb language sql stable set search_path='' as $$select nullif(current_setting('request.jwt.claims',true),'')::jsonb$$;
    grant usage on schema auth to anon;`);
  for(const id of [ana,bia,carla,dan]){await db.query("insert into auth.sessions(id,user_id) values($1,$2)",[session(id),id]);await db.query("insert into auth.mfa_factors(user_id,factor_type,status) values($1,'totp','verified')",[id]);}
  for(const name of ["202612120019_admin_roles.sql","202612120020_report_review.sql","202612130021_owner_recovery.sql","202612130022_community_contributions.sql","202612130025_admin_entry.sql","202612160026_admin_session_expiry.sql"])await db.exec(await file("migrations",name));
  await db.query("select lance_admin.bootstrap_owner($1)",[ana]);
  const guest=async(address="203.0.113.7")=>{await db.exec("reset role");await db.query("select set_config('request.jwt.claim.sub','',false),set_config('request.jwt.claims','',false),set_config('request.headers',$1,false)",[JSON.stringify({"cf-connecting-ip":address,"x-forwarded-for":"198.51.100.1, 10.0.0.1"})]);await db.exec("set role anon");};
  const signIn=async(id,age=0)=>{await db.exec("reset role;set role authenticated;");await db.query("select set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claims',$2,false)",[id,JSON.stringify({sub:id,session_id:session(id),aal:"aal2",amr:[{method:"totp",timestamp:Math.floor(Date.now()/1000)-age}]})]);};
  return {db,rows,guest,signIn};
}
