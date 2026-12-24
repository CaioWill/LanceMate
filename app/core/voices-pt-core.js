/* SPDX-License-Identifier: AGPL-3.0-only */
/* The Portuguese voices of the tutor: who they are, the files of the pack and how a text is written so that it is said right.
   No screen and no sound here: only data and text, for the page and for the tests. */
(function(root){
"use strict";
/* name, id in the model (Supertonic 3), group, manner (in Portuguese; the other languages are in i18n.js), and the volume
   that brings the ten to the same height */
const VOICES=[
  ["Helena","F1","f","Calma, voz um pouco grave",1.7],["Lívia","F2","f","Alegre e brincalhona",1.72],["Marina","F3","f","Clara, voz de locutora",1.64],
  ["Renata","F4","f","Firme e expressiva",1.71],["Clara","F5","f","Gentil e tranquila",1.7],
  ["Rafael","M1","m","Animado e confiante",1.67],["Otávio","M2","m","Grave, calmo e sério",1.4],["Henrique","M3","m","Seguro, voz de apresentador",1.69],
  ["Tiago","M4","m","Suave, jovem e amigável",1.62],["Vicente","M5","m","Acolhedor, de contar histórias",1.58]
].map(([name,id,group,manner,gain],speaker)=>({name,id,speaker,group,manner,gain,country:"",sample:"raw/voices/"+name.toLowerCase().normalize("NFD").replace(/[^a-z]/g,"")+".mp3"}));
const RATE=44100;

/* ---------- chess moves in words, for any Portuguese voice ---------- */
const PIECE={R:"rei",D:"dama",T:"torre",C:"cavalo",B:"bispo"};
const moves=text=>text.replace(/O-O-O/g,"roque grande").replace(/O-O/g,"roque")
  .replace(/\b([RDTCB])([a-h]?[1-8]?)(x?)([a-h][1-8])(?![\p{L}\p{N}])/gu,(all,piece,from,takes,to)=>PIECE[piece]+(takes?" toma ":" ")+to)
  .replace(/\b[a-h]x([a-h][1-8])/g,"peão toma $1")
  .replace(/([a-h][18])=([DTCB])(?!\p{L})/gu,(all,to,piece)=>to+" e vira "+PIECE[piece])
  .replace(/([a-h][1-8]|roque|grande|vira (?:dama|torre|cavalo|bispo))\+/g,"$1, xeque")
  .replace(/([a-h][1-8]|roque|grande|vira (?:dama|torre|cavalo|bispo))#/g,"$1, xeque-mate");

/* ---------- spelling for the voices of the pack: what they read wrong goes as it sounds ---------- */
const LETTER={a:"á",b:"bê",c:"cê",d:"dê",e:"ê",f:"éfe",g:"gê",h:"agá"};
const UNIT="zero um dois três quatro cinco seis sete oito nove dez onze doze treze catorze quinze dezesseis dezessete dezoito dezenove".split(" ");
const TEN=["","","vinte","trinta","quarenta","cinquenta","sessenta","setenta","oitenta","noventa"];
const HUNDRED=["","cento","duzentos","trezentos","quatrocentos","quinhentos","seiscentos","setecentos","oitocentos","novecentos"];
function number(n) {
  if (n<20) return UNIT[n];
  if (n<100) return TEN[n/10|0]+(n%10?" e "+UNIT[n%10]:"");
  if (n===100) return "cem";
  if (n<1000) return HUNDRED[n/100|0]+(n%100?" e "+number(n%100):"");
  const rest=n%1000;
  return (n<2000?"mil":number(n/1000|0)+" mil")+(rest?(rest<=100||rest%100===0?" e ":" ")+number(rest):"");
}
const digits=text=>/^\d{1,6}$/.test(text)&&!/^0\d/.test(text)?number(+text):[...text].map(digit=>UNIT[digit]).join(" ");
/* [as it is written, as it sounds] */
const WORDS=[["xeque-mate","cheque mate"],["xeques-mate","cheques mate"],["xeque","cheque"],["xeques","cheques"],["en passant","an passã"],["stockfish","stókfich"]];
const SOUND=WORDS.map(([from,to])=>[new RegExp("(?<![\\p{L}])"+from+"(?![\\p{L}])","giu"),to]);
function spelled(text) {
  let out=" "+text.normalize("NFC").replace(/[“”«»"]/g,"").replace(/[‘’]/g,"'").replace(/…|\.{2,}/g,".").replace(/[–—]/g,", ").replace(/−/g,"-")+" ";
  for (const [from,to] of SOUND) out=out.replace(from,found=>/^\p{Lu}/u.test(found)?to[0].toUpperCase()+to.slice(1):to);
  return out
    .replace(/(?<![\p{L}\p{N}])([a-h])([1-8])-([a-h])([1-8])(?![\p{L}\p{N}])/gu,"$1$2, $3$4")
    .replace(/(?<![\p{L}\p{N}])([a-h])([1-8])(?![\p{L}\p{N}])/gu,(all,file,rank)=>LETTER[file]+" "+UNIT[rank])
    .replace(/(?<!\p{L})(colunas? )([a-h])(?: (e|ou) ([a-h]))?(?!\p{L})/giu,(all,word,one,and,two)=>word+LETTER[one.toLowerCase()]+(two?" "+and+" "+LETTER[two.toLowerCase()]:""))
    .replace(/(^|[\s(])([+-])(?=\d)/g,(all,before,sign)=>before+(sign==="+"?"mais ":"menos "))
    .replace(/(\d+)[.,](\d+)/g,(all,whole,part)=>digits(whole)+" vírgula "+digits(part))
    .replace(/(\d+)º/g,"$1").replace(/\d+/g,digits).replace(/\s*%/g," por cento").replace(/\s*=\s*/g," igual a ")
    .replace(/[#+*_|\\/<>[\]{}]/g," ").replace(/\s+([,.;:!?])/g,"$1").replace(/\s+/g," ").trim();
}

/* ---------- pieces: the first one is short, so that the voice starts soon; the others are made while it speaks ---------- */
const FIRST=80, LONG=180;
function pieces(text) {
  const sentences=(text.match(/[^.!?;]+(?:[.!?;]+|$)/g)||[]).map(part=>part.trim()).filter(part=>/[\p{L}\p{N}]/u.test(part)), out=[];
  for (const sentence of sentences) {
    let rest=sentence;
    for (let limit=out.length?LONG:FIRST;rest.length>limit;limit=LONG) {
      const window=rest.slice(25,limit), cut=Math.max(...[",",":"].map(mark=>window.lastIndexOf(mark+" ")));
      let at=cut<0?-1:25+cut+1;
      if (at<0&&limit===LONG) at=rest.lastIndexOf(" ",limit);
      if (at<=0) break;
      out.push(rest.slice(0,at).trim());rest=rest.slice(at).trim();
    }
    const last=out.at(-1);
    // A word alone, such as "Sim.", sounds better with its neighbour.
    if (out.length>1&&last.length+rest.length<90&&/[.!?;]$/.test(last)) out[out.length-1]=last+" "+rest; else out.push(rest);
  }
  return out;
}
const PACK="vozes-pt-1", FILES=["duration_predictor.int8.onnx","text_encoder.int8.onnx","vector_estimator.int8.onnx","vocoder.int8.onnx","tts.json","unicode_indexer.bin","voice.bin"];
root.VoicesPtCore={VOICES,RATE,PACK,FILES,moves,spelled,pieces,number};
if(typeof module!=="undefined")module.exports=root.VoicesPtCore;
})(typeof window!=="undefined"?window:globalThis);
