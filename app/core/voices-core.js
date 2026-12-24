/* SPDX-License-Identifier: AGPL-3.0-only */
/* As vozes em inglês do app: quem são, os arquivos do pacote e a conta que deixa a fala mais lenta sem mudar o tom.
   Sem tela e sem som: aqui só há dados e contas, para a página e para os testes. */
(function(root){
"use strict";
/* nome, país, jeito (em português; as outras línguas estão no i18n.js) */
const VOICES=[
  ["Zoey","f","EUA","Brincalhona, energia de Gen Z"],["Marlowe","f","EUA","Jovem, com riso em cada frase"],["Brooklyn","f","EUA","Jovem, calorosa, risada fácil"],["Juniper","f","EUA","Jovem, alegre e com voz cheia"],
  ["Harper","f","EUA","Moderna, segura e simpática"],["Delia","f","EUA","Grave, calma e sincera"],["Freya","f","Reino Unido","Jovem, falante e animada"],["Lottie","f","Reino Unido","Jovem, elétrica"],
  ["Easton","m","EUA","Jovem, direto e animado"],["Micah","m","EUA","Jovem, muito alegre"],["Miles","m","EUA","Jovem, voz marcante"],["Russell","m","EUA","Empolgado, te põe para cima"],
  ["Trevor","m","EUA","Mais velho, animado"],["Alfie","m","Reino Unido","Jovem, fala com impulso"],["Teddy","m","Reino Unido","Jovem, rápido e esperto"],["Spencer","m","Reino Unido","Paciente, fala devagar"]
].map(([name,group,country,manner])=>({name,group,country,manner}));
const RATE=24000;

/* Fala mais lenta, no mesmo tom: repete pedacinhos de 40 ms, escolhendo onde a onda emenda melhor.
   Como quem fala devagar de verdade, quem se alonga é a vogal: esticar por igual faz cheap soar sheep e shirt sumir.
   push() recebe o som enquanto ele chega e devolve o que já está pronto; end() devolve o resto. */
function stretcher(times){
  const VOWEL=1.15,N=960,H=480,S=240,win=Float32Array.from({length:N},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/N));
  let input=new Float32Array(0),base=0,place=0,last=-1,tail=new Float32Array(H);
  const get=i=>{const k=i-base;return k>=0&&k<input.length?input[k]:0;};
  /* quanto esticar neste ponto: a vogal bastante; o chiado e o estalo das consoantes, quase nada */
  function slow(p){
    let sum=0,cross=0;for(let i=1;i<H;i++){const x=get(p+i);sum+=x*x;if(x>=0!==get(p+i-1)>=0)cross++;}
    const loud=Math.sqrt(sum/H);if(loud<.008)return times;                 // pausa
    return cross/H>.17?1+(times-1)*.2:1+(times-1)*VOWEL;
  }
  function run(over){
    const out=[],have=base+input.length;
    for(;;){
      const ideal=Math.round(place);
      if(over?ideal>=have:ideal+S+N>have||last+H+N>have)break;
      let best=ideal;
      if(last>=0){
        const goal=last+H;let top=-Infinity;
        for(let d=-S;d<=S;d+=4){const p=ideal+d;if(p<0)continue;let sum=0,power=1e-6;for(let i=0;i<H;i+=4){const x=get(p+i);sum+=x*get(goal+i);power+=x*x;}const v=sum/Math.sqrt(power);if(v>top){top=v;best=p;}}
      }
      const part=new Float32Array(H);for(let i=0;i<H;i++){part[i]=tail[i]+get(best+i)*win[i];tail[i]=get(best+H+i)*win[H+i];}
      if(last<0)for(let i=0;i<H;i++)part[i]=get(best+i);                   // o começo entra inteiro, sem subir de volume
      out.push(part);last=best;place+=H/slow(ideal);
    }
    const keep=Math.max(base,Math.min(Math.round(place)-S,last+H)-N);if(keep-base>RATE){input=input.slice(keep-base);base=keep;}
    return join(out);
  }
  return {
    push(pcm){const all=new Float32Array(input.length+pcm.length);all.set(input);all.set(pcm,input.length);input=all;return run(false);},
    end(){const rest=run(true);return join([rest,tail]);}
  };
}
function join(list){const out=new Float32Array(list.reduce((n,x)=>n+x.length,0));let at=0;for(const x of list){out.set(x,at);at+=x.length;}return out;}
const stretch=(pcm,times)=>{const s=stretcher(times);return join([s.push(pcm),s.end()]);};
/* Tira o silêncio das pontas, deixando um respiro. */
function trim(pcm,air=.1){
  const F=240,loud=[];for(let i=0;i<pcm.length;i+=F){let p=0;for(let k=i;k<Math.min(pcm.length,i+F);k++)p=Math.max(p,Math.abs(pcm[k]));loud.push(p>.006);}
  const a=loud.indexOf(true),b=loud.lastIndexOf(true);if(a<0)return new Float32Array(0);
  return pcm.slice(Math.max(0,a*F-air*RATE|0),Math.min(pcm.length,(b+1)*F+air*RATE|0));
}
/* Palavra solta: "is" sai com dois segundos de silêncio e um som perdido no fim, em várias vozes. Vale só até o primeiro silêncio longo.
   Devolve null enquanto esse silêncio não apareceu: quem recebe o som aos poucos sabe que ainda não acabou. */
const LONE=.3,lone=text=>text.trim().split(/\s+/).length<4&&!/[,.;:!?]\s/.test(text);
function first(pcm){
  const F=240,need=Math.round(LONE*RATE/F);let on=false,quiet=0;
  for(let i=0;i+F<=pcm.length;i+=F){
    let p=0;for(let k=i;k<i+F;k++)p=Math.max(p,Math.abs(pcm[k]));
    if(p>.01){on=true;quiet=0;}else if(on&&++quiet===need)return pcm.slice(0,i+F-Math.round((LONE-.1)*RATE));
  }
  return null;
}
root.VoicesCore={VOICES,RATE,stretcher,stretch,trim,join,lone,first};
if(typeof module!=="undefined")module.exports=root.VoicesCore;
})(typeof window!=="undefined"?window:globalThis);
