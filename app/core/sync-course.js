/* SPDX-License-Identifier: AGPL-3.0-only */
/* What joins by itself between the devices of one account: the English course, the achievements and the study days.
 * Each source answers the same questions to account-sync.js, which decides when, and never shows anything:
 *   own()        what the account must have of this device, or null when there is nothing
 *   account(x)   the copy of the account, or null when it is empty or cannot be read
 *   same(a,b)    are the two the same for the person?
 *   can()        may something from outside come in now? In the middle of a lesson, no: then this device only sends
 *   join(x,real) joins the copy of the account to this device, saves it here and answers what the account must have
 * Nothing is added up and nothing is replaced: to join twice changes nothing. real: the hour of the server, when it is known. */
/* Something of the person changed. It never stops who calls it, and the engine puts the near ones together. */
function syncTouch(id) {try {if (typeof accountSync!=="undefined") accountSync.touch(id);} catch (_) {}}
const syncCourse=(()=>{
  // The device has no room: the engine knows it by the name that the browser itself gives. full is the account, and says something else.
  const failed=text=>Object.assign(new Error(text),{name:"QuotaExceededError"});
  const packed=value=>{const out=EnglishMerge.pack(value);if (!out) throw Object.assign(new Error("O progresso do inglês passou do limite da conta. Ele continua inteiro neste aparelho."),{full:true});return out;};
  /* The mark that this version leaves in the copy that the old ones read (M.cofre): of which revision it is, and the last day an old one wrote. An
     old version keeps the mark without knowing it, and writes over: the revision goes on, the mark does not, and so it is known that one is in use. */
  const unmarked=copy=>{if (!record(copy?.M)||copy.M.cofre===undefined) return copy;const {cofre,...M}=copy.M;return {...copy,M};};
  const saved=()=>{const value=readSaved("lcEnglish",null);return record(value)&&value.v===2?value:null;};
  const course=()=>document.querySelector("#englishFrame")?.contentWindow?.EnglishCourse??null;
  const opening=()=>Boolean(document.querySelector("#englishFrame"))&&!course(); // the page read the old progress and would write it over the new one
  const progress=()=>course()?.own()??saved();
  const english={
    id:"english",
    can:()=>!opening()&&(!course()||course().quiet())&&!(typeof appCall!=="undefined"&&appCall.visible),
    own() {const mine=progress();return mine&&(mine.began||mine.M?.vida?.n)?packed(mine):null;},
    /* Is there work of a person here? To have only chosen where to begin, and how to answer, is not; whatever is not known here is. */
    worked() {
      const mine=progress(), choice=["v","tab","unit","mode","modes","cardMode","filter","size","began","visto"];
      const some=value=>value&&typeof value==="object"?Object.values(value).some(some):Boolean(value);
      if (!mine) return false;
      const {M,...rest}=mine, {v,...learned}=record(M)?M:{};
      return Object.entries(rest).some(([key,value])=>!choice.includes(key)&&some(value))||some(learned);
    },
    account:copy=>record(copy)&&copy.v===2?copy:null,
    same(a,b) { // the open unit is of each device
      const plain=x=>({...EnglishMerge.pack(unmarked(x)),unit:null});
      return Boolean(a&&b)&&sameSync(plain(a),plain(b));
    },
    join(copy,real=0,shape=packed) {
      if (!english.can()) throw new Error("A lição está aberta.");
      const before=unmarked(progress()), open=course(), account=english.account(unmarked(copy));
      if (!account) return english.own();
      const joined=EnglishMerge.merge(structuredClone(before??{v:2}),structuredClone(account),Date.now(),real), send=shape(joined);
      const changed=!before||!sameSync(joined,before);
      joined.visto=Date.now();
      if (open) {
        // Joined every time, for the hour of the last joining; drawn again only when something came.
        if (changed) {const took=open.take(joined);if (took===null) throw failed("Sem espaço neste aparelho para juntar o inglês.");if (!took) throw new Error("A lição está aberta.");} else before.visto=joined.visto;
      } else {
        try {writeSaved("lcEnglish",joined);} catch (_) {throw failed("Sem espaço neste aparelho para juntar o inglês.");}
      }
      if (changed) studyDays.adopt();
      return bigSaved.settled().then(safe=>{if (!safe) throw failed("Sem espaço neste aparelho para juntar o inglês.");return send;});
    }
  };
  /* The same course, whole: with the history and the texts of the errors, in the files of the account (vault.js). */
  const vault={
    id:"vault",
    can:english.can,
    own() {const mine=progress();return mine&&(mine.began||mine.M?.vida?.n)?EnglishMerge.full(unmarked(mine)):null;},
    account:english.account,
    same:(a,b)=>Boolean(a&&b)&&EnglishMerge.same(a,b),
    join:(copy,real=0)=>english.join(copy,real,EnglishMerge.full),
    /* What the versions up to 1.3.5 read, or null when it does not fit there any more: then they go on with what they have.
       gone: none of them is in use, and what weighs leaves the database. Only the number of the restart stays: without it, one that came
       back would bring what the person threw away. */
    old(mark,gone=false) {
      const mine=progress();if (!mine) return null;
      if (gone) return {v:2,began:true,cards:{},M:{v:2,pts:{},done:{},log:[],...(mine.M?.vida?{vida:mine.M.vida}:{}),cofre:mark}};
      const out=EnglishMerge.pack(unmarked(mine));return out?{...out,M:{...out.M,cofre:mark}}:null;
    }
  };
  const awards={
    id:"awards",
    can:()=>Boolean(recognitionScope()),
    /* Earned with the network down, it waits in the ledger of the device. It goes to the account only when all this progress is of the account. */
    async waiting() {return typeof accountSync!=="undefined"&&accountSync.mine?.()?recognitionDeviceCopy().catch(()=>null):null;},
    async own() {
      const scope=recognitionScope();
      if (!scope) return null;
      const more=await awards.waiting(), data=await recognitionTransaction(scope);
      if (more) recognitionJoin(data,more);
      return data.events.length?recognitionCopy(data):null;
    },
    account:copy=>record(copy)&&copy.schema===1?copy:null,
    /* A device from before the levels sends the medals back without what comes after the goal. It goes to the account again when there is
       something new, not as an answer: with two versions open, one would undo the other without end. */
    sent:"",
    levels:copy=>JSON.stringify(copy.awards.map(({id,more,best})=>more||best?[id,more,best]:0).filter(Boolean)),
    told(copy) {awards.sent=awards.levels(copy);},
    same(a,b) {
      if (!a||!b) return false;
      if (sameSync(a,b)) return true;
      const bare=copy=>({...copy,awards:copy.awards.map(({id,version,date})=>({id,version,date}))});
      return awards.levels(b)==="[]"&&awards.levels(a)===awards.sent&&sameSync(bare(a),bare(b));
    },
    async join(copy) {
      const account=awards.account(copy), scope=recognitionScope();
      if (!scope) throw new Error("Não deu certo agora. O que está neste aparelho continua aqui.");
      const more=await awards.waiting();
      return recognitionTransaction(scope,data=>{
        const before=JSON.stringify(data);
        for (const copy of [account,more]) if (copy) recognitionJoin(data,copy);
        return {changed:JSON.stringify(data)!==before,result:data.events.length?recognitionCopy(data):null};
      }).catch(error=>{throw error.name==="QuotaExceededError"?failed("Sem espaço neste aparelho para juntar as conquistas."):error;});
    }
  };
  const days={
    id:"days",
    can:()=>true,
    own:()=>studyDays.own(),
    account:copy=>record(copy)&&copy.v===1?copy:null,
    same:(a,b)=>Boolean(a&&b)&&sameSync(studyDays.clean(a),studyDays.clean(b)),
    join(copy) {
      const account=days.account(copy);
      if (!account) return days.own();
      try {return studyDays.keep(account);} catch (_) {throw failed("Sem espaço neste aparelho para juntar os dias de estudo.");}
    }
  };
  return Object.freeze({english,vault,awards,days});
})();
