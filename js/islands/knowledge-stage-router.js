// تعیین مسیر اجرای مرحله‌های جزیرهٔ دانایی بر اساس شناسهٔ پایدار.
(function (root) {
 'use strict';

 const ALEF_INSERTED_POSITIONS=Array.from({length:20},(_,i)=>3+i*2);
 function alefInsertedOrdinal(index){return ALEF_INSERTED_POSITIONS.indexOf(index);}
 function alefOriginalIndex(index){
  if(alefInsertedOrdinal(index)!==-1)return -1;
  return index-ALEF_INSERTED_POSITIONS.filter(position=>position<index).length;
 }
 function letterIndex(index){
  for(let old=0;old<20;old++)if(old+Math.floor(old/2)===index)return old;
  return -1;
 }
 function resolve(config){
  const {stageId,totalStages,soundStagePositions=[],differenceQuestionCount=0}=config;
  const isImported=stageId>=111&&stageId<=125;
  const isImageHunt=stageId>=126&&stageId<=135;
  const isAlefMatch=stageId>=136&&stageId<=145;
  const isOddOneOut=stageId>=146&&stageId<=165;
  const isExternal=stageId>=166&&stageId<totalStages;
  const baseIndex=alefOriginalIndex(stageId);
  const alefStage=baseIndex===-1&&!isImported&&!isImageHunt&&!isAlefMatch&&!isOddOneOut&&!isExternal;
  const soundStage=!alefStage&&soundStagePositions.includes(baseIndex);
  let route;
  if(isExternal)route={type:'external',index:stageId-166};
  else if(isAlefMatch)route={type:'alef-match',index:stageId-136};
  else if(isOddOneOut)route={type:'odd-one-out',index:stageId-146};
  else if(isImageHunt)route={type:'image-hunt',index:stageId-126};
  else if(isImported)route={type:'imported',index:stageId-111};
  else if(alefStage)route={type:'alef-inserted',index:alefInsertedOrdinal(stageId)};
  else if(baseIndex===0)route={type:'alef-find',target:'آ'};
  else if(baseIndex===1)route={type:'alef-find',target:'ا'};
  else if(baseIndex<32)route={type:'alef-single',index:baseIndex-2};
  else {
   const oldIndex=baseIndex-32;
   if(soundStage)route={type:'sound',index:soundStagePositions.indexOf(baseIndex)};
   else if(oldIndex<30)route={type:'letter',index:letterIndex(oldIndex)};
   else if(oldIndex<30+differenceQuestionCount)route={type:'difference',index:oldIndex-30};
   else {
    const previousIndex=oldIndex-30-differenceQuestionCount;
    if(previousIndex===0)route={type:'balloons'};
    else if(previousIndex<=3)route={type:'crowns',index:previousIndex-1};
    else route={type:'dice-word',index:previousIndex-4};
   }
  }
  return Object.freeze({...route,baseIndex,alefStage,soundStage});
 }
 const api=Object.freeze({resolve,alefInsertedOrdinal,alefOriginalIndex,letterIndex});
 if(typeof window!=='undefined')window.DaryaKnowledgeStageRouter=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
