// SPDX-License-Identifier: AGPL-3.0-only
/* O cofre (053) no servidor de testes: a proposta de verdade em cima de um Storage pequeno, com as mesmas travas por linha.
 * O Storage de verdade confere mais coisas; o que depende dele foi provado no Supabase completo, em um computador isolado. */
import {readFile} from "node:fs/promises";

export async function openVault(db) {
  await db.exec(`create schema storage;
    create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
    create table storage.objects(bucket_id text,name text,metadata jsonb,created_at timestamptz not null default now(),primary key(bucket_id,name));
    alter table storage.objects enable row level security;
    create function storage.operation() returns text language sql stable as 'select current_setting(''storage.operation'',true)';
    grant usage on schema storage to authenticated;grant select,insert,update,delete on storage.objects to authenticated;`);
  await db.exec(await readFile(new URL("./supabase/optional/053_vault.sql",import.meta.url),"utf8"));
  const bytes=new Map(), RPC=/^\/rest\/v1\/rpc\/lance_vault_(ticket|commit|read|clear)$/, FILE=/^\/storage\/v1\/object\/(authenticated\/)?progresso\/(.+)$/;
  const as=(id,work)=>db.transaction(async tx=>{
    await tx.query("select set_config('request.jwt.claim.sub',$1,true),set_config('storage.operation','storage.object.upload',true)",[id??""]);
    await tx.exec("set local role "+(id?"authenticated":"anon"));return work(tx);
  });
  const STATUS={PT402:402,PT409:409,PT413:413,PT429:429,42501:403,42883:404};
  return {
    bytes,
    /* null quando o caminho não é daqui; senão {status, value} ou {status, file}. */
    async handle(method,path,id,body) {
      const call=RPC.exec(path), file=FILE.exec(path);
      try {
        if (call) {
          const args=JSON.parse(body.toString()||"{}"),keys=Object.keys(args);
          if (keys.some(key=>!/^[a-z0-9_]+$/.test(key))) return {status:400,value:{}};
          const {rows}=await as(id,tx=>tx.query("select public.lance_vault_"+call[1]+"("+keys.map((key,i)=>key+"=>$"+(i+1))+") v",Object.values(args)));
          return {status:200,value:rows[0].v};
        }
        if (!file) return null;
        const name=decodeURIComponent(file[2]);
        if (method==="GET") {
          const {rows}=await as(id,tx=>tx.query("select name from storage.objects where bucket_id='progresso' and name=$1",[name]));
          return rows.length&&bytes.has(name)?{status:200,file:bytes.get(name)}:{status:400,value:{statusCode:"404",error:"not_found",message:"Object not found"}};
        }
        if (method!=="POST"||file[1]) return {status:405,value:{}};
        if (body.length>4000000) return {status:413,value:{message:"too large"}};
        await as(id,tx=>tx.query("insert into storage.objects(bucket_id,name,metadata) values('progresso',$1,$2)",[name,{size:body.length}]));
        bytes.set(name,Buffer.from(body));return {status:200,value:{Key:"progresso/"+name}};
      } catch (error) {
        const refused=/row-level security/.test(error.message);
        return {status:refused?403:STATUS[error.code]??400,value:{code:error.code,message:error.message}};
      }
    },
    /* A limpeza: a lista, os arquivos e só então as linhas. */
    async sweep(actor=null) {
      const {rows}=await db.query("select public.lance_vault_sweep($1) v",[actor]),paths=rows.map(row=>row.v);
      for (const name of paths) {bytes.delete(name);await db.query("delete from storage.objects where name=$1",[name]);}
      await db.query("select public.lance_vault_swept($1)",[paths]);return paths.length;
    }
  };
}
