(function(root){'use strict';
 function create(config){
  const getElement=config.getElement,catalog=config.catalog,getState=config.getState;
  const getTeacherMode=config.getTeacherMode||(()=>false),onStart=config.onStart;
  const formatNumber=config.formatNumber||String,show=config.show||(()=>{});
  function renderStages(){catalog.renderStages({container:getElement('spellingStageList'),completed:getState().spellingCompleted,teacherMode:getTeacherMode(),onStart,formatNumber});}
  function updateProgress(stageId){const order=catalog.stageOrder,displayIndex=catalog.getDisplayIndex(stageId),percent=Math.round((order.length?(displayIndex+1)/order.length:0)*100),bar=getElement('spellingProgressBar');bar.style.width=percent+'%';bar.setAttribute('aria-valuenow',String(percent));bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax','100');return percent;}
  function prepareStage({stageId,reviewMode=false,solved=false,pearls=0}){const displayIndex=catalog.getDisplayIndex(stageId);getElement('spellingStageLabel').textContent='مرحله '+formatNumber(displayIndex+1);getElement('spellingPearls').textContent=formatNumber(pearls);updateProgress(stageId);getElement('spellingAnswer').value='';getElement('spellingAnswer').disabled=solved;getElement('spellingFeedback').textContent=solved?'این مرحله را قبلاً با موفقیت گذرانده‌ای. می‌توانی دوباره واژه را بشنوی.':'';getElement('spellingFeedback').className='feedback'+(solved?' good':'');getElement('spellingActions').classList.toggle('hidden',solved);getElement('spellingSuccessActions').classList.toggle('hidden',!solved);getElement('spellingBackDone').textContent=reviewMode?'بازگشت به مرور اشتباهات':'بازگشت به مرحله‌ها';show('spellingGame');getElement('spellingFeedback').textContent=solved?'':'برای شنیدن واژه، دکمه‌ی پخش را بزن.';}
  return Object.freeze({renderStages,updateProgress,prepareStage});
 }
 const api=Object.freeze({create});root.DaryaSpellingUI=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
