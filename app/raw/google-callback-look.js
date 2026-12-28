/* SPDX-License-Identifier: AGPL-3.0-only */
/* The look of the app before the first paint, read from the choices of this device. Nothing is written but the season, for this window. */
(() => {
  const root=document.documentElement, one=(value,known,other)=>known.includes(value)?value:other;
  let saved={}, season=new URL(location.href).searchParams.get("season");
  try {saved=JSON.parse(localStorage.getItem("lcPrefs"))||{};} catch (_) {}
  try {if (season) sessionStorage.setItem("lcGoogleSeason",season);else season=sessionStorage.getItem("lcGoogleSeason");} catch (_) {}
  root.lang=one(saved.language,["pt-BR","en","es"],"pt-BR");
  root.dataset.theme=one(saved.appearance,["light","dark"],matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");
  root.dataset.textSize=one(saved.textSize,["normal","large","extra"],"normal");
  root.dataset.lmPalette=one(saved.palette==="ameixa"?"cobre":saved.palette,["original","folha","oceano","cobre","estudio","aurora"],"original");
  root.dataset.season=one(season,["christmas","halloween","newyear","chess","junina"],"");
})();
