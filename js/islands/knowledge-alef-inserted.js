(function(root){'use strict';
function create(config){
 const {getQuestion,knowledgeAlefSvgArt,knowledgeAlefImages,$,esc,toast,onWrong,onCorrect,save,finishStage}=config;
 const knowledgeWrong=onWrong,knowledgeCorrect=onCorrect,knowledgeFinishStage=finishStage;
 if(typeof getQuestion!=='function')throw new TypeError('getQuestion must be a function');
 let knowledgeAlefQuestion=null,knowledgeAlefPlaced=[],knowledgeAlefSelected=null,knowledgeAlefMistakes=0,knowledgeAlefLocked=false;
 function checkKnowledgeAlefLetterStage(){
 if(knowledgeAlefLocked||knowledgeAlefPlaced.some(x=>!x))return;
 const q=knowledgeAlefQuestion,slots=[...$('knowledgePlayArea').querySelectorAll('[data-alef-slot]')];
 const wrong=slots.map((b,i)=>knowledgeAlefPlaced[i]!==q.answers[i]?i:-1).filter(i=>i>=0);
 if(wrong.length){
  knowledgeAlefMistakes++;knowledgeWrong();
  wrong.forEach(i=>slots[i].classList.add('wrong'));
  return;
 }
 knowledgeAlefLocked=true;knowledgeCorrect();save();knowledgeFinishStage();
 $('knowledgePlayArea').querySelectorAll('button').forEach(el=>el.disabled=true);
}
 function start(questionIndex){
 const q=getQuestion(questionIndex);
 if(!q){toast('محتوای این مرحله پیدا نشد.');return;}
 knowledgeAlefQuestion=q;knowledgeAlefPlaced=Array(q.answers.length).fill('');knowledgeAlefSelected=null;knowledgeAlefMistakes=0;knowledgeAlefLocked=false;
 $('knowledgePrompt').textContent='';
 const art=q.art.find(key=>knowledgeAlefSvgArt[key]||knowledgeAlefImages[key])||q.art[0];
 const picture=knowledgeAlefSvgArt[art]?knowledgeAlefSvgArt[art]:'<img src="'+knowledgeAlefImages[art]+'" alt="'+esc(q.name)+'">';
 const parts=q.parts.map((part,i)=>{
  let out=part?'<span class="knowledge-alef-fixed">'+esc(part)+'</span>':'';
  if(i<q.answers.length)out+='<button type="button" class="knowledge-choice knowledge-alef-slot" data-alef-slot="'+i+'" aria-label="جای نشانه '+(i+1)+'">؟</button>';
  return out;
 }).join('');
 $('knowledgePlayArea').innerHTML='<div class="knowledge-alef-lab"><div class="knowledge-alef-art">'+picture+'</div><div class="knowledge-alef-word" dir="rtl">'+parts+'</div><div class="knowledge-alef-crystals" aria-label="نشانه‌ها"><button type="button" class="knowledge-choice knowledge-alef-crystal" data-alef-choice="آ">آ</button><button type="button" class="knowledge-choice knowledge-alef-crystal" data-alef-choice="ا">ا</button></div></div>';
 const root=$('knowledgePlayArea');
 const choices=[...root.querySelectorAll('[data-alef-choice]')];
 const slots=[...root.querySelectorAll('[data-alef-slot]')];
 const place=(n,value)=>{
  if(knowledgeAlefLocked||!value||knowledgeAlefPlaced[n])return;
  knowledgeAlefPlaced[n]=value;slots[n].textContent=value;slots[n].classList.add('filled');slots[n].classList.remove('wrong');
  if(knowledgeAlefPlaced.every(Boolean))checkKnowledgeAlefLetterStage();
 };
 choices.forEach(btn=>{
  btn.addEventListener('click',()=>{
   if(knowledgeAlefLocked)return;
   knowledgeAlefSelected=btn.dataset.alefChoice;
   choices.forEach(x=>x.classList.toggle('selected',x===btn));
  });
  let pointerStart=null,dragGhost=null,moved=false;
  btn.addEventListener('pointerdown',e=>{
   if(knowledgeAlefLocked)return;
   pointerStart={x:e.clientX,y:e.clientY,id:e.pointerId};
   moved=false;
   const move=ev=>{
    if(!pointerStart||ev.pointerId!==pointerStart.id)return;
    const dx=ev.clientX-pointerStart.x,dy=ev.clientY-pointerStart.y;
    if(!moved&&Math.hypot(dx,dy)<7)return;
    if(!moved){
     moved=true;dragGhost=btn.cloneNode(true);
     dragGhost.classList.add('knowledge-alef-drag-ghost');
     document.body.appendChild(dragGhost);
     btn.classList.add('dragging');
    }
    ev.preventDefault();
    dragGhost.style.left=ev.clientX+'px';dragGhost.style.top=ev.clientY+'px';
   };
   const up=ev=>{
    if(!pointerStart||ev.pointerId!==pointerStart.id)return;
    document.removeEventListener('pointermove',move);
    document.removeEventListener('pointerup',up);
    document.removeEventListener('pointercancel',up);
    if(moved){
     const target=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-alef-slot]');
     if(target&&root.contains(target))place(Number(target.dataset.alefSlot),btn.dataset.alefChoice);
     btn.classList.remove('dragging');
     dragGhost?.remove();dragGhost=null;
     btn.dataset.dragged='1';
     setTimeout(()=>delete btn.dataset.dragged,0);
    }
    pointerStart=null;
   };
   document.addEventListener('pointermove',move,{passive:false});
   document.addEventListener('pointerup',up);
   document.addEventListener('pointercancel',up);
  });
  btn.addEventListener('click',e=>{
   if(btn.dataset.dragged){e.preventDefault();return;}
   if(knowledgeAlefLocked)return;
   knowledgeAlefSelected=btn.dataset.alefChoice;
   choices.forEach(x=>x.classList.toggle('selected',x===btn));
  });
 });
 slots.forEach(slot=>{
  slot.addEventListener('dragover',e=>{if(!knowledgeAlefLocked){e.preventDefault();e.dataTransfer.dropEffect='copy';}});
  slot.addEventListener('drop',e=>{
   e.preventDefault();place(Number(slot.dataset.alefSlot),e.dataTransfer.getData('text/plain'));
  });
  slot.addEventListener('click',()=>{
   if(knowledgeAlefLocked)return;
   const n=Number(slot.dataset.alefSlot);
   if(knowledgeAlefPlaced[n]){
    knowledgeAlefPlaced[n]='';slot.textContent='؟';slot.classList.remove('filled','wrong');
   }else if(knowledgeAlefSelected){
    place(n,knowledgeAlefSelected);
   }
  });
 });
}
 return Object.freeze({start});
}
const api=Object.freeze({create});root.DaryaKnowledgeAlefInserted=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
