/* SPDX-License-Identifier: AGPL-3.0-only */
const {spawn}=require("node:child_process");
const {createHash}=require("node:crypto");
const {once}=require("node:events");
const {createReadStream,createWriteStream}=require("node:fs");
const {lstat,mkdir,mkdtemp,rename,rm}=require("node:fs/promises");
const path=require("node:path");
const {Readable,Transform}=require("node:stream");
const {pipeline}=require("node:stream/promises");

const release={
  version:"19",
  filename:"stockfish-linux-x86-64-universal.tar.gz",
  archive:{bytes:81388977,sha256:"9defc0d4e55d49c65a6d042f3e571a39fcea499ade6dbe741b53b8c65e03611f"},
  executable:{bytes:103153472,sha256:"0f83d24cc46d2c66c60f16001af5444873bc112b7d028594513426894c12da19"},
  member:"stockfish/stockfish-linux-x86-64-universal"
};

function stockfishPath(engineDir) {
  return path.join(engineDir,"stockfish-"+release.version+"-linux-x64");
}

async function verifiedStockfish(engineDir,signal) {
  const executable=stockfishPath(engineDir);
  const info=await lstat(executable);
  if (!info.isFile()||info.size!==release.executable.bytes) throw new Error("Motor opcional inválido.");
  const hash=createHash("sha256");
  for await (const chunk of createReadStream(executable,{signal,end:release.executable.bytes-1})) hash.update(chunk);
  if (hash.digest("hex")!==release.executable.sha256) throw new Error("Motor opcional inválido.");
  return executable;
}

async function download(signal) {
  const url="https://github.com/official-stockfish/Stockfish/releases/download/sf_"+release.version+"/"+release.filename;
  const redirect=await fetch(url,{redirect:"manual",signal});
  if (![301,302,303,307,308].includes(redirect.status)) {
    await redirect.body?.cancel();
    throw new Error("O GitHub não ofereceu o download da versão esperada.");
  }
  const target=new URL(redirect.headers.get("location")??"",url);
  await redirect.body?.cancel();
  if (target.origin!=="https://release-assets.githubusercontent.com"||target.username||target.password) {
    throw new Error("O endereço do download não pertence ao canal esperado.");
  }
  const response=await fetch(target,{redirect:"error",signal});
  if (!response.ok||!response.body) {
    await response.body?.cancel();
    throw new Error("O download do Stockfish está indisponível.");
  }
  return Readable.fromWeb(response.body);
}

async function saveVerified(stream,file,expected,mode,signal,onProgress) {
  let bytes=0;
  const hash=createHash("sha256");
  const verify=new Transform({transform(chunk,_encoding,reply) {
    bytes+=chunk.length;
    if (bytes>expected.bytes) return reply(new Error("O arquivo excede o tamanho esperado."));
    hash.update(chunk);
    try { onProgress?.({bytes,total:expected.bytes}); }
    catch (error) { return reply(error); }
    reply(null,chunk);
  }});
  await pipeline(stream,verify,createWriteStream(file,{flags:"wx",mode}),{signal});
  if (bytes!==expected.bytes||hash.digest("hex")!==expected.sha256) {
    throw new Error("O arquivo não confere com a versão oficial do Stockfish.");
  }
}

async function installStockfish(engineDir,{archive,signal,onProgress}={}) {
  if (process.platform!=="linux"||process.arch!=="x64") {
    throw new Error("Este pacote exige Linux x86-64.");
  }
  const timeout=AbortSignal.timeout(10*60*1000);
  signal=signal?AbortSignal.any([signal,timeout]):timeout;
  signal.throwIfAborted();
  await mkdir(engineDir,{recursive:true,mode:0o700});
  const stage=await mkdtemp(path.join(engineDir,".stockfish-"));
  const archiveFile=path.join(stage,release.filename);
  const binary=path.join(stage,"stockfish");
  const installed=stockfishPath(engineDir);
  try {
    const stream=archive?createReadStream(archive):await download(signal);
    await saveVerified(stream,archiveFile,release.archive,0o600,signal,onProgress);
    signal.throwIfAborted();
    const extractor=spawn("/usr/bin/tar",["-xOzf",archiveFile,"--",release.member],{
      stdio:["ignore","pipe","ignore"],env:{LANG:"C"},signal
    });
    try {
      const [[code]]=await Promise.all([once(extractor,"close"),
        saveVerified(extractor.stdout,binary,release.executable,0o700,signal)]);
      if (code!==0) throw new Error("Não foi possível extrair o executável do Stockfish.");
    } finally { extractor.kill(); }
    signal.throwIfAborted();
    await rename(binary,installed);
    return installed;
  } finally {
    await rm(stage,{recursive:true,force:true});
  }
}

module.exports={installStockfish,stockfishPath,verifiedStockfish};

if (require.main===module) {
  const [directory,archive]=process.argv.slice(2);
  if (!directory) {
    console.error("Uso: node desktop/stockfish-package.cjs <diretório de motores> [arquivo oficial]");
    process.exitCode=2;
  } else {
    const controller=new AbortController();
    process.once("SIGINT",()=>controller.abort());
    installStockfish(directory,{archive,signal:controller.signal}).then(console.log,error=>{
      console.error(error.message);
      process.exitCode=1;
    });
  }
}
