/* SPDX-License-Identifier: AGPL-3.0-only */
/* Two people, one device. The progress on the screen is of one account (lcSync.owner), or of who uses the app without one.
 * When another account comes in, what is on the screen goes whole into a drawer of its owner, and what is of who came in takes its place.
 *   turn(to,{mine}): the change. Everything goes in the same journal of the restore of a backup (history-store.js): closed by force in the
 *     middle, the app opens either before or after it, never with half of each. The page is opened again after it.
 *   A drawer is never written over nor thrown away.
 * What is of the device (the volume, the letters, the voices, the downloaded packs) stays. */
const accountPeople=(()=>{
  const PERSON="lcPerson", DRAWER="person:", TOLD="lcPersonTold", CHANGED="lcChangedWhole";
  const KEYS=[...DATA_KEYS.filter(key=>key!=="lch"),"lcStudyAwards","lcRewards","lcServerAwards","lcNextStep","lcDailyPuzzles","lcGuideVisits","lcOnlineGames",
    "lcOpenMatch","lcArena","lcNotices","lcFollow","lcCall","lcMeasuresSeen","lcEnglishBefore","lcSync",PERSON];
  const LOOK=["lcPrefs","lcv","lcCourse"]; // who opens the app for the first time finds it in the language and with the size of letters it already had
  const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),byte=>byte.toString(16).padStart(2,"0")).join("");
  /* The name under which small stores outside the journal keep what is of this person. Empty is who was here before there were two. */
  const here=()=>{const saved=readSaved(PERSON,null);return typeof saved?.id==="string"?saved.id:"";};
  const joining=key=>Boolean(key)&&readSaved(PERSON,null)?.join===key;
  const joined=()=>{const {join,...rest}=readSaved(PERSON,null)??{};if (join) writeSaved(PERSON,rest.id?rest:null);};
  const has=to=>historyStore.studyTransaction("readonly",async state=>await historyRequest(state.getKey(DRAWER+to))!==undefined);
  /* The other people of this device, the newest first: {name,at,games,own}. */
  async function others(key) {
    const list=await historyStore.studyTransaction("readonly",async state=>{
      const range=IDBKeyRange.bound(DRAWER,DRAWER+"\uffff"), names=await historyRequest(state.getAllKeys(range)), drawers=await historyRequest(state.getAll(range));
      return names.map((name,at)=>({name:name.slice(DRAWER.length),at:drawers[at].at,games:drawers[at].games.length,owner:drawers[at].owner,left:Boolean(drawers[at].left)}));
    });
    return list.filter(one=>one.owner!==key&&!one.left).sort((a,b)=>b.at-a.at);
  }
  async function turnBody(to,{mine="",tell=true,nobody=false}) {
    const store=await requireSavedHistory();
    await playerStudy.ensure();
    const {revision,entries}=await savedHistory({includeAnalysis:true}), row=playerStudy.row(), token=playerStudy.capture(), now=readSaved("lcSync",null)??{}, from=now.owner??"";
    if (!row||!mine&&from===to) throw new Error("Não foi possível trocar o progresso deste aparelho.");
    const [there,recovery,taken]=await store.studyTransaction("readonly",state=>Promise.all([DRAWER+to,"syncRecovery",DRAWER+from].map(key=>historyRequest(state.get(key)))));
    if (mine&&!there) throw new Error("Não foi possível trocar o progresso deste aparelho.");
    await bigSaved.settled();
    const raw=Object.fromEntries(KEYS.map(key=>[key,bigSaved.get(key)])), before={...raw,[SYNC_RECOVERY]:localStorage.getItem(SYNC_RECOVERY)}, id=random();
    const after={...Object.fromEntries(KEYS.map(key=>[key,LOOK.includes(key)&&!there?raw[key]:null])),...there?.values,[SYNC_RECOVERY]:null};
    if (!there&&raw.lcPrefs) {
      // What travels with an account (the board, the name of the bot) was chosen by the other person.
      const look=JSON.parse(raw.lcPrefs);for (const key of SYNC_PREF_KEYS) if (key!=="language") delete look[key];
      after.lcPrefs=JSON.stringify(look);
    }
    const old=there?.values.lcSync?JSON.parse(there.values.lcSync):{}, person=there?(after[PERSON]?JSON.parse(after[PERSON]):{}):{id};
    // Marked as already seen: what comes back is not a backup, and nothing in it is newer than it was.
    after.lcSync=JSON.stringify(mine||!to?{...old,v:1,device:now.device??old.device,owner:null,on:false,marker:id}:{on:true,...old,v:1,device:now.device??old.device,owner:to,marker:id,...(there?{}:{fresh:1})});
    if (mine) person.join=mine;
    after[PERSON]=Object.keys(person).length?JSON.stringify(person):null;
    const drawer={v:1,owner:from,at:Date.now(),values:raw,study:JSON.parse(JSON.stringify(row.value)),games:entries.map(({game})=>game),recovery,...(mine?{left:true}:{})};
    const scoped=playerStudy.prepareBackupRestore(there?.study??playerStudy.blank(token),token), previousMarker=restoreMarker();
    let prepared=false;
    appShell.freeze();
    try {
      const [small,big]=bigSaved.split(after);
      await store.prepareRestore(revision,{id,before:bigSaved.split(before)[0],after:small,previousMarker});prepared=true;
      await store.replace(there?.games??[],revision,{id,applyStudy:async state=>{
        await playerStudy.applyBackupRestore(scoped,state);
        if (there) state.delete(DRAWER+to);
        // A device without an owner and with nothing on it leaves no drawer: it would open, empty, when the next account leaves.
        if (!nobody||from||entries.length) state.put(drawer,DRAWER+from+(taken||mine?"#"+id:""));
      },applyBig:state=>bigSaved.apply(state,big),applySettings:(values,marker,working)=>{
        if (restoreMarker()!==previousMarker||Object.entries(before).some(([key,value])=>bigSaved.get(key)!==value)) throw new DOMException("Settings changed during restore","InvalidStateError");
        return applyRestoreSettings(values,marker,working);
      }},there?.recovery??null);
    } catch (error) {
      if (prepared) await store.recoverRestore(restoreMarker,applyRestoreSettings,id);
      appShell.reload();throw error;
    }
    if (tell) try {sessionStorage.setItem(TOLD,there?"back":"new");} catch (_) {}
    opened();
  }
  /* Everything of this device was replaced (another person, a backup, the return of one): this page opens again, and so does every other
     tab, which still has the old progress on the screen and would write it over the new one. */
  const was=here();
  function tellTabs() {try {localStorage.setItem(CHANGED,random());} catch (_) {}}
  function opened() {tellTabs();location.reload();}
  let late=0;
  addEventListener("storage",event=>{
    if (event.key===CHANGED&&event.newValue) {appShell.freeze(false);location.reload();return;}
    if (late||![PERSON,RESTORE_MARKER].includes(event.key)||here()===was) return;
    appShell.freeze(false);late=setTimeout(()=>location.reload(),4000); // the tab that was changing may have been closed before saying so
  });
  let turning=null;
  const turn=(to,options={})=>turning??=withUpdateFileOperation(()=>turnBody(to,options)).finally(()=>{turning=null;});
  /* One sentence after the change, once. */
  function tell() {
    let told=null;try {told=sessionStorage.getItem(TOLD);sessionStorage.removeItem(TOLD);} catch (_) {}
    if (told) appNotice.show({id:"personNotice",icon:"check",stay:true,title:uiText(told==="new"?"Aqui começa o seu progresso":"Este é o seu progresso"),
      body:uiText("O que estava neste aparelho ficou guardado para quem é dono, e volta quando essa pessoa entrar.")});
  }
  Object.assign(UI_MESSAGES,{
    "Aqui começa o seu progresso":["Your progress starts here","Aquí empieza tu progreso"],
    "Este é o seu progresso":["This is your progress","Este es tu progreso"],
    "O que estava neste aparelho ficou guardado para quem é dono, e volta quando essa pessoa entrar.":["What was on this device is kept for its owner, and comes back when that person signs in.","Lo que estaba en este dispositivo quedó guardado para su dueño, y vuelve cuando esa persona entre."],
    "Não foi possível trocar o progresso deste aparelho.":["The progress on this device could not be changed.","No se pudo cambiar el progreso de este dispositivo."],
    "Este aparelho guarda também o progresso de outra pessoa.":["This device also keeps the progress of someone else.","Este dispositivo guarda también el progreso de otra persona."],
    "É meu também, juntar":["It is mine too, join it","También es mío, unir"],
    "Juntar com o seu?":["Join it with yours?","¿Unirlo con el tuyo?"],
    "Só faça isso se os dois forem seus. Depois de juntar, não dá para separar.":["Only do this if both are yours. Once joined, they cannot be separated.","Hazlo solo si los dos son tuyos. Una vez unidos, no se pueden separar."],
    "Primeiro o seu progresso precisa estar todo na conta. Confira a internet e tente de novo.":["First, all your progress has to be in the account. Check the internet and try again.","Primero, todo tu progreso tiene que estar en la cuenta. Revisa internet e inténtalo de nuevo."]
  });
  return Object.freeze({here,has,others,turn,joining,joined,tell,tellTabs,opened});
})();
