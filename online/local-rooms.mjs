// SPDX-License-Identifier: AGPL-3.0-only
/* As salas no servidor de testes deste computador: o pouco do cliente do Supabase que a função "rooms" usa para ler e gravar tabelas, por cima do
 * mesmo banco pequeno, e o aviso em tempo real da partida, só para quem joga nela. */
export const ROOM_PROPOSALS=["033_find_players","034_match_strength","050_waiting_invites","051_room_look"];
const TABLES=["private_rooms","player_profiles","player_ratings","rating_events"],name=text=>{if (!/^[a-z_]+$/.test(text)) throw new Error("nome estranho: "+text);return text;};
export function tables(run) {
  return table=>{
    if (!TABLES.includes(table)) throw new Error("tabela fora do teste: "+table);
    const values=[],where=[],mark=value=>"$"+values.push(value);
    let work="select",columns="*",changes=null,one=null,limit="",head=false;
    const wrap=value=>value!==null&&typeof value==="object"&&!Array.isArray(value)?JSON.stringify(value):value;
    const query={
      select(list="*",options) {columns=list==="*"?"*":list.split(",").map(x=>name(x.trim())).join(",");head=Boolean(options?.head);return query;},
      insert(row) {work="insert";changes=row;return query;},update(row) {work="update";changes=row;return query;},
      eq(key,value) {where.push(name(key)+"="+mark(value));return query;},in(key,list) {where.push(name(key)+"::text=any("+mark(list.map(String))+"::text[])");return query;},
      match(row) {for (const [key,value] of Object.entries(row)) query.eq(key,value);return query;},
      or(text) {where.push("("+text.split(",").map(part=>{const [key,how,...rest]=part.split(".");if (how!=="eq") throw new Error("filtro fora do teste: "+part);return name(key)+"="+mark(rest.join("."));}).join(" or ")+")");return query;},
      limit(n) {limit=" limit "+Number(n);return query;},single() {one="single";return query;},maybeSingle() {one="maybe";return query;},
      async then(done,failed) {
        try {
          const filter=where.length?" where "+where.join(" and "):"",keys=Object.keys(changes??{});
          const sql=work==="insert"?"insert into public."+table+"("+keys.map(name)+") values("+keys.map(k=>mark(wrap(changes[k])))+") returning *":
            work==="update"?"update public."+table+" set "+keys.map(k=>name(k)+"="+mark(wrap(changes[k])))+filter+" returning *":"select "+columns+" from public."+table+filter+limit;
          const {rows}=await run(sql,values);
          if (one==="single"&&rows.length!==1) return done({data:null,error:{code:"PGRST116",message:"uma linha só"}});
          return done({data:head?null:one?rows[0]??null:rows,count:rows.length,error:null});
        } catch (error) {return error.code?done({data:null,error:{code:error.code,message:error.message}}):failed?.(error);}
      }
    };
    return query;
  };
}
/* Quem joga recebe a linha nova; quem não joga não recebe nada. */
export function announcer(db,sockets) {
  let known=null, calls=null;
  const read=async()=>new Map((await db.query("select * from public.private_rooms")).rows.map(row=>[row.code,row]));
  return async()=>{
    // O sinal de convite ou pedido de amizade, de cada conta.
    const signals=new Map((await db.query("select * from public.social_updates")).rows.map(row=>[row.recipient,row])),told=calls??new Map();calls=signals;
    for (const [id,row] of signals) if (told.get(id)?.revision!==row.revision) for (const socket of sockets) if (socket.user===id) for (const [topic,filters] of socket.topics) {
      const type=told.has(id)?"UPDATE":"INSERT";
      if (filters.some(f=>f.table==="social_updates"&&f.event===type&&f.filter==="recipient=eq."+id)) socket.send({topic,event:"postgres_changes",payload:{ids:[1],data:{schema:"public",table:"social_updates",type,record:row,commit_timestamp:new Date().toISOString()}},ref:null});
    }
    const now=await read(),before=known??new Map();known=now;
    for (const [code,row] of now) {
      const old=before.get(code);if (old&&old.revision===row.revision&&old.status===row.status) continue;
      const type=old?"UPDATE":"INSERT";
      for (const socket of sockets) if ([row.white_id,row.black_id].includes(socket.user)) for (const [topic,filters] of socket.topics)
        if (filters.some(f=>f.table==="private_rooms"&&[type,"*"].includes(f.event)&&(!f.filter||String(row[f.filter.split("=eq.")[0]])===f.filter.split("=eq.")[1])))
          socket.send({topic,event:"postgres_changes",payload:{ids:[1],data:{schema:"public",table:"private_rooms",type,record:row,commit_timestamp:new Date().toISOString()}},ref:null});
    }
  };
}
