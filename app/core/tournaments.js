/* SPDX-License-Identifier: AGPL-3.0-only */
"use strict";

const TOURNAMENT_FORMATS = {
  robin:"Todos contra todos", swiss:"Sistema suíço", knockout:"Mata-mata"
};

function newTournament(format, entrants, rounds) {
  return {format,entrants,limit:rounds,round:0,scored:false,finished:false,
    active:entrants.map(player=>player.id),results:[],pairings:[]};
}

function tournamentTable(cup) {
  const table=cup.entrants.map(player=>({...player,points:0,played:0,buchholz:0,byes:0}));
  for (const result of cup.results) {
    const white=table[result.white];
    white.points+=result.points;
    if (result.black===null) { white.byes++; continue; }
    const black=table[result.black];
    black.points+=1-result.points;
    white.played++;
    black.played++;
  }
  for (const result of cup.results) {
    if (result.black===null) continue;
    const white=table[result.white],black=table[result.black];
    white.buchholz+=black.points;
    black.buchholz+=white.points;
  }
  return table.sort((a,b)=>b.points-a.points||b.buchholz-a.buchholz||a.id-b.id);
}

function roundRobinPairs(ids, round) {
  const order=[...ids];
  if (order.length%2) order.push(null);
  const offset=round%(order.length-1);
  order.push(...order.splice(1,offset));
  return order.slice(0,order.length/2).flatMap((id,index)=>{
    const other=order[order.length-1-index];
    if (id===null||other===null) return [];
    return [(round+index)%2?[other,id]:[id,other]];
  });
}

function swissPairs(table, results) {
  const remaining=table.map(player=>player.id);
  const meetings=new Map(), balance=new Map(remaining.map(id=>[id,0]));
  for (const {white,black} of results) {
    if (black===null) continue;
    const key=pairKey(white,black);
    meetings.set(key,(meetings.get(key)||0)+1);
    balance.set(white,balance.get(white)+1);
    balance.set(black,balance.get(black)-1);
  }
  function bestPairing(ids) {
    if (!ids.length) return {pairs:[],cost:0};
    const [first,...others]=ids;
    let best={cost:Infinity};
    for (const [index,opponent] of others.entries()) {
      const rest=bestPairing(others.filter(id=>id!==opponent));
      const cost=rest.cost+index+(meetings.get(pairKey(first,opponent))||0)*100;
      if (cost<best.cost) {
        const pair=balance.get(first)>balance.get(opponent)?[opponent,first]:[first,opponent];
        best={cost,pairs:[pair,...rest.pairs]};
      }
    }
    return best;
  }
  if (remaining.length%2===0) return {pairs:bestPairing(remaining).pairs,bye:null};
  const fewest=Math.min(...table.map(player=>player.byes));
  let best={cost:Infinity};
  const eligible=[...table].reverse().filter(player=>player.byes===fewest);
  eligible.forEach(({id},index)=>{
    const candidate=bestPairing(remaining.filter(other=>other!==id));
    const cost=candidate.cost+index*8;
    if (cost<best.cost) best={pairs:candidate.pairs,bye:id,cost};
  });
  return best;
}

function pairKey(a,b) { return Math.min(a,b)+":"+Math.max(a,b); }

function tournamentNext(cup) {
  if (cup.finished) return [];
  let pairs;
  if (cup.format==="swiss") {
    const round=swissPairs(tournamentTable(cup),cup.results);
    pairs=round.pairs;
    if (round.bye!==null) cup.results.push({white:round.bye,black:null,points:1});
  } else if (cup.format==="knockout") {
    pairs=cup.active.slice(0,cup.active.length/2).map((first,index)=>[first,cup.active.at(-index-1)]);
  } else {
    pairs=roundRobinPairs(cup.active,cup.round);
  }
  cup.round++;
  cup.scored=false;
  cup.pairings=pairs;
  return pairs;
}

function tournamentScore(cup, points) {
  if (cup.scored||points.length!==cup.pairings.length) return null;
  cup.scored=true;
  const replays=[], winners=[];
  cup.pairings.forEach(([white,black],index)=>{
    const score=points[index];
    cup.results.push({white,black,points:score});
    if (cup.format==="knockout") {
      if (score===0.5) replays.push([black,white]);
      else winners.push(score===1?white:black);
    }
  });
  if (cup.format==="knockout") {
    cup.winners=[...(cup.winners||[]),...winners];
    if (replays.length) {
      cup.pairings=replays;
      cup.scored=false;
      return replays;
    }
    cup.active=cup.winners;
    cup.winners=[];
    cup.finished=cup.active.length===1;
  } else {
    const limit=cup.format==="swiss"?cup.limit:cup.active.length-Number(cup.active.length%2===0);
    cup.finished=cup.round===limit;
  }
  return null;
}

if (typeof module!=="undefined") module.exports={
  newTournament,tournamentTable,tournamentNext,tournamentScore,roundRobinPairs,swissPairs
};
