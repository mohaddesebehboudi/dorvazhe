(function(root){
 'use strict';
 const WORDS=Object.freeze(['آب']);
 function createCatalog(words=WORDS){
  const catalogWords=Object.freeze(words.slice());
  const stageOrder=Object.freeze(catalogWords.map((_,index)=>index));
  function getDisplayIndex(stageId){return stageOrder.indexOf(stageId);}
  function renderStages({container,completed={},teacherMode=false,onStart,formatNumber=value=>String(value)}){
   container.innerHTML=stageOrder.map((stageId,displayIndex)=>{
    const done=!!completed[stageId];
    const unlocked=teacherMode||displayIndex===0||stageOrder.slice(0,displayIndex).every(id=>!!completed[id]);
    return `<button class="stage ${done?'done':''}" data-spelling-stage="${stageId}" ${unlocked?'':'disabled'}>${done?'🦪':'📜'} مرحله ${formatNumber(displayIndex+1)}</button>`;
   }).join('');
   container.querySelectorAll('[data-spelling-stage]:not(:disabled)').forEach(button=>{
    button.onclick=()=>onStart(Number(button.dataset.spellingStage));
   });
  }
  return Object.freeze({words:catalogWords,stageOrder,getDisplayIndex,renderStages});
 }
 const api=Object.freeze({createCatalog});
 root.DaryaSpelling=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
