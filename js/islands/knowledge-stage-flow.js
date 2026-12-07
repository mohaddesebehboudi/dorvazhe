// هماهنگ‌سازی شروع مرحلهٔ دانایی؛ جزئیات بازی هر نوع مرحله در ماژول/تابع خودش می‌ماند.
(function(root){
 'use strict';
 function start(config){
  const {index,review=false,stableIdOverride=null,state,callbacks,router}=config;
  if(!router||typeof router.resolve!=='function')throw new TypeError('Knowledge stage router is required');
  callbacks.stopSoundGame();
  const stageId=stableIdOverride===null?state.stageOrder[index]:stableIdOverride;
  const unlocked=index===0||state.stageOrder.slice(0,index).every(id=>!!state.completed[id]);
  if(!unlocked&&!review&&!state.teacherMode){
   callbacks.toast('اول مرحله‌های قبلی را کامل کن.');
   return {started:false,reason:'locked'};
  }
  callbacks.clearTimers();
  callbacks.setStageState({displayIndex:index,stageId,reviewMode:review});
  const route=router.resolve({
   stageId,totalStages:state.totalStages,
   soundStagePositions:state.soundStagePositions,
   differenceQuestionCount:state.differenceQuestionCount
  });
  callbacks.setSoundStageActive(route.soundStage);
  if(route.soundStage)callbacks.stopIslandMusic();
  else if(state.currentSoundIsland==='knowledge'&&state.islandSoundEnabled)callbacks.startIslandAmbient();
  callbacks.prepareUI({index,review,route,score:state.knowledgeScore});
  const startRoute=callbacks.starters[route.type];
  if(typeof startRoute!=='function')throw new Error('Unknown knowledge stage route: '+route.type);
  startRoute(route);
  callbacks.showKnowledgeGame();
  return {started:true,stageId,route};
 }
 const api=Object.freeze({start});
 if(typeof window!=='undefined')window.DaryaKnowledgeStageFlow=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
