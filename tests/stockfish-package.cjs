// SPDX-License-Identifier: AGPL-3.0-only
const assert=require("node:assert/strict");
const {execFileSync}=require("node:child_process");
const {copyFile,mkdtemp,open,readdir,rm,stat}=require("node:fs/promises");
const {tmpdir}=require("node:os");
const path=require("node:path");
const {installStockfish}=require("../desktop/stockfish-package.cjs");

(async()=>{
  const archive=process.argv[2];
  if (!archive) throw new Error("Informe o arquivo oficial Linux x86-64 para o ensaio offline.");
  const dir=await mkdtemp(path.join(tmpdir(),"lance-stockfish-install-"));
  try {
    const engines=path.join(dir,"engines");
    let progress;
    const executable=await installStockfish(engines,{archive,onProgress:value=>{progress=value;}});
    assert.deepEqual(progress,{bytes:81388977,total:81388977});
    const installed=await stat(executable);
    assert.equal(installed.size,103153472);
    assert.equal(installed.mode&0o777,0o700);
    const response=execFileSync(executable,[],{input:"uci\nisready\nquit\n",encoding:"utf8",timeout:10000});
    assert.match(response,/id name Stockfish 19/);
    assert.match(response,/uciok/);
    assert.match(response,/readyok/);

    const corrupt=path.join(dir,"corrupt.tar.gz");
    await copyFile(archive,corrupt);
    const handle=await open(corrupt,"r+");
    try { await handle.write(Buffer.from([0]),0,1,0); }
    finally { await handle.close(); }
    await assert.rejects(installStockfish(engines,{archive:corrupt}),/não confere/);

    const cancel=new AbortController();
    await assert.rejects(installStockfish(engines,{archive,signal:cancel.signal,onProgress:()=>cancel.abort()}),{name:"AbortError"});
    assert.deepEqual(await readdir(engines),[path.basename(executable)]);
    assert.equal((await stat(executable)).ino,installed.ino);
    console.log("Stockfish nativo: autenticidade, UCI, adulteração rejeitada, cancelamento e instalação anterior preservada.");
  } finally {
    await rm(dir,{recursive:true,force:true});
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
