(function(root){'use strict';
function create(config){
 const {questions,$,document,isLocked,onCorrect,onProgressUpdate,save,finishStage,onWrong}=config;
 function start(questionIndex){
  const q=questions[questionIndex];
  if(!q||!Array.isArray(q.options)||!Number.isInteger(q.correct)||q.correct<0||q.correct>=q.options.length){
   if(config.toast)config.toast('محتوای این مرحله پیدا نشد.');
   return;
  }
  const choices=q.options.map((word,index)=>({word,correct:index===q.correct}));
  for(let i=choices.length-1;i>0;i--){
   const j=Math.floor((config.random||Math.random)()*(i+1));
   [choices[i],choices[j]]=[choices[j],choices[i]];
  }
  $('knowledgePrompt').textContent='واژه‌ی متفاوت را پیدا کن.';
  $('knowledgePlayArea').innerHTML='<div class="knowledge-choice-grid" id="knowledgeDifferenceChoices" style="grid-template-columns:repeat(2,minmax(0,1fr));max-width:520px"></div>';
  const grid=$('knowledgeDifferenceChoices');
  choices.forEach(choice=>{
   const button=document.createElement('button');
   button.type='button';button.className='knowledge-choice';button.textContent=choice.word;
   button.style.cssText='min-height:112px;border-radius:48% 48% 44% 44%;background:radial-gradient(circle at 30% 25%,#ffb3d9,#ff6b9d 65%,#d63384);font-size:clamp(20px,4vw,27px);padding:10px 5px;text-shadow:0 2px 3px #8b2455;';
   button.onclick=()=>{
    if(isLocked()||button.disabled)return;
    if(choice.correct){
     button.classList.add('correct');button.disabled=true;
     grid.querySelectorAll('button').forEach(item=>item.disabled=true);
     onCorrect();onProgressUpdate(1,1);save();finishStage();
    }else{
     onWrong();button.classList.add('wrong');
     $('knowledgeFeedback').textContent='این کلمه متفاوت نیست؛ دوباره دقت کن.';
     $('knowledgeFeedback').className='feedback soft';
     setTimeout(()=>button.classList.remove('wrong'),500);
    }
   };
   grid.append(button);
  });
 }
 return Object.freeze({start});
}
const api=Object.freeze({create});
root.DaryaKnowledgeDifference=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
