/* SPDX-License-Identifier: AGPL-3.0-only */
const uuid = value => typeof value==="string" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);

export async function handleContributions(client,action) {
  const submit=action.type==="communitySubmit";
  const list=action.type==="communityList";
  if (!submit&&!list) return {status:400,body:{error:"Ação inválida."}};
  if (submit?(!uuid(action.request)||![action.category,action.title,action.description].every(value=>typeof value==="string")):
      (action.before!=null&&!uuid(action.before))) return {status:400,body:{error:"Confira os dados da contribuição."}};
  const {data,error}=await (submit?client.rpc("lance_contribute",{
    request:action.request,kind:action.category,headline:action.title,body:action.description
  }):client.rpc("lance_my_contributions",{before_id:action.before??null}));
  if (error) {
    if (error.code==="22023") return {status:400,body:{error:"Confira os dados da contribuição."}};
    if (error.code==="P0409") return {status:409,body:{error:"Este envio já está associado a outra contribuição."}};
    if (error.code==="P0429") return {status:429,body:{error:"Limite diário de contribuições atingido."}};
    return {status:503,body:{error:"Contribuições indisponíveis."}};
  }
  return {status:submit?201:200,body:submit?{id:data}:{items:data}};
}
