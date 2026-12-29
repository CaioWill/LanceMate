// SPDX-License-Identifier: AGPL-3.0-only
// Faz a bateria de segurança entrar no "node --test" junto com os outros: roda security/run.mjs e exige 0 furos.
import test from "node:test";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";

test("bateria de segurança do servidor: nenhum furo", ()=>{
  let out="";
  try { out=execFileSync(process.execPath,[new URL("run.mjs",import.meta.url).pathname],{encoding:"utf8",stdio:["ignore","pipe","pipe"]}); }
  catch (e) { out=(e.stdout||"")+(e.stderr||""); throw new Error("A bateria achou furos:\n"+out.split("\n").filter(l=>l.includes("FURO")||l.includes("gravidade")).join("\n")); }
  assert.match(out,/0 furos/,out.split("\n").slice(-3).join("\n"));
});

test("ataque automático a tudo o que um cliente alcança, com todas as migrações", ()=>{
  let out="";
  try { out=execFileSync(process.execPath,[new URL("deep.mjs",import.meta.url).pathname],{encoding:"utf8",stdio:["ignore","pipe","pipe"]}); }
  catch (e) { throw new Error("O ataque achou furos:\n"+(e.stdout||"")+(e.stderr||"")); }
  assert.match(out,/, 0 achados diferentes/);assert.doesNotMatch(out,/SEMENTES/);
});
