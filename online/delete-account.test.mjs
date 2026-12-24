/* SPDX-License-Identifier: AGPL-3.0-only */
import {test} from "node:test";
import assert from "node:assert/strict";
import {handleDeleteAccount} from "./supabase/functions/rooms/delete-account.mjs";

const now=1_800_000_000_000, user={id:"ana",email:"ana@example.org"};
const google=[{provider:"email"},{provider:"google"}];
const token=(amr,iat=now/1000)=>"h."+Buffer.from(JSON.stringify({iat,amr})).toString("base64url")+".s";
const oauth=age=>token([{method:"oauth",timestamp:now/1000-age}]);

function server({accounts={},password="certa",deleteFails=false}={}) {
  const deleted=[], signedOut=[];
  return {deleted,signedOut,
    admin:{auth:{
      getUser:async value=>accounts[value]?{data:{user:accounts[value]},error:null}:{data:{user:null},error:new Error("inválida")},
      admin:{deleteUser:async id=>{if (deleteFails) return {error:new Error("fora")};deleted.push(id);return {error:null};}}}},
    passwordClient:()=>({auth:{
      signInWithPassword:async value=>value.password===password?{data:{user:{id:"ana"}},error:null}:{data:{user:null},error:new Error("senha")},
      signOut:async value=>signedOut.push(value.scope)}})};
}
const run=(fake,action,extra={})=>handleDeleteAccount({user,action:{type:"deleteAccount",confirmation:"EXCLUIR",...action},...fake,now,...extra});

test("A fresh Google sign-in of the same account deletes it",async()=>{
  const proof=oauth(20), fake=server({accounts:{[proof]:{id:"ana",identities:google}}});
  assert.deepEqual(await run(fake,{googleProof:proof}),{status:200,data:{deleted:true}});
  assert.deepEqual(fake.deleted,["ana"]);
});

test("Google proof is refused when old, renewed, from another account or not from Google",async()=>{
  const old=oauth(301), renewed=token([{method:"oauth",timestamp:now/1000-86400}],now/1000-1),
    other=oauth(10), byPassword=token([{method:"password",timestamp:now/1000-5}]), unlinked=oauth(11),
    broken="sem-partes", noMethods=token(undefined), future=oauth(-3600);
  const mine={id:"ana",identities:google};
  const fake=server({accounts:{[old]:mine,[renewed]:mine,[other]:{id:"bia",identities:google},[byPassword]:mine,
    [unlinked]:{id:"ana",identities:[{provider:"email"}]},[broken]:mine,[noMethods]:mine,[future]:mine}});
  for (const googleProof of [old,renewed,other,byPassword,unlinked,broken,noMethods,future,oauth(1),"",null,7,"x".repeat(2601)]) {
    assert.equal((await run(fake,{googleProof})).status,409,String(googleProof).slice(0,40));
  }
  assert.deepEqual(fake.deleted,[]);
});

test("The word EXCLUIR is always required",async()=>{
  const proof=oauth(1), fake=server({accounts:{[proof]:{id:"ana",identities:google}}});
  for (const confirmation of ["excluir","",undefined]) {
    assert.equal((await run(fake,{googleProof:proof,confirmation})).status,409);
    assert.equal((await run(fake,{password:"certa",confirmation})).status,409);
  }
  assert.deepEqual(fake.deleted,[]);
});

test("A bad Google proof never falls back to the password",async()=>{
  const fake=server();
  assert.equal((await run(fake,{googleProof:"ruim",password:"certa"})).status,409);
  assert.deepEqual(fake.deleted,[]);
});

test("The password path keeps working",async()=>{
  const fake=server();
  assert.equal((await run(fake,{password:"errada"})).status,409);
  assert.equal((await run(fake,{password:"certa"},{passwordClient:null})).status,503);
  assert.deepEqual(fake.deleted,[]);
  assert.deepEqual(await run(fake,{password:"certa"}),{status:200,data:{deleted:true}});
  const down=server({deleteFails:true});
  assert.equal((await run(down,{password:"certa"})).status,503);
  assert.deepEqual(down.signedOut,["local"]);
});
