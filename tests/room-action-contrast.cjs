// SPDX-License-Identifier: AGPL-3.0-only
// Measure actual rendered text/background colors during pointer and keyboard interaction.
const assert=require('node:assert/strict');
async function snapshot(button) {
 return button.evaluate(e=>{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const paint=color=>{ctx.fillStyle=color;ctx.fillRect(0,0,1,1)};
  const rgb=()=>Array.from(ctx.getImageData(0,0,1,1).data);
  const chain=[];for(let n=e;n;n=n.parentElement)chain.unshift(n);
  // The root and ancestors supply the actual background for transparent buttons.
  ctx.clearRect(0,0,1,1);
  for(const n of chain){
   const s=getComputedStyle(n);
   if(s.backgroundImage!=='none')throw Error('Unexpected background image on '+n.tagName);
   paint(s.backgroundColor);
  }
  const bg=rgb(),s=getComputedStyle(e);
  if(bg[3]!==255)throw Error('Unresolved background alpha: '+bg);
  paint(s.color);const fg=rgb();
  const L=rgba=>rgba.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
  const a=L(fg),b=L(bg),r=e.getBoundingClientRect(),parent=e.parentElement.getBoundingClientRect();
  return {id:e.id||e.dataset.roomAction,text:e.textContent,fg,bg,contrast:(Math.max(a,b)+.05)/(Math.min(a,b)+.05),cssColor:s.color,cssBackground:s.backgroundColor,
   opacity:chain.reduce((n,x)=>n*Number(getComputedStyle(x).opacity),1),fontSize:s.fontSize,fontWeight:s.fontWeight,
   width:r.width,height:r.height,x:r.x-parent.x,y:r.y-parent.y,hover:e.matches(':hover'),active:e.matches(':active'),focus:e.matches(':focus-visible'),disabled:e.disabled,outline:s.outlineStyle,outlineWidth:s.outlineWidth};
 });
}
async function checkRoomAction(page,button,context,{disabled=false,reportOnly=false}={}){
 await button.scrollIntoViewIfNeeded();
 await page.mouse.move(0,0);
 await button.evaluate(e=>e.blur());
 const normal=await snapshot(button), measurements=[['normal',normal]];
 assert.equal(normal.disabled,disabled,context);
 await button.hover();
 const hover=await snapshot(button);measurements.push(['hover',hover]);
 assert(hover.hover,context+' hover not reached');
 if(!disabled){
  await page.mouse.down();
  try{const active=await snapshot(button);measurements.push(['active',active]);assert(active.active,context+' active not reached');}
  finally{await page.mouse.move(0,0);await page.mouse.up();}
  // Keyboard modality and focus, without activating the action.
  await page.keyboard.press('Tab');
  await button.focus();
  const focus=await snapshot(button);measurements.push(['focus-visible',focus]);
  assert(focus.focus&&focus.outline!=='none'&&parseFloat(focus.outlineWidth)>0,context+' focus not visible');
 }else{
  await page.mouse.move(0,0);
  assert.deepEqual(hover.bg,normal.bg,context+' disabled hover background changed');
  assert.deepEqual(hover.fg,normal.fg,context+' disabled hover foreground changed');
 }
 await button.evaluate(e=>e.blur());
 const failures=[];
 for(const [state,m] of measurements){
  console.log('CONTRAST '+JSON.stringify({context,state,...m}));
  if(!disabled&&(m.contrast<4.5||m.opacity!==1))failures.push({state,contrast:m.contrast,opacity:m.opacity});
  for(const k of ['width','height','x','y'])if(Math.abs(m[k]-normal[k])>1)failures.push({state,geometry:k,before:normal[k],after:m[k]});
 }
 if(!disabled&&button&&normal.id==='accept') {
  if(JSON.stringify(normal.bg)===JSON.stringify(hover.bg))failures.push({state:'hover',reason:'primary feedback missing'});
 }
 if(!reportOnly)assert.deepEqual(failures,[],JSON.stringify({context,failures}));
 return failures;
}
module.exports={checkRoomAction};
