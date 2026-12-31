// SPDX-License-Identifier: AGPL-3.0-only
/* What the page tells the widgets of Android: node tests/home-widgets.cjs. The Administration one gets numbers and nothing else. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const code=fs.readFileSync(path.join(__dirname,"../app/core/home-widgets.js"),"utf8"),plain=x=>JSON.parse(JSON.stringify(x));
function open(bridge){
  const box=new Map(),timers=[],seen={days:[],admin:[],team:[],shown:[]},listen={};
  const app={bridge:bridge&&{widgetDays:t=>{seen.days.push(JSON.parse(t));return true;},widgetAdmin:t=>{seen.admin.push(JSON.parse(t));return true;},widgetAdminFor:u=>seen.team.push(u)},course:"chess",factors:[],
    state:{last:20812,lastRun:12,best:15,lastWeek:127,since:20700}};
  const context={window:{LanceNotify:app.bridge||undefined,addEventListener:(n,f)=>listen[n]=f},document:{hidden:false,addEventListener:(n,f)=>listen[n]=f},setTimeout:f=>timers.push(f),clearTimeout:()=>{},
    studyDays:{state:()=>app.state},appShell:{course:()=>app.course},readSaved:(k,f)=>JSON.parse(box.get(k)??"null")??f,writeSaved:(k,v)=>box.set(k,JSON.stringify(v)),record:x=>Boolean(x)&&typeof x==="object"&&!Array.isArray(x),
    adminFindEntry:async()=>{},get adminAccess(){return {factors:app.factors};},openShellDestination:d=>seen.shown.push(d)};
  const widgets=vm.runInNewContext(code+";homeWidgets",context);
  return {app,seen,widgets,context,listen,run(){for(const f of timers.splice(0))f();}};
}
(async()=>{
  { // the days, in the course that is open, and nothing twice
    const w=open(true);w.run();assert.deepEqual(w.seen.days,[{last:20812,run:12,best:15,week:127,since:20700,next:""}]);
    w.widgets.next("english","  Lição 3\n Present  ");w.widgets.next("chess","Garfo".repeat(40));w.run();assert.equal(w.seen.days.at(-1).next.length,90);
    w.app.course="english";w.listen.visibilitychange();w.run();assert.equal(w.seen.days.at(-1).next,"Lição 3 Present");
    const before=w.seen.days.length;w.listen["study-days"]();w.run();assert.equal(w.seen.days.length,before,"the same words are not sent again");
  }
  { // only numbers, with the moment of the code: a name, a text, a fraction or an area that is not theirs never leaves
    const w=open(true);w.widgets.admin("a1",{content:3,ideas:0,seals:undefined,money:12050,name:"Ana",message:"oi",email:"x"},1000);
    assert.deepEqual(w.seen.admin,[{user:"a1",confirmed:1000,content:3,ideas:0,money:12050}]);
    w.widgets.admin("a1",{content:"3",ideas:-1,seals:1.5,money:null},1000);assert.deepEqual(w.seen.admin[1],{user:"a1",confirmed:1000});
    w.widgets.admin("",{content:3},1000);w.widgets.admin("a1",{content:3});assert.equal(w.seen.admin.length,2); // without the code nothing goes
    w.widgets.adminOffline("a1");assert.deepEqual(w.seen.admin[2],{user:"a1",offline:true});
    w.widgets.team("");w.widgets.team("a1");assert.deepEqual(plain(w.seen.team),["","a1"]);
  }
  { // read again while the app is open, for one day from the code, without starting the day over
    const source=fs.readFileSync(path.join(__dirname,"../app/core/mobile-admin.js"),"utf8"),from=source.indexOf("/* The widget of the Administration."),to=source.indexOf("async function adminElevate");
    let now=1e9,fail=null;const told=[],session={userId:"a1",adminConfirmedAt:now},answers={content_waiting:4,pending:{contributions:2},sponsors:{requests:[1]},support:{raised:700}};
    const context={Date:{now:()=>now},window:{},document:{hidden:false},AbortController,setInterval(){},adminAccess:{user:"a1"},adminSession:()=>session,
      adminRPC:async(view,name)=>{if (fail) throw fail;return answers[name];},homeWidgets:{admin:(...a)=>told.push(["numbers",...plain(a)]),adminOffline:u=>told.push(["offline",u]),team:u=>told.push(["team",u])}};
    const run=vm.runInNewContext(source.slice(from,to)+";({tell:adminWidgetTell,again:adminWidgetRefresh})",context);
    run.tell(session,{content:3,ideas:1,seals:undefined,money:5});await run.again();assert.equal(told.length,1,"not before a quarter of an hour");
    now+=16*60000;await run.again();assert.deepEqual(told[1],["numbers","a1",{content:4,ideas:2,money:700},1e9]);
    now+=16*60000;fail=new TypeError("Failed to fetch");await run.again();assert.deepEqual(told[2],["offline","a1"]);
    now=1e9+24*3600000;fail=null;await run.again();assert.equal(told.length,3,"after the day nothing is read");
    now=1e9+3600000;fail=Object.assign(new Error(),{status:403});await run.again();assert.deepEqual(told[3],["team",""]);
    fail=null;now+=16*60000;await run.again();assert.equal(told.length,4,"and after a refusal nothing more");
  }
  { // the tap: the course that was open; the Administration only for who the server says
    const w=open(true);w.widgets.go("widgetgo");w.app.course="english";w.widgets.go("widgetgo");w.widgets.go("widgetadmin");await new Promise(setImmediate);
    w.app.factors=["f"];w.widgets.go("widgetadmin");await new Promise(setImmediate);w.widgets.go("outro");assert.deepEqual(w.seen.shown,["aprender","english","more","admin"]);
  }
  { // the puzzle that opens is the one drawn on the widget, however many days the app stayed closed
    for(const away of [0,5,11,12,13]){
      const w=open(true),opened=[],entries=new Map(Array.from({length:60},(_,i)=>["p"+i,["p"+i,"fen"+i+" w - - 0 1",900,1,{}]]));let day=20000,wanted="0 ",drawn=null,band="b";const harder=new Map(Array.from({length:60},(_,i)=>["h"+i,["h"+i,"hard"+i+" w - - 0 1",1500,1,{}]]));
      class Day extends Date{constructor(...a){super(...(a.length?a:[day*864e5+432e5]));}}
      Object.assign(w.context,{Date:Day,prefs:{pieces:"x",board:"y"},ownLook:{key:()=>""},puzzleProgress:()=>({}),puzzleRatingBand:()=>band,loadPuzzleBand:async name=>name==="b"?entries:harder,puzzleResult:()=>null,BOARD_PALETTES:[],
        renderPiece(){},contextualDirectActivity:f=>f(),openLearn(){},startPuzzleEntry:e=>opened.push(e[1]),confirmExit:f=>f()});
      w.context.document.createElement=()=>({querySelector:()=>({decode:async()=>{}}),getContext:()=>({drawImage(){}}),toDataURL:()=>"data:image/png;base64,AAAA"});
      Object.assign(w.app.bridge,{widgetPuzzleWanted:()=>wanted,widgetPuzzle:t=>{drawn=JSON.parse(t);wanted=drawn.from+drawn.boards.length+" "+drawn.look;return true;}});
      const settle=async()=>{for(let i=0;i<40;i++)await new Promise(setImmediate);};
      w.context.document.hidden=true;w.listen.visibilitychange();await settle();const shown=drawn.boards;assert.equal(shown.length,14);
      day+=away;w.widgets.go("widgetpuzzle");await settle();assert.deepEqual(opened.map(f=>f.split(" ").slice(0,2).join(" ")),[shown[away]],away+" days away");
      // a new level and another board on the same day: the list is made again, and today is still the same one, every time it is touched
      band="harder";w.context.prefs.board="z";for(let i=0;i<2;i++){w.widgets.go("widgetpuzzle");await settle();assert.equal(opened.at(-1)?.split(" ").slice(0,2).join(" "),drawn.boards[day-drawn.from],"new level, touch "+(i+1));}
      assert.equal(opened.length,3);assert.equal(drawn.from,day);assert.match(drawn.boards[1],/^hard/);
      if(away>11){assert.equal(drawn.from,day,"and the next two weeks are ready");assert.equal(drawn.boards[0],shown[away],"today keeps the same puzzle");assert.equal(new Set(drawn.boards).size,14);}
    }
  }
  { // the call: that person, chosen; leaving a game is asked first; and the widget knows the same people and the same faces of the call
    const w=open(true),called=[];let leave=false;Object.assign(w.context,{confirmExit:f=>{if(leave)f();}});w.context.appShell.whenReady=f=>f({call:id=>called.push(id)});
    w.widgets.go("widgetcallclari");assert.deepEqual([called,w.seen.shown],[[],[]],"who stays in the game goes nowhere");
    leave=true;for(const what of ["widgetcallclari","widgetcall","widgetcallX","widgetcall:kai"])w.widgets.go(what);assert.deepEqual([called,w.seen.shown],[["clari"],["english"]]);
    const people=Object.keys(require("../app/core/call-people.js").P),java=n=>fs.readFileSync(path.join(__dirname,"../android/java/br/com/lancecerto/app/"+n),"utf8");
    assert.deepEqual(JSON.parse("["+java("CallPlan.java").match(/PEOPLE = Arrays\.asList\(([^)]*)\)/)[1]+"]"),people);
    for(const id of people){assert.match(java("CallWidget.java"),new RegExp("R\\.drawable\\.call_"+id+"\\b"));assert.match("widgetcall"+id,/^[a-z]{1,16}$/,"it has to pass in Notifier.tapped");}
    // The blink and the smile: one of each for everybody, turned by the launcher alone, in the three layouts, over the face and in its place.
    const res=n=>fs.readFileSync(path.join(__dirname,"../android/res/"+n),"utf8"),widget=java("CallWidget.java");
    const eyelids = new Map();
    for(const id of people)for(const look of ["blink","smile"]){
      assert.ok(widget.includes(id==="maya"?"default: return R.drawable.call_maya_"+look+";":'case "'+id+'": return R.drawable.call_'+id+"_"+look+";"),id+" "+look);
      const inset=res("drawable/call_"+id+"_"+look+".xml");assert.ok(inset.includes("@drawable/call_"+id+"_"+look+"_part"));
      const [left,top,right,bottom]=["Left","Top","Right","Bottom"].map(side=>parseFloat(inset.match(new RegExp("inset"+side+'="([0-9.]+)%"'))[1]));
      assert.ok(left>25&&right>25&&left+right<90&&top+bottom<95,id+" "+look+": inside face");
      if(look==="blink"){
        assert.ok(top>20&&bottom>45&&left+right<80,id+": only the eyes");
        eyelids.set(id,100-bottom);
      }else{
        assert.ok(top>eyelids.get(id)+1 && bottom>30 && bottom<46,id+": mouth must never paint over eyes");
      }
      assert.ok(fs.statSync(path.join(__dirname,"../android/res/drawable-nodpi/call_"+id+"_"+look+"_part.webp")).size<8192,"light");
    }
    for(const name of ["widget_call","widget_call_wide","widget_call_row"]){
      const layout=res("layout/"+name+".xml"),place=layout.match(/<ImageView android:id="@\+id\/face"[^>]*>/)[0],flips=[...layout.matchAll(/<ViewFlipper android:id="@\+id\/(\w+)"[^]*?<\/ViewFlipper>/g)];
      assert.deepEqual(flips.map(f=>f[1]).sort(),["blinks","smiles"],name);
      for(const [whole] of flips){assert.match(whole,/android:autoStart="true"/);assert.match(whole,/noHideDescendants/,"nothing new is read aloud");assert.doesNotMatch(whole,/onClick|clickable/,"the touch stays with the widget");
        for(const attribute of ["layout_width","layout_height","layout_marginStart","layout_gravity"]){const get=t=>t.match(new RegExp("android:"+attribute+'="([^"]*)"'))?.[1];assert.equal(get(whole.split(">")[0]),get(place),name+" "+attribute);}}
    }
    assert.match(widget,/ANIMATOR_DURATION_SCALE/,"who turned animations off gets the still picture");assert.doesNotMatch(widget,/AlarmManager|JobScheduler|startService|PowerManager/);
    assert.match(res("xml/widget_call.xml"),/updatePeriodMillis="0"/);
    assert.match(java("Notifier.java"),/notice\.matches\("\[a-z\]\{1,16\}"\)/);
    require("node:child_process").execFileSync(process.execPath,[path.join(__dirname,"../tools/call-art/widget.cjs"),"--conferir"],{stdio:["ignore","ignore","inherit"]});
  }
  { // outside Android, or in an app from before, nothing happens
    const w=open(false);w.run();w.widgets.next("chess","x");w.run();w.widgets.admin("a1",{content:1});w.widgets.team("");assert.deepEqual(w.seen.days,[]);
  }
  console.log("Widgets: o que a página manda ao Android, só números na Administração, e para onde o toque leva.");
})().catch(error=>{console.error(error);process.exitCode=1;});
