// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
const assert=require("node:assert/strict");
const test=require("node:test");
const {RELEASES,checkRelease,newerRelease}=require("../desktop/update-check.cjs");
const release=(tag_name,more={})=>({tag_name,draft:false,prerelease:false,...more});
const reply=(status,body)=>async(url,options)=>{
  assert.equal(url,"https://api.github.com/repos/CaioWill/LanceMate/releases/latest");
  assert.equal(options.redirect,"error");
  assert.equal(options.credentials,"omit");
  return new Response(body,{status});
};

test("only a higher official version is offered",()=>{
  assert.equal(newerRelease(release("v1.0.1"),"1.0.0"),"1.0.1");
  assert.equal(newerRelease(release("v1.10.0"),"1.9.9"),"1.10.0");
  assert.equal(newerRelease(release("v2.0.0"),"1.9.9"),"2.0.0");
  for (const tag of ["v1.0.0","v0.9.9","1.0.1","v1.0.1-beta1","lance-stable","v1.0","v01.0.1","",null])
    assert.equal(newerRelease(release(tag),"1.0.0"),null,String(tag));
  assert.equal(newerRelease(release("v1.0.1",{prerelease:true}),"1.0.0"),null);
  assert.equal(newerRelease(release("v1.0.1",{draft:true}),"1.0.0"),null);
  assert.equal(newerRelease({tag_name:"v1.0.1"},"1.0.0"),null);
});

test("the check fails closed and never follows an address from the reply",async()=>{
  assert.equal(await checkRelease("1.0.0",reply(200,JSON.stringify(release("v1.2.0",{html_url:"https://elsewhere.invalid"})))),"1.2.0");
  assert.equal(await checkRelease("1.2.0",reply(200,JSON.stringify(release("v1.2.0")))),null);
  for (const [status,body] of [[403,"{}"],[404,"{}"],[429,"{}"],[200,"not json"],[200,"null"],[200,JSON.stringify(release("nightly"))],[200," ".repeat(300000)]])
    await assert.rejects(checkRelease("1.0.0",reply(status,body)));
  assert.equal(RELEASES,"https://github.com/CaioWill/LanceMate/releases/latest");
});
