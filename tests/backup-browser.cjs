// SPDX-License-Identifier: AGPL-3.0-only
const {openSettings,openWorkspace}=require("./navigation-helpers.cjs");
const assert=require("node:assert/strict");
const {createHash}=require("node:crypto");
const {readFile}=require("node:fs/promises");
const {gunzipSync,gzipSync}=require("node:zlib");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  try {
    const context=await browser.newContext();
    const page=await context.newPage();
    await openWorkspace(page,process.env.LANCE_TEST_URL||"http://127.0.0.1:3780/");
    await page.waitForFunction(()=>navigator.serviceWorker.controller);
    await context.setOffline(true);
    await page.reload();
    await page.evaluate(async()=>{
      await historyReady;
      const {revision}=await savedHistory();
      const games=Array.from({length:10000},(_,index)=>({
        m:"2p",r:"Empate",d:"Teste",playedAt:100000-index,fav:index===0?1:0,
        mv:["e4","e5"],notes:{0:"Posição "+index+" — "+"♞ação ".repeat(65)}
      }));
      await historyStore.replace(games,revision);
    });
    await openSettings(page,"settingsAccount");
    const downloadWait=page.waitForEvent("download",{timeout:30000});
    await page.locator("#backupExport").click();
    const download=await downloadWait;
    assert.equal(download.suggestedFilename(),"Lance_Certo_Backup.json.gz");
    const bytes=await readFile(await download.path());
    const json=gunzipSync(bytes);
    assert(bytes.length<4*1024*1024 && json.length>4*1024*1024);
    const exported=JSON.parse(json);
    assert.equal(exported.values.lch.length,10000);
    assert.match(exported.values.lch.at(-1).notes[0],/^Posição 9999 — ♞ação/);

    await page.evaluate(()=>{window.LanceFiles={save(format,data){window.backupBridge={format,data};}};});
    await page.locator("#backupExport").click();
    await page.waitForFunction(()=>Boolean(window.backupBridge));
    const {format,data}=await page.evaluate(()=>window.backupBridge);
    assert.equal(format,"json.gz");
    assert.deepEqual(JSON.parse(gunzipSync(Buffer.from(data,"base64"))).values,exported.values);
    await page.evaluate(()=>{delete window.LanceFiles;});
    await page.evaluate(()=>{window.savedCompression=window.CompressionStream;window.CompressionStream=undefined;});
    const plainWait=page.waitForEvent("download",{timeout:30000});
    await page.locator("#backupExport").click();
    const plain=await plainWait;
    assert.equal(plain.suggestedFilename(),"Lance_Certo_Backup.json");
    assert.deepEqual(JSON.parse(await readFile(await plain.path())).values,exported.values);
    await page.evaluate(()=>{window.CompressionStream=window.savedCompression;delete window.savedCompression;});

    const importFile=async(name,buffer)=>{
      await page.locator("#backupOpen").click();
      await page.locator("#localImport").setInputFiles({name,mimeType:"application/gzip",buffer});
    };
    await importFile("truncado.json.gz",bytes.subarray(0,bytes.length-12));
    await page.locator("#fileStatus").getByText("O backup compactado está danificado.").waitFor();
    assert.equal(await page.locator("dialog[open]").count(),0);
    await importFile("limite.json.gz",gzipSync(Buffer.alloc(64*1024*1024+1,32)));
    await page.locator("#fileStatus").getByText("O backup excede 64 MiB descompactado.").waitFor();
    assert.equal(await page.locator("dialog[open]").count(),0);
    assert.equal(await page.evaluate(async()=>(await savedHistory()).entries.length),10000);

    await page.evaluate(async()=>{
      const {revision}=await savedHistory();
      await historyStore.replace([],revision);
    });
    await importFile("copia-renomeada.gz",bytes);
    await page.locator('dialog[open] button[value="restore"]').waitFor({timeout:60000});
    await Promise.all([
      page.waitForEvent("load",{timeout:60000}),
      page.locator('dialog[open] button[value="restore"]').click()
    ]);
    await page.evaluate(()=>historyReady);
    const restored=await page.evaluate(async()=>{
      const {entries}=await savedHistory();
      const serialized=JSON.stringify(entries.map(entry=>entry.game));
      const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(serialized));
      return {loaded:H.length,count:entries.length,
        sha256:Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,"0")).join("")};
    });
    assert.deepEqual(restored,{loaded:50,count:10000,
      sha256:createHash("sha256").update(JSON.stringify(exported.values.lch)).digest("hex")});
    console.log(`Backup offline: 10.000 partidas, ${json.length} bytes JSON, ${bytes.length} bytes GZIP, restauração e limites verificados.`);
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
