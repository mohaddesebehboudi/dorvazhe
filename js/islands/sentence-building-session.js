// وضعیت و تعاملات مستقل جزیرهٔ جمله‌سازی؛ بدون DOM و بدون دسترسی مستقیم به ذخیره‌سازی.
(function(root){
 'use strict';
 function create(config){
  const {catalog,random=Math.random}=config;
  if(!catalog||typeof catalog.getParts!=='function'||typeof catalog.shuffleTokens!=='function')throw new TypeError('Sentence-building catalog is required');
  let stageId=null,tokens=[],placed=[],done=false,reviewMode=false,attempts=0;
  function getState(){return {stageId,tokens,placed,done,reviewMode,attempts};}
  function start(nextStageId,isReview=false,progress={}){
   const order=catalog.createStageOrder();
   if(!order.includes(nextStageId))return {status:'invalid'};
   const parts=catalog.getParts(nextStageId);
   if(!parts.length)return {status:'invalid'};
   const displayIndex=catalog.getDisplayIndex(nextStageId,order);
   const completed=progress.completed||{};
   const unlocked=displayIndex===0||(displayIndex>0&&order.slice(0,displayIndex).every(id=>!!completed[id]));
   if(!unlocked&&!isReview&&!progress.teacherMode)return {status:'locked'};
   stageId=nextStageId;
   tokens=catalog.shuffleTokens(parts.map((value,id)=>({id,v:value})),random);
   placed=[];done=false;reviewMode=!!isReview;attempts=0;
   return {status:'started',state:getState()};
  }
  function place(id,position){
   if(done||stageId===null||!tokens.some(token=>token.id===id)||placed.includes(id))return false;
   if(!Number.isInteger(position)||position<0||position>=catalog.getParts(stageId).length)return false;
   placed=[...placed];placed[position]=id;return true;
  }
  function remove(position){if(done||!Number.isInteger(position)||position<0||position>=placed.length)return false;placed=[...placed];placed[position]=undefined;return true;}
  function undo(){if(done)return false;placed=[...placed];for(let i=placed.length-1;i>=0;i--)if(placed[i]!==undefined){placed[i]=undefined;return true;}return false;}
  function clear(){if(done)return false;placed=[];return true;}
  function isComplete(){return stageId!==null&&placed.filter(value=>value!==undefined).length===catalog.getParts(stageId).length;}
  function buildAnswer(){if(!isComplete())return '';return placed.map(id=>tokens.find(token=>token.id===id).v).join(' ');}
  function setAttempts(value){attempts=Math.max(0,Number(value)||0);}
  function markDone(){done=true;}
  return Object.freeze({getState,start,place,remove,undo,clear,isComplete,buildAnswer,setAttempts,markDone});
 }
 const api=Object.freeze({create});root.DaryaSentenceBuildingSession=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
