// SPDX-License-Identifier: AGPL-3.0-only
"use strict";
// A simulated person who studies with the buttons on screen: opens the plan, presses the step it
// shows and answers on the board, square by square. Nothing is written to the records directly.
// personStep(point) does the next step of one point and returns what was done, or null when the
// point is not on the plan. personMiss (0 to 1, by puzzle rating) decides which puzzles start with a wrong move.
module.exports=async function installPerson(page) {
  await page.evaluate(()=>{
    const real=Date.now.bind(Date);
    window.dayShift=0; Date.now=()=>real()+window.dayShift;
    window.personMiss=()=>0;
    const wait=ms=>new Promise(done=>setTimeout(done,ms));
    const until=async(check,what,limit=60000)=>{
      for (const start=real();real()-start<limit;await wait(15)) {const value=check();if (value) return value;}
      throw new Error("waited for "+what+" · "+(document.querySelector("#msg")?.textContent??"").slice(0,160)+" · "+g.fen());
    };
    const button=selector=>{const node=document.querySelector(selector);return node&&!node.disabled&&!node.hidden&&node.checkVisibility()?node:null;};
    const press=async(selector,what=selector)=>(await until(()=>button(selector),what)).click();
    const square=name=>document.querySelector('[data-square="'+name+'"]').click();
    const board=async move=>{
      await until(()=>!lock&&!studio?.saving,"the board");
      square(move.from); square(move.to);
      if (move.promotion) (await until(()=>document.querySelector('#promotion [data-piece="'+move.promotion+'"]'),"promotion")).click();
    };
    const legal=test=>g.moves({verbose:true}).find(test);

    const lesson=async()=>{
      const id=studio.curriculum;
      for (let turn=0;turn<60;turn++) {
        if (!studio||studio.curriculum!==id) return;
        if (!studio.done||["example","contrast"].includes(studio.stage)&&!button("#curriculumContinue")) {
          const data=CURRICULUM_LESSONS[id][studio.stage];
          const move=!data.mateInTwo?legal(move=>move.san===data.solutions[0]):
            studio.defenses?legal(move=>move.san.endsWith("#")):
            legal(move=>{const proof=mateInTwoDefenses(fenPosition(g.fen()),move.san);return proof.replies.length&&!proof.refutation;});
          const before=g.fen();
          await board(move); await until(()=>studio&&!studio.saving&&!lock&&(studio.done||g.fen()!==before),"the answer in "+id+" "+studio.stage);
          if (!studio.done) continue;
        }
        const last=["transfer","recall"].includes(studio.stage)&&!studio.nextDefense;
        await press("#curriculumContinue"); await wait(5);
        if (last) return;
      }
      throw new Error("lesson without an end: "+id);
    };
    const played=new Set();
    const guide=async()=>{
      const kind=studio.guide.kind, id=studio.guide.id;
      while (!studio.guide.ended) {
        const {index}=studio.guide, card=studio.guide.cards[index];
        if (card.k==="ask") await board(legal(move=>card.ok[move.san]));
        else if (card.k==="play"&&played.has(id+index)) {await press('[data-guide-part="'+(index+1)+'"]');continue;}
        else if (card.k==="play") {
          for (let turn=0;turn<75&&!studio.done;turn++) {
            await press("#guideHint","the hint"); await until(()=>hint||studio.done,"the hint");
            await board({from:hint[0],to:hint[1],promotion:legal(move=>move.from===hint[0]&&move.to===hint[1]&&move.promotion)?"q":null});
            await until(()=>!lock,"the reply"); hint=null;
          }
          if (!studio.guide.solved) throw new Error("practice not finished in "+id);
          played.add(id+index);
        }
        while (!studio.guide.ended&&studio.guide.index===index) {await press("#guideNext");await wait(2);}
      }
      await guideQueue;
      if (guidePending.size||!(guideProgress(kind,id).lastAt>0)) throw new Error("study not saved: "+id);
    };
    const puzzles=async point=>{
      const open=()=>tutorPaths(tutorOwnGames().slice(0,TRAINING_GAME_LIMIT)).active.find(item=>item.id===point)?.next?.kind==="puzzles";
      let count=0;
      while (open()) {
        if (++count>30) throw new Error("the puzzles never end");
        await until(()=>puzzle?.id&&!puzzle.done,"a puzzle");
        const {id}=puzzle;
        if (personMiss(puzzle.rating,id)) {
          const wrong=legal(move=>!(moveCode(move) in puzzle.node)&&!move.promotion);
          if (wrong) {await board(wrong);await until(()=>!puzzle.verification&&!lock,"the correction");}
        }
        while (!puzzle.done) {
          await until(()=>!lock&&!puzzle.verification,"my turn");
          if (puzzle.done) break;
          const before=g.fen(); await board(legal(move=>moveCode(move) in puzzle.node));
          await until(()=>puzzle.done||g.fen()!==before&&!lock,"the next move");
        }
        await until(()=>!puzzle.saving,"saving the puzzle");
        if (puzzle.saveIssue) throw new Error("puzzle not saved: "+puzzle.saveIssue);
        if (!open()) break;
        await press("#nextPuzzle"); await until(()=>puzzle?.id!==id,"another puzzle");
      }
      return count;
    };
    const practice=async()=>{
      await until(()=>R?.exercise&&!lock,"the exercise");
      const exercise=R.exercise, {b}=R.an[exercise.k];
      await board(legal(move=>move.from===b.from&&move.to===b.to&&(!move.promotion||move.san.replace(/[+#]/,"")===b.san.replace(/[+#]/,""))));
      await until(()=>exercise.done,"the end of the exercise"); await historyWrites;
    };

    window.personPlan=async()=>{
      selectTab("aprender"); openLearn("training"); await until(()=>document.querySelector("#learnMenu #tutorNext"),"the plan");
      return [...document.querySelectorAll("[data-tutor-path]")].map(card=>card.dataset.tutorPath);
    };
    window.personStep=async point=>{
      if (!(await personPlan()).includes(point)) return null;
      const card=document.querySelector('[data-tutor-path="'+point+'"]'); card.open=true;
      const kind=tutorPaths(tutorOwnGames().slice(0,TRAINING_GAME_LIMIT)).active.find(item=>item.id===point).next.kind;
      const now=card.querySelector('[aria-current="step"]'), title=now.querySelector(".tutor-step-text").innerText.replace(/\s+/g," ");
      if (!now.querySelector("button")) throw new Error(point+": the current step has no button: "+title);
      now.querySelector("button").click();
      let count=1;
      if (kind==="puzzles") count=await puzzles(point);
      else if (kind==="practice") await practice();
      else {await until(()=>studio?.guide||studio?.curriculum,"the study");await (studio.guide?guide():lesson());}
      return {kind,title,count};
    };
    // Does every step until the point leaves the plan. A step that comes back twice in a row never ends.
    window.personStudy=async point=>{
      const done=[];
      for (let step;(step=await personStep(point));) {
        if (done.at(-1)?.title===step.title&&step.kind!=="review"||done.length>14) throw new Error(point+": step that cannot be completed: "+step.kind+" "+step.title);
        done.push(step);
      }
      return done;
    };
  });
};
