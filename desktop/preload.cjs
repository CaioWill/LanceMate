/* SPDX-License-Identifier: AGPL-3.0-only */
const {contextBridge,ipcRenderer}=require("electron");

contextBridge.exposeInMainWorld("LanceDesktopEngine",{
  status:()=>ipcRenderer.invoke("stockfish:status"),
  install:language=>ipcRenderer.invoke("stockfish:install",language),
  analyze:fen=>ipcRenderer.invoke("stockfish:analyze",fen),
  cancel:()=>ipcRenderer.invoke("stockfish:cancel")
});
contextBridge.exposeInMainWorld("LanceDesktopUpdates",{
  version:()=>ipcRenderer.invoke("updates:version"),
  check:language=>ipcRenderer.invoke("updates:check",language)
});
