(function(g){'use strict';
const DEFAULT_RULES=Object.freeze({knowledge:null,combinations:{key:'knowledgeCompleted',label:'جزیره دانایی'},active:{key:'combinationCompleted',label:'جزیره ترکیب‌ها'},sentences:{key:'completed',label:'جزیره واژه‌سازی'},soon:{key:'sentenceCompleted',label:'جزیره جمله‌سازی'}});
function create(d){
 const rules=d.rules||DEFAULT_RULES,renderers=d.renderers||{};
 function completedStages(key){const p=d.getProgress(key);return p&&typeof p==='object'?Object.values(p).filter(Boolean).length:0;}
 function isUnlocked(island){const rule=rules[island];return !!d.isTeacher()||!rule||!rule.key||completedStages(rule.key)>=10;}
 function open(island){
  const render=renderers[island];
  if(typeof render!=='function'){d.toast('بخش این جزیره بارگذاری نشده؛ صفحه را یک‌بار تازه‌سازی کن.');console.error('[DPIslands] Missing renderer:',island);return false;}
  try{d.playAudio?.(island);render();return true;}
  catch(error){console.error('[DPIslands] Island render failed:',island,error);d.toast('در بازکردن جزیره خطایی رخ داد. جزئیات در گزارش خطا ثبت شد.');return false;}
 }
 function bind(elements){
  const buttons=Array.from(elements||[]);
  buttons.forEach(button=>{button.type='button';button.style.pointerEvents='auto';button.style.touchAction='manipulation';});
  const doc=buttons[0]?.ownerDocument||g.document;
  if(!doc||doc.__dpIslandNavigationBound)return;
  doc.__dpIslandNavigationBound=true;
  // Capture the click before map gestures or other handlers can consume it.
  doc.addEventListener('click',event=>{
   const button=event.target?.closest?.('[data-island]');
   if(!button)return;
   event.preventDefault();
   event.stopPropagation();
   open(button.dataset.island);
  },true);
 }
 return Object.freeze({bind,open,isUnlocked,completedStages,rules});
}
g.DPIslands=Object.freeze({create,DEFAULT_RULES});
})(window);
