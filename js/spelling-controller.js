(function(g){
'use strict';
function create(deps){
  const words=Array.isArray(deps.words)?deps.words.slice():[];
  const order=Object.freeze(words.map((_,i)=>i));
  let current=0,solved=false,attempts=0,reviewMode=false;
  function displayIndex(stageId){return order.indexOf(stageId);}
  function isUnlocked(stageId){
    const index=displayIndex(stageId);
    if(index<0)return false;
    if(index===0||deps.isTeacher?.())return true;
    const completed=deps.getCompleted?.()||{};
    return order.slice(0,index).every(id=>!!completed[id]);
  }
  function start(stageId,review=false){
    if(displayIndex(stageId)<0||(!review&&!isUnlocked(stageId)))return false;
    current=stageId;reviewMode=!!review;solved=false;attempts=0;
    return true;
  }
  return Object.freeze({
    stageOrder:()=>order,
    displayIndex,
    isUnlocked,
    start,
    current:()=>current,
    isSolved:()=>solved,
    markSolved:()=>{solved=true;},
    attempts:()=>attempts,
    recordAttempt:()=>{attempts++;},
    isReviewMode:()=>reviewMode
  });
}
g.DPSpelling=Object.freeze({create});
})(window);
