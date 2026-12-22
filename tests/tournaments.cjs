/* SPDX-License-Identifier: AGPL-3.0-only */
const {test}=require("node:test");
const assert=require("node:assert/strict");
const {newTournament,tournamentNext,tournamentScore,tournamentTable}=require("../app/core/tournaments.js");
const entrants=count=>Array.from({length:count},(_,id)=>({id}));
const key=pair=>[...pair].sort((a,b)=>a-b).join(":");

test("round robin visits every pair once for even and odd rosters",()=>{
  for (const count of [2,3,4,5,6,7,8]) {
    const cup=newTournament("robin",entrants(count));
    const pairs=new Set();
    while (!cup.finished) {
      const round=tournamentNext(cup);
      assert.equal(new Set(round.flat()).size,round.length*2);
      for (const pair of round) { assert(!pairs.has(key(pair))); pairs.add(key(pair)); }
      tournamentScore(cup,round.map(()=>0.5));
    }
    assert.equal(pairs.size,count*(count-1)/2);
    assert(tournamentTable(cup).every(entry=>entry.points===(count-1)/2));
  }
});

test("Swiss pairing rotates byes and avoids rematches when possible",()=>{
  const cup=newTournament("swiss",entrants(5),4);
  const pairs=new Set();
  for (let round=0;round<4;round++) {
    const fixtures=tournamentNext(cup);
    assert.equal(new Set(fixtures.flat()).size,4);
    for (const pair of fixtures) { if (round<3) assert(!pairs.has(key(pair))); pairs.add(key(pair)); }
    tournamentScore(cup,[1,0.5]);
  }
  assert(cup.finished);
  const table=tournamentTable(cup);
  assert.equal(table.filter(entry=>entry.byes===1).length,4);
  assert.equal(table.reduce((sum,entry)=>sum+entry.points,0),12);
});

test("knockout replays the draw with exchanged colors and advances each winner once",()=>{
  const cup=newTournament("knockout",entrants(4));
  assert.deepEqual(tournamentNext(cup),[[0,3],[1,2]]);
  assert.deepEqual(tournamentScore(cup,[0.5,0]),[[3,0]]);
  assert.equal(tournamentScore(cup,[0]),null);
  assert.deepEqual(tournamentNext(cup),[[2,0]]);
  tournamentScore(cup,[0]);
  assert.deepEqual(cup.active,[0]);
  assert(cup.finished);
});
