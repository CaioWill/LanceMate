/* SPDX-License-Identifier: AGPL-3.0-only */
/* Escolha e troca de curso. Usado pelo xadrez e pelo inglês. Um nome só no escopo global: LanceCourse. */
(function(root){
"use strict";
const KEY="lcCourse",inEnglish=/\/english\.html$/.test(root.location?.pathname||"");
const COURSES=[
  {id:"chess",name:"Xadrez",text:"Aulas, partidas e tutor",tile:'<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="#172123"/><path d="M0 0h16v16H0zM32 0h16v16H32zM16 16h16v16H16zM48 16h16v16H48zM0 32h16v16H0zM32 32h16v16H32zM16 48h16v16H16zM48 48h16v16H48z" fill="#2f4a42"/><path d="M20 52h26v-5H42c0-14-4-24-15-29l-1-6-4 7c-6 4-8 9-10 15l5 4 7-4c2 6-3 9-3 13h-1z" fill="#d7edab"/></svg>'},
  {id:"english",name:"Inglês",text:"Frases, cartões e tutor",tile:'<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="#e8694a"/><path d="M12 14h40a5 5 0 0 1 5 5v21a5 5 0 0 1-5 5H33L21 55V45h-9a5 5 0 0 1-5-5V19a5 5 0 0 1 5-5z" fill="#fff"/><path d="M17 38l7-18h3l7 18M19.500 32h12M46 26v12M46 32a5.500 5.500 0 1 0 0 .1" fill="none" stroke="#24423a" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
];
const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||"null");return COURSES.some(c=>c.id===v)?v:null;}catch(e){return null;}};
const write=v=>{try{if(v)localStorage.setItem(KEY,JSON.stringify(v));else localStorage.removeItem(KEY);}catch(e){}};
const doc=root.document,t=x=>typeof uiText==="function"?uiText(x):x;
const api=root.LanceCourse={COURSES,current:read,set:write,here:inEnglish?"english":"chess",
  /* app-shell.js diz como trocar. O curso de inglês, que abre dentro do app, passa o pedido adiante. */
  go(id){if(api.onGo)return api.onGo(id);const up=root.parent!==root&&root.parent.LanceCourse;if(up?.onGo)return up.go(id);},
  /* o botão do topo: só o desenho do curso; o nome fica para o leitor de tela */
  paint(){
    const button=doc.getElementById("courseSwitch"),now=COURSES.find(c=>c.id===doc.documentElement.dataset.course)||COURSES[0];
    if(!button)return;
    button.querySelector(".course-tile").innerHTML=now.tile;
    button.dataset.uiLabel=now.name+". Trocar de curso";button.setAttribute("aria-label",t(button.dataset.uiLabel));
  }};

/* ---------- botão no topo e folha "Seus cursos" ---------- */
const button=!inEnglish&&doc?.getElementById?.("courseSwitch");
if(button){
  const CHECK='<path d="M5 13l4 4L19 7"/>',GO='<path d="M9 5l7 7-7 7"/>';
  api.paint();
  button.onclick=()=>{
    doc.getElementById("courseSheet")?.remove();
    const now=doc.documentElement.dataset.course==="english"?"english":"chess",sheet=doc.createElement("dialog");
    sheet.id="courseSheet";sheet.setAttribute("aria-labelledby","courseSheetTitle");
    sheet.innerHTML='<div><h2 id="courseSheetTitle" tabindex="-1">'+t("Seus cursos")+'</h2>'+
      COURSES.map(c=>'<button type="button" data-course="'+c.id+'"'+(c.id===now?' aria-current="true"':"")+'><span class="course-tile">'+c.tile+'</span><span><strong>'+t(c.name)+'</strong><small>'+t(c.text)+'</small></span><svg viewBox="0 0 24 24" aria-hidden="true">'+(c.id===now?CHECK:GO)+'</svg></button>').join("")+'</div>';
    sheet.onclick=event=>{
      const pick=event.target.closest("button[data-course]"); // the page itself carries data-course too
      if(!pick)return;
      sheet.close();if(pick.dataset.course!==now)api.go(pick.dataset.course);
    };
    sheet.onclose=()=>{sheet.remove();button.setAttribute("aria-expanded","false");button.focus({preventScroll:true});};
    doc.body.append(sheet);button.setAttribute("aria-expanded","true");sheet.showModal();
    sheet.querySelector("h2").focus({preventScroll:true});
  };
}
if(typeof module!=="undefined")module.exports=root.LanceCourse;
})(typeof window!=="undefined"?window:globalThis);
