/* SPDX-License-Identifier: AGPL-3.0-only */
// Books: chapters written in content/book-*.txt. Titles come from raw/content-index.js and
// each book's text (raw/book-N.json) is fetched when one of its chapters is opened.
// Chapters can be read in any order; the reader reopens each one where it stopped.
let openBookId=null;
const BOOKS=CONTENT_INDEX.books;
const bookChapterId=(book,chapter)=>book.id+"/"+chapter.id;
GUIDE_KINDS.book={file:id=>"book-"+(BOOKS.findIndex(book=>book.id===id)+1),section:"book",title:"Livros",back:"Voltar ao livro",training:"library",
  leave:guide=>{
    const chapter=guide.id;
    openBook(guide.item.id);
    $('[data-chapter="'+chapter+'"]')?.focus({preventScroll:true});
  }};
function openBook(id) {
  openBookId=id;
  openLearn("book");
}
function bookState(book) {
  const chapters=book.chapters.map(chapter=>{
    const id=bookChapterId(book,chapter), saved=guideProgress("book",id);
    return {id,chapter,saved,state:reviewDue(saved.due)?"Hora de revisar":saved.doneAt?"Concluído":saved.at?"Continuar":""};
  });
  const done=chapters.filter(item=>item.saved.doneAt).length;
  // The chapter left open comes first, then the next unread one, then what is due for review.
  const next=chapters.filter(item=>item.state==="Continuar").sort((a,b)=>(b.saved.updatedAt??0)-(a.saved.updatedAt??0))[0]??
    chapters.find(item=>!item.state)??chapters.find(item=>item.state==="Hora de revisar");
  return {chapters,done,next};
}
/* The first book promises a first game: with the easiest opponent, no clock, and the tutor who warns and lets the move be taken back. */
function firstGame() {
  selectTab("jogar");
  Object.assign(setup,{mode:"fixed",coached:true,group:null,time:null,bot:BOT_LEVELS[0],profile:null});
  void startConfiguredGame([0,0]);
}
function bookShelfHTML() {
  return '<section aria-labelledby="booksHeading"><div class="library-shelf-header"><h2 id="booksHeading">'+escapeHTML(uiText("Livros"))+'</h2></div>'+
    '<p class="book-note">'+escapeHTML(uiText("Leia uma ideia por capítulo e responda no tabuleiro."))+'</p>'+
    '<div class="explorelist library-books">'+BOOKS.map((book,index)=>{
      const {done}=bookState(book), total=book.chapters.length;
      return '<button type="button" class="task" data-book="'+book.id+'"><span class="taskicon book-number" aria-hidden="true">'+(index+1)+'</span><span class="tasktext"><strong>'+
        escapeHTML(lessonText(book.title))+'</strong><span>'+escapeHTML(lessonText(book.subtitle))+'</span><span class="library-card-status">'+
        escapeHTML(uiText(ENDING_LEVELS[book.level])+" · "+uiText(done?"{done} de {total} capítulos lidos":"{total} capítulos",{done,total}))+'</span></span>'+learnIcon("chevron",true)+'</button>';
    }).join("")+'</div></section>';
}
function bookShelfActions(root) {
  root.querySelectorAll("[data-book]").forEach(button=>button.onclick=()=>openBook(button.dataset.book));
}
function renderBook(menu) {
  const book=BOOKS.find(item=>item.id===openBookId)??BOOKS[0], {chapters,done,next}=bookState(book), total=chapters.length;
  const heading=document.createElement("header");
  heading.className="learnhead study-catalog-head";
  heading.innerHTML='<div><div class="eyebrow">'+escapeHTML(uiText("Livro")+" "+(BOOKS.indexOf(book)+1)+" · "+uiText(ENDING_LEVELS[book.level]))+'</div><h1>'+escapeHTML(lessonText(book.title))+'</h1><p class="lede">'+escapeHTML(lessonText(book.subtitle))+'</p></div>';
  const back=menu.querySelector("#learnHome");
  back.setAttribute("aria-label",uiText("Voltar à Biblioteca")); back.innerHTML=learnIcon("back",true);
  back.onclick=()=>{if (!contextualBack()) contextualRun(()=>openLearn("masters"));};
  heading.prepend(back); menu.append(heading); placeQuickPlayConventional(heading);
  menu.insertAdjacentHTML("beforeend",'<section class="guide-path"><p>'+escapeHTML(uiText("{done} de {total} capítulos lidos",{done,total}))+'</p><progress max="'+total+'" value="'+done+'" aria-label="'+escapeHTML(uiText("Capítulos lidos"))+'"></progress>'+
    (book===BOOKS[0]&&done===total?'<p>'+escapeHTML(uiText("Você já sabe o que precisa para jogar. O tutor avisa antes de um erro grave e deixa você voltar."))+'</p><button type="button" class="primary" id="firstGame">'+escapeHTML(uiText("Jogar contra a Bia, com o tutor"))+'</button>':"")+
    (next?'<button type="button" class="primary" data-chapter="'+next.id+'">'+escapeHTML(uiText(next.state==="Hora de revisar"?"Revisar: {title}":done||next.state?"Continuar: {title}":"Começar: {title}",{title:lessonText(next.chapter.title)}))+'</button>':"")+'</section>'+
    '<section class="explorelist endgame-list book-chapters"><h2>'+escapeHTML(uiText("Capítulos"))+'</h2><p class="book-note">'+escapeHTML(uiText("Pode ler em qualquer ordem. O app guarda onde você parou."))+'</p>'+
    chapters.map(({id,chapter,saved,state},index)=>'<button type="button" class="task" data-chapter="'+id+'"><span class="taskicon book-number">'+(state==="Concluído"?learnIcon("check"):'<span aria-hidden="true">'+(index+1)+'</span>')+'</span><span class="tasktext"><strong>'+
      escapeHTML(lessonText(chapter.title))+'</strong><span>'+escapeHTML([uiText("{count} exercícios",{count:chapter.asks}),state&&uiText(state),saved.ok||saved.miss?uiText("{right} de {total} certos",{right:saved.ok??0,total:(saved.ok??0)+(saved.miss??0)}):""].filter(Boolean).join(" · "))+'</span></span>'+learnIcon("chevron",true)+'</button>').join("")+'</section>');
  const play=menu.querySelector("#firstGame");if (play) play.onclick=firstGame;
  menu.querySelectorAll("[data-chapter]").forEach(button=>button.onclick=()=>{
    openBookId=book.id;
    void openGuide("book",button.dataset.chapter);
  });
}

Object.assign(UI_MESSAGES,Object.fromEntries(BOOKS.flatMap(book=>book.chapters.map(({title})=>[title[0],title.slice(1)]))),{
  "Livro":["Book","Libro"],"Livros":["Books","Libros"],
  "Você já sabe o que precisa para jogar. O tutor avisa antes de um erro grave e deixa você voltar.":["You now know what you need to play. The tutor warns you before a serious mistake and lets you take the move back.","Ya sabes lo que necesitas para jugar. El tutor avisa antes de un error grave y te deja volver atrás."],
  "Jogar contra a Bia, com o tutor":["Play against Bia, with the tutor","Jugar contra Bia, con el tutor"],
  "Voltar ao livro":["Back to the book","Volver al libro"],"Voltar à Biblioteca":["Back to the Library","Volver a la Biblioteca"],
  "Leia uma ideia por capítulo e responda no tabuleiro.":["Read one idea per chapter and answer on the board.","Lee una idea por capítulo y responde en el tablero."],
  "{done} de {total} capítulos lidos":["{done} of {total} chapters read","{done} de {total} capítulos leídos"],"{total} capítulos":["{total} chapters","{total} capítulos"],
  "Capítulos lidos":["Chapters read","Capítulos leídos"],
  "Pode ler em qualquer ordem. O app guarda onde você parou.":["Read in any order. The app remembers where you stopped.","Puedes leer en cualquier orden. La app recuerda dónde te quedaste."],
  "{count} exercícios":["{count} exercises","{count} ejercicios"],"{right} de {total} certos":["{right} of {total} right","{right} de {total} correctos"]
});
