// جریان مستقل تمرین‌های قدیمی دانایی در صف مرور تصادفی؛ از جریان جزیره استفاده نمی‌کند.
(function(root){
 'use strict';
 function start(config){
  const {stageId,state,callbacks,router}=config;
  if(!router||typeof router.resolve!=='function')throw new TypeError('Knowledge stage router is required');
  callbacks.stopSoundGame();
  callbacks.clearTimers();
  callbacks.setStageState({stageId,reviewMode:true});
  const route=router.resolve({
   stageId,totalStages:state.totalStages,
   soundStagePositions:state.soundStagePositions,
   differenceQuestionCount:state.differenceQuestionCount
  });
  callbacks.setSoundStageActive(route.soundStage);
  if(route.soundStage)callbacks.stopIslandMusic();
  else if(state.currentSoundIsland==='knowledge'&&state.islandSoundEnabled)callbacks.startIslandAmbient();
  callbacks.prepareUI({route});
  const starter=callbacks.starters[route.type];
  if(typeof starter!=='function')throw new Error('Unknown random-review knowledge route: '+route.type);
  starter(route);
  callbacks.showKnowledgeGame();
  return {started:true,stageId,route};
 }
 const api=Object.freeze({start});
 if(typeof window!=='undefined')window.DaryaKnowledgeRandomReview=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
