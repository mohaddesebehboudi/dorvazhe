(function(g){'use strict';function create(d){
const data=d.data,sentences=d.sentences,sentenceStageOrder=d.stageOrder,sentenceStageDisplayIndex=d.stageDisplayIndex;
const $=d.$,document=d.document,fa=d.fa,esc=d.esc,toast=d.toast,show=d.show,save=d.save;
const playIslandEffect=d.playIslandEffect,progressRepository=d.progressRepository,awardStagePearl=d.awardStagePearl;
const resolveReviewMistake=d.resolveReviewMistake,rainReward=d.rainReward,markPearlFailure=d.markPearlFailure;
const recordReviewMistake=d.recordReviewMistake,renderReview=d.renderReview,startReviewItem=d.startReviewItem;


const sentences = [
'بابا آب داد .',
'بابا آمَد .',
'بابا بادام داد .',
'داماد با ما آمَد .',
'بابا با اَسب آمَد .',
'سَبا آدامس داد .',
'سَما با سَبَد آمَد .',
'او با سام بود .',
'دود بَدبو بود .',
'آب مَسموم بود .',
'بابا تاب بَست .',
'دوستَم با سوت آمَد .',
'او با اَسَد دوست اَست .',
'او با ما دَست داد .',
'اَبر آمَد .',
'مادَر آرام آمَد .',
'سارا بَرادَر دارَد .',
'مادَر با سارا آمَد .',
'رود آب دارَد .',
'سارا توت دارَد .',
'اَسب رام بود .',
'داراب روستا اَست .',
'روستا آباد اَست .',
'مار سَم دارَد .',
'راسو بَدبو اَست .',
'سارا دَر رودسَر اَست .',
'رودبار دور اَست .',
'اَرَس رود اَست .',
'مَن اَنار دارَم .',
'اَبر دَر آسمان اَست .',
'آدَم دَندان دارَد .',
'مَن اَنار دَر دَست دارَم .',
'باران نَم‌نَم آمَد .',
'مَن دَرس دارَم .',
'مادَر دَر دَست نان دارَد .',
'آن مَرد نان دارَد .',
'دَر سَبَد اَنار اَست .',
'مادَرَم تا اَبَد دوستَت دارَم .',
'ایران آباد باد .',
'ما ایران را دوست داریم .',
'مینو سیب دَر دَست دارَد .',
'آتوسا بیمار بود .',
'میترا بَستَنی دوست دارَد .',
'ایمان تَمرین دارَد .',
'مامان سیما را بوسید .',
'آسمان آبی اَست .',
'بی‌بی روسَری دارَد .'
];

// پاسخ‌های جایگزینِ درست برای جمله‌هایی که بیش از یک ترتیب طبیعی دارند
const acceptedSentenceAnswers = {
  7: ['سام با او بود .'],
  12: ['اَسَد با او دوست اَست .'],
  17: ['سارا با مادَر آمَد .'],
  29: ['دَر آسمان اَبر اَست .'],
  31: ['مَن دَر دَست اَنار دارَم .'],
  34: ['مادَر نان دَر دَست دارَد .'],
  36: ['اَنار دَر سَبَد اَست .'],
  40: ['مینو دَر دَست سیب دارَد .'],
  44: ['سیما مامان را بوسید .']
};

let sentenceIndex = 0;
let sentenceTokens = [];
let sentencePlaced = [];
let sentenceDone = false;
let sentenceReviewMode = false;
let sentenceAttempts = 0;


// جدا کردن کلمه‌ها و نقطه
function sentenceParts(i) {
  return sentences[i].trim().split(/\s+/);
}


// مخلوط کردن تصادفی کلمه‌ها
function shuffleSentence(array) {
  let result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  // اگر تصادفاً ترتیب اولیه باقی ماند، جابه‌جایی انجام بده
  if (result.every((v, i) => v.v === array[i].v) && result.length > 1) {
    [result[0], result[1]] = [result[1], result[0]];
  }

  return result;
}


// شناسهٔ جمله از جایگاه نمایشش مستقل است؛ داده‌ها را به انتهای آرایه اضافه کن و ترتیب را اینجا بچین.
const sentenceStageOrder=Array.from({length:sentences.length},(_,i)=>i);
function sentenceStageDisplayIndex(stageId){return sentenceStageOrder.indexOf(stageId);}
// نمایش فهرست جمله‌ها
function renderSentenceStages(){
    $('sentenceStageList').innerHTML = sentenceStageOrder.map((stageId,displayIndex)=>{
        let done = !!data.sentenceCompleted[stageId];
        let unlocked = d.isTeacher() || displayIndex===0 || sentenceStageOrder.slice(0,displayIndex).every(id=>!!data.sentenceCompleted[id]);
        return `<button class="stage ${done?'done':''}" data-sentence-stage="${stageId}" ${unlocked?'':'disabled'}>
            ${done?'🦪':unlocked?'🐚':'🔒'} جمله ${fa(displayIndex+1)}
        </button>`;
    }).join('');

    document.querySelectorAll('[data-sentence-stage]:not(:disabled)').forEach(b=>{
        b.onclick=()=>startSentence(+b.dataset.sentenceStage);
    });
}
function startSentence(i,review=false){
  const displayIndex=sentenceStageDisplayIndex(i);
  let unlocked = d.isTeacher() || displayIndex===0 || (displayIndex>0 && sentenceStageOrder.slice(0,displayIndex).every(id=>!!data.sentenceCompleted[id]));

  if(!unlocked&&!review&&!d.isTeacher()){
    toast('برای باز شدن این جمله، اول جمله‌های قبلی را کامل کن.');
    return;
  }

  sentenceIndex=i;
  sentenceReviewMode=review;
  sentenceAttempts=0;
  sentenceDone=false;
  sentencePlaced=[];

  let parts=sentenceParts(i).map((v,id)=>({
    id:id,
    v:v
  }));

  sentenceTokens=shuffleSentence(parts);

  renderSentenceGame();
  show('sentenceGame');
}


// نمایش بازی
function renderSentenceGame() {

  let parts = sentenceParts(sentenceIndex);

  const displayIndex=sentenceStageDisplayIndex(sentenceIndex);
  $('sentenceStageLabel').textContent =
'جمله ' + fa(displayIndex + 1);

  $('sentenceProgressLabel').textContent =
    '';

  $('sentenceProgressBar').style.width =
    ((displayIndex + 1) / sentenceStageOrder.length * 100) + '%';


  // خانه‌های پاسخ
  $('sentenceTarget').innerHTML = parts.map((v, i) => {

    let id = sentencePlaced[i];

    let value = id !== undefined
      ? sentenceTokens.find(t => t.id === id).v
      : '+';

    return `
      <button class="slot ${id !== undefined ? 'filled' : 'empty-slot'}"
        data-sentence-slot="${i}">
        ${esc(value)}
      </button>
    `;

  }).join('');


  // کلمه‌های درهم‌ریخته
  $('sentenceTiles').innerHTML = sentenceTokens.map(t => `

    <button class="tile ${sentencePlaced.includes(t.id) ? 'used' : ''}"
      draggable="true"
      data-sentence-tile="${t.id}">
      ${esc(t.v)}
    </button>

  `).join('');


  $('sentenceFeedback').textContent = '';
  $('sentenceFeedback').className = 'feedback';

  $('sentenceSuccessActions').classList.toggle('hidden', !sentenceDone);



  // لمس و کشیدن کلمه‌ها
  document.querySelectorAll('[data-sentence-tile]').forEach(el => {

    el.onclick = () => {

      if (sentenceDone) return;

      let id = +el.dataset.sentenceTile;

      if (sentencePlaced.includes(id)) return;

      let pos = sentencePlaced.findIndex(v => v === undefined);

      if (pos < 0) pos = sentencePlaced.length;

      putSentence(id, pos);
    };


    el.ondragstart = e => {
      e.dataTransfer.setData('text/plain', el.dataset.sentenceTile);
    };

  });


  // خانه‌های پاسخ
  document.querySelectorAll('[data-sentence-slot]').forEach(el => {

    el.onclick = () => {

      if (sentenceDone) return;

      sentencePlaced[+el.dataset.sentenceSlot] = undefined;

      renderSentenceGame();
    };


    el.ondragover = e => e.preventDefault();

    el.ondrop = e => {

      e.preventDefault();

      putSentence(
        +e.dataTransfer.getData('text/plain'),
        +el.dataset.sentenceSlot
      );

    };

  });


  $('sentenceTarget').ondragover = e => e.preventDefault();

  $('sentenceTarget').ondrop = e => {

    e.preventDefault();

    let id = +e.dataTransfer.getData('text/plain');

    let pos = sentencePlaced.findIndex(v => v === undefined);

    putSentence(id, pos < 0 ? sentencePlaced.length : pos);

  };

}


// قرار دادن یک کلمه در خانه
function putSentence(id, pos) {

  if (sentenceDone) return;
  playIslandEffect('tap');

  if (sentencePlaced.includes(id)) return;

  if (pos < 0 || pos >= sentenceParts(sentenceIndex).length) return;

  sentencePlaced[pos] = id;

  renderSentenceGame();
}


// بررسی پاسخ
      
$('sentenceCheck').onclick=()=>{

  if(sentenceDone)return;

  let total=sentenceParts(sentenceIndex).length;

  if(sentencePlaced.filter(v=>v!==undefined).length!==total){
    $('sentenceFeedback').textContent='همه‌ی کلمه‌ها و نقطه را در جای خود قرار بده.';
    $('sentenceFeedback').className='feedback soft';
    return;
  }

  let answer=sentencePlaced.map(id=>
    sentenceTokens.find(t=>t.id===id).v
  ).join(' ');

  let reviewKey='sentence_'+sentenceIndex;

progressRepository.recordAttempt(data);

if([sentences[sentenceIndex],...(acceptedSentenceAnswers[sentenceIndex]||[])].includes(answer)){

    let earnedPearl=false;
    playIslandEffect('success');
    sentenceDone=true;progressRepository.recordCorrect(data);

    if(sentenceReviewMode){resolveReviewMistake(reviewKey);
    }else{
      earnedPearl=awardStagePearl(reviewKey,data.sentenceAwarded,sentenceIndex);
      data.sentenceCompleted[sentenceIndex]=true;
    }

    save();

    $('sentenceFeedback').textContent = '';
$('sentenceFeedback').className = 'feedback';
rainReward();

    $('sentenceSuccessActions').classList.remove('hidden');

    $('sentenceTiles').innerHTML='';

    $('sentenceTarget').innerHTML=`
      <div style="font-size:clamp(20px,4vw,30px);
        font-weight:900;color:#087c9d;padding:12px">
        ${esc(answer)} ✨
      </div>
    `;

  }else{markPearlFailure(reviewKey);progressRepository.recordWrong(data);

    if(sentenceReviewMode||sentenceAttempts===0)recordReviewMistake(reviewKey);

    sentenceAttempts++;
    save();

    $('sentenceFeedback').textContent='ترتیب جمله هنوز درست نیست؛ دوباره امتحان کن.';
    $('sentenceFeedback').className='feedback soft';
  }

};



// برگرداندن آخرین کلمه
$('sentenceUndo').onclick = () => {

  if (sentenceDone) return;

  for (let i = sentencePlaced.length - 1; i >= 0; i--) {

    if (sentencePlaced[i] !== undefined) {

      sentencePlaced[i] = undefined;

      break;
    }

  }

  renderSentenceGame();

};


// پاک کردن همه خانه‌ها
$('sentenceClear').onclick = () => {

  if (sentenceDone) return;

  sentencePlaced = [];

  renderSentenceGame();

};


// تمرین بعدی
$('sentenceNext').onclick = () => {

  

  // اگر در حالت مرور هستیم
  if (sentenceReviewMode) {

    let keys = Object.keys(data.mistakes);
    let currentKey = 'sentence_' + sentenceIndex;

    // تمرین فعلی را از انتخاب تصادفی کنار می‌گذاریم
    let options = keys.filter(key => key !== currentKey);

    // اگر فقط همین یک تمرین باقی مانده
    if (options.length === 0 && keys.includes(currentKey)) {
      options = [currentKey];
    }

    // اگر تمرینی برای مرور باقی نمانده
    if (options.length === 0) {
      renderReview();
      show('review');
      return;
    }

    // انتخاب تصادفی تمرین بعدی
    let nextKey = options[Math.floor(Math.random() * options.length)];

    startReviewItem(nextKey);

    return;
  }

  // حالت عادی جمله‌سازی
  const displayIndex=sentenceStageDisplayIndex(sentenceIndex);
  if (displayIndex>=0 && displayIndex < sentenceStageOrder.length - 1) {
    startSentence(sentenceStageOrder[displayIndex+1]);
  } else {
    renderSentenceStages();
    show('sentenceStages');
  }

};


// تکرار جمله
$('sentenceRepeat').onclick = () => {
  startSentence(sentenceIndex, sentenceReviewMode);
};


// بازگشت به فهرست
$('backSentenceStages').onclick = () => {if(sentenceReviewMode){renderReview();show('review');}else{renderSentenceStages();show('sentenceStages');}};

return Object.freeze({renderStages:renderSentenceStages,startSentence,stageIndex:()=>sentenceIndex,isReviewMode:()=>sentenceReviewMode,isSolved:()=>sentenceDone,attempts:()=>sentenceAttempts});
}g.DPSentenceBuilding=Object.freeze({create});})(window);