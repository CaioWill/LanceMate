/* SPDX-License-Identifier: AGPL-3.0-only */
const {app, BrowserWindow, dialog, ipcMain, protocol, session, nativeTheme, shell, utilityProcess}=require("electron");
const {createHash}=require("node:crypto");
const fs=require("node:fs/promises");
const {createReadStream}=require("node:fs");
const path=require("node:path");
const {Readable}=require("node:stream");
const {installStockfish,stockfishPath}=require("./stockfish-package.cjs");
const {analyzePosition}=require("./stockfish-native.cjs");
const {RELEASES,checkRelease}=require("./update-check.cjs");
const {packStore,readList}=require("./packs.cjs");
const {lanHost}=require("./lan-host.cjs");

const scheme="lance-certo";
const entry=scheme+"://app/index.html";
const english=scheme+"://app/raw/english.html";
const assetRoot=app.isPackaged?path.join(app.getAppPath(),"app"):path.resolve(__dirname,"../app");
const types={
  ".html":"text/html; charset=utf-8",
  ".js":"text/javascript; charset=utf-8",
  ".mjs":"text/javascript; charset=utf-8",
  ".json":"application/json",
  ".onnx":"application/octet-stream",
  ".wasm":"application/wasm",
  ".woff2":"font/woff2",
  ".mp3":"audio/mpeg",
  ".ogg":"audio/ogg",
  ".css":"text/css; charset=utf-8",
  ".svg":"image/svg+xml",
  ".png":"image/png"
};

app.setName("Lance Certo");
app.enableSandbox();
protocol.registerSchemesAsPrivileged([{scheme,privileges:{standard:true,secure:true,supportFetchAPI:true}}]);

function assetName(url) {
  if (url.protocol!==scheme+":"||url.host!=="app"||url.username||url.password) return null;
  if (url.pathname==="/"||url.pathname==="/index.html") return "index.html";
  const file=url.pathname.slice(1);
  if (!/^(?:core|raw|runtime|collections)\/(?:[\w-]+\/)*[\w.-]+$/.test(file)) return null;
  return types[path.extname(file)]?file:null;
}

async function installProtocol() {
  const html=await fs.readFile(path.join(assetRoot,"index.html"));
  const scripts=html.toString("utf8").replace(/\r\n?/g,"\n")
    .matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi);
  const hashes=Array.from(scripts).filter(([,attributes])=>!/\b(?:src|type)\s*=/i.test(attributes))
    .map(([,,script])=>"'sha256-"+createHash("sha256").update(script).digest("base64")+"'");
  const config=await fs.readFile(path.join(assetRoot,"raw/online.json"),"utf8").then(JSON.parse).catch(()=>null);
  const project=typeof config?.url==="string"&&/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(config.url)?config.url:"";
  const policy=[
    "default-src 'none'",
    "script-src 'self' 'wasm-unsafe-eval' "+hashes.join(" "),
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    "worker-src 'self'",
    "font-src 'self'",
    "img-src 'self' data: blob:",
    "media-src 'self' blob:",
    "connect-src 'self' https://lichess.org https://api.chess.com"+(project?" "+project+" "+project.replace("https:","wss:"):""),
    "frame-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'self'",
    "form-action 'none'"
  ].join("; ");
  protocol.handle(scheme,async request=>{
    const url=new URL(request.url), pack=url.host==="app"&&/^\/pacotes\/([\w-]+)\/([\w.-]+)$/.exec(url.pathname);
    if (pack) {
      const saved=await packs?.file(pack[1],pack[2]);
      return saved?new Response(Readable.toWeb(createReadStream(saved)),{headers:{"Content-Type":"application/octet-stream","X-Content-Type-Options":"nosniff"}}):new Response(null,{status:404});
    }
    const file=assetName(url);
    if (!file) return new Response(null,{status:404});
    if (request.method!=="GET") return new Response(null,{status:405});
    try {
      const contents=file==="index.html"?html:await fs.readFile(path.join(assetRoot,file));
      return new Response(contents,{headers:{
        "Content-Type":types[path.extname(file)],"Content-Security-Policy":policy,
        "X-Content-Type-Options":"nosniff"
      }});
    } catch (error) {
      return new Response(null,{status:error.code==="ENOENT"?404:500});
    }
  });
}

function ownPage(event) {
  const frame=event.senderFrame;
  if (frame?.url!==entry||frame!==event.sender.mainFrame) throw new Error("Origem inválida.");
}

// Notice only: the player downloads and installs the new package from the releases page.
function registerUpdates() {
  let checking=false;
  ipcMain.handle("updates:version",event=>{ownPage(event);return app.getVersion();});
  ipcMain.handle("updates:check",async(event,language)=>{
    ownPage(event);
    if (checking) return {state:"busy"};
    checking=true;
    try {
      const version=await checkRelease(app.getVersion());
      if (!version) return {state:"current"};
      const [message,detail,later,open]=language==="en"?[
        "Version "+version+" is available","Your browser will open the releases page on GitHub. Nothing is downloaded or installed by this app.","Not now","Open page"
      ]:language==="es"?[
        "La versión "+version+" está disponible","El navegador abrirá la página de versiones en GitHub. Esta aplicación no descarga ni instala nada.","Ahora no","Abrir página"
      ]:[
        "A versão "+version+" está disponível","O navegador vai abrir a página de versões no GitHub. Este aplicativo não baixa nem instala nada.","Agora não","Abrir página"
      ];
      const {response}=await dialog.showMessageBox(BrowserWindow.fromWebContents(event.sender),{
        type:"info",message,detail,buttons:[later,open],defaultId:1,cancelId:0
      });
      if (response===1) await shell.openExternal(RELEASES);
      return {state:"available",version};
    } catch (_) { return {state:"unavailable"}; }
    finally { checking=false; }
  });
}

/* Optional packs, only when the person asks: the page can not read the answers of GitHub Releases. */
let packs;
async function registerPacks() {
  packs=packStore(path.join(app.getPath("userData"),"pacotes"),readList(await fs.readFile(path.join(assetRoot,"core/packs-list.js"),"utf8")));
  const on=(name,work)=>ipcMain.handle("packs:"+name,(event,id)=>{ownPage(event);return work(String(id),event.sender);});
  on("state",id=>packs.state(id));
  on("start",(id,sender)=>packs.start(id,(...news)=>{if (!sender.isDestroyed()) sender.send("packs:event",...news);}));
  on("pause",async id=>{await packs.pause(id);});
  on("erase",id=>packs.erase(id));
  app.on("will-quit",()=>packs.close());
}

// The page to support the project, in the person's browser. The address is written here, and the app page cannot change it.
const SUPPORT="https://livepix.gg/lancemate",SPONSORS="https://github.com/sponsors/CaioWill",TEAM="https://github.com/CaioWill/LanceMate/issues",SITE="https://caiowill.github.io/LanceMate/";
function registerSupport() {for (const [name,address] of [["support:open",SUPPORT],["support:card",SPONSORS],["support:team",TEAM],["support:site",SITE]]) ipcMain.handle(name,async event=>{ownPage(event);await shell.openExternal(address);return true;});}

// A search on YouTube or Spotify, in the person's browser. The page sends only the place and the words.
const {searchAddress}=require("./outside-search.cjs");
function registerSearch() {ipcMain.handle("search:open",async (event,place,text)=>{ownPage(event);const address=searchAddress(place,text);if (!address) return false;await shell.openExternal(address);return true;});}

// A game in the house: this computer opens the rooms only after a press, and closes them with the app.
function registerLan() {
  const lan=lanHost((...options)=>utilityProcess.fork(...options),app.isPackaged?path.join(app.getAppPath(),"online/lan.mjs"):path.resolve(__dirname,"../online/lan.mjs"));
  const on=(name,work)=>ipcMain.handle("lan:"+name,(event,...args)=>{ownPage(event);return work(...args.map(value=>String(value??"")));});
  on("state",lan.state);on("start",lan.start);on("stop",lan.stop);on("send",lan.send);
  app.on("will-quit",()=>lan.stop());
}

function registerStockfish() {
  const engineDir=path.join(app.getPath("userData"),"engines");
  const supported=process.platform==="linux"&&process.arch==="x64";
  let operation;
  const register=(channel,handler)=>ipcMain.handle("stockfish:"+channel,(event,...args)=>{
    ownPage(event);
    return handler(event.sender,...args);
  });
  register("status",async()=>({supported,installed:supported&&
    Boolean((await fs.lstat(stockfishPath(engineDir)).catch(()=>null))?.isFile()),progress:operation?.progress??null}));
  register("cancel",sender=>{
    if (operation?.owner===sender) operation.controller.abort();
  });
  const run=(channel,action)=>register(channel,async(sender,...args)=>{
    if (!supported||operation) return {ok:false};
    const controller=new AbortController();
    const cancel=()=>controller.abort();
    operation={owner:sender,controller};
    sender.once("destroyed",cancel);
    try { return await action(sender,controller.signal,...args); }
    catch (_) { return {ok:false,cancelled:controller.signal.aborted}; }
    finally { sender.removeListener("destroyed",cancel);operation=null; }
  });
  run("install",async(sender,signal,language)=>{
    const [message,detail,cancel,download]=language==="en"?[
      "Download the full Stockfish 19?","The official download uses 81.4 MB. The engine works offline and may use more memory than Lite.","Cancel","Download"
    ]:language==="es"?[
      "¿Descargar Stockfish 19 completo?","La descarga oficial usa 81,4 MB. El motor funciona sin conexión y puede usar más memoria que Lite.","Cancelar","Descargar"
    ]:[
      "Baixar o Stockfish 19 completo?","O download oficial usa 81,4 MB. O motor fica disponível offline e pode usar mais memória que o Lite.","Cancelar","Baixar"
    ];
    const {response}=await dialog.showMessageBox(BrowserWindow.fromWebContents(sender),{
      type:"question",message,detail,buttons:[cancel,download],defaultId:0,cancelId:0
    });
    if (response!==1||signal.aborted) return {ok:false,cancelled:true};
    operation.progress=0;
    await installStockfish(engineDir,{signal,onProgress:({bytes,total})=>{
      operation.progress=Math.floor(bytes*100/total);
    }});
    return {ok:true};
  });
  run("analyze",async(_sender,signal,fen)=>({ok:true,...await analyzePosition(engineDir,fen,signal)}));
  app.on("will-quit",()=>operation?.controller.abort());
}

function openWindow() {
  const window=new BrowserWindow({
    width:1200,height:850,minWidth:375,minHeight:520,autoHideMenuBar:true,
    backgroundColor:nativeTheme.shouldUseDarkColors?"#171f20":"#f5f3ed",
    webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,webSecurity:true,webviewTag:false,
      preload:path.join(__dirname,"preload.cjs")}
  });
  // The page is always the app, and the only frame inside it is the English course; every other address stays blocked.
  window.webContents.on("will-frame-navigate",event=>{if (event.url!==(event.isMainFrame?entry:english)) event.preventDefault();});
  window.webContents.on("will-attach-webview",event=>event.preventDefault());
  window.webContents.setWindowOpenHandler(()=>({action:"deny"}));
  return window.loadURL(entry);
}

function startupFailure() {
  dialog.showErrorBox("LanceMate","Não foi possível abrir o aplicativo. Confira a integridade do pacote.");
  app.exit(1);
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance",()=>{
    const window=BrowserWindow.getAllWindows()[0];
    if (window?.isMinimized()) window.restore();
    window?.focus();
  });
  app.whenReady().then(async()=>{
    // Notifications for the chess page and the microphone, sound only, for the English course inside it. Everything else stays denied.
    const allowed=(contents,permission,details)=>permission==="notifications"&&contents?.getURL()===entry
      ||permission==="media"&&contents?.getURL()===entry&&details?.requestingUrl===english
        &&(details?.mediaTypes?details.mediaTypes.length===1&&details.mediaTypes[0]==="audio":details?.mediaType==="audio");
    session.defaultSession.setPermissionCheckHandler((contents,permission,origin,details)=>allowed(contents,permission,details));
    session.defaultSession.setPermissionRequestHandler((contents,permission,reply,details)=>reply(allowed(contents,permission,details)));
    await installProtocol();
    registerStockfish();
    await registerPacks();
    registerUpdates();
    registerSupport();
    registerSearch();
    registerLan();
    await openWindow();
    app.on("activate",()=>{
      if (!BrowserWindow.getAllWindows().length) openWindow().catch(startupFailure);
    });
  }).catch(startupFailure);
  app.on("window-all-closed",()=>{if (process.platform!=="darwin") app.quit();});
}
