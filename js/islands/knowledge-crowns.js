(function(root){'use strict';
function create(config){
 const {$,document,groups,shuffle,isLocked,onCorrect,onProgressUpdate,save,finishStage,onWrong}=config;
 function start(groupIndex){
  const item=groups[groupIndex];if(!item)return false;
  $('knowledgePrompt').textContent='ترکیب «'+item.target+'» را پیدا کن.';
  $('knowledgePlayArea').innerHTML='<div class="knowledge-choice-grid" id="knowledgeChoices"></div>';
  shuffle(item.targets).forEach((word,index)=>{
   const button=document.createElement('button');
   button.className='knowledge-choice '+(item.kind==='crown'?'crown':'ball');
   button.textContent=word;button.style.filter='hue-rotate('+(index*43)+'deg)';
   button.onclick=()=>{
    if(isLocked()||button.disabled)return;
    if(word===item.target){
     button.disabled=true;onCorrect();onProgressUpdate(1,1);save();finishStage();
    }else{
     onWrong();$('knowledgeFeedback').textContent='این گزینه درست نیست؛ دوباره دقت کن.';
     $('knowledgeFeedback').className='feedback soft';
    }
   };
   $('knowledgeChoices').append(button);
  });
  return true;
 }
 return Object.freeze({start});
}
const api=Object.freeze({create});root.DaryaKnowledgeCrowns=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
