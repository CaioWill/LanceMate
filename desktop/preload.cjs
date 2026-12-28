/* SPDX-License-Identifier: AGPL-3.0-only */
const {contextBridge,ipcRenderer}=require("electron");

contextBridge.exposeInMainWorld("LanceDesktopEngine",{
  status:()=>ipcRenderer.invoke("stockfish:status"),
  install:language=>ipcRenderer.invoke("stockfish:install",language),
  analyze:fen=>ipcRenderer.invoke("stockfish:analyze",fen),
  cancel:()=>ipcRenderer.invoke("stockfish:cancel")
});
contextBridge.exposeInMainWorld("LanceDesktopPacks",{
  state:id=>ipcRenderer.invoke("packs:state",id),
  start:id=>ipcRenderer.invoke("packs:start",id),
  pause:id=>ipcRenderer.invoke("packs:pause",id),
  erase:id=>ipcRenderer.invoke("packs:erase",id),
  listen:work=>{ipcRenderer.on("packs:event",(_event,...news)=>work(...news));}
});
contextBridge.exposeInMainWorld("LanceDesktopSupport",{open:()=>ipcRenderer.invoke("support:open"),card:()=>ipcRenderer.invoke("support:card"),team:()=>ipcRenderer.invoke("support:team"),site:()=>ipcRenderer.invoke("support:site")});
contextBridge.exposeInMainWorld("LanceDesktopLan",{
  state:()=>ipcRenderer.invoke("lan:state"),
  start:address=>ipcRenderer.invoke("lan:start",address),
  stop:()=>ipcRenderer.invoke("lan:stop"),
  send:(address,token,body)=>ipcRenderer.invoke("lan:send",address,token,body)
});
contextBridge.exposeInMainWorld("LanceDesktopSearch",{open:(place,text)=>ipcRenderer.invoke("search:open",place,text)});
contextBridge.exposeInMainWorld("LanceDesktopUpdates",{
  version:()=>ipcRenderer.invoke("updates:version"),
  check:language=>ipcRenderer.invoke("updates:check",language)
});
