/* SPDX-License-Identifier: AGPL-3.0-only */
/* Conta da fala, sem tela e sem rede: som -> filtros mel -> notas do reconhecedor -> cada palavra esperada.
   Serve ao worker do app e aos testes em Node. O modelo é o NeMo Conformer-CTC pequeno, com 1.024 pedaços de palavra. */
(function(root){
"use strict";
const RATE=16000,MELS=80,WIN=400,HOP=160,FFT=512,BLANK=1024,FRAME=.04;   // cada nota do modelo cobre 40 ms

/* ---------- filtros mel, iguais aos do Kaldi com dither 0 e snip_edges falso ---------- */
const mel=f=>1127*Math.log(1+f/700);
const povey=Float64Array.from({length:WIN},(_,i)=>Math.pow(.5-.5*Math.cos(2*Math.PI*i/(WIN-1)),.85));
const BANKS=(()=>{
  const low=mel(20),high=mel(RATE/2),step=(high-low)/(MELS+1),out=[];
  for(let b=0;b<MELS;b++){
    const l=low+b*step,c=l+step,r=c+step,at=[];
    for(let k=0;k<FFT/2;k++){const m=mel(k*RATE/FFT);if(m>l&&m<r)at.push([k,m<=c?(m-l)/(c-l):(r-m)/(r-c)]);}
    out.push(at);
  }
  return out;
})();
const REV=Uint16Array.from({length:FFT},(_,i)=>{let r=0;for(let b=0;b<9;b++)r|=((i>>b)&1)<<(8-b);return r;});
const COS=Float64Array.from({length:FFT/2},(_,i)=>Math.cos(2*Math.PI*i/FFT)),SIN=Float64Array.from({length:FFT/2},(_,i)=>-Math.sin(2*Math.PI*i/FFT));
function fft(re,im){
  for(let i=0;i<FFT;i++){const j=REV[i];if(j>i){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}}
  for(let n=2;n<=FFT;n<<=1){const h=n>>1,s=FFT/n;
    for(let i=0;i<FFT;i+=n)for(let k=0;k<h;k++){const c=COS[k*s],d=SIN[k*s],a=i+k,b=a+h,x=re[b]*c-im[b]*d,y=re[b]*d+im[b]*c;re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y;}}
}
/* samples: Float32Array de -1 a 1, em 16 kHz. Devolve {data, frames}, com data em [80][quadros]. */
function features(samples,normal=true){
  const frames=Math.floor((samples.length+HOP/2)/HOP),out=new Float32Array(MELS*frames),re=new Float64Array(FFT),im=new Float64Array(FFT),n=samples.length;
  const at=i=>{while(i<0||i>=n)i=i<0?-i-1:2*n-1-i;return samples[i]*32768;};
  for(let t=0;t<frames;t++){
    const start=Math.floor(HOP*t+HOP/2-WIN/2);let mean=0;re.fill(0);im.fill(0);
    for(let i=0;i<WIN;i++)mean+=re[i]=at(start+i);
    mean/=WIN;for(let i=0;i<WIN;i++)re[i]-=mean;
    for(let i=WIN-1;i>0;i--)re[i]-=.97*re[i-1];re[0]-=.97*re[0];
    for(let i=0;i<WIN;i++)re[i]*=povey[i];
    fft(re,im);
    for(let b=0;b<MELS;b++){let e=0;for(const [k,w] of BANKS[b])e+=w*(re[k]*re[k]+im[k]*im[k]);out[b*frames+t]=Math.log(Math.max(e,1.1920929e-7));}
  }
  if(normal)for(let b=0;b<MELS;b++){
    let m=0,v=0;for(let t=0;t<frames;t++)m+=out[b*frames+t];m/=frames;
    for(let t=0;t<frames;t++)v+=(out[b*frames+t]-m)**2;const d=Math.sqrt(v/frames)+1e-5;
    for(let t=0;t<frames;t++)out[b*frames+t]=(out[b*frames+t]-m)/d;
  }
  return {data:out,frames};
}

/* ---------- palavras e pedaços ---------- */
function vocabulary(text){
  const list=[],ids=new Map();
  for(const line of text.trim().split("\n")){const at=line.lastIndexOf(" "),piece=line.slice(0,at),id=Number(line.slice(at+1));list[id]=piece;ids.set(piece,id);}
  let longest=0;for(const p of ids.keys())if(p!=="<blk>")longest=Math.max(longest,p.length);
  return {list,ids,longest};
}
const NUMBERS="zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" "),TENS="  twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const number=n=>n<20?NUMBERS[n]:n<100?TENS[Math.floor(n/10)]+(n%10?" "+NUMBERS[n%10]:""):n<1000?NUMBERS[Math.floor(n/100)]+" hundred"+(n%100?" "+number(n%100):""):n<1e6?number(Math.floor(n/1000))+" thousand"+(n%1000?" "+number(n%1000):""):String(n);
/* Ano: 1990 é nineteen ninety; 2015 é twenty fifteen, e two thousand fifteen também vale. */
const year=n=>{const a=Math.floor(n/100),b=n%100;return n<1100||n>2099||!b&&a%10===0||a===20&&b<10?number(n):number(a)+" "+(b?(b<10?"oh ":"")+number(b):"hundred");};
/* A frase como a tela mostra e como se fala. Cada palavra da tela pode virar mais de uma falada (7:30). */
function spoken(sentence){
  return sentence.replace(/[’‘]/g,"'").split(/\s+/).map(show=>{
    const said=show.toLowerCase().replace(/(\d+):(\d+)/,(_,h,m)=>number(+h)+(+m?" "+(+m<10?"oh ":"")+number(+m):" o'clock")).replace(/\d+/g,d=>" "+number(+d)+" ")
      .replace(/-/g," ").replace(/[^a-z' ]/g,"").trim().split(/\s+/).map(w=>w.replace(/^'+|'+$/g,"")).filter(Boolean);
    const digits=/^\D*([12]\d{3})\D*$/.exec(show)?.[1],alt=digits&&year(+digits)!==number(+digits)?number(+digits).split(" "):0;
    if(digits)said.splice(0,said.length,...year(+digits).split(" "));
    return {...(alt?{alt}:{}),show:show.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu,""),said};
  }).filter(w=>w.said.length);
}
/* Todos os pedaços do modelo que cabem em cada ponto de "▁palavra": o alinhamento escolhe a divisão. */
function arcs(word,V){
  const s="▁"+word,out=[];
  for(let i=0;i<s.length;i++){out[i]=[];for(let j=i+1;j<=Math.min(s.length,i+V.longest);j++){const id=V.ids.get(s.slice(i,j));if(id!==undefined)out[i].push([j,id]);}}
  return {n:s.length,out};
}

/* ---------- alinhamento forçado do CTC ----------
   logp: Float32Array [T][1025], em log. words: palavras faladas, na ordem.
   Para cada palavra: quadros em que ela caiu e quanto ela perde para o melhor caminho livre naqueles quadros. */
function align(logp,T,words,V){
  const C=BLANK+1,states=[];
  // Um estado por (palavra, pedaço) e um vazio por ponto da palavra.
  const node=new Map(),key=(w,i)=>w*100+i,blank=(w,i)=>{const k=key(w,i);if(!node.has(k)){node.set(k,states.length);states.push({id:BLANK,w,i,into:[]});}return node.get(k);};
  const graphs=words.map(word=>arcs(word,V));
  blank(0,0);
  graphs.forEach((graph,w)=>{
    for(let i=0;i<graph.n;i++){
      if(i&&!node.has(key(w,i)))continue;
      for(const [j,id] of graph.out[i]){
        const last=j===graph.n,b=last?blank(w+1,0):blank(w,j),me=states.length;
        states.push({id,w,i,j,into:[]});
        states[b].before=(states[b].before||[]).concat(me);
      }
    }
  });
  // Ligações: vazio -> pedaço, pedaço -> vazio seguinte, pedaço -> pedaço diferente que começa onde ele termina.
  states.forEach((s,k)=>{
    s.into.push(k);
    if(s.id===BLANK){for(const p of s.before||[])s.into.push(p);}
    else{s.into.push(node.get(key(s.w,s.i)));for(const p of states[node.get(key(s.w,s.i))].before||[])if(states[p].id!==s.id)s.into.push(p);}
  });
  const N=states.length;let prev=new Float64Array(N).fill(-Infinity),cur=new Float64Array(N);const back=new Int32Array(N*T);
  const first=node.get(key(0,0));
  states.forEach((s,k)=>{if(k===first||s.w===0&&s.i===0&&s.id!==BLANK)prev[k]=logp[s.id];});
  for(let t=1;t<T;t++){
    for(let k=0;k<N;k++){let best=-Infinity,arg=-1;for(const p of states[k].into)if(prev[p]>best){best=prev[p];arg=p;}cur[k]=best+logp[t*C+states[k].id];back[t*N+k]=arg;}
    [prev,cur]=[cur,prev];
  }
  const final=node.get(key(words.length,0));let k=final;
  for(const p of states[final].before||[])if(prev[p]>prev[k])k=p;
  if(!(prev[k]>-Infinity))return null;
  const path=new Int32Array(T);for(let t=T-1;t>=0;t--){path[t]=k;if(t)k=back[t*N+k];}
  const out=words.map(word=>({word,from:-1,to:-1,own:0,free:0,frames:0,peak:[]}));
  for(let t=0;t<T;t++){
    const s=states[path[t]];if(s.id===BLANK&&s.i===0)continue;              // vazio entre palavras
    const w=out[s.w];if(w.from<0)w.from=t;w.to=t;
  }
  for(let t=0;t<T;t++){const s=states[path[t]];if(s.id!==BLANK){const w=out[s.w],q=logp[t*C+s.id],last=w.peak.at(-1);if(last&&last.s===path[t])last.p=Math.max(last.p,q);else w.peak.push({s:path[t],p:q,len:s.j-s.i});}}
  for(const w of out){
    for(let t=w.from;t<=w.to;t++){let m=-Infinity;for(let c=0;c<C;c++)if(logp[t*C+c]>m)m=logp[t*C+c];w.free+=m;w.own+=logp[t*C+states[path[t]].id];w.frames++;}
  }
  return {score:Math.max(prev[final],...(states[final].before||[]).map(p=>prev[p])),words:out};
}
/* Leitura livre: o que o modelo escreveria sozinho, com o quadro de cada palavra. */
function greedy(logp,T,V){
  const C=BLANK+1,out=[];let last=BLANK,text="",free=0;
  for(let t=0;t<T;t++){
    let id=0;for(let c=1;c<C;c++)if(logp[t*C+c]>logp[t*C+id])id=c;free+=logp[t*C+id];
    if(id!==BLANK&&id!==last){const p=V.list[id];if(p[0]==="▁"||!out.length)out.push({word:p.replace("▁",""),from:t,to:t});else{out.at(-1).word+=p;out.at(-1).to=t;}}
    last=id;
  }
  return {words:out,text:out.map(w=>w.word).join(" "),free};
}
/* ---------- decisão ----------
   Quanto a palavra esperada perde para o melhor caminho livre, nos mesmos quadros. Zero: é o que o modelo ouviu.
   Os limites foram escolhidos em tools/speech-limits.cjs com uma parte das gravações e provados com outra. */
const LIMIT={sure:-3,lost:-7,phrase:.5};
/* Palavras de som idêntico: o modelo às vezes escreve a outra (flour, flower), e quem falou falou certo. */
const SAME=new Map();
for(const pair of "dyed died,dye die,flour flower,whole hole,knight night,hare hair,son sun,their there,write right,meat meet,knows nose,buy by,hear here,weight wait,week weak,sent cent,whose who's,break brake,road rode,missed mist,plane plain,check cheque,wear where,passed past,seen scene,sweet suite,ate eight,guest guessed,sale sail,sew so,packed pact,sea see,won one,ring wring,knew new,allowed aloud,weather whether,wood would,mind mined,threw through,fare fair,stairs stares,pair pear,blew blue,our hour,find fined,piece peace,bored board,steal steel,heal heel,sore soar,mail male,waste waist,sell cell,toe tow,bear bare,role roll".split(",")){
  const [x,y]=pair.split(" ");SAME.set(x,(SAME.get(x)||[]).concat(y));SAME.set(y,(SAME.get(y)||[]).concat(x));
}
function judge(logp,T,sentence,V){
  const list=spoken(sentence),flat=list.flatMap(w=>w.said),a=flat.length?align(logp,T,flat,V):null,free=greedy(logp,T,V);
  if(!a||!free.words.length)return {heard:"",words:list.map(w=>({show:w.show,state:"nao",score:-99})),none:true};
  let k=0;
  const words=list.map(w=>{
    const at=k,mark=l=>Math.min(...l.map(p=>p.own-p.free));let part=a.words.slice(k,k+=w.said.length),score=mark(part);
    if(score<LIMIT.sure)for(const twin of w.said.length===1&&SAME.get(w.said[0])||[]){
      const other=align(logp,T,flat.map((x,i)=>i===at?twin:x),V)?.words.slice(at,k);if(other&&mark(other)>score){part=other;score=mark(other);}
    }
    // O outro jeito de dizer o mesmo ano.
    if(score<LIMIT.sure&&w.alt){const other=align(logp,T,[...flat.slice(0,at),...w.alt,...flat.slice(k)],V)?.words.slice(at,at+w.alt.length);if(other&&mark(other)>score){part=other;score=mark(other);}}
    // "work" onde a frase pede "works" ou "worked": a palavra veio, só faltou o final.
    const said=w.said[0],bases=score>=LIMIT.lost||w.said.length!==1||said.length<4?[]:/ed$/.test(said)?[said.slice(0,-2),said.slice(0,-1)]:/[^s]s$/.test(said)?[said.slice(0,-1),...(/es$/.test(said)?[said.slice(0,-2)]:[])]:[];
    const ending=bases.some(base=>{const near=align(logp,T,flat.map((x,i)=>i===at?base:x),V)?.words[at];return near&&near.own-near.free>=LIMIT.lost;});
    return {show:w.show,...(ending?{ending}:{}),small:w.said.length===1&&SMALL.has(said),score:Math.round(score*10)/10,from:part[0].from*FRAME,to:(part.at(-1).to+1)*FRAME,state:score>=LIMIT.sure?"sim":score>=LIMIT.lost?"talvez":"nao"};
  });
  // Outra frase, barulho ou som cortado demais: não se aponta palavra por palavra.
  const other=words.filter(w=>w.state==="nao").length/words.length>LIMIT.phrase;
  return {heard:free.text,words,other};
}
/* Palavras que quase somem na fala de qualquer pessoa. */
const SMALL=new Set("a an the to of in on at for from and or is are am was were be been do does did has have had i you it".split(" "));
/* ---------- passa ou tenta de novo ----------
   O que vale é se dá para entender a frase. need: parte das palavras que precisa ter saído. easy: palavrinhas e o final -s ou -ed não reprovam.
   Mesmo assim, outra frase não passa: boa parte das palavras precisa ter vindo clara. Medido em tools/speech-limits.cjs. */
const LEVELS={start:{need:.6,easy:true},next:{need:.75,easy:false},far:{need:.85,easy:false},full:{need:1,easy:false}};
const NEAR=-18;
function passes(result,level=LEVELS.full){
  const {need,easy}=level;
  if(result.none||!result.words.length)return false;
  if(easy&&passes(result,LEVELS.next))return true;
  const all=result.words,came=w=>w.state!=="nao",kept=w=>came(w)||easy&&w.ending,share=(l,ok)=>l.filter(ok).length/l.length;
  const heavy=all.filter(w=>!w.small),weight=heavy.length?heavy:all,list=easy?weight:all,clear=w=>w.state==="sim",lost=list.filter(w=>!kept(w));
  if(share(all,w=>came(w)||w.ending)<.6||!all.some(clear)||share(all,clear)<.4||weight.some(w=>!came(w)&&!w.ending)&&share(weight,clear)<.4)return false;
  // Com só duas palavras de peso, a que faltou precisa ao menos ter chegado perto.
  if(list.length===2&&lost.length===1)return need<.8&&lost[0].score>=NEAR;
  return lost.length<=Math.round(list.length*(1-need));
}
/* A mesma frase pode ser dita de dois jeitos (I do not / I don't): vale o que combinar melhor com o som. */
function best(logp,T,sentences,V){
  const mean=r=>r.none?-99:r.words.reduce((a,w)=>a+w.score,0)/r.words.length;
  return sentences.map(t=>judge(logp,T,t,V)).reduce((a,b)=>mean(b)>mean(a)+.01?b:a);
}
/* ---------- parar no silêncio ----------
   Recebe pedaços de cerca de 20 ms e diz quando a fala começou e quando acabou. O piso de ruído acompanha o lugar. */
function listener(rate,{quiet=1.2,wait=6,max=12}={}){
  let floor=.004,time=0,run=0,start=-1,last=0;const first=[];
  return {
    get start(){return start;},get last(){return last;},get time(){return time;},level:0,
    push(x){
      let sum=0;for(const v of x)sum+=v*v;const rms=Math.sqrt(sum/x.length),dt=x.length/rate;time+=dt;this.level=rms;
      if(time<.3){first.push(rms);floor=Math.max(.0015,Math.min(.02,[...first].sort((a,b)=>a-b)[first.length>>1]));}
      else if(rms<floor)floor=Math.max(.0015,floor*.9+rms*.1);else if(start<0||time-last>.3)floor=Math.min(.03,floor*1.002);
      if(rms>Math.max(.006,floor*3)){run+=dt;if(run>=.06||start>=0)last=time;if(start<0&&run>=.1)start=time-run;}else run=Math.max(0,run-dt);
      if(time>=max)return start<0?"nada":"fim";
      if(start<0)return time>=wait?"nada":"espera";
      return time-last>=quiet?"fim":"fala";
    }
  };
}
root.SpeechCore={RATE,MELS,BLANK,FRAME,LIMIT,LEVELS,SAME,SMALL,passes,features,vocabulary,spoken,align,greedy,judge,best,listener,number,year};
if(typeof module!=="undefined")module.exports=root.SpeechCore;
})(typeof self!=="undefined"?self:globalThis);
