// SPDX-License-Identifier: AGPL-3.0-only
// The server configuration that goes inside the APK: what the build accepts and what it refuses.
const assert=require("node:assert/strict"),fs=require("node:fs"),os=require("node:os"),path=require("node:path"),{spawnSync}=require("node:child_process");
const dir=fs.mkdtempSync(path.join(os.tmpdir(),"lance-profile-")),base=path.join(dir,"base.json"),target=path.join(dir,"target.json"),script=path.join(__dirname,"../tools/android-distribution-profile.py");
const server={url:"https://testlance.supabase.co",publishableKey:"sb_publishable_test_only_0000000000000",allowSignUp:false,realtime:true};
const build=(config,profile="private")=>{const text=JSON.stringify(config);fs.writeFileSync(base,text);fs.writeFileSync(target,text);const run=spawnSync("python3",[script,"prepare",profile,"aprender",base,target],{encoding:"utf8"});assert.equal((run.stdout+run.stderr).includes("sb_publishable"),false,"the key is never printed");return run.status===0?JSON.parse(fs.readFileSync(target,"utf8")):null;};
try {
  assert.deepEqual(build(server),{...server,googleOAuth:true});
  assert.deepEqual(build({...server,reports:true,community:true}),{...server,reports:true,community:true,googleOAuth:true},"the parts of the server that are on arrive in the app");
  assert.deepEqual(build({url:"",publishableKey:"",allowSignUp:false,realtime:false},"development"),{url:"",publishableKey:"",allowSignUp:false,realtime:false},"without a server the app is offline");
  const accounts={allowSignUp:true,emailSignupCode:true,emailRecovery:true,googleSignUp:true};
  assert.deepEqual(build({...server,...accounts}),{...server,...accounts,googleOAuth:true},"new accounts by both ways");
  assert.deepEqual(build({...server,googleSignUp:true}),{...server,googleSignUp:true,googleOAuth:true},"only Google");
  for(const half of [{...accounts,emailSignupCode:false},{...accounts,emailRecovery:false},{emailSignupCode:true}])assert.equal(build({...server,...half}),null,"no sign-up by email without the code and the way back: "+JSON.stringify(half));
  for(const wrong of [{reports:"true"},{community:1},{other:true},{serviceKey:"x"},{url:"http://testlance.supabase.co"},{publishableKey:"sb_secret_0000000000000000000"},{allowSignUp:true}])assert.equal(build({...server,...wrong}),null,JSON.stringify(Object.keys(wrong)));
  const {realtime,...missing}=server;assert.equal(build(missing),null);
} finally {fs.rmSync(dir,{recursive:true});}
console.log("Configuração do servidor no APK: campos, partes opcionais e recusas conferidos.");
