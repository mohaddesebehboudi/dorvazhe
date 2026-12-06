(function(root){'use strict';
const questions=[
 {type:'first',sound:'س',words:[['سیب','🍎'],['سگ','🐕'],['سبد','🧺'],['توپ','⚽']],answer:3},
 {type:'first',sound:'م',words:[['مادر','👩'],['ماه','🌙'],['مار','🐍'],['نان','🍞']],answer:3},
 {type:'first',sound:'آ',words:[['آب','💧'],['آهو','🦌'],['آسمان','🌤️'],['باد','💨']],answer:3},
 {type:'first',sound:'گ',words:[['گل','🌹'],['گربه','🐱'],['گاو','🐄'],['در','🚪']],answer:3},
 {type:'first',sound:'ک',words:[['کلاه','🎩'],['کفش','👟'],['کتاب','📖'],['پنیر','🧀']],answer:3},
 {type:'first',sound:'پ',words:[['پرنده','🐦'],['پروانه','🦋'],['پلنگ','🐆'],['ماهی','🐟']],answer:3},
 {type:'first',sound:'ز',words:[['زنبور','🐝'],['زرافه','🦒'],['زنگ','🔔'],['فیل','🐘']],answer:3},
 {type:'last',sound:'ب',words:[['سیب','🍎'],['کتاب','📖'],['آب','💧'],['نان','🍞']],answer:3},
 {type:'last',sound:'ر',words:[['مادر','👩'],['برادر','👦'],['پدر','👨'],['گل','🌹']],answer:3},
 {type:'last',sound:'ن',words:[['نان','🍞'],['باران','🌧️'],['آسمان','🌤️'],['توپ','⚽']],answer:3},
 {type:'last',sound:'م',words:[['بادام','🌰'],['سلام','👋'],['نام','📛'],['توپ','⚽']],answer:3},
 {type:'last',sound:'ه',words:[['خانه','🏠'],['ستاره','⭐'],['پرنده','🐦'],['توپ','⚽']],answer:3},
 {type:'last',sound:'ه',words:[['ماه','🌙'],['راه','🛤️'],['شاه','👑'],['سیب','🍎']],answer:3},
 {type:'last',sound:'ل',words:[['گل','🌹'],['پل','🌉'],['پرتقال','🍊'],['سبد','🧺']],answer:3},
 {type:'first',sound:'خ',words:[['خرگوش','🐰'],['خروس','🐓'],['خرس','🐻'],['توپ','⚽']],answer:3},
 {type:'first',sound:'ف',words:[['فیل','🐘'],['فنجان','☕'],['فلفل','🌶️'],['گربه','🐱']],answer:3},
 {type:'last',sound:'ز',words:[['میز','🪑'],['سبز','🟢'],['تیز','🔪'],['گل','🌹']],answer:3},
 {type:'first',sound:'ش',words:[['شتر','🐫'],['شمع','🕯️'],['شیر','🦁'],['توپ','⚽']],answer:3},
 {type:'first',sound:'م',words:[['مرغ','🐔'],['موز','🍌'],['ماهی','🐟'],['سگ','🐕']],answer:3},
 {type:'last',sound:'ر',words:[['انگور','🍇'],['آچار','🔧'],['بهار','🌸'],['سیب','🍎']],answer:3}
];
function create(config){
 const {$,document,shuffle,esc,isLocked,onCorrect,onProgressUpdate,save,finishStage,onWrong}=config;
 function start(n){
  const q=questions[n];
  if(!q||!Array.isArray(q.words)||!Number.isInteger(q.answer)||q.answer<0||q.answer>=q.words.length){
   if(config.toast)config.toast('محتوای این مرحله پیدا نشد.');
   return;
  }
  const isFirst=q.type==='first';
  $('knowledgePrompt').textContent='کدام کلمه صدای «'+q.sound+'» را در '+(isFirst?'آغاز':'پایان')+' ندارد؟';
  const order=shuffle(q.words.map((item,index)=>({item,index})));
  $('knowledgePlayArea').innerHTML='<div style="display:flex;flex-direction:column;align-items:center;gap:14px;padding:8px;width:100%"><div style="font-size:clamp(23px,5.5vw,32px);font-weight:900;color:#ffe27a;background:#243c70;border:3px solid #fff;border-radius:18px;padding:8px 20px;box-shadow:0 5px 16px #071a3c55">صدای «'+esc(q.sound)+'»</div><div id="oddOneOutGrid" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;width:100%;max-width:520px"></div></div>';
  const grid=$('oddOneOutGrid');
  order.forEach(({item,index})=>{
   const button=document.createElement('button');
   button.type='button';button.className='knowledge-choice';
   button.style.cssText='min-height:clamp(112px,24vw,150px);border:3px solid #fff;border-radius:23px;background:linear-gradient(145deg,#fff,#eaf4ff);color:#243b65;box-shadow:0 7px 18px #10244a35;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:8px';
   const art=document.createElement('span');art.textContent=item[1];art.style.fontSize='clamp(43px,10vw,66px)';
   const label=document.createElement('span');label.textContent=item[0];label.style.cssText='font-size:clamp(18px,4vw,25px);font-weight:900';
   button.append(art,label);
   button.onclick=()=>{
    if(isLocked()||button.disabled)return;
    if(index===q.answer){
     button.classList.add('correct');button.style.background='linear-gradient(145deg,#d9ffe6,#8be5ae)';button.style.borderColor='#27ae60';
     grid.querySelectorAll('button').forEach(item=>item.disabled=true);
     onCorrect();onProgressUpdate(1,1);save();finishStage();
    }else{
     onWrong();
     $('knowledgeFeedback').textContent='این کلمه هم صدای «'+q.sound+'» را دارد؛ دوباره گوشه‌چشمی به بقیه بینداز!';
     $('knowledgeFeedback').className='feedback soft';
     button.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:260});
    }
   };
   grid.append(button);
  });
 }
 return Object.freeze({start});
}
const api=Object.freeze({questions,create});
root.DaryaKnowledgeOddOneOut=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
