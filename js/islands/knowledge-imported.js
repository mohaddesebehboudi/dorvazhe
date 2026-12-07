(function(root){'use strict';
function create(config){
 const {$,document,shuffle,esc,getKnowledgeImageHuntArt,isLocked,onCorrect,onProgressUpdate,finishStage,onWrong,setTimeoutFn=setTimeout}=config;
 if(typeof isLocked!=='function'||typeof shuffle!=='function')throw new TypeError('isLocked and shuffle dependencies are required');
 const importedSoundWords=[
 {word:'با',parts:['بـ','ا']},
 {word:'آب',parts:['آ','ب']},
 {word:'بابا',parts:['بـ','ا','بـ','ا']},
 {word:'باد',parts:['بـ','ا','د']},
 {word:'بادام',parts:['بـ','ا','د','ا','م']}
];
const importedBPositionQuestions=[
 {word:'باد',positions:['first']},
 {word:'اسب',positions:['last']},
 {word:'بابا',positions:['first','middle']},
 {word:'آب',positions:['last']},
 {word:'سبد',positions:['middle']},
 {word:'بستنی',positions:['first']},
 {word:'کتاب',positions:['last']},
 {word:'ابر',positions:['middle']},
 {word:'ببر',positions:['first','middle']},
 {word:'لباس',positions:['middle']}
];

 function startKnowledgeImportedStage(n){
 $('knowledgePrompt').textContent='';
 if(n<5){
  const q=importedSoundWords[n],chosen=Array(q.parts.length).fill(null);
  const distractors=['آ','ب','بـ','ا','د','م','س','ت','و'].filter(x=>!q.parts.includes(x));
  const options=shuffle([...q.parts,...distractors.slice(0,Math.max(3,5-q.parts.length))]);
  $('knowledgePlayArea').innerHTML='<div style="font-size:clamp(27px,6vw,40px);font-weight:900;color:#fff;text-shadow:0 2px 8px #0008;margin:10px">واژه را بساز</div><div style="font-size:clamp(34px,8vw,50px);font-weight:900;color:#ffe27a;background:#243c70;border:3px solid #fff;border-radius:18px;padding:8px 24px;margin:8px auto 16px;display:inline-block;box-shadow:0 5px 16px #071a3c55">'+esc(q.word)+'</div><div id="importedSoundSlots" class="target" style="min-height:78px"></div><div id="importedSoundOptions" class="tiles"></div><button class="action" id="importedSoundReset">پاک کردن</button>';
  const slots=$('importedSoundSlots'),tiles=$('importedSoundOptions');
  q.parts.forEach((_,i)=>{const slot=document.createElement('button');slot.className='slot';slot.textContent='؟';slot.dataset.index=i;slot.onclick=()=>{if(isLocked()||!chosen[i])return;chosen[i]=null;render();};slots.append(slot);});
  function render(){
   [...slots.children].forEach((el,i)=>{el.textContent=chosen[i]||'؟';el.classList.toggle('filled',!!chosen[i]);});
   tiles.replaceChildren();
   options.forEach((part,i)=>{const b=document.createElement('button');b.className='tile';b.textContent=part;b.disabled=chosen.includes(part)&&q.parts.filter(x=>x===part).length<=chosen.filter(x=>x===part).length;b.onclick=()=>{if(isLocked()||b.disabled)return;const at=chosen.findIndex(x=>!x);if(at<0)return;chosen[at]=part;render();if(chosen.every(Boolean)){if(chosen.join('|')===q.parts.join('|')){onCorrect();onProgressUpdate(1,1);finishStage();}else{onWrong();$('knowledgeFeedback').textContent='ترتیب صداها را دوباره بررسی کن.';$('knowledgeFeedback').className='feedback soft';}}};tiles.append(b);});
  }
  $('importedSoundReset').onclick=()=>{if(isLocked())return;chosen.fill(null);render();};
  render();
 }else{
  const q=importedBPositionQuestions[n-5],remaining=new Set(q.positions),labels=[['first','در اول کلمه'],['middle','در وسط کلمه'],['last','در آخر کلمه']];
  const art=getKnowledgeImageHuntArt()[q.word]||'🧩';
  $('knowledgePlayArea').innerHTML='<div style="display:flex;flex-direction:column;align-items:center;gap:12px;width:100%;padding:8px 4px"><div style="font-size:clamp(54px,13vw,88px);line-height:1.2">'+art+'</div><div class="knowledge-word">'+esc(q.word)+'</div><p class="notice">صدای «ب» در کجای کلمه آمده است؟ روی همهٔ دایره‌های درست بزن.</p><div id="importedBPositions" class="circles-container" style="display:flex;justify-content:center;align-items:center;gap:clamp(8px,2vw,20px);width:100%;flex-wrap:wrap"></div></div>';
  const grid=$('importedBPositions');
  labels.forEach(([key,label])=>{
   const b=document.createElement('button');b.type='button';b.className='circle-btn';b.style.cssText='width:clamp(92px,25vw,140px);height:clamp(92px,25vw,140px);border-radius:50%;border:4px solid #5f27cd;background:linear-gradient(145deg,#fff,#e0e0e0);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;padding:8px;box-shadow:0 7px 18px #10244a35;cursor:pointer;transition:transform .2s,opacity .2s';
   const lamp=document.createElement('span');lamp.className='lamp';lamp.style.cssText='width:clamp(25px,7vw,40px);height:clamp(25px,7vw,40px);border-radius:50%;background:radial-gradient(circle at 30% 30%,#555,#222);box-shadow:inset 0 2px 5px #0008;transition:all .3s;margin-bottom:3px';
   const caption=document.createElement('span');caption.className='circle-label';caption.textContent=label;caption.style.cssText='font-size:clamp(11px,2.7vw,14px);font-weight:900;color:#2c3e50;text-align:center;line-height:1.35';
   b.append(lamp,caption);
   b.onclick=()=>{
    if(isLocked()||b.disabled)return;
    if(remaining.has(key)){
     remaining.delete(key);lamp.style.background='radial-gradient(circle at 30% 30%,#fff,#feca57,#ff9f43)';lamp.style.boxShadow='0 0 18px #feca57,0 0 30px #ff9f43,inset 0 0 8px #fff';b.disabled=true;b.style.cursor='default';
     onCorrect();
     if(!remaining.size){onProgressUpdate(1,1);finishStage();}
     else{$('knowledgeFeedback').textContent='آفرین! جایگاه درست دیگری هم هست.';$('knowledgeFeedback').className='feedback soft';}
    }else{
     lamp.style.background='radial-gradient(circle at 30% 30%,#ff6b6b,#c44569)';lamp.style.boxShadow='0 0 18px #ff6b6b';
     onWrong();$('knowledgeFeedback').textContent='این جایگاه درست نیست؛ دوباره دقت کن.';$('knowledgeFeedback').className='feedback soft';
     b.animate([{transform:'translateX(0)'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(0)'}],{duration:260});
     setTimeoutFn(()=>{if(!b.disabled){lamp.style.background='radial-gradient(circle at 30% 30%,#555,#222)';lamp.style.boxShadow='inset 0 2px 5px #0008';}},850);
    }
   };
   grid.append(b);
  });
 }
}
 return Object.freeze({start:startKnowledgeImportedStage});
}
const api=Object.freeze({create});root.DaryaKnowledgeImported=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
