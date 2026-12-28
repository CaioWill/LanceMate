/* SPDX-License-Identifier: AGPL-3.0-only */
"use strict";
/* The sides of the screen with the device lying down. Android tells where the camera is (MainActivity.tellEdges); the page
   paints up to the edge and only what would be under the camera moves. --edge-left and --edge-right are the room at the
   height of the camera; the top bar and the menu have their own, because the camera is rarely there.
   Kept on this device only: another device has another camera. */
const screenEdges=(()=>{
  const KEY="lcScreenEdges", AIR=6, STEP=4, MOST=72, root=document.documentElement, main=()=>document.getElementById("appMain");
  const flat=matchMedia("(orientation:landscape)"), low=matchMedia("(orientation:landscape) and (max-height:550px)");
  let device={left:0,right:0,spots:[]}, own=read(), seen=[];

  function read() {
    try {
      const saved=JSON.parse(localStorage.getItem(KEY))||{}, room=value=>Number.isFinite(value)&&value>=0&&value<=MOST?Math.round(value):null;
      return {near:room(saved.near),far:room(saved.far),told:saved.told===true};
    } catch (_) {return {near:null,far:null,told:false};}
  }
  function keep() {try {localStorage.setItem(KEY,JSON.stringify(own));return true;} catch (_) {return false;}}
  const manual=()=>own.near!==null||own.far!==null;
  const camera=()=>device.right>device.left?"right":"left";
  /* What the camera covers on one side, between two heights of the page. */
  function covered(side,from=0,to=Infinity) {
    if (!device[side]) return 0;
    const spots=device.spots.filter(([left,,right])=>side==="left"?left<innerWidth/2:right>innerWidth/2);
    if (!spots.length) return device[side];
    return Math.max(0,...spots.filter(([,top,,bottom])=>bottom+AIR>from&&top-AIR<to).map(([left,,right])=>Math.ceil(Math.min(device[side]+AIR,(side==="left"?right:innerWidth-left)+AIR))));
  }
  // Standing up the camera is on top: how deep it goes is what the side will need.
  const least=()=>Math.ceil((flat.matches?covered(camera()):Math.max(0,...device.spots.filter(([,top])=>top<60).map(([,,,bottom])=>Math.ceil(bottom)+AIR)))/STEP)*STEP;
  function rooms() {
    const near=camera(), far=near==="left"?"right":"left";
    return {[near]:own.near===null?covered(near):Math.max(own.near,covered(near)),[far]:own.far??covered(far)};
  }
  const put=(name,value)=>{const text=value+"px";if (root.style.getPropertyValue(name)!==text) root.style.setProperty(name,text);};
  function paint() {
    const lying=flat.matches&&(manual()||device.left||device.right);
    if (!lying) for (const name of ["","-head","-foot"]) for (const side of ["left","right"]) root.style.removeProperty("--edge"+name+"-"+side);
    else {
      const room=rooms();
      for (const side of ["left","right"]) {
        put("--edge-"+side,room[side]);
        put("--edge-head-"+side,manual()?room[side]:covered(side,0,64));
        put("--edge-foot-"+side,manual()?room[side]:covered(side,innerHeight-80));
      }
    }
    root.toggleAttribute("data-edges",Boolean(lying));
    fit();
    for (const work of seen) work();
  }
  /* A page that scrolls passes by the camera whole, so its text starts after it. Each screen has its own margins and
     width: only what is missing is added, the same on both sides, so the page stays in the middle. */
  let fitting=false;
  function fit() {
    const area=main();
    if (!area||fitting) return;
    fitting=true;
    area.style.removeProperty("padding-left");area.style.removeProperty("padding-right");
    if (root.hasAttribute("data-edges")&&!root.dataset.boardFlat&&!area.hidden) {
      const room=rooms(), box=area.getBoundingClientRect(), look=getComputedStyle(area), both=Math.max(room.left,room.right);
      for (const [side,free] of [["left",box.left],["right",innerWidth-box.right]]) {
        const need=Math.round((manual()?room[side]:both)-free);
        if (need>parseFloat(look.getPropertyValue("padding-"+side))) area.style.setProperty("padding-"+side,need+"px","important");
      }
    }
    fitting=false;
  }
  function told(next) {
    const room=value=>Number.isFinite(value)&&value>0?Math.min(value,120):0;
    device={left:room(next?.left),right:room(next?.right),spots:Array.isArray(next?.spots)?next.spots.filter(spot=>Array.isArray(spot)&&spot.length===4&&spot.every(Number.isFinite)):[]};
    paint();
  }
  /* near and far in pixels of the page; null goes back to what the device says. */
  function set(near,far) {
    const room=value=>value===null?null:Math.max(0,Math.min(MOST,Math.round(value)));
    own={...own,near:room(near),far:room(far)};paint();return keep();
  }
  window.lanceEdges=told;
  try {const first=window.LanceFiles?.edges?.();if (first) told(JSON.parse(first));} catch (_) {}
  addEventListener("resize",paint);flat.addEventListener("change",paint);
  document.addEventListener("DOMContentLoaded",()=>{
    const watch=new MutationObserver(fit);
    watch.observe(document.body,{attributes:true,attributeFilter:["data-focus-view","data-entry","class"]});
    watch.observe(main(),{attributes:true,attributeFilter:["class","hidden"]});
    watch.observe(root,{attributes:true,attributeFilter:["data-board-flat","data-text-size"]});
    paint();
  });
  return Object.freeze({set,paint,fit,rooms,manual,camera,least,MOST,STEP,
    get device() {return device;},get own() {return own;},get lying() {return low.matches;},
    tell() {own={...own,told:true};keep();},
    watch(work) {seen.push(work);}});
})();
