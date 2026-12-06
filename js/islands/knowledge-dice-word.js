(function(root){'use strict';
function create(config){
 const {$,words,getWordIndex,isLocked,onCorrect,onProgressUpdate,save,finishStage,onWrong,esc,setIntervalFn,setTimeoutFn,clearIntervalFn}=config;
 function start(wordIndex){
  const item=words[getWordIndex(wordIndex)??wordIndex];if(!item)return null;
  $('knowledgePrompt').textContent='این واژه نشانه «تـ» یا «ت» دارد؟';
  $('knowledgePlayArea').innerHTML='<div class="knowledge-dice" id="knowledgeDice">🎲</div><div class="knowledge-word" id="knowledgeWord">؟</div><div><button class="knowledge-answer" id="knowledgeYes" disabled>✅ دارد</button><button class="knowledge-answer" id="knowledgeNo" disabled>❌ ندارد</button></div>';
  let ticks=0;const faces=['⚀','⚁','⚂','⚃','⚄','⚅'],dice=$('knowledgeDice');
  const spinTimer=setIntervalFn(()=>{dice.textContent=faces[ticks++%6];},90);
  const revealTimer=setTimeoutFn(()=>{clearIntervalFn(spinTimer);dice.textContent='🎲';$('knowledgeWord').textContent=item.word;$('knowledgeYes').disabled=$('knowledgeNo').disabled=false;},1000);
  function answer(choice){
   if(isLocked()||$('knowledgeYes').disabled)return;
   if(choice===item.has){onCorrect();onProgressUpdate(1,1);if(item.has)$('knowledgeWord').innerHTML=esc(item.word).replace(/ت/g,'<b style="color:#e33">ت</b>');$('knowledgeYes').disabled=$('knowledgeNo').disabled=true;save();finishStage();}
   else{onWrong();$('knowledgeFeedback').textContent='یک بار دیگر فکر کن؛ آیا واقعاً نشانهٔ «ت» دارد؟';$('knowledgeFeedback').className='feedback soft';}
  }
  $('knowledgeYes').onclick=()=>answer(true);$('knowledgeNo').onclick=()=>answer(false);
  return {spinTimer,revealTimer};
 }
 return Object.freeze({start});
}
const api=Object.freeze({create});root.DaryaKnowledgeDiceWord=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
