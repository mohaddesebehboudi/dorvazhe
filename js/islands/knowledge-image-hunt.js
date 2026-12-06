(function(root){'use strict';
const knowledgeImageHuntQuestions=[
 {letter:'ب',word:'اسب',options:['اسب','کیف','کفش','مو']},
 {letter:'آ',word:'آب',options:['آب','سیب','میز','گل']},
 {letter:'بـ',word:'بابا',options:['بابا','مادر','ماه','سیب']},
 {letter:'ا',word:'نان',options:['نان','توپ','سیب','زنبور']},
 {letter:'بـ',word:'بادبادک',options:['بادبادک','درخت','خانه','شیر']},
 {letter:'آ',word:'آتش',options:['آتش','خرگوش','مداد','کفش']},
 {letter:'بـ',word:'برف',options:['برف','گل','چتر','ماهی']},
 {letter:'ا',word:'انار',options:['انار','سیب','کیف','دوچرخه']},
 {letter:'ب',word:'کتاب',options:['کتاب','مداد','عروسک','شیر']},
 {letter:'آ',word:'آلبالو',options:['آلبالو','بستنی','بادکنک','در']}
];
const knowledgeImageHuntArt={
 'اسب':'🐴','کیف':'🎒','کفش':'👟','مو':'💇🏻‍♀️','آب':'💧','سیب':'🍎','میز':'🪑','گل':'🌸',
 'بابا':'👨🏻','مادر':'👩🏻','ماه':'🌙','نان':'🥖','توپ':'🏀','زنبور':'🐝','بادبادک':'🪁',
 'درخت':'🌳','خانه':'🏠','شیر':'🦁','آتش':'🔥','خرگوش':'🐰','مداد':'✏️','برف':'❄️',
 'چتر':'☂️','ماهی':'🐠','انار':'🍎','دوچرخه':'🚲','کتاب':'📘','عروسک':'🧸',
 'بستنی':'🍦','بادکنک':'🎈','در':'🚪','آلبالو':'🍒'
};
function create(config){
 const {$,document,shuffle,esc,isLocked,onCorrect,onProgressUpdate,save,finishStage,onWrong,toast}=config;
 function start(n){
 const q=knowledgeImageHuntQuestions[n];
 if(!q){toast('محتوای این مرحله پیدا نشد.');return;}
 $('knowledgePrompt').textContent='کدام تصویر نام نشانهٔ خواسته‌شده را دارد؟';
 const options=shuffle([...q.options]);
 $('knowledgePlayArea').innerHTML='<div style="display:flex;flex-direction:column;align-items:center;gap:12px;width:100%;padding:8px 4px"><div style="display:flex;align-items:center;gap:12px;justify-content:center;flex-wrap:wrap"><span style="font-size:18px;color:#fff;font-weight:800">نشانه را پیدا کن:</span><span style="font-size:clamp(34px,8vw,48px);font-weight:900;color:#ffe27a;background:#243c70;border:3px solid #fff;border-radius:18px;padding:4px 22px;box-shadow:0 5px 16px #071a3c55">'+esc(q.letter)+'</span></div><div id="knowledgeImageHuntGrid" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;width:100%;max-width:520px"></div></div>';
 const grid=$('knowledgeImageHuntGrid');
 options.forEach(word=>{
  const b=document.createElement('button');b.type='button';b.className='knowledge-choice';
  b.style.cssText='min-height:clamp(118px,25vw,164px);border:3px solid rgba(255,255,255,.95);border-radius:24px;background:linear-gradient(145deg,#fff,#eaf4ff);color:#243b65;box-shadow:0 7px 18px #10244a35;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;padding:10px;transition:transform .15s,box-shadow .15s';
  const art=document.createElement('span');art.textContent=knowledgeImageHuntArt[word]||'🧩';art.style.cssText='font-size:clamp(44px,11vw,70px);line-height:1.2;filter:drop-shadow(0 3px 3px #0002)';
  const label=document.createElement('span');label.textContent=word;label.style.cssText='font-size:clamp(18px,4vw,25px);font-weight:900';
  b.append(art,label);
  b.onclick=()=>{
   if(knowledgeLocked||b.disabled)return;
   if(word===q.word){b.classList.add('correct');
    b.style.background='linear-gradient(145deg,#d9ffe6,#8be5ae)';
    b.style.borderColor='#27ae60';b.disabled=true;
    grid.querySelectorAll('button').forEach(x=>x.disabled=true);
    knowledgeCorrect();knowledgeProgressUpdate(1,1);save();knowledgeFinishStage();
   }else{
    knowledgeWrong();b.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:260});
    $('knowledgeFeedback').textContent='این تصویر با نشانه جور نیست؛ دوباره دقت کن.';
    $('knowledgeFeedback').className='feedback soft';
   }
  };
  grid.append(b);
 });
}
 return Object.freeze({start});
}
const api=Object.freeze({questions:knowledgeImageHuntQuestions,art:knowledgeImageHuntArt,create});
root.DaryaKnowledgeImageHunt=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
