(function (root) {
 'use strict';
 function create(config) {
  const getElement=config.getElement, formatNumber=config.formatNumber || (n=>String(n));
  const getState=config.getState, onStartStage=config.onStartStage || (()=>{});
  function renderStages() {
   const state=getState(), order=state.stageOrder||[], completed=state.completed||{}, host=getElement('knowledgeStageList');
   if(!host)return;
   host.innerHTML=Array.from({length:order.length},(_,i)=>{
    const id=order[i],done=!!completed[id],unlocked=!!state.teacherMode||i===0||order.slice(0,i).every(stageId=>!!completed[stageId]);
    return '<button class="stage knowledge-stage-card '+(done?'done':'')+'" data-knowledge-stage="'+i+'" '+(unlocked?'':'disabled')+'><span class="knowledge-stage-number">'+(done?'🦪':unlocked?'🐚':'🔒')+' مرحله '+formatNumber(i+1)+'</span></button>';
   }).join('');
   host.querySelectorAll('[data-knowledge-stage]:not(:disabled)').forEach(button=>{button.onclick=()=>onStartStage(Number(button.dataset.knowledgeStage));});
  }
  function updateProgress(displayIndex,totalStages) {
   const bar=getElement('knowledgeProgressBar'); if(!bar)return;
   const percent=totalStages>0?Math.round(((displayIndex+1)/totalStages)*100):0;
   bar.style.width=percent+'%';bar.setAttribute('aria-valuenow',String(percent));
   bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax','100');
  }
  return Object.freeze({renderStages,updateProgress});
 }
 const api=Object.freeze({create});
 if(typeof window!=='undefined')window.DaryaKnowledgeUI=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
