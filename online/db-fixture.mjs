/* SPDX-License-Identifier: AGPL-3.0-only */
import {readFile} from "node:fs/promises";
export const [ana,bia,carla,dan]=Array.from({length:4},(_,index)=>"a0000000-0000-4000-8000-"+String(index+1).padStart(12,"0"));
const migration=name=>readFile(new URL("supabase/migrations/"+name,import.meta.url),"utf8");

export async function init(db,{cacheHistoryDigests=true}={}) {
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth;
      create publication supabase_realtime;
      create function auth.uid() returns uuid language sql stable as
        'select nullif(current_setting(''request.jwt.claim.sub'', true), '''')::uuid';
      create table auth.users(id uuid primary key);
      grant usage on schema auth to authenticated;
      insert into auth.users values ('${ana}'),('${bia}'),('${carla}'),('${dan}');`);
  await db.exec(await migration("202612110001_private_rooms.sql"));
  await db.exec(await migration("202612110002_matchmaking.sql"));
  await db.exec(await migration("202612110003_social.sql"));
  await db.exec(await migration("202612110004_competitive.sql"));
  await db.exec(await migration("202612110005_rematches.sql"));
  await db.exec(await migration("202612110006_account_sync.sql"));
  await db.exec(await migration("202612110007_account_deletion.sql"));
  await db.exec(await migration("202612110008_shared_studies.sql"));
  await db.exec(await migration("202612110009_simultaneous.sql"));
  await db.exec(await migration("202612110010_room_realtime.sql"));
  await db.exec(await migration("202612110011_study_realtime.sql"));
  await db.exec(await migration("202612120012_social_realtime.sql"));
  await db.exec(await migration("202612120013_sync_history_delta.sql"));
  await db.exec(await migration("202612120014_sync_read_since.sql"));
  await db.exec(await migration("202612120015_sync_history_segments.sql"));
  await db.exec(await migration("202612120016_sync_segment_budget.sql"));
  await db.exec(await migration("202612120017_sync_reuse_segments.sql"));
  if (cacheHistoryDigests) await cacheHistoryPartDigests(db);
  await db.exec(await migration("202612130023_sync_notebook.sql"));
}

export async function cacheHistoryPartDigests(db) {
  await db.exec(await migration("202612120018_cache_history_digests.sql"));
}

export const studyDatabase=db=>({async rpc(name,args) {
  if (name==="lance_study_access") {
    const {actor,command,room_code,title,starting_fen}=args;
    const {rows}=await db.query("select public.lance_study_access($1,$2,$3,$4,$5) as data",
      [actor,command,room_code,title,starting_fen]);
    return {data:rows[0].data};
  }
  if (name!=="lance_study_write") throw Error("RPC de estudo inesperado.");
  const {actor,room_code,expected,change}=args;
  const {rows}=await db.query("select public.lance_study_write($1,$2,$3,$4) as data",[actor,room_code,expected,change]);
  return {data:rows[0].data};
}});
