(function(root){'use strict';
function create(config){
 const {buildQuestions,$,document,esc,isLocked,onCorrect,onProgressUpdate,save,finishStage,onWrong,setTimeoutFn=setTimeout}=config;
 if(typeof buildQuestions!=='function')throw new TypeError('buildQuestions must be a function');
 let questions=null;
 function start(questionIndex){
  if(!questions)questions=buildQuestions();
  const q=questions[questionIndex];if(!q)return false;
  const isA=q.type==='first';
  $('knowledgePrompt').innerHTML=isA?'کدام کلمه <strong class="alef-a">آ</strong> اول دارد؟':'کدام کلمه <strong class="alef-e">ا</strong> غیرِ اول دارد؟';
  $('knowledgePlayArea').innerHTML='<div class="alef-quiz"><div class="alef-quiz-options" id="knowledgeAlefOptions"></div></div>';
  const options=$('knowledgeAlefOptions');
  q.options.forEach(option=>{
   const b=document.createElement('button');b.type='button';b.className='alef-quiz-option';b.innerHTML='<span class="alef-quiz-emoji">'+option[1]+'</span><span>'+esc(option[0])+'</span>';
   b.onclick=()=>{
    if(isLocked()||b.disabled)return;
    if(option===q.right){
     b.classList.add('correct');options.querySelectorAll('button').forEach(x=>x.disabled=true);
     const word=b.querySelector('span:last-child');
     if(q.type==='first')word.innerHTML='<b class="alef-a">'+esc(option[0][0])+'</b>'+esc(option[0].slice(1));
     else word.innerHTML=esc(option[0]).replace(/ا/g,'<b class="alef-e">ا</b>');
     onCorrect();onProgressUpdate(1,1);save();
     $('knowledgeFeedback').textContent='آفرین!';$('knowledgeFeedback').className='feedback good';finishStage();
    }else{
     onWrong();b.classList.add('wrong');$('knowledgeFeedback').textContent='نه، دوباره با دقت نگاه کن.';$('knowledgeFeedback').className='feedback soft';
     setTimeoutFn(()=>b.classList.remove('wrong'),450);
    }
   };options.append(b);
  });
  return true;
 }
 return Object.freeze({start});
}
const api=Object.freeze({create});root.DaryaKnowledgeAlefSingle=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
