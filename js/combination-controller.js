(function(g){'use strict';
function create(d){
const data=d.data,combinationRounds=d.rounds,combinationStageOrder=d.stageOrder;
const $=d.$,document=d.document,fa=d.fa,esc=d.esc,toast=d.toast,show=d.show,save=d.save;
const progressRepository=d.progressRepository,markPearlFailure=d.markPearlFailure;
const recordReviewMistake=d.recordReviewMistake,resolveReviewMistake=d.resolveReviewMistake;
const awardStagePearl=d.awardStagePearl,rainReward=d.rainReward,playIslandEffect=d.playIslandEffect;
const renderReview=d.renderReview,reviewController=d.reviewController;

let combinationIndex=0,combinationReviewMode=false;
let combinationChosen=new Set();
let combinationItems=[];
let combinationAttempts=0;
let combinationSolved=false;


// مخلوط کردن گزینه‌ها بدون دستکاری آرایه اصلی
function shuffleCombination(array){
  let result=[...array];

  for(let i=result.length-1;i>0;i--){
    let j=Math.floor(Math.random()*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }

  if(result.length>1&&result.every((item,i)=>item.id===array[i].id)){
    [result[0],result[1]]=[result[1],result[0]];
  }

  return result;
}


// شناسهٔ آزمایش از جایگاه نمایشش جداست؛ دادهٔ جدید را به انتهای combinationRounds اضافه کن.
const combinationStageOrder=[0,1,22,...Array.from({length:19},(_,i)=>i+2),21,...Array.from({length:9},(_,i)=>i+23),32,33];
function d.stageDisplayIndex(stageId){return combinationStageOrder.indexOf(stageId);}
function updateCombinationStageProgress(stageId){
 const index=d.stageDisplayIndex(stageId),lastIndex=combinationStageOrder.length-1;
 const progress=lastIndex>0&&index>=0?(index/lastIndex)*100:0;
 $('combinationProgressBar').style.width=progress+'%';
}
// نمایش فهرست آزمایش‌ها
function renderCombinationStages(){
  $('combinationStageList').innerHTML=combinationStageOrder.map((stageId,displayIndex)=>{
    const round=combinationRounds[stageId];
    let done=!!data.combinationCompleted[stageId];
    let unlocked=teacherMode||displayIndex===0||combinationStageOrder.slice(0,displayIndex).every(id=>!!data.combinationCompleted[id]);
    return `<button class="stage ${done?'done':''}" data-combination-stage="${stageId}" ${unlocked?'':'disabled'}>
      ${done?'🦪':unlocked?'🧪':'🔒'} آزمایش ${fa(displayIndex+1)}
    </button>`;
  }).join('');

  document.querySelectorAll('[data-combination-stage]:not(:disabled)').forEach(button=>{
    button.onclick=()=>startCombinationStage(Number(button.dataset.combinationStage));
  });
}


// شروع آزمایش
function startCombinationStage(i,review=false){
  $('combinationGame').querySelector('.subhead .title').textContent='🔬 آزمایشگاه ترکیب‌ها';
  $('backCombinationStages').textContent='فهرست مرحله‌ها';
  const displayIndex=d.stageDisplayIndex(i);
  let unlocked=displayIndex===0||(displayIndex>0&&combinationStageOrder.slice(0,displayIndex).every(id=>!!data.combinationCompleted[id]));

  if(!unlocked&&!review&&!d.isTeacher()){
    toast('برای باز شدن این آزمایش، اول آزمایش‌های قبلی را کامل کن.');
    return;
  }

  combinationIndex=i;combinationReviewMode=review;
  combinationChosen=new Set();
  combinationAttempts=0;
  combinationSolved=false;

  if(combinationRounds[i].mode){renderCombinationExtraStage(i);show('combinationGame');return;}
  if(combinationRounds[i].connect){startCombinationDaaStage(i);show('combinationGame');return;}

  combinationItems=shuffleCombination(
    combinationRounds[i].items.map((item,id)=>({
      id:id,
      word:item[0],
      emoji:item[1],
      correct:!!item[2]
    }))
  );

  renderCombinationGame();
  show('combinationGame');
}




let extraQuestionIndex=0,extraFound=new Set(),extraAnswered=false;
function renderCombinationExtraStage(i){
 $('combinationOptions').classList.add('combination-extra-options');
 const q=combinationRounds[i],displayIndex=d.stageDisplayIndex(i);
 $('combinationStudentLabel').textContent='دانشمند '+(data.name||'کوچولو')+' 🔬';
 $('combinationStageLabel').textContent='آزمایش '+fa(displayIndex+1);
 $('combinationRoundCount').textContent=fa(displayIndex+1)+' از '+fa(combinationStageOrder.length);
 $('combinationTarget').textContent=q.mode==='pictureQuiz'?'کلمه‌ای را که می‌بینی پیدا کن.':'بادکنک‌هایی که ترکیب «با» دارند را بترکان.';
  $('combinationTarget').previousElementSibling.style.display=q.mode==='balloons'?'none':'';
 $('combinationFeedback').textContent='';$('combinationFeedback').className='feedback';
 $('combinationCheck').classList.add('hidden');$('combinationNext').classList.add('hidden');
 extraQuestionIndex=q.questionIndex||0;extraFound=new Set();extraAnswered=false;
 if(q.mode==='pictureQuiz')renderCombinationPictureQuestion();else renderCombinationBalloons();
}
function renderCombinationPictureQuestion(){
 const q=combinationPictureQuestions[extraQuestionIndex];
 updateCombinationStageProgress(combinationIndex);
 $('combinationTarget').innerHTML='<strong style="font-size:clamp(30px,7vw,46px);color:#075b91">'+combinationPictureTargets[extraQuestionIndex]+'</strong>';
 $('combinationOptions').innerHTML='<div class="extra-combo-grid">'+q.options.map((o,j)=>'<button class="combination-option extra-picture-option" data-extra-answer="'+j+'"><span class="combo-emoji">'+o[1]+'</span><span class="combo-word">'+o[0]+'</span></button>').join('')+'</div>';
 document.querySelectorAll('[data-extra-answer]').forEach(btn=>btn.onclick=()=>{
  if(extraAnswered)return;const opt=q.options[Number(btn.dataset.extraAnswer)];
  if(opt[2]){extraAnswered=true;btn.classList.add('correct');progressRepository.recordAttempt(data);progressRepository.recordCorrect(data);save();
   $('combinationFeedback').textContent='آفرین! درست پیدا کردی. 🌟';$('combinationFeedback').className='feedback good';
   setTimeout(completeCombinationExtraStage,650);
  }else{btn.classList.add('wrong');markPearlFailure('combination_'+combinationIndex);progressRepository.recordAttempt(data);progressRepository.recordWrong(data);if(combinationReviewMode||combinationAttempts===0)recordReviewMistake('combination_'+combinationIndex);combinationAttempts++;save();$('combinationFeedback').textContent='این تصویر با کلمه یکی نیست؛ دوباره تلاش کن.';$('combinationFeedback').className='feedback soft';setTimeout(()=>btn.classList.remove('wrong'),650);}
 });
}
function renderCombinationBalloons(){
 $('combinationOptions').innerHTML='<div class="extra-balloon-grid">'+combinationBalloonWords.map((w,i)=>'<button class="extra-balloon" data-balloon="'+i+'"><span>'+w[1]+'</span><b>'+w[0]+'</b></button>').join('')+'</div>';
 document.querySelectorAll('[data-balloon]').forEach(btn=>btn.onclick=()=>{
  const idx=Number(btn.dataset.balloon),w=combinationBalloonWords[idx];if(extraFound.has(idx)||btn.disabled)return;progressRepository.recordAttempt(data);
  if(w[3]){extraFound.add(idx);btn.classList.add('correct');btn.disabled=true;progressRepository.recordCorrect(data);playIslandEffect('success');$('combinationFeedback').textContent='آفرین! «'+w[0]+'» ← '+w[2];$('combinationFeedback').className='feedback good';setTimeout(()=>btn.remove(),180);if(extraFound.size===5)setTimeout(completeCombinationExtraStage,700);}
  else{btn.classList.add('wrong');markPearlFailure('combination_'+combinationIndex);progressRepository.recordWrong(data);if(combinationReviewMode||combinationAttempts===0)recordReviewMistake('combination_'+combinationIndex);combinationAttempts++;$('combinationFeedback').textContent='این واژه با «با» شروع نمی‌شود. دوباره دقت کن.';$('combinationFeedback').className='feedback soft';setTimeout(()=>btn.classList.remove('wrong'),600);}
  save();
 });
}
function completeCombinationExtraStage(){
 if(combinationReviewMode)resolveReviewMistake('combination_'+combinationIndex);
 else{const wasCompleted=!!data.combinationCompleted[combinationIndex];if(!wasCompleted&&combinationAttempts===0)data.combinationScore++;awardStagePearl('combination_'+combinationIndex,data.combinationAwarded,combinationIndex);data.combinationCompleted[combinationIndex]=true;}
 combinationSolved=true;save();rainReward();
 $('combinationFeedback').textContent='';$('combinationFeedback').className='feedback';$('combinationNext').classList.remove('hidden');
}
// نمایش بازی

// اجرای مراحل وصل‌کردنی منتقل‌شده از جزیره دانایی
function startCombinationDaaStage(stageIndex){
 $('combinationOptions').classList.remove('combination-extra-options');
 const q=combinationRounds[stageIndex],total=q.items.filter(x=>x[2]).length,displayIndex=d.stageDisplayIndex(stageIndex);
 let selected=0,isDragging=false,activeItem=null,currentLine=null,completing=false;
 const game=$('combinationGame'),board=document.createElement('div');
 game.classList.add('connect-mode');
 $('combinationStudentLabel').textContent='دانشمند '+(data.name||'کوچولو')+' 🔬';
 $('combinationStageLabel').textContent='آزمایش '+fa(displayIndex+1);
 $('combinationRoundCount').textContent=fa(displayIndex+1)+' از '+fa(combinationStageOrder.length);
 updateCombinationStageProgress(stageIndex);
 $('combinationTarget').textContent=q.t;
 game.querySelector('.combination-target').style.display='none';
 $('combinationFeedback').textContent='هر کلمه‌ای را که ترکیبِ وسط را دارد، به آن وصل کن.';
 $('combinationFeedback').className='feedback';
 $('combinationCheck').classList.add('hidden');
 $('combinationNext').classList.add('hidden');
 board.className='daa-match-board';
 board.innerHTML='<svg class="daa-lines" aria-hidden="true"><defs><filter id="comboDaaGlow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs></svg><div class="daa-center-target">'+esc(q.t)+'</div><div class="daa-match-items"></div>';
 $('combinationOptions').replaceChildren(board);
 const lines=board.querySelector('.daa-lines'),target=board.querySelector('.daa-center-target'),itemsBox=board.querySelector('.daa-match-items');
 const birdSvg='<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="55" rx="25" ry="30" fill="#1a1a1a"/><ellipse cx="45" cy="50" rx="8" ry="12" fill="#fff"/><ellipse cx="55" cy="60" rx="6" ry="10" fill="#fff"/><circle cx="50" cy="30" r="18" fill="#1a1a1a"/><path d="M40 20 Q45 10 50 15 Q55 10 60 20" fill="#e74c3c"/><ellipse cx="50" cy="18" rx="12" ry="6" fill="#e74c3c"/><circle cx="45" cy="28" r="4" fill="#fff"/><circle cx="45" cy="28" r="2.5" fill="#000"/><path d="M55 30 L75 28 L75 32 Z" fill="#f39c12"/><line x1="45" y1="80" x2="45" y2="90" stroke="#7f8c8d" stroke-width="2"/><line x1="55" y1="80" x2="55" y2="90" stroke="#7f8c8d" stroke-width="2"/><path d="M45 90 L42 93 M45 90 L45 93 M45 90 L48 93 M55 90 L52 93 M55 90 L55 93 M55 90 L58 93" stroke="#7f8c8d" stroke-width="1.5"/></svg>';
 const shuffled=shuffleCombination(q.items.map((x,index)=>({word:x[0],emoji:x[1],correct:!!x[2],id:index})));
 const placed=[],rotationOffset=Math.random()*360,radiusFactor=.38;
 shuffled.forEach((item,index)=>{
  const el=document.createElement('div');el.className='daa-match-item';el.dataset.correct=String(item.correct);el.dataset.word=item.word;
  el.innerHTML=(item.word==='دارکوب'?birdSvg:'<span class="daa-item-emoji">'+item.emoji+'</span>')+'<span class="daa-item-word">'+esc(item.word)+'</span>';
  el.dataset.angle=String((index*(360/shuffled.length)-90+rotationOffset)*(Math.PI/180));
  itemsBox.append(el);placed.push(el);
 });
 function positionItems(){
  const rect=board.getBoundingClientRect(),radius=Math.min(rect.width,rect.height)*radiusFactor,cx=rect.width/2,cy=rect.height/2;
  placed.forEach(el=>{const a=Number(el.dataset.angle);el.style.left=(cx+radius*Math.cos(a)-el.offsetWidth/2)+'px';el.style.top=(cy+radius*Math.sin(a)-el.offsetHeight/2)+'px';});
  lines.setAttribute('viewBox','0 0 '+rect.width+' '+rect.height);lines.setAttribute('width',rect.width);lines.setAttribute('height',rect.height);
 }
 positionItems();
 const resizeObserver=new ResizeObserver(positionItems);resizeObserver.observe(board);
 function makeLine(item){
  const br=board.getBoundingClientRect(),ir=item.getBoundingClientRect(),line=document.createElementNS('http://www.w3.org/2000/svg','line');
  line.setAttribute('x1',ir.left+ir.width/2-br.left);line.setAttribute('y1',ir.top+ir.height/2-br.top);line.setAttribute('x2',ir.left+ir.width/2-br.left);line.setAttribute('y2',ir.top+ir.height/2-br.top);
  line.setAttribute('stroke','rgba(255,255,255,.9)');line.setAttribute('stroke-width','5');line.setAttribute('stroke-linecap','round');line.setAttribute('stroke-dasharray','9 8');lines.append(line);return line;
 }
 function pointerPos(e){const r=board.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
 function onMove(e){if(!isDragging||!currentLine)return;const p=pointerPos(e);currentLine.setAttribute('x2',p.x);currentLine.setAttribute('y2',p.y);}
 function onUp(e){
  if(!isDragging)return;isDragging=false;document.removeEventListener('pointermove',onMove);document.removeEventListener('pointerup',onUp);activeItem.classList.remove('dragging');
  const p=pointerPos(e),tr=target.getBoundingClientRect(),br=board.getBoundingClientRect(),tx=tr.left+tr.width/2-br.left,ty=tr.top+tr.height/2-br.top;
  if(Math.hypot(p.x-tx,p.y-ty)<Math.max(58,tr.width*.58)){
   if(activeItem.dataset.correct==='true'){
    currentLine.setAttribute('x2',tx);currentLine.setAttribute('y2',ty);currentLine.setAttribute('stroke','#42e6a4');currentLine.setAttribute('stroke-width','7');currentLine.setAttribute('stroke-dasharray','none');currentLine.setAttribute('filter','url(#comboDaaGlow)');
    activeItem.classList.add('connected');activeItem.style.pointerEvents='none';selected++;progressRepository.recordAttempt(data);progressRepository.recordCorrect(data);save();
    $('combinationFeedback').textContent='آفرین! درست وصل کردی.';$('combinationFeedback').className='feedback good';
    if(selected===total){
     completing=true;resizeObserver.disconnect();combinationSolved=true;
     if(combinationReviewMode){resolveReviewMistake('combination_'+combinationIndex);}
     else{const wasCompleted=!!data.combinationCompleted[combinationIndex];if(!wasCompleted&&combinationAttempts===0)data.combinationScore++;awardStagePearl('combination_'+combinationIndex,data.combinationAwarded,combinationIndex);data.combinationCompleted[combinationIndex]=true;}
     save();rainReward();
     $('combinationFeedback').textContent='';$('combinationFeedback').className='feedback';
     $('combinationNext').classList.remove('hidden');
    }
   }else{
    markPearlFailure('combination_'+combinationIndex);combinationAttempts++;progressRepository.recordAttempt(data);progressRepository.recordWrong(data);recordReviewMistake('combination_'+combinationIndex);save();
    const failedLine=currentLine;failedLine.style.transition='opacity .35s';failedLine.style.opacity='0';setTimeout(()=>failedLine.remove(),380);
    $('combinationFeedback').textContent='این کلمه ترکیبِ وسط را ندارد؛ دوباره با دقت امتحان کن.';$('combinationFeedback').className='feedback soft';
   }
  }else{const cancelledLine=currentLine;cancelledLine.style.transition='opacity .25s';cancelledLine.style.opacity='0';setTimeout(()=>cancelledLine.remove(),280);}
  activeItem=null;currentLine=null;
 }
 placed.forEach(el=>el.addEventListener('pointerdown',e=>{
  if(completing||el.classList.contains('connected'))return;e.preventDefault();isDragging=true;activeItem=el;el.classList.add('dragging');currentLine=makeLine(el);document.addEventListener('pointermove',onMove);document.addEventListener('pointerup',onUp);
 }));
}

function renderCombinationGame(){
  $('combinationOptions').classList.remove('combination-extra-options');
  $('combinationGame').classList.remove('connect-mode');
  $('combinationGame').querySelector('.combination-target').style.display='';
  const round=combinationRounds[combinationIndex];

  $('combinationStudentLabel').textContent=
    'دانشمند '+(data.name||'کوچولو')+' 🔬';

  const displayIndex=d.stageDisplayIndex(combinationIndex);
  $('combinationStageLabel').textContent=
    'آزمایش '+fa(displayIndex+1);

  $('combinationRoundCount').textContent=
    fa(displayIndex+1)+' از '+fa(combinationStageOrder.length);

  updateCombinationStageProgress(combinationIndex);

  $('combinationTarget').textContent=round.t;

  $('combinationFeedback').textContent='';
  $('combinationFeedback').className='feedback';

  $('combinationCheck').classList.remove('hidden');
  $('combinationNext').classList.add('hidden');

  $('combinationOptions').innerHTML=combinationItems.map(item=>`
    <button class="combination-option" data-combination-option="${item.id}">
      <span class="combo-emoji">${item.emoji}</span>
      <span class="combo-word">${esc(item.word)}</span>
    </button>
  `).join('');

  document.querySelectorAll('[data-combination-option]').forEach(button=>{

    button.onclick=()=>{

      if(combinationSolved)return;

      let id=Number(button.dataset.combinationOption);

      if(combinationChosen.has(id)){
        combinationChosen.delete(id);
      }else{
        combinationChosen.add(id);
      }

      document.querySelectorAll('[data-combination-option]').forEach(el=>{
        el.classList.remove('correct','wrong');
        el.classList.toggle(
          'selected',
          combinationChosen.has(Number(el.dataset.combinationOption))
        );
      });

      $('combinationFeedback').textContent='';
      $('combinationFeedback').className='feedback';
    };

  });
}


// بررسی پاسخ
function checkCombination(){

  if(combinationSolved)return;

  const round=combinationRounds[combinationIndex];

  const correctIds=new Set(
    round.items.map((item,i)=>item[2]?i:null).filter(id=>id!==null)
  );

  progressRepository.recordAttempt(data);

  let isCorrect=
    combinationChosen.size===correctIds.size&&
    [...correctIds].every(id=>combinationChosen.has(id));

  if(!isCorrect){

    markPearlFailure('combination_'+combinationIndex);
    if(combinationChosen.size)recordReviewMistake('combination_'+combinationIndex);
    combinationAttempts++;
    progressRepository.recordWrong(data);

    document.querySelectorAll('[data-combination-option]').forEach(button=>{

      const id=Number(button.dataset.combinationOption);

      // فقط انتخاب‌های اشتباه خود دانش‌آموز مشخص می‌شوند؛ پاسخ درست افشا نمی‌شود.
      if(combinationChosen.has(id)){
        const item=combinationItems.find(x=>x.id===id);
        if(item && !item.correct)button.classList.add('wrong');
      }

    });

    $('combinationFeedback').textContent=combinationChosen.size===0
      ?'هنوز گزینه‌ای انتخاب نکردی. دوباره تلاش کن.'
      :'هنوز درست نشده! دوباره به ترکیب نگاه کن.';

    $('combinationFeedback').className='feedback soft';

    save();
    return;
  }


  // پاسخ صحیح
  combinationSolved=true;
  playIslandEffect('success');

  progressRepository.recordCorrect(data);

  if(combinationReviewMode){resolveReviewMistake('combination_'+combinationIndex);}
  else{let wasCompleted=!!data.combinationCompleted[combinationIndex];if(!wasCompleted&&combinationAttempts===0)data.combinationScore++;awardStagePearl('combination_'+combinationIndex,data.combinationAwarded,combinationIndex);data.combinationCompleted[combinationIndex]=true;}

  save();

  $('combinationFeedback').textContent='';
  $('combinationFeedback').className='feedback';

  document.querySelectorAll('[data-combination-option]').forEach(button=>{

    let id=Number(button.dataset.combinationOption);
    let item=combinationItems.find(x=>x.id===id);

    button.classList.remove('selected');

    if(item.correct){
      button.classList.add('correct');
    }

    button.disabled=true;
  });

  rainReward();

  $('combinationCheck').classList.add('hidden');
  $('combinationNext').classList.remove('hidden');
}


// آزمایش بعدی
function nextCombinationStage(){
  if(d.getRandomReviewMode()&&d.getBonusReviewActive()){advanceRandomReview();return;}
  
  if(combinationReviewMode){renderReview();show('review');return;}
  const displayIndex=d.stageDisplayIndex(combinationIndex);
  if(displayIndex>=0&&displayIndex<combinationStageOrder.length-1){
    startCombinationStage(combinationStageOrder[displayIndex+1]);

  }else{

    renderCombinationStages();
    show('combinationStages');

    toast('همه‌ی آزمایش‌ها را با موفقیت انجام دادی! 🏆');
  }
}


// دکمه‌ها
$('combinationCheck').onclick=checkCombination;

$('combinationNext').onclick=nextCombinationStage;

$('backCombinationStages').onclick=()=>{if(d.getRandomReviewMode()){d.setRandomReviewMode(false);d.setBonusReviewActive(false);reviewController.cancelRandom();document.body.classList.remove('random-review-active');renderReview();show('review');}else if(combinationReviewMode){renderReview();show('review');}else{renderCombinationStages();show('combinationStages');}};
      // ===============================

function prepareBonusReview(){combinationReviewMode=true;combinationSolved=false;combinationAttempts=0;}
$('combinationCheck').onclick=checkCombination;
$('combinationNext').onclick=nextCombinationStage;
$('backCombinationStages').onclick=()=>{if(d.getRandomReviewMode()){d.setRandomReviewMode(false);d.setBonusReviewActive(false);reviewController.cancelRandom();document.body.classList.remove('random-review-active');renderReview();show('review');}else if(combinationReviewMode){renderReview();show('review');}else{renderCombinationStages();show('combinationStages');}};
return Object.freeze({
 renderStages:renderCombinationStages,startStage:startCombinationStage,
 check:checkCombination,next:nextCombinationStage,prepareBonusReview,
 stageIndex:()=>combinationIndex,isReviewMode:()=>combinationReviewMode,
 isSolved:()=>combinationSolved,attempts:()=>combinationAttempts,
 stageOrder:()=>combinationStageOrder.slice()
});
}
g.DPCombination=Object.freeze({create});
})(window);
