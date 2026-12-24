/* SPDX-License-Identifier: CC-BY-SA-4.0 */
/* Botão Ajuda da ligação: duas ideias para responder à última pergunta.
   Pergunta da unidade: frases escritas à mão, na mesma ordem de temas.js. Pergunta da IA: começo de frase tirado do jeito da pergunta. */
(function(root){
"use strict";
const U=[
["I am at home.|I am at work.","I am happy today.|I am a little tired.","Yes, he is very funny!|No, she is very quiet."],
["My phone and a cup.|A book and my keys.","It is small, but I like it.|It is big and old.","My phone and my keys.|A bottle of water."],
["It is three o'clock.|It is late here.","I like Friday more.|I like Sunday.","My class is at seven.|I work at eight."],
["Yes, it is very big.|No, it is small.","Yes, I have a dog.|No, I don't have pets.","My uncle is very funny.|My sister is the funny one."],
["I eat bread and drink coffee.|I don't eat in the morning.","I live in a small city.|I live near the beach.","I watch TV at night.|I study at night."],
["I love pizza.|I love rice and beans.","I like coffee more.|I don't like coffee. I like tea.","I never eat fish.|I eat everything!"],
["Yes, there is a good one.|No, there isn't.","I like the parks.|I like the people here.","Yes, it is very quiet.|No, it is very noisy."],
["Yes, but not very well.|No, I can't sing!","I can cook pasta.|I can only cook eggs.","Yes, I can.|No, I can't swim."],
["It is blue.|I am wearing a black shirt.","Yes, it is raining now.|No, it is sunny.","I am sitting on my bed.|I am in the living room."],
["I worked and I slept early.|I stayed at home.","Yes, I watched a good movie.|No, I didn't have time.","It was great!|It was quiet. I rested."],
["I went to my mother's house.|I didn't go out.","I ate rice and chicken.|I ate a big sandwich.","Yes! My dog ate my shoe.|No, it was a normal week."],
["I am going to work.|I am going to see my friends.","Yes, I want to go to the beach.|Yes, but I need money first.","I need to buy food.|I need new shoes."],
["I live in a house.|I live in a small apartment.","Yes, he plays loud music.|No, my neighbors are quiet.","The kitchen is the best.|My bed is the best thing!"],
["I was having dinner.|I was watching TV.","Yes, I lost my phone once.|No, never.","I go by bus.|I walk. It is near."],
["I used to play soccer.|I used to play with dolls.","I grew up in a small town.|I grew up here.","Yes, I was very shy.|No, I talked all the time."],
["Yes, I sleep very well.|No, I go to bed too late.","I like to walk.|I like to run in the morning.","I eat fruit and salad.|I try to eat less sugar."],
["My mother's cake.|A very good pizza.","Yes, for my whole family.|No, never. Only for two people.","Yes, I have tried Japanese food.|No, but I want to."],
["I have worked there for two years.|I have studied there since last year.","I like the people.|I like learning new things.","I wanted to be a doctor.|I wanted to be a soccer player."],
["I bought a shirt.|I bought food yesterday.","I like stores. I want to see things.|Online is easier for me.","My phone, I think.|The TV is the most expensive thing."],
["I will rest at home.|I will visit my family.","I like the beach.|I like the mountains more.","Yes, a birthday party.|No, I am staying home."],
["If it rains, I stay home.|I watch movies all day.","I prefer hot days.|I prefer cold days and coffee.","It is hot and sunny.|It is cloudy today."],
["I would buy a house.|I would help my family first.","I would live near the sea.|I would stay here. I love my city.","I would travel.|I would sleep for a week!"],
["I have an old radio.|I have my grandfather's watch.","I can't live without my phone.|The washing machine!","Yes, I fix small things.|No, I break them!"],
["I hate washing the dishes.|I have to wake up early.","Yes, I love them.|No, I like funny stories.","I must wake up at six.|I must feed my dog."],
["My favorite is an old Brazilian movie.|I can't choose only one.","Yes, but I always cry.|No, I like happy movies.","I don't have one.|I like Fernanda Montenegro."],
["I have been working a lot.|I have been reading a good book.","Yes, I like to draw.|Yes, I play chess.","For three months.|I started this year."],
["My friend got a job.|My cousin had a baby.","Yes, he told me a bad joke.|No, but my mother did.","Yes, on my phone.|Not much. It is sad sometimes."],
["My grandmother is the kindest.|A friend who helps everyone.","A good friend listens to you.|Someone who tells the truth.","No, but I would like to.|Yes, a singer from my city."],
["I enjoy walking.|I enjoy listening to music.","I hate cleaning the bathroom.|I hate cooking every day.","I want to learn to drive.|I want to learn more English."],
["Yes, the shower broke.|No, everything is fine.","I want to give up sugar.|I want to use my phone less.","I am looking forward to my vacation.|I am looking forward to the weekend."],
["I would like to visit London.|I would like to visit Salvador.","Yes, I get lost all the time.|No, I use a map.","I prefer the subway.|I prefer the bus. I can see the city."],
["I never have enough time to sleep.|I don't have enough time to read.","Yes, too much!|No, only one cup.","Yes, it is too busy.|No, this week is quiet."],
["I changed jobs. It was hard.|I finished my course.","Speaking in English!|Talking to many people.","I am proud of my family.|I am proud of my English."],
["I wish I could sing well.|I wish I could play the piano.","Yes, my grandmother's house.|Yes, a beach I visited once.","I would like to thank my mother.|I would like to thank a teacher."],
["I would have rested more.|I would have started my course earlier.","I would have gone to Japan.|Yes, but I didn't have the money.","Yes, I said no to a job once.|Not really. I think a lot before I answer."],
["Moving to another city.|Going back to school.","I would probably be a teacher.|I would be living somewhere else.","My mother, without a doubt.|A teacher who believed in me."],
["My keys disappeared for a week.|Somebody left flowers at my door.","Yes, it must have been under the bed.|No, somebody might have taken it.","Usually, yes. I look at their face.|Not at all. I always get it wrong."],
["A new school is being built.|They are fixing the road, finally.","It is known for its food.|It is said to be very hot.","There are many more cars now.|The old cinema was closed."],
["A friend told me to be patient.|My father suggested saving money.","I apologize first.|I wait a day and then I call.","Yes, my brother did it, not me!|Yes, at school, a long time ago."],
["I will have finished my course.|I hope I will have paid for my car.","I will probably be living by the sea.|In the same place, I like it here.","They will be working from home.|They won't be driving cars."],
["I saw a man carrying a huge box.|There was a girl singing on the bus.","There are trees and people walking.|It is a quiet street with old houses.","The books sitting everywhere.|The dog running to meet you!"],
["What I need is honesty.|Someone who makes me laugh.","I do believe people can change.|What I believe in is hard work.","What I love is a good coffee.|It is my daughter who makes my day."],
["I put up with a lot of traffic.|I put up with a noisy neighbor.","Yes, I came up with a new recipe.|Yes, but nobody listened to me!","We always run out of coffee.|I run out of patience first!"],
["No, I am much more careful.|Almost, we are all very relaxed.","A wedding at a fancy hotel.|A job interview, I was so nervous.","I would rather send a message.|I prefer calling, it is faster."],
["Yes, as long as my family came too.|Not unless the job was perfect.","He loves parties, whereas I love silence.|We disagree about food.","No, unless I need it for school.|Yes, despite hating it sometimes."],
["I say \"like\" all the time.|In Portuguese, I always say \"tipo\".","Yeah, movies are kind of hard.|Songs, because they talk so fast.","I'm gonna get some food.|I'm gonna study a bit more, I guess."],
["I used to think I couldn't learn English.|I thought being an adult was easy!","It is getting easier.|No, I hate being wrong.","I don't like the beach at all.|I think silence is wonderful."],
["Maybe, but the first week would be hard.|No way, I need it for work.","Video calls, because my family is far.|Maps! I used to get lost.","Yes, and I am the worst one.|It depends on what we are doing."],
["The smell of my grandmother's cake.|Rain on a dirt road.","Playing in my grandfather's yard.|My first day at school.","Yes, I still have old letters.|No, I prefer to keep photos."],
["How much we hug people.|How late we have dinner.","I would miss the food.|I would miss my family, of course.","Yes, when I moved here.|Yes, at a party where I knew nobody."],
["I learned to cook by watching videos.|I taught myself to play the guitar.","Alone, because I need silence.|With people, it is more fun.","History, I love old stories.|Space, it is so mysterious."],
["My friends telling old stories.|Videos of animals, every time.","My uncle, he can't be serious.|My best friend, even when she is sad.","Yes, in the middle of a class.|Yes, during a very serious meeting."],
["Paying the bills, I know it is bad.|Packing my bag before a trip.","Waking up early took me a year.|Reading a little every night.","I would sleep, no question.|I would spend it with my kids."],
["Yes, a song my mother used to sing.|Yes, but it makes me sad.","A book I read when I was a teenager.|A movie about two brothers.","Surprising ones, even if they are sad.|Happy ones, life is hard enough."],
["I left my job without another one.|I spoke in front of 200 people.","I play it safe, most of the time.|I take risks if I trust my idea.","I would open my own business.|I would sing on a stage."],
["Lunch together on Sundays.|Everybody cooks together in December.","They fixed everything at home.|They wrote long letters.","A trip every year with my friends.|A dinner without phones."],
["Time, health and good people around.|A simple house and work I enjoy.","More time, definitely.|Money, because it buys time!","Last weekend, near the river.|Early this morning, before everyone woke up."],
["I can talk to you without a script!|I can understand a whole movie scene.","Understanding people who speak fast.|Losing the fear of speaking.","I want to travel on my own.|I want to get a better job."]
];
const chao=t=>String(t||"").toLowerCase().replace(/[’`]/g,"'").replace(/[^a-z' ]+/g," ").replace(/\s+/g," ").trim();
let mapa=null;
const daUnidade=(q,temas)=>{if(!mapa&&temas){mapa={};temas.forEach((t,i)=>t.perguntas.forEach((p,k)=>{if(U[i]&&U[i][k])mapa[chao(p)]=U[i][k].split("|");}));}return mapa&&mapa[chao(q)];};
/* a última pergunta decide; o que falta a pessoa completa ("...") */
const REGRAS=[
 [/\bhow (do|did|does) (you|that|it) (make you )?feel\b|\bhow are you feeling\b/,["I feel good.","I feel a little tired."]],
 [/\beasy or (hard|difficult)\b/,["It is easy for me.","It is hard, but I like it."]],
 [/\bhow did (that|it|you|this) (start|begin|learn)\b/,["A friend showed me.","I don't remember. A long time ago."]],
 [/^(so |and |but |then |oh |hmm |well )*how (are|is) (you|things|it|your (day|week|night|morning))\b|how('s| is) (your|it|the)\b|how are you/,["I am good, and you?","I am a little tired today."]],
 [/^(\w+ ){0,2}how (long|many years|many months)\b/,["For a long time.","For two years, I think."]],
 [/^(\w+ ){0,2}how often\b/,["Every day!","Only on weekends."]],
 [/^(\w+ ){0,2}how (many|much)\b/,["Two or three.","A lot!"]],
 [/^(\w+ ){0,2}how old\b/,["I don't want to say!","I am ..."]],
 [/^(\w+ ){0,2}how (did|was|were)\b/,["It was good.","It was hard, but I liked it."]],
 [/^(\w+ ){0,2}how (do|does|can|would)\b/,["It is easy. First, I ...","I don't know how to explain."]],
 [/^(\w+ ){0,2}(what time|when)\b.*\b(did|was|were)\b/,["It was last week.","It was a long time ago."]],
 [/^(\w+ ){0,2}(what time|when)\b/,["In the morning.","At night, usually."]],
 [/^(\w+ ){0,2}where (did|was|were)\b/,["It was near my house.","I was at home."]],
 [/^(\w+ ){0,2}where\b/,["Near my house.","In my city."]],
 [/^(\w+ ){0,2}who (did|was|were)\b/,["It was my friend.","I was alone."]],
 [/^(\w+ ){0,2}who\b/,["With my family.","My best friend."]],
 [/^(\w+ ){0,2}why\b/,["Because I like it.","I don't know. It is just fun!"]],
 [/^(\w+ ){0,2}what('s| is| are) your favou?rite\b/,["My favorite is ...","I have many. I like ..."]],
 [/^(\w+ ){0,2}what (kind|type|sort) of\b/,["I like many kinds.","The simple ones."]],
 [/^(\w+ ){0,2}what happened\b/,["It was funny. I ...","Nothing big. I just ..."]],
 [/^(\w+ ){0,2}what (did|was|were)\b.*\byou\b/,["I ... yesterday.","I don't remember!"]],
 [/^(\w+ ){0,2}what (will|are you going to|are you doing|would)\b/,["I think I will ...","I don't know yet."]],
 [/^(\w+ ){0,2}what (are) you\b/,["I am ...","Nothing special right now."]],
 [/^(\w+ ){0,2}what (do|does)\b.*\blike\b/,["I like ...","I like everything about it."]],
 [/^(\w+ ){0,2}what (do|does)\b/,["I usually ...","I don't know. Maybe ..."]],
 [/\b(what|how) about you\b|\band you\b/,["Me too!","For me, it is different."]],
 [/^(\w+ ){0,2}what\b|^(\w+ ){0,2}which\b/,["I think it is ...","Good question! Maybe ..."]],
 [/\bor\b/,["The first one.","I like both!"]],
 [/^(\w+ ){0,3}did you\b/,["Yes, I did.","No, I didn't."]],
 [/^(\w+ ){0,3}(have|had) you\b/,["Yes, I have.","No, never."]],
 [/^(\w+ ){0,3}can you\b/,["Yes, I can.","No, I can't."]],
 [/^(\w+ ){0,3}(would|could) you\b/,["Yes, I would love to.","No, not really."]],
 [/^(\w+ ){0,3}(will|are you going to)\b/,["Yes, I will.","I don't think so."]],
 [/^(\w+ ){0,3}are you\b/,["Yes, I am.","No, I am not."]],
 [/^(\w+ ){0,3}(were|was)\b/,["Yes, it was.","No, not really."]],
 [/^(\w+ ){0,3}do you\b/,["Yes, I do.","No, I don't."]],
 [/^(\w+ ){0,3}(does|do) (he|she|they|your)\b/,["Yes, all the time.","No, never."]],
 [/^(\w+ ){0,3}(is|are)\b/,["Yes, very much!","No, not really."]]
];
function ideias(fala,temas){
 const q=(String(fala||"").match(/[^.!?]+\?/g)||[]).pop();
 if(!q)return ["That is nice!","Tell me more, please."];
 const u=daUnidade(q,temas);if(u)return u;
 const c=chao(q);for(const [r,l] of REGRAS)if(r.test(c))return l;
 return ["Yes, I think so.","No, not really."];
}
root.IdeiasChamada={ideias,U};
if(typeof module!=="undefined")module.exports=root.IdeiasChamada;
})(typeof window!=="undefined"?window:globalThis);
