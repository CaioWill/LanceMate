/* SPDX-License-Identifier: AGPL-3.0-only */
// Runs only inside the test frame, before any other script. The app opened there gets its own
// memory, its own database names, no server and none of the device bridges.
(()=>{
  const frame=window.frameElement, area=frame?.lanceTestArea;
  if (!area) return;
  const fault=()=>area.fault;
  class AreaStorage {
    #items; #limited;
    constructor(items,limited) {this.#items=items;this.#limited=limited;}
    get length() {return this.#items.size;}
    key(index) {return [...this.#items.keys()][index]??null;}
    getItem(key) {return this.#items.get(String(key))??null;}
    setItem(key,value) {
      if (this.#limited&&fault()==="storage") throw new DOMException("Test storage is full","QuotaExceededError");
      this.#items.set(String(key),String(value));
    }
    removeItem(key) {this.#items.delete(String(key));}
    clear() {this.#items.clear();}
  }
  const own=(target,name,value)=>Object.defineProperty(target,name,{value,configurable:true,writable:true});
  own(window,"localStorage",new AreaStorage(area.local,true));
  own(window,"sessionStorage",new AreaStorage(area.session,false));
  // Every database of the app is redirected; the real names are never opened from here.
  const realOpen=indexedDB.open.bind(indexedDB), realDelete=indexedDB.deleteDatabase.bind(indexedDB);
  own(window,"indexedDB",{
    open:(name,version)=>{area.databases.add(area.prefix+name);return version===undefined?realOpen(area.prefix+name):realOpen(area.prefix+name,version);},
    deleteDatabase:name=>realDelete(area.prefix+name),
    cmp:indexedDB.cmp.bind(indexedDB)
  });
  // Only the files of the app itself. The account, the rooms and any other address stay out of reach.
  const realFetch=window.fetch.bind(window);
  own(window,"fetch",(input,options)=>{
    const url=new URL(input instanceof Request?input.url:input,document.baseURI);
    if (url.origin!==location.origin||/\/(?:lan-api$|live\/)/.test(url.pathname)||options?.method&&options.method!=="GET")
      return Promise.reject(new TypeError("Blocked in the test area"));
    return realFetch(input,options);
  });
  own(window,"WebSocket",class {constructor() {throw new DOMException("Blocked in the test area","SecurityError");}});
  if (window.BroadcastChannel) {
    const Channel=window.BroadcastChannel;
    own(window,"BroadcastChannel",class extends Channel {constructor(name) {super(area.prefix+name);}});
  }
  if (navigator.locks) {
    const locks=navigator.locks;
    own(navigator,"locks",{request:(name,...rest)=>locks.request(area.prefix+name,...rest),query:()=>locks.query()});
  }
  // Nobody is there to answer a system question; it would stop the tests on a phone.
  own(window,"confirm",()=>true);own(window,"alert",()=>{});own(window,"prompt",()=>null);
  own(navigator,"vibrate",()=>false);
  own(navigator,"share",undefined);
  own(window,"open",()=>null);
  own(window,"Notification",undefined);
  for (const name of ["LanceOnline","LanceSession","LanceGoogle","LanceNotify","LancePacks","LanceDesktop","LanceLan","LanceLanHost","LanceDesktopLan"]) own(window,name,undefined);
  const saved=(format,content)=>{area.files.push({format,content});};
  own(window,"LanceFiles",{
    save:saved, saveStudyDocument:content=>saved("study.json",content), initialInstallation:()=>true,
    setLanguage() {}, openUpdates() {area.files.push({format:"updates"});}, requestUpdateStatus() {}
  });
  // Both courses ask for the voice of the device; here the request is only written down.
  own(window,"LanceVoice",{disponivel:()=>true,falar:text=>{area.files.push({format:"voice",content:String(text)});},narrar:(text,language)=>{area.files.push({format:"voice",language,content:String(text)});},parar() {}});
  window.addEventListener("error",event=>area.errors.push(event.message||"resource "+(event.target?.src||event.target?.href||"").split("/").pop()),true);
  window.addEventListener("unhandledrejection",event=>area.errors.push(String(event.reason?.message||event.reason)));
  // The page continues only if nothing real is reachable any more.
  if (window.localStorage instanceof AreaStorage&&window.LanceOnline===undefined&&window.LanceSession===undefined&&window.indexedDB.cmp) own(window,"lanceTestArea",area);
})();
