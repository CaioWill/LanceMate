// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// tools/test-browser-tres.sh with pretend suites: no browser opens here.
const assert=require("node:assert/strict"),{execFileSync,spawn}=require("node:child_process"),fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const root=path.resolve(__dirname,".."),box=fs.mkdtempSync(path.join(os.tmpdir(),"lance-tres-")),at=(...name)=>path.join(box,...name),read=name=>fs.existsSync(at(name))?fs.readFileSync(at(name),"utf8"):"";
const rest=ms=>new Promise(done=>setTimeout(done,ms)),mem=mb=>fs.writeFileSync(at("mem"),"MemAvailable: "+mb*1024+" kB\n");
// "a".."f" pass, "oscila" passes the second time, "ruim" never; each one writes how many were running with it
fs.writeFileSync(at("falso.sh"),`B=${JSON.stringify(box)}
case "$1" in list) if [ -n "\${2:-}" ]; then echo a; echo b; else printf '%s\\n' a b c d e f oscila ruim; fi; exit;; esac
echo "$2" >> $B/ordem; mkdir $B/r-$$; ls -d $B/r-* | wc -l >> $B/juntas; sleep \${LONGO:-.3}; rmdir $B/r-$$
echo "$TMPDIR" > $B/pasta; [ -d "$TMPDIR" ] || exit 9; echo "registro de $2"; case "$2" in ruim) exit 1;; oscila) [ -e $B/ja ] || { touch $B/ja; exit 1; };; esac
`);
const env=(more={})=>({...process.env,LANCE_TEST_RUN:"bash "+at("falso.sh"),LANCE_TEST_LOCK:at("trava"),LANCE_TEST_MEMINFO:at("mem"),LANCE_TEST_TICK:"0.05",LANCE_TEST_WAIT:"0",LANCE_TEST_TMP:at("disco"),LANCE_TEST_JOBS:"3",LANCE_TEST_FREE_MB:"4000",...more});
const start=(args,more)=>{const child=spawn("bash",["tools/test-browser-tres.sh",...args],{cwd:root,env:env(more)});let text="";child.stdout.on("data",part=>text+=part);child.stderr.on("data",part=>text+=part);return {child,text:()=>text,end:new Promise(done=>child.on("close",code=>done({code,text})))};};
const most=()=>Math.max(...read("juntas").trim().split("\n").map(Number)),order=()=>read("ordem").trim().split("\n"),clean=()=>{for(const name of ["ordem","juntas","ja"])fs.rmSync(at(name),{force:true});};
(async()=>{
  try {
    // Three together, the failed ones again and alone, and the two lists
    mem(9000);let r=await start([at("um"),"tudo"]).end;assert.equal(r.code,1,r.text);assert.equal(most(),3);
    assert.deepEqual(order().slice(0,8).sort(),["a","b","c","d","e","f","oscila","ruim"]);assert.deepEqual(order().slice(8),["oscila","ruim"]);assert.deepEqual(read("juntas").trim().split("\n").slice(-2),["1","1"],"alone");
    assert.match(r.text,/Passaram 7 de 8 .*9000 MB/);assert.match(r.text,/Só na segunda vez[^\n]*\n {2}oscila\nFalharam duas vezes:\n {2}ruim\n/);assert.equal(fs.readFileSync(at("um","ruim.2.log"),"utf8"),"registro de ruim\n");
    assert(read("pasta").startsWith(at("disco","rodada-")));assert.deepEqual(fs.readdirSync(at("disco")),[],"nothing stays on the disk");
    // The same folder and code: only what is missing
    clean();r=await start([at("um"),"tudo"]).end;assert.deepEqual(order(),["ruim","ruim"]);assert.match(r.text,/8 telas, 7 já tinham passado/);
    // A group and a name, each once; unsteady only is not a failure
    clean();r=await start([at("dois"),"admin","a","oscila"]).end;assert.equal(r.code,0,r.text);assert.deepEqual(order().sort(),["a","b","oscila","oscila"]);assert.match(r.text,/Passaram 3 de 3/);
    clean();r=await start([at("tres"),"nada"]).end;assert.equal(r.code,2);assert.equal(read("ordem"),"");
    // Little memory: one at a time until the end, even when it comes back
    mem(3999);let run=start([at("quatro"),"a","b","c","d"]);await rest(500);mem(9000);r=await run.end;assert.equal(r.code,0,r.text);assert.equal(most(),1);assert.match(r.text,/3999 MB: uma tela por vez/);
    // One run at a time in the computer
    clean();run=start([at("cinco"),"a","b","c","d"]);await rest(250);r=await start([at("seis"),"a"]).end;assert.equal(r.code,75);assert.match(r.text,/Outra rodada/);assert.equal((await run.end).code,0);
    // Someone is measuring: what runs ends, nothing new starts; a forgotten pause does not hold
    clean();fs.writeFileSync(at("trava.pausa"),"");run=start([at("sete"),"a","b"]);await rest(700);assert.equal(read("ordem"),"");assert.match(run.text(),/Pausa pedida/);fs.rmSync(at("trava.pausa"));assert.equal((await run.end).code,0);
    clean();fs.writeFileSync(at("trava.pausa"),"");const old=new Date(Date.now()-61*60000);fs.utimesSync(at("trava.pausa"),old,old);assert.equal((await start([at("oito"),"a"]).end).code,0);fs.rmSync(at("trava.pausa"));
    // Stopped in the middle: nothing is left running
    clean();run=start([at("nove"),"a","b","c","d"],{LONGO:"47.31"});await rest(700);run.child.kill("SIGTERM");assert.equal((await run.end).code,130);
    assert.throws(()=>execFileSync("pgrep",["-f","^sleep 47.31$"]),"a suite went on by itself");assert.deepEqual(fs.readdirSync(at("disco")),[],"nor after a stop");
    console.log("Três telas por vez: memória, trava, pausa, repetição sozinha, listas e parar no meio.");
  } finally {fs.rmSync(box,{recursive:true,force:true});}
})().catch(error=>{console.error(error);process.exitCode=1;});
