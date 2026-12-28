// SPDX-License-Identifier: AGPL-3.0-only
// O ícone do Android para cada tema: mesmas cores do desenho do app, dentro da área segura das máscaras, e sempre uma entrada só.
const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),read=file=>fs.readFileSync(__dirname+"/../"+file,"utf8");
const manifest=read("android/AndroidManifest.xml"),java=read("android/java/br/com/lancecerto/app/LauncherIcon.java"),looks=fs.readdirSync(__dirname+"/../app/raw/seasonal-brand").map(name=>name.slice(0,-4).replace("-","_")).sort();
const aliases=[...manifest.matchAll(/<activity-alias android:name="([^"]+)" android:targetActivity="([^"]+)"\s+android:exported="true" android:enabled="(\w+)" android:icon="@drawable\/(\w+)">([\s\S]*?)<\/activity-alias>/g)].map(([,name,target,on,icon,body])=>({name,target,on,icon,body}));
test("one entry for each look, only the standard one on, and it keeps the name people already have on the home screen",()=>{
  assert.equal(looks.length,10);
  assert.deepEqual(aliases.map(item=>item.name),["br.com.lancecerto.app.MainActivity",...looks.map(look=>"br.com.lancecerto.app.icon."+look)]);
  assert.deepEqual(aliases.map(item=>item.on),["true",...looks.map(()=>"false")]);
  for (const item of aliases) assert(item.target==="br.com.lancecerto.app.DoorActivity"&&/action.MAIN[\s\S]*category.LAUNCHER/.test(item.body),item.name);
  assert.equal(manifest.match(/category\.LAUNCHER/g).length,11,"the activity itself is not one more icon");
  assert.match(manifest,/HomeActivity"[\s\S]*?auth" android:path="\/google"[\s\S]*?<\/activity>/,"the link of the Google answer stays on the activity");
  assert.deepEqual([...java.match(/LOOKS = Arrays\.asList\(STANDARD,([\s\S]*?)\)/)[1].matchAll(/"(\w+)"/g)].map(([,look])=>look).sort(),looks);
  assert.doesNotMatch(fs.readdirSync(__dirname+"/../android/java/br/com/lancecerto/app").filter(name=>name!=="MainActivity.java").map(name=>read("android/java/br/com/lancecerto/app/"+name)).join("\n"),/MainActivity\.class/,"nothing opens the app by an entry that may be off");
});
test("each icon has the colours of the drawing of the app, and the letters fit any mask",()=>{
  const colors=read("android/res/values/launcher_colors.xml"),standard=read("android/res/drawable/lancemate_monogram.xml");
  for (const look of looks) {
    const svg=read("app/raw/seasonal-brand/"+look.replace("_","-")+".svg"),mark=read("android/res/drawable/lancemate_monogram_"+look+".xml"),icon=read("android/res/drawable/ic_lancemate_"+look+".xml");
    const [back,line,dot]=[/<rect[^>]*fill="(#\w+)"/,/stroke="(#\w+)"/,/<circle[^>]*fill="(#\w+)"/].map(rule=>rule.exec(svg)[1].toUpperCase());
    assert(colors.includes('name="lancemate_icon_'+look+'">'+back+"<")&&mark.includes('strokeColor="'+line)&&mark.includes('fillColor="'+dot),look);
    assert.equal(mark.replace(line,"#D7EDAB").replace(dot,"#7FAF93"),standard,look+": same drawing");
    assert.match(icon,/background[\s\S]*foreground[\s\S]*monochrome/);
  }
  // Every mask keeps the circle of 66 of the 108: corners of the letters, with the width of the line, inside it.
  const out=([x,y],r)=>Math.hypot(26+x*.875-54,26+y*.875-54)+r*.875;
  assert(Math.max(out([12,10],3.5),out([12,54],3.5),out([52,54],3.5),out([57,10],0),out([53,6],0))<=36+1,"inside the safe area");
});
