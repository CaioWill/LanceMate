// SPDX-License-Identifier: AGPL-3.0-only
/* Draws the pictures of the six scenes of the days widget from the demonstration page (canvas), without any words or week:
   those are real text on the phone. node tools/widget-art/scenes.cjs DEMO.html
   Writes android/res/drawable-nodpi/scene_*.webp. A widget of Android loads no font of the app, so no font goes with them. */
const fs=require("node:fs"),path=require("node:path"),{chromium}=require(process.env.LANCE_PLAYWRIGHT_PATH||"playwright");
const source=process.argv[2];if(!source)throw new Error("node tools/widget-art/scenes.cjs DEMO.html");
const root=path.join(__dirname,"../.."),out=path.join(root,"android/res/drawable-nodpi"),html=fs.readFileSync(source,"utf8");
// Ten pictures a second, as fast as the fire and the water of the page need. Calm: eleven moments there and back, and three with
// the eyes closing, so that one turn of four seconds has one blink. Lesson done: sixteen moments of the celebration.
const WIDTH=560,HEIGHT=275,MOTION=11,STEP=.1,GO=16,BLINK=[[5,.6],[6,1],[7,.6]];
// name in the widget: name in the page, and the second where the loop starts.
const PEOPLE={maya:["maia",.4],kai:["kai",.4],zoe:["zoe",3.6],finn:["finn",.4],clari:["clari",.4],diego:["diego",2.6]};
// state: mode of the page, moment inside the mode, stage already passed, hour
const STATES={day:[1,2,1,13],evening:[2,2,2,19],night:[3,2,3,22.25],done:[4,3.84,1,13],lost:[5,3,1,23.96]};
const cut=(text,from,to,put)=>{const a=text.indexOf(from),b=text.indexOf(to,a);if(a<0||b<0)throw new Error("not found: "+from);return text.slice(0,a)+put+text.slice(b);};
(async()=>{
  // No words, no panel of the week; the corners are the ones of the widget of the phone.
  let bare=cut(html," g.shadowColor='#110d2a59';"," const ty=stacked?307:320,","");
  bare=cut(bare," rect(21,stacked?281:285,718,"," if(hero==='zoe'||hero==='diego'||isMaia){"," end();return\n");
  bare=bare.replace(/rect\(0,0,W,H,43,'#171934'\)/g,"rect(0,0,W,H,0,'#171934')");
  const browser=await chromium.launch({executablePath:process.env.LANCE_CHROMIUM,args:["--no-sandbox"]});
  const open=async content=>{const page=await browser.newPage();page.on("pageerror",error=>{throw error;});await page.setContent(content);await page.evaluate(()=>document.fonts.load("700 24px Camp"));await page.waitForTimeout(300);await page.evaluate(()=>{running=false;});return page;};
  const save=(name,data)=>fs.writeFileSync(path.join(out,name+".webp"),Buffer.from(data.split(",")[1],"base64"));
  // The blink is chosen here, not by the clock of the page.
  let chosen=0;bare=bare.replace(/^(\s*blink=max\(blink,.*;)[ \t]*$/gm,(line)=>{chosen++;return line+"if(window.forced!=null)blink=window.forced;";});
  if (chosen!==4) throw new Error("blink: "+chosen);
  const scenes=await open(bare);
  const shot=(who,mode,s,t,passed,hour,eyes=0)=>scenes.evaluate(([who,mode,s,t,passed,hour,eyes,width,height])=>{
    window.forced=eyes;
    const [,,canvas]=boards.find(board=>board[0]===who);hero=who;isFinn=who==="finn";isMaia=who==="maia";C=document.getElementById(canvas);g=C.getContext("2d");
    render(mode,s,t,passed,false,hour,3);
    const small=document.createElement("canvas");small.width=width;small.height=height;const draw=small.getContext("2d");draw.imageSmoothingQuality="high";draw.drawImage(C,0,0,width,height);
    return small.toDataURL("image/webp",.76);
  },[who,mode,s,t,passed,hour,eyes,WIDTH,HEIGHT]);
  for (const [person,[who,start]] of Object.entries(PEOPLE)) {
    for (const [state,[mode,s,passed,hour]] of Object.entries(STATES)) {
      // The calm of a done lesson starts where the celebration ends, four seconds into it.
      const second=state==="done"?3.84:s,from=state==="done"?start+4:start;
      for (let k=0;k<MOTION;k++) save("scene_"+person+"_"+state+"_"+k,await shot(who,mode,second,from+k*STEP,passed,hour));
      for (const [i,[k,eyes]] of BLINK.entries()) save("scene_"+person+"_"+state+"_b"+i,await shot(who,mode,second,from+k*STEP,passed,hour,eyes));
    }
    for (let k=0;k<GO;k++) {const u=.12+k*(3.84-.12)/(GO-1);save("scene_"+person+"_go_"+k,await shot(who,4,u,start+u+.16,1,13,k<GO-1?null:0));}
  }
  // The marks of the week and the sign beside the activity, on nothing, as the page draws them.
  const marks=await open(html);
  for (const [person,[who]] of Object.entries(PEOPLE)) {
    const made=await marks.evaluate(who=>{
      hero=who;isFinn=who==="finn";isMaia=who==="maia";oldMode=false;stacked=true;
      const paint=(width,height,work)=>{C=document.createElement("canvas");C.width=width*2;C.height=height*2;g=C.getContext("2d");g.lineJoin=g.lineCap="round";g.scale(2,2);work();return C.toDataURL("image/webp",.9);};
      const wide=who==="zoe"?99:56,x=wide/2,y=24,day=(done,active,progress)=>({x,y,i:1,active,done,miss:false,flash:0,progress});
      const strip=(done,active)=>soundStrip(1.3,{u:-1,sing:0,t:1.3},[day(done,active,done?1:0)],99);
      const cross=()=>{begin(x,y);line("M-7 -7L7 7M-7 7L7 -7",who==="zoe"?"#ffd4c7":"#ddd2e7",3.3);end();};
      const done=()=>{
        if(who==="zoe")return strip(true,false);
        if(who==="maia")return calendarQuill(x,y,16.8,1.3,1,false,true,-1);
        if(who==="diego")return orb(x,y,16.8,1.3,1,1,false);
        symbol(x,y,1,1.3,0);
      };
      return {done:paint(wide,48,done),today:paint(wide,48,()=>who==="zoe"?strip(false,true):emptyDay(x,y,true)),
        empty:paint(wide,48,()=>who==="zoe"?strip(false,false):emptyDay(x,y,false)),lost:paint(wide,48,cross),
        // The page draws it around (56,176), beside the name of the activity.
        sign:paint(28,28,()=>{
          const words=label;label=()=>{};begin(14-56,14-176);
          if(who==="finn"||who==="maia")lessonSign(who,56,176,"#f1f4ff");
          else if(who==="clari"){begin(46,184,0,.92);path("M-1 -11L-1 -18H4V-14H8V-18H13V-14H17V-18H22V-11L18 -8L19 1L22 4H-1L2 1L3 -8Z","#e6e0f6");line("M3 -9H18","#564667",1.7);end();}
          else lessonMark(false);
          end();label=words;
        })};
    },who);
    for (const [name,data] of Object.entries(made)) save("scene_"+person+"_"+name,data);
  }
  await browser.close();
  const files=fs.readdirSync(out).filter(name=>name.startsWith("scene_"));
  console.log(files.length+" pictures, "+(files.reduce((sum,name)=>sum+fs.statSync(path.join(out,name)).size,0)/1048576).toFixed(1)+" MB");
})().catch(error=>{console.error(error.message);process.exit(1);});
