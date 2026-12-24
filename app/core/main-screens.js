/* SPDX-License-Identifier: AGPL-3.0-only */
/* The four screens of the menu come back at the height where the person left them. */
const mainScreens=(()=>{
  const heights={};
  // The one that is open now, or null inside an activity.
  const open=()=>tab==="aprender"&&learnSection==="home"&&!studio&&!master&&!puzzle&&!welcomeStage||tab==="analysis"||tab==="more"||
    tab==="jogar"&&!matchOpen&&!setup.mode?tab:null;
  return Object.freeze({
    open,
    leave() {const name=open();if (name) heights[name]=$("#appMain").scrollTop;},
    back(name) {if (name===open()&&heights[name]) $("#appMain").scrollTop=heights[name];}
  });
})();
