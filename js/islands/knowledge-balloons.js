(function(root){'use strict';
function create(config){
 const {$,document,shuffle,fa,isLocked,onCorrect,onProgressUpdate,save,finishStage,onWrong}=config;
 const random=config.random||Math.random;
 function start(){
  $('knowledgePrompt').textContent='فقط توپ‌هایی را انتخاب کن که نشانه «تـ» یا «ت» دارند.';
  $('knowledgePlayArea').innerHTML='<p class="notice" id="knowledgeCount">توپ درست: ۰ از ۱۵</p><div class="knowledge-field" id="knowledgeField"></div>';
  const field=$('knowledgeField');let found=0;
  function spawn(){
   if(isLocked()||found>=15)return;
   const correct=random()<.43,sym=correct?shuffle(['تـ','ت'])[0]:shuffle(['بـ','ب','ثـ','ث','یـ','نـ','پـ','پ'])[0];
   const button=document.createElement('button');button.className='knowledge-ball';button.textContent=sym;
   button.style.left=Math.max(2,random()*(field.clientWidth-75))+'px';
   button.style.background='hsl('+random()*360+' 82% 54%)';field.append(button);
   const animation=button.animate([{transform:'translateY(-90px)'},{transform:'translateY('+(field.clientHeight+90)+'px)'}],{duration:5100+random()*1900,easing:'linear',fill:'forwards'});
   animation.onfinish=()=>button.remove();
   button.onclick=()=>{
    if(isLocked()||button.dataset.used)return;
    button.dataset.used='1';
    if(correct){
     animation.pause();button.remove();onCorrect();found++;
     $('knowledgeCount').textContent='توپ درست: '+fa(found)+' از ۱۵';
     onProgressUpdate(found,15);save();if(found===15)finishStage();
    }else{
     onWrong();button.remove();
     $('knowledgeFeedback').textContent='این توپ نشانهٔ مورد نظر را ندارد؛ با دقت ادامه بده.';
     $('knowledgeFeedback').className='feedback soft';
    }
   };
  }
  spawn();
  return (config.setInterval||setInterval)(spawn,720);
 }
 return Object.freeze({start});
}
const api=Object.freeze({create});
root.DaryaKnowledgeBalloons=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
