/* SPDX-License-Identifier: AGPL-3.0-only */
/* Keeps the signed-in account across restarts. Only the Auth grant is stored:
 * sealed by an Android Keystore key, or in an IndexedDB record sealed by a
 * non-extractable WebCrypto key. Never localStorage, logs, exports or backups.
 * The browser seal protects the record at rest, not against script injection. */
const accountSession=(()=>{
  const NAME="lancemate-account",STORE="vault",RECORD="grant",SEAL="seal";
  // Written synchronously on sign-out: a reload may interrupt the database delete.
  const SIGNED_OUT="lcAccountSignedOut";
  const userPattern=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
  const channel=typeof BroadcastChannel==="function"?new BroadcastChannel(NAME):null;
  let queue=Promise.resolve();
  const run=task=>{const result=queue.then(task);queue=result.catch(()=>{});return result;};

  function open() {
    return new Promise((resolve,reject)=>{
      const request=indexedDB.open(NAME,1);
      request.onupgradeneeded=()=>request.result.createObjectStore(STORE);
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error);
    });
  }
  async function transaction(mode,work) {
    const database=await open();
    try {
      return await new Promise((resolve,reject)=>{
        const tx=database.transaction(STORE,mode), result=work(tx.objectStore(STORE));
        tx.oncomplete=()=>resolve(result?.result);
        tx.onerror=tx.onabort=()=>reject(tx.error);
      });
    } finally {database.close();}
  }
  async function seal() {
    const existing=await transaction("readonly",store=>store.get(SEAL));
    if(existing)return existing;
    const created=await crypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
    // Another tab may win the race; `add` keeps the first key.
    await transaction("readwrite",store=>store.add(created,SEAL)).catch(()=>{});
    return transaction("readonly",store=>store.get(SEAL));
  }
  // The WebView bridge is the only store on Android; never fall back to the page there.
  const native=()=>window.LanceSession;
  const available=()=>Boolean(native()||!window.LanceFiles&&window.indexedDB&&window.crypto?.subtle);

  function valid(grant) {
    return grant?.version===1&&typeof grant.token==="string"&&grant.token.length>0&&grant.token.length<=8192&&
      typeof grant.refreshToken==="string"&&grant.refreshToken.length>0&&grant.refreshToken.length<=2048&&
      Number.isSafeInteger(grant.expiresAt)&&userPattern.test(grant.userId)&&
      typeof grant.project==="string"&&grant.project.startsWith("https://")?grant:null;
  }
  const signedOut=()=>{try{return localStorage.getItem(SIGNED_OUT)!==null;}catch(_){return false;}};
  async function readNow() {
    if(!available())return null;
    if(signedOut()){await clearNow();return null;}
    if(native()){
      const text=native().load();
      return text?valid(JSON.parse(text)):null;
    }
    const record=await transaction("readonly",store=>store.get(RECORD));
    if(!record)return null;
    const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:record.iv},await seal(),record.data);
    return valid(JSON.parse(new TextDecoder().decode(plain)));
  }
  async function writeNow(grant) {
    if(!available()||!valid(grant))return false;
    const text=JSON.stringify(grant);
    if(native())return native().save(text)===true;
    const key=await seal(), iv=crypto.getRandomValues(new Uint8Array(12));
    const data=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,new TextEncoder().encode(text));
    await transaction("readwrite",store=>store.put({iv,data},RECORD));
    return true;
  }
  async function clearNow() {
    if(!available())return;
    if(native()){native().clear();return;}
    await transaction("readwrite",store=>store.delete(RECORD));
  }

  return Object.freeze({
    read:()=>run(readNow).catch(()=>null),
    save(grant){
      try{localStorage.removeItem(SIGNED_OUT);}catch(_){}
      return run(()=>writeNow(grant)).catch(()=>false);
    },
    // Store a rotated grant only while the record still holds the exchanged token,
    // so a sign-out or a newer sign-in is never overwritten.
    rotate:(used,grant)=>run(async()=>(await readNow())?.refreshToken===used&&writeNow(grant)).catch(()=>false),
    // Drop the record the server refused, but not one another tab already replaced.
    refuse:used=>run(async()=>{if((await readNow())?.refreshToken===used)await clearNow();}).catch(()=>{}),
    // Explicit sign-out or account deletion.
    signOut(){
      try{localStorage.setItem(SIGNED_OUT,"1");}catch(_){}
      channel?.postMessage("signed-out");
      return run(clearNow).catch(()=>{});
    },
    onSignedOut(listener){if(channel)channel.onmessage=event=>{if(event.data==="signed-out")listener();};},
    // Refresh tokens rotate: tabs sharing one grant must exchange it one at a time.
    exclusive:task=>navigator.locks?navigator.locks.request(NAME,task):task()
  });
})();
