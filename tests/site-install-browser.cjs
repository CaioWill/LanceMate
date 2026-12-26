// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// The site as it is published: the browser accepts to install it, with the icons in the right size, and it opens without the internet.
require("./silencio.cjs");
const assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),os=require("node:os"),path=require("node:path"),{execFileSync}=require("node:child_process");
const {chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright"),root=path.resolve(__dirname,".."),place=fs.mkdtempSync(path.join(os.tmpdir(),"lance-site-")),site=path.join(place,"site");
const TYPES={".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".svg":"image/svg+xml",".png":"image/png",".json":"application/json",".webmanifest":"application/manifest+json",".wasm":"application/wasm"};
(async()=>{
  let browser,server;
  try {
    execFileSync("python3",[path.join(root,"tools/build-website.py"),site,"--repository","CaioWill/LanceMate","--without-speech"],{stdio:"pipe"});
    server=http.createServer((request,response)=>{
      const name=decodeURIComponent(new URL(request.url,"http://x").pathname),file=path.join(site,name.endsWith("/")?name+"index.html":name);
      if (!file.startsWith(site+path.sep)||!fs.existsSync(file)) {response.statusCode=404;return response.end();}
      response.writeHead(200,{"content-type":TYPES[path.extname(file)]||"application/octet-stream"});response.end(fs.readFileSync(file));
    });
    await new Promise(done=>server.listen(0,"127.0.0.1",done));
    const base="http://127.0.0.1:"+server.address().port+"/";browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
    const context=await browser.newContext({viewport:{width:390,height:844}}),page=await context.newPage(),cdp=await context.newCDPSession(page);
    await page.goto(base+"app/");await page.waitForFunction(()=>navigator.serviceWorker.controller);
    const {data,errors}=await cdp.send("Page.getAppManifest");assert.deepEqual(errors,[]);const manifest=JSON.parse(data);assert.equal(manifest.display,"standalone");
    const {installabilityErrors}=await cdp.send("Page.getInstallabilityErrors");assert.deepEqual(installabilityErrors.map(error=>error.errorId).filter(id=>id!=="in-incognito"),[]);
    for (const icon of [...manifest.icons.map(({src,sizes})=>[src,sizes]),[await page.locator("link[rel=apple-touch-icon]").getAttribute("href"),"180x180"]])
      assert.equal(await page.evaluate(src=>new Promise(done=>{const image=new Image();image.onload=()=>done(image.naturalWidth+"x"+image.naturalHeight);image.onerror=()=>done("missing "+src);image.src=src;}),icon[0]),icon[1]);
    await context.setOffline(true);await page.reload();await page.locator("#welcomePanel").waitFor();
    console.log("Instalar pelo navegador: aprovado.");
  } finally {await browser?.close();server?.close();fs.rmSync(place,{recursive:true,force:true});}
})().catch(error=>{console.error(error);process.exit(1);});
