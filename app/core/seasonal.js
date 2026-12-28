// SPDX-License-Identifier: AGPL-3.0-only
// Calendar and appearance overlay only; local preferences, no account or network dependency.
const SEASONAL_THEMES=[
 {id:"christmas",name:"Natal",range:"15–26 de dezembro"},
 {id:"halloween",name:"Halloween",range:"25–31 de outubro"},
 {id:"newyear",name:"Ano-Novo",range:"30 de dezembro–2 de janeiro"},
 {id:"chess",name:"Dia Mundial do Xadrez",range:"20 de julho"},
 {id:"junina",name:"Festas juninas",range:"12–29 de junho"}
];
const SEASONAL_MODES=["off","auto","manual"];
function calendarSeason(date=new Date()) { return window.lanceCalendarSeason(date); }
function desiredSeason(settings,date,preview=null) {
 if(preview!==null)return SEASONAL_THEMES.some(x=>x.id===preview)?preview:"";
 if(settings.seasonMode==="auto")return calendarSeason(date);
 return settings.seasonMode==="manual"&&SEASONAL_THEMES.some(x=>x.id===settings.seasonTheme)?settings.seasonTheme:"";
}
let palettePreview=null,seasonalPreview=null,seasonalChoice=null,seasonalEffective=null,seasonalLocked=false,seasonalTimer=0;
function seasonalProtected() {
 return gameInProgress()||
   Boolean(onlineRoom.room&&onlineRoom.room.status!=="over"&&!sharedStudy.active)||
   Boolean(onlineRoom.simultaneous?.some(b=>b.room?.status!=="over"))||
   Boolean(arena.session?.boards?.some(b=>!b.end))||
   Boolean(document.getElementById("physicalClock")?.open);
}
function refreshSeasonalAppearance(date=new Date()) {
 const root=document.documentElement, protectedNow=seasonalProtected();
 const next={theme:prefs.appearance==="auto"?(appColorScheme.matches?"dark":"light"):prefs.appearance,
   palette:palettePreview??prefs.palette,board:prefs.board,pieces:prefs.pieces,season:desiredSeason(prefs,date,seasonalPreview)};
 // Freeze the last displayed appearance at the start of play. A first render
 // after a reload uses valid saved preferences; no persisted fictitious match.
 if(protectedNow&&(palettePreview!==null||seasonalPreview!==null)){
   palettePreview=null;seasonalPreview=null;next.palette=prefs.palette;next.season=desiredSeason(prefs,date);
   seasonalEffective=next;
 }
 if(!protectedNow||!seasonalEffective)seasonalEffective=next;
 // Light and dark have a button on the screen of the game: they answer at once.
 else seasonalEffective.theme=next.theme;
 seasonalLocked=protectedNow;
 const current=seasonalEffective;
 if(root.dataset.theme!==current.theme)root.dataset.theme=current.theme;
 if(root.dataset.lmPalette!==current.palette)root.dataset.lmPalette=current.palette;
 if(root.dataset.season!==current.season)root.dataset.season=current.season;
 const board=BOARD_PALETTES.find(x=>x.id===current.board)||BOARD_PALETTES[0];
 if(root.style.getPropertyValue("--lt")!==board.light)root.style.setProperty("--lt",board.light);
 if(root.style.getPropertyValue("--dk")!==board.dark)root.style.setProperty("--dk",board.dark);
 ownLook.paint(board.id);
 const src=current.season?"./raw/seasonal-brand/"+current.season+"-"+current.theme+".svg":"./raw/lancemate-monogram.svg";
 for(const img of document.querySelectorAll("#appHeaderBrand img,#appNavBrand img,.entry-top img[src*='lancemate-monogram'],.welcome-brand img[src*='lancemate-monogram'],img[data-season-brand]")){
   img.dataset.seasonBrand="";
   if(img.getAttribute("src")!==src)img.setAttribute("src",src);
 }
 // The icon of the launcher wears what was chosen, not what is only being tried.
 if(palettePreview===null&&seasonalPreview===null)try{window.LanceFiles?.brand?.(current.season?current.season+"-"+current.theme:"")}catch(_){}
 updateSeasonalStatus();
 const settings=document.getElementById("settings");
 if(settings?.querySelector('[data-appearance-open="palette"]'))updateAppearancePickers(settings);
}
function scheduleSeasonalRefresh() {
 clearTimeout(seasonalTimer);seasonalTimer=0;
 if(document.hidden||prefs.seasonMode!=="auto")return;
 const now=new Date(),midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
 // Midnight in local time (DST-safe); hourly ceiling also catches a clock/date
 // change while the app remains visible. No per-second calendar polling.
 seasonalTimer=setTimeout(()=>{refreshSeasonalAppearance();scheduleSeasonalRefresh()},Math.max(1000,Math.min(3600000,midnight-now+100)));
}
function resumeSeasonalAppearance(){refreshSeasonalAppearance();scheduleSeasonalRefresh()}
function cancelSeasonalPreview(){palettePreview=null;seasonalPreview=null;seasonalChoice=null;refreshSeasonalAppearance()}
function updateSeasonalStatus(){
 const status=document.getElementById("seasonalStatus"),mode=document.getElementById("seasonalMode");
 if(mode){mode.value=prefs.seasonMode;mode.disabled=seasonalLocked;}
 if(status){
  status.hidden=prefs.seasonMode==="off"&&palettePreview===null&&seasonalPreview===null;
  const theme=SEASONAL_THEMES.find(x=>x.id===seasonalEffective?.season);
  const base=APP_PALETTES.find(x=>x.id===prefs.palette);
  status.textContent=uiText(palettePreview!==null||seasonalPreview!==null?"Prévia temporária":prefs.seasonMode==="auto"?"Calendário ativo":prefs.seasonMode==="manual"?"Escolha manual":"Temas desativados")+" · "+uiText(theme?.name||base.name)+(theme?" · "+uiText("Paleta base")+": "+uiText(base.name):"");
 }
 document.querySelectorAll('#settings [data-appearance-open],#appearanceChoiceDialog button:not(#appearanceChoiceBack),#appearanceReset').forEach(b=>b.disabled=seasonalLocked||b.dataset.rewardLocked==="true");
 if(seasonalLocked&&document.getElementById("appearanceChoiceDialog")?.open)document.getElementById("appearanceChoiceDialog").close();
}
function seasonalSettingsMarkup(){
 return '<label for="seasonalMode">'+uiText("Modo dos temas comemorativos")+'<select id="seasonalMode">'+
 [["off","Desativado"],["auto","Pelo calendário"],["manual","Manual"]].map(([id,name])=>'<option value="'+id+'"'+(prefs.seasonMode===id?' selected':'')+'>'+uiText(name)+'</option>').join("")+'</select></label>';
}
function bindSeasonalSettings(){
 const mode=document.getElementById("seasonalMode");if(!mode)return;
 mode.onchange=()=>{
  if(seasonalProtected()){updateSeasonalStatus();return;}
  const next=mode.value;cancelSeasonalPreview();prefs.seasonMode=next;
  savePrefs();refreshSeasonalAppearance();scheduleSeasonalRefresh();updateSettingsPreview();
 };
 refreshSeasonalAppearance();scheduleSeasonalRefresh();
}
