(function(g){
'use strict';
function create(deps){
  const words=Array.isArray(deps.words)?deps.words.slice():[];
  const order=Object.freeze(words.map((_,i)=>i));
  const $=id=>document.getElementById(id);
  let current=0,solved=false,attempts=0,reviewMode=false;
  const audio=new Audio('audio/ab.mp3');
  audio.preload='auto';

  function displayIndex(stageId){return order.indexOf(stageId);}
  function isUnlocked(stageId){
    const index=displayIndex(stageId);
    if(index<0)return false;
    if(index===0||deps.isTeacher?.())return true;
    const completed=deps.getData()?.spellingCompleted||{};
    return order.slice(0,index).every(id=>!!completed[id]);
  }
  function start(stageId,review=false){
    if(displayIndex(stageId)<0||(!review&&!isUnlocked(stageId)))return false;
    current=stageId;reviewMode=!!review;solved=false;attempts=0;
    renderGame();
    deps.show('spellingGame');
    $('spellingFeedback').textContent=solved?'':'برای شنیدن واژه، دکمه‌ی پخش را بزن.';
    return true;
  }
  function renderStages(){
    const data=deps.getData();
    $('spellingStageList').innerHTML=order.map((stageId,index)=>{
      const done=!!data.spellingCompleted?.[stageId],unlocked=isUnlocked(stageId);
      return '<button class="stage '+(done?'done':'')+'" data-spelling-stage="'+stageId+'" '+(unlocked?'':'disabled')+'>'+(done?'🦪':'📜')+' مرحله '+deps.fa(index+1)+'</button>';
    }).join('');
    document.querySelectorAll('[data-spelling-stage]:not(:disabled)').forEach(button=>{
      button.onclick=()=>start(Number(button.dataset.spellingStage));
    });
  }
  function updateProgress(){
    const index=displayIndex(current);
    const percent=Math.round((order.length?(index+1)/order.length:0)*100);
    $('spellingProgressBar').style.width=percent+'%';
    $('spellingProgressBar').setAttribute('aria-valuenow',String(percent));
    $('spellingProgressBar').setAttribute('aria-valuemin','0');
    $('spellingProgressBar').setAttribute('aria-valuemax','100');
  }
  function renderGame(){
    const data=deps.getData(),index=displayIndex(current);
    $('spellingStageLabel').textContent='مرحله '+deps.fa(index+1);
    $('spellingPearls').textContent=deps.fa(data.pearls);
    updateProgress();
    $('spellingAnswer').value='';
    $('spellingAnswer').disabled=solved;
    $('spellingFeedback').textContent=solved?'این مرحله را قبلاً با موفقیت گذرانده‌ای. می‌توانی دوباره واژه را بشنوی.':'';
    $('spellingFeedback').className='feedback'+(solved?' good':'');
    $('spellingActions').classList.toggle('hidden',solved);
    $('spellingSuccessActions').classList.toggle('hidden',!solved);
    $('spellingBackDone').textContent=reviewMode?'بازگشت به مرور اشتباهات':'بازگشت به مرحله‌ها';
  }
  function listen(){
    if(current!==0)return;
    audio.pause();audio.currentTime=0;
    $('spellingFeedback').textContent='';
    $('spellingFeedback').className='feedback';
    audio.play().catch(()=>{
      $('spellingFeedback').textContent='پخش صدا انجام نشد. فایل صوتی را بررسی کن.';
      $('spellingFeedback').className='feedback soft';
    });
  }
  function check(){
    if(solved)return;
    const typed=deps.normalizeWord($('spellingAnswer').value);
    if(!typed){
      $('spellingFeedback').textContent='اول واژه‌ای را که شنیدی بنویس.';
      $('spellingFeedback').className='feedback soft';return;
    }
    const data=deps.getData();
    deps.progressRepository.recordAttempt(data);
    if(typed===deps.normalizeWord(words[current])){
      solved=true;deps.progressRepository.recordCorrect(data);
      if(reviewMode)deps.resolveReviewMistake('spelling_'+current);
      else if(!data.spellingCompleted[current]){
        data.spellingCompleted[current]=true;
        if(!data.spellingAwarded[current]){data.spellingAwarded[current]=true;data.pearls++;}
      }
      deps.save();
      $('spellingPearls').textContent=deps.fa(data.pearls);
      $('spellingAnswer').disabled=true;
      $('spellingFeedback').textContent='آفرین! واژه را درست نوشتی. ✨';
      $('spellingFeedback').className='feedback good';
      $('spellingActions').classList.add('hidden');
      $('spellingSuccessActions').classList.remove('hidden');
      deps.rainReward();renderStages();
    }else{
      deps.markPearlFailure('spelling_'+current);
      deps.progressRepository.recordWrong(data);
      if(reviewMode||attempts===0)deps.recordReviewMistake('spelling_'+current);
      attempts++;deps.save();
      $('spellingFeedback').textContent='یک بار دیگر گوش کن و دوباره تلاش کن.';
      $('spellingFeedback').className='feedback soft';
    }
  }
  function returnToStages(){
    audio.pause();audio.currentTime=0;
    if(reviewMode){deps.renderReview();deps.show('review');}
    else{renderStages();deps.show('spellingStages');}
  }
  $('spellingListen').onclick=listen;
  $('spellingCheck').onclick=check;
  $('spellingClear').onclick=()=>{$('spellingAnswer').value='';$('spellingAnswer').focus();};
  $('spellingAnswer').addEventListener('keydown',event=>{if(event.key==='Enter')check();});
  $('backSpellingStages').onclick=returnToStages;
  $('spellingBackDone').onclick=returnToStages;
  $('spellingRepeat').onclick=listen;

  return Object.freeze({
    stageOrder:()=>order,displayIndex,isUnlocked,start,renderStages,listen,check,
    current:()=>current,isSolved:()=>solved,attempts:()=>attempts,isReviewMode:()=>reviewMode
  });
}
g.DPSpelling=Object.freeze({create});
})(window);
