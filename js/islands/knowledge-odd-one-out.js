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
function startKnowledgeOddOneOutStage(n){
 const q=knowledgeOddOneOutQuestions[n],isFirst=q.type==='first';
 $('knowledgePrompt').textContent='کدام کلمه صدای «'+q.sound+'» را در '+(isFirst?'آغاز':'پایان')+' ندارد؟';
 const order=shuffle(q.words.map((item,index)=>({item,index})));
 $('knowledgePlayArea').innerHTML='<div style="display:flex;flex-direction:column;align-items:center;gap:14px;padding:8px;width:100%"><div style="font-size:clamp(23px,5.5vw,32px);font-weight:900;color:#ffe27a;background:#243c70;border:3px solid #fff;border-radius:18px;padding:8px 20px;box-shadow:0 5px 16px #071a3c55">صدای «'+esc(q.sound)+'»</div><div id="oddOneOutGrid" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;width:100%;max-width:520px"></div></div>';
 const grid=$('oddOneOutGrid');
 order.forEach(({item,index})=>{
  const b=document.createElement('button');b.type='button';b.className='knowledge-choice';b.style.cssText='min-height:clamp(112px,24vw,150px);border:3px solid #fff;border-radius:23px;background:linear-gradient(145deg,#fff,#eaf4ff);color:#243b65;box-shadow:0 7px 18px #10244a35;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:8px';
  const art=document.createElement('span');art.textContent=item[1];art.style.fontSize='clamp(43px,10vw,66px)';
  const label=document.createElement('span');label.textContent=item[0];label.style.cssText='font-size:clamp(18px,4vw,25px);font-weight:900';
  b.append(art,label);b.onclick=()=>{
   if(knowledgeLocked)return;
   if(index===q.answer){b.classList.add('correct');b.style.background='linear-gradient(145deg,#d9ffe6,#8be5ae)';b.style.borderColor='#27ae60';grid.querySelectorAll('button').forEach(x=>x.disabled=true);knowledgeCorrect();knowledgeProgressUpdate(1,1);save();knowledgeFinishStage();}
   else{knowledgeWrong();$('knowledgeFeedback').textContent='این کلمه هم صدای «'+q.sound+'» را دارد؛ دوباره گوشه‌چشمی به بقیه بینداز!';$('knowledgeFeedback').className='feedback soft';b.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:260});}
  };grid.append(b);
 });
}

function startKnowledgeLetterStage(questionIndex){
 const q=knowledgeLetterQuestions[questionIndex];
 $('knowledgePrompt').textContent='';
 const picture=knowledgeLetterEmojis[q.img]
  ? '<span aria-label="'+esc(q.word)+'" style="font-size:clamp(88px,22vw,132px);line-height:1.2">'+knowledgeLetterEmojis[q.img]+'</span>'
  : knowledgeLetterImages[q.img];
 $('knowledgePlayArea').innerHTML='<div style="display:flex;flex-direction:column;align-items:center;gap:12px;padding:8px"><div style="width:170px;height:170px;max-width:55vw;max-height:55vw;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px #0002">'+picture+'</div><div class="knowledge-letter-word" style="font-size:clamp(34px,8vw,52px);font-weight:900;color:#ffd84d;text-shadow:0 2px 3px #14224d,0 0 18px #ffcf54aa">'+esc(q.word)+'</div><div id="knowledgeLetterChoices" style="display:flex;gap:18px;justify-content:center;flex-wrap:wrap"></div></div>';
 const svg=$('knowledgePlayArea').querySelector('svg');
 if(svg)svg.style.cssText='width:140px;height:140px;max-width:45vw;max-height:45vw';
 [['initial','بـ'],['final','ب']].forEach(([choice,label])=>{
  const b=document.createElement('button');b.type='button';b.className='knowledge-choice';b.dataset.letterChoice=choice;b.textContent=label;
  b.style.cssText='min-width:105px;min-height:90px;font-size:48px;font-weight:bold;border:3px solid #fff;border-radius:24px;cursor:pointer;background:linear-gradient(145deg,#fff,#e7dcff);color:#55347f;box-shadow:0 7px 16px #0002';
  b.onclick=()=>checkKnowledgeLetterAnswer(choice,b,q);$('knowledgeLetterChoices').append(b);
 });
}
function checkKnowledgeLetterAnswer(choice,button,q){
 if(knowledgeLocked||button.disabled||knowledgeLetterSelected.includes(choice))return;
 const correct=q.type==='both'||q.type===choice;
 if(!correct){knowledgeWrong();$('knowledgeFeedback').textContent='این شکل درست نیست؛ دوباره دقت کن.';$('knowledgeFeedback').className='feedback soft';button.animate([{transform:'translateX(0)'},{transform:'translateX(-7px)'},{transform:'translateX(7px)'},{transform:'translateX(0)'}],{duration:260});return;}
 knowledgeLetterSelected.push(choice);
 button.disabled=true;
 button.style.setProperty('background','linear-gradient(145deg,#a8ff78,#78ffd6)','important');
 button.style.setProperty('color','#17633b','important');
 knowledgeCorrect();knowledgeProgressUpdate(knowledgeLetterSelected.length,q.type==='both'?2:1);save();
 if(q.type!=='both'||knowledgeLetterSelected.length===2){
  $('knowledgeLetterChoices').querySelectorAll('button').forEach(b=>{
   b.disabled=true;
   if(!knowledgeLetterSelected.includes(b.dataset.letterChoice)){
    b.style.setProperty('background','linear-gradient(145deg,#fff,#e7dcff)','important');
    b.style.setProperty('color','#55347f','important');
    b.style.setProperty('opacity','1','important');
   }
  });
  knowledgeFinishStage();
 }else{$('knowledgeFeedback').textContent='آفرین! حالا شکل دیگر را هم انتخاب کن.';$('knowledgeFeedback').className='feedback soft';}
}
 const knowledgeDifferenceGame=window.DaryaKnowledgeDifference.create({
  questions:knowledgeDifferenceQuestions,
  $,
  document,
  isLocked:()=>knowledgeLocked,
  onCorrect:knowledgeCorrect,
  onProgressUpdate:knowledgeProgressUpdate,
  save,
  finishStage:knowledgeFinishStage,
  onWrong:knowledgeWrong
 });
 function startKnowledgeDifferenceStage(questionIndex){knowledgeDifferenceGame.start(questionIndex);}
 function startKnowledgeBalloons(){
 $('knowledgePrompt').textContent='فقط توپ‌هایی را انتخاب کن که نشانه «تـ» یا «ت» دارند.';
 $('knowledgePlayArea').innerHTML='<p class="notice" id="knowledgeCount">توپ درست: ۰ از ۱۵</p><div class="knowledge-field" id="knowledgeField"></div>';
 const field=$('knowledgeField');let found=0;
 function spawn(){
  if(knowledgeLocked||found>=15)return;
  const correct=Math.random()<.43,sym=correct?shuffle(['تـ','ت'])[0]:shuffle(['بـ','ب','ثـ','ث','یـ','نـ','پـ','پ'])[0];
  const b=document.createElement('button');b.className='knowledge-ball';b.textContent=sym;b.style.left=Math.max(2,Math.random()*(field.clientWidth-75))+'px';b.style.background='hsl('+Math.random()*360+' 82% 54%)';field.append(b);
  const anim=b.animate([{transform:'translateY(-90px)'},{transform:'translateY('+(field.clientHeight+90)+'px)'}],{duration:5100+Math.random()*1900,easing:'linear',fill:'forwards'});anim.onfinish=()=>b.remove();
  b.onclick=()=>{if(knowledgeLocked||b.dataset.used)return;b.dataset.used='1';if(correct){anim.pause();b.remove();knowledgeCorrect();found++;$('knowledgeCount').textContent='توپ درست: '+fa(found)+' از ۱۵';knowledgeProgressUpdate(found,15);save();if(found===15)knowledgeFinishStage();}else{knowledgeWrong();b.remove();$('knowledgeFeedback').textContent='این توپ نشانهٔ مورد نظر را ندارد؛ با دقت ادامه بده.';$('knowledgeFeedback').className='feedback soft';}};
 }
 spawn();knowledgeSpinTimer=setInterval(spawn,720);
}
function startKnowledgeCrowns(groupIndex){
 const x=knowledgeGroups[groupIndex],g=x;
 $('knowledgePrompt').textContent='ترکیب «'+x.target+'» را پیدا کن.';
 $('knowledgePlayArea').innerHTML='<div class="knowledge-choice-grid" id="knowledgeChoices"></div>';
 shuffle(g.targets).forEach((w,i)=>{const b=document.createElement('button');b.className='knowledge-choice '+(g.kind==='crown'?'crown':'ball');b.textContent=w;b.style.filter='hue-rotate('+(i*43)+'deg)';b.onclick=()=>{if(knowledgeLocked||b.disabled)return;if(w===x.target){b.disabled=true;knowledgeCorrect();knowledgeProgressUpdate(1,1);save();knowledgeFinishStage();}else{knowledgeWrong();$('knowledgeFeedback').textContent='این گزینه درست نیست؛ دوباره دقت کن.';$('knowledgeFeedback').className='feedback soft';}};$('knowledgeChoices').append(b);});
}
function startKnowledgeDiceWord(wordIndex){
 const x=knowledgeDiceWords[data.knowledgeDiceOrder[wordIndex]??wordIndex];$('knowledgePrompt').textContent='این واژه نشانه «تـ» یا «ت» دارد؟';
 $('knowledgePlayArea').innerHTML='<div class="knowledge-dice" id="knowledgeDice">🎲</div><div class="knowledge-word" id="knowledgeWord">؟</div><div><button class="knowledge-answer" id="knowledgeYes" disabled>✅ دارد</button><button class="knowledge-answer" id="knowledgeNo" disabled>❌ ندارد</button></div>';
 let ticks=0;const faces=['⚀','⚁','⚂','⚃','⚄','⚅'],dice=$('knowledgeDice');
 knowledgeSpinTimer=setInterval(()=>{dice.textContent=faces[ticks++%6];},90);
 knowledgeRevealTimer=setTimeout(()=>{clearInterval(knowledgeSpinTimer);dice.textContent='🎲';$('knowledgeWord').textContent=x.word;$('knowledgeYes').disabled=$('knowledgeNo').disabled=false;},1000);
 function answer(choice){
  if(knowledgeLocked||$('knowledgeYes').disabled)return;
  if(choice===x.has){knowledgeCorrect();knowledgeProgressUpdate(1,1);if(x.has)$('knowledgeWord').innerHTML=esc(x.word).replace(/ت/g,'<b style="color:#e33">ت</b>');$('knowledgeYes').disabled=$('knowledgeNo').disabled=true;save();knowledgeFinishStage();}
  else{knowledgeWrong();$('knowledgeFeedback').textContent='یک بار دیگر فکر کن؛ آیا واقعاً نشانهٔ «ت» دارد؟';$('knowledgeFeedback').className='feedback soft';}
 }
 $('knowledgeYes').onclick=()=>answer(true);$('knowledgeNo').onclick=()=>answer(false);
}
$('knowledgeNext').onclick=()=>{if(bonusKnowledgeReviewActive&&randomReviewMode){bonusKnowledgeReviewActive=false;advanceRandomReview();return;}if(knowledgeReviewMode){renderReview();show('review');return;}if(knowledgeDisplayIndex<knowledgeStageOrder.length-1){if(data.knowledgeCompleted[knowledgeIndex]){save();}renderKnowledgeStages();startKnowledgeStage(knowledgeDisplayIndex+1);}else{toast('همه مرحله‌های جزیره دانایی را تمام کردی!');renderKnowledgeStages();show('knowledgeStages');}};
$('knowledgeRetry').onclick=()=>{if(bonusKnowledgeReviewActive){startBonusKnowledgeQuestion('knowledge-'+knowledgeIndex);return;}startKnowledgeStage(knowledgeDisplayIndex,knowledgeReviewMode,knowledgeIndex);};
$('backKnowledgeStages').onclick=()=>{stopKnowledgeSoundGame();clearInterval(knowledgeSpinTimer);clearTimeout(knowledgeRevealTimer);if(bonusKnowledgeReviewActive){bonusKnowledgeReviewActive=false;randomReviewMode=false;randomReviewQueue=[];document.body.classList.remove('random-review-active');renderReview();show('review');}else if(knowledgeReviewMode){renderReview();show('review');}else{renderKnowledgeStages();show('knowledgeStages');}};

function renderAdventure(){
 const report=window.DaryaStatistics.buildReport(data,{word:stages.length,sentence:sentences.length,combination:combinationRounds.length,knowledge:knowledgeStageOrder.length,spelling:spellingWords.length},knowledgeStageOrder);
 const islandCounts=report.islandCounts,done=report.completedStages;
 const islands=[
  {label:'جزیره واژه‌سازی',icon:'🏭',completed:islandCounts.word,total:stages.length},
  {label:'جزیره جمله‌سازی',icon:'📚',completed:islandCounts.sentence,total:sentences.length},
  {label:'جزیره ترکیب‌ها',icon:'⚗️',completed:islandCounts.combination,total:combinationRounds.length},
  {label:'جزیره دانایی',icon:'🔭',completed:report.knowledgeOrderedCompleted,total:knowledgeStageOrder.length},
  {label:'جزیره املا',icon:'📜',completed:islandCounts.spelling,total:spellingWords.length}
 ].map(x=>{const p=x.total?Math.round(Math.min(x.completed,x.total)/x.total*100):0;return '<h3>'+x.icon+' '+x.label+'</h3><div class="progressline"><i style="width:'+p+'%"></i></div><p class="notice">'+fa(p)+'٪ پیشرفت · '+fa(x.completed)+' از '+fa(x.total)+' مرحله</p>';}).join('');
 $('adventureContent').innerHTML='<h2>'+esc(data.name||'دانش‌آموز')+'، گزارش ماجراجویی تو</h2><div class="bookgrid">'+
 '<div class="bookitem">تمرین‌های انجام‌شده<br><b>'+fa(data.stats.attempts)+'</b></div>'+
 '<div class="bookitem">پاسخ‌های صحیح<br><b>'+fa(data.stats.correct)+'</b></div>'+
 '<div class="bookitem">پاسخ‌های اشتباه<br><b>'+fa(data.stats.wrong)+'</b></div>'+
 '<div class="bookitem">مرواریدهای جمع‌شده<br><b>'+fa(data.pearls)+'</b></div>'+
 '<div class="bookitem">مراحل تکمیل‌شده<br><b>'+fa(done)+'</b></div>'+
 '<div class="bookitem">تمرین‌های نیازمند مرور<br><b>'+fa(Object.keys(data.mistakes).length)+'</b></div>'+
 '<div class="bookitem">رکورد پاسخ صحیح متوالی<br><b>'+fa(data.maxStreak||data.streak)+'</b></div>'+
 '<div class="bookitem">امتیاز آزمایشگاه ترکیب‌ها<br><b>'+fa(data.combinationScore||0)+'</b></div></div><h2>پیشرفت جزیره‌ها</h2>'+islands;
 $('adventureContent').hidden=false;$('achievementsContent').hidden=true;$('reportTab').classList.add('primary');$('achievementsTab').classList.remove('primary');
}
function renderAchievements(){
 const completed=Object.values(data.completed).filter(Boolean).length+Object.values(data.sentenceCompleted).filter(Boolean).length+Object.values(data.combinationCompleted).filter(Boolean).length+Object.values(data.knowledgeCompleted).filter(Boolean).length+Object.values(data.spellingCompleted||{}).filter(Boolean).length;
 const islands=[
  {title:'تکمیل جزیره واژه‌سازی',icon:'🏭',earned:stages.length>0&&stages.every((_,i)=>!!data.completed[i])},
  {title:'تکمیل جزیره جمله‌سازی',icon:'📚',earned:sentences.length>0&&sentences.every((_,i)=>!!data.sentenceCompleted[i])},
  {title:'تکمیل جزیره ترکیب‌ها',icon:'⚗️',earned:combinationRounds.length>0&&combinationRounds.every((_,i)=>!!data.combinationCompleted[i])},
  {title:'تکمیل جزیره دانایی',icon:'🔭',earned:knowledgeStageOrder.length>0&&knowledgeStageOrder.every(id=>!!data.knowledgeCompleted[id])},
  {title:'تکمیل جزیره املا',icon:'📜',earned:spellingWords.length>0&&spellingWords.every((_,i)=>!!data.spellingCompleted?.[i])}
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
