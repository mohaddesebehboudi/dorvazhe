(function(g){
'use strict';
function create(deps){
 const data=deps.data,order=Object.freeze(deps.stageOrder.slice()),$=deps.getElement;
 let displayIndex=0,current=0,progress=0,locked=false,reviewMode=false,spinTimer=null,revealTimer=null;
 const doc=deps.getDocument();
 function isUnlocked(index){
  if(index<0||index>=order.length)return false;
  return index===0||deps.isTeacher()||order.slice(0,index).every(id=>!!data.knowledgeCompleted[id]);
 }
 function renderStages(){
  $('knowledgeStageList').innerHTML=order.map((id,index)=>{
   const done=!!data.knowledgeCompleted[id],unlocked=isUnlocked(index);
   return '<button class="stage knowledge-stage-card '+(done?'done':'')+'" data-knowledge-stage="'+index+'" '+(unlocked?'':'disabled')+'><span class="knowledge-stage-number">'+(done?'🦪':unlocked?'🐚':'🔒')+' مرحله '+deps.fa(index+1)+'</span></button>';
  }).join('');
  doc.querySelectorAll('[data-knowledge-stage]:not(:disabled)').forEach(button=>{
   button.onclick=()=>startStage(Number(button.dataset.knowledgeStage));
  });
 }
 function clearSpinTimer(){if(spinTimer!==null){clearInterval(spinTimer);spinTimer=null;}}
 function clearRevealTimer(){if(revealTimer!==null){clearTimeout(revealTimer);revealTimer=null;}}
 function clearTimers(){clearSpinTimer();clearRevealTimer();}
 function updateProgress(){
  const percent=Math.round((order.length?(displayIndex+1)/order.length:0)*100);
  $('knowledgeProgressBar').style.width=percent+'%';
  $('knowledgeProgressBar').setAttribute('aria-valuenow',String(percent));
  $('knowledgeProgressBar').setAttribute('aria-valuemin','0');
  $('knowledgeProgressBar').setAttribute('aria-valuemax','100');
 }
 function startStage(index,review=false,stableIdOverride=null){
  deps.stopKnowledgeSoundGame();
  const stageId=stableIdOverride===null?order[index]:stableIdOverride;
  if(!Number.isInteger(stageId)||stageId<0){deps.toast('این مرحله پیدا نشد.');return false;}
  if(!isUnlocked(index)&&!review&&!deps.isTeacher()){deps.toast('اول مرحله‌های قبلی را کامل کن.');return false;}
  clearTimers();displayIndex=index;current=stageId;reviewMode=!!review;progress=0;locked=false;
  deps.resetExercise();
  $('knowledgeNext').classList.add('hidden');$('knowledgeRetry').classList.add('hidden');
  $('knowledgeFeedback').textContent='';$('knowledgeFeedback').className='feedback';
  $('knowledgeStageLabel').textContent='مرحله '+deps.fa(index+1);
  $('knowledgeGame').querySelector('.subhead .title').textContent='🧠 جزیره دانایی';
  $('backKnowledgeStages').textContent=review?'بازگشت به مرور اشتباهات':'فهرست مرحله‌ها';
  $('knowledgeNext').textContent=review?'بازگشت به مرور اشتباهات':'مرحله بعد ←';
  $('knowledgeScoreLabel').textContent=deps.fa(data.knowledgeScore||0);
  updateProgress();
  deps.renderExercise(stageId,index);
  deps.show('knowledgeGame');
  return true;
 }
 function progressUpdate(done,total){
  progress=done;
  $('knowledgeScoreLabel').textContent=deps.fa(data.knowledgeScore||0);
 }
 function correct(){
  deps.progressRepository.recordAttempt(data);
  deps.progressRepository.recordCorrect(data);
  if(!deps.getBonusReviewActive())data.knowledgeScore=(data.knowledgeScore||0)+1;
 }
 function wrong(){
  if(!deps.getBonusReviewActive()){
   if(!reviewMode)deps.markPearlFailure('knowledge_'+current);
   deps.recordReviewMistake('knowledge_'+current);
  }
  deps.progressRepository.recordAttempt(data);
  deps.progressRepository.recordWrong(data);
  deps.save();
 }
 function finishStage(){
  if(locked)return;
  locked=true;clearTimers();
  if(reviewMode&&!deps.getBonusReviewActive())deps.resolveReviewMistake('knowledge_'+current);
  else if(!deps.getBonusReviewActive()){
   data.knowledgeCompleted[current]=true;
   updateProgress();
   deps.awardStagePearl('knowledge_'+current,data.knowledgeAwarded,current);
  }
  deps.save();deps.rainReward();
  $('knowledgeFeedback').textContent='';$('knowledgeFeedback').className='feedback';
  $('knowledgeNext').classList.remove('hidden');$('knowledgeRetry').classList.remove('hidden');
  $('knowledgeNext').textContent=deps.getBonusReviewActive()?'تمرین بعدی ←':reviewMode?'بازگشت به مرور اشتباهات':displayIndex===order.length-1?'پایان جزیره ←':'مرحله بعد ←';
 }
 function next(){
  if(deps.getBonusReviewActive()&&deps.getRandomReviewMode()){
   deps.setBonusReviewActive(false);deps.advanceRandomReview();return;
  }
  if(reviewMode){deps.renderReview();deps.show('review');return;}
  if(displayIndex<order.length-1){
   if(data.knowledgeCompleted[current])deps.save();
   renderStages();startStage(displayIndex+1);
  }else{
   deps.toast('همه مرحله‌های جزیره دانایی را تمام کردی!');
   renderStages();deps.show('knowledgeStages');
  }
 }
 function retry(){
  if(deps.getBonusReviewActive()){deps.startBonusKnowledgeQuestion('knowledge-'+current);return;}
  startStage(displayIndex,reviewMode,current);
 }
 function back(){
  deps.stopKnowledgeSoundGame();clearTimers();
  if(deps.getBonusReviewActive()){
   deps.setBonusReviewActive(false);deps.setRandomReviewMode(false);
   deps.reviewController.cancelRandom();doc.body.classList.remove('random-review-active');
   deps.renderReview();deps.show('review');
  }else if(reviewMode){deps.renderReview();deps.show('review');}
  else{renderStages();deps.show('knowledgeStages');}
 }
 $('knowledgeNext').onclick=next;
 $('knowledgeRetry').onclick=retry;
 $('backKnowledgeStages').onclick=back;
 doc.addEventListener('message',()=>{});
 g.addEventListener('message',event=>{
  const frame=$('knowledgeExternalFrame');
  if(event.origin!==g.location.origin||!frame||event.source!==frame.contentWindow||!event.data||locked)return;
  if(event.data.type==='knowledge-substage-wrong'){wrong();return;}
  if(event.data.type==='knowledge-substage-complete'){correct();deps.save();finishStage();}
 });
 return Object.freeze({
  stageOrder:()=>order,renderStages,startStage,isUnlocked,
  displayIndex:()=>displayIndex,currentStage:()=>current,
  progress:()=>progress,isLocked:()=>locked,isReviewMode:()=>reviewMode,
  updateProgress,progressUpdate,correct,wrong,finishStage,next,retry,back,
  setSpinTimer(timer){clearSpinTimer();spinTimer=timer;},
  setRevealTimer(timer){clearRevealTimer();revealTimer=timer;},
  clearSpinTimer,clearTimers
 });
}
g.DPKnowledge=Object.freeze({create});
})(window);
