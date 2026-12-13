(function(g){'use strict';function create(d){
const data=d.data,stages=d.stages,wordStageOrder=d.stageOrder,wordStageDisplayIndex=d.stageDisplayIndex;
const $=d.$,document=d.document,shuffle=d.shuffle,fa=d.fa,esc=d.esc,toast=d.toast,save=d.save,show=d.show;
const playIslandEffect=d.playIslandEffect,progressRepository=d.progressRepository,awardStagePearl=d.awardStagePearl;
const resolveReviewMistake=d.resolveReviewMistake,rainReward=d.rainReward,markPearlFailure=d.markPearlFailure;
const recordReviewMistake=d.recordReviewMistake,modal=d.modal,closeModal=d.closeModal,renderReview=d.renderReview,startReviewItem=d.startReviewItem;

let current = 0;
let reviewMode = false;
let reviewIndex = null;
let answer = '';
let answerUnits = [];
let attempts = 0;
let hinted = false;
let success = false;
let placed = [];
let tiles = [];
function targetAnswer(){let s=stages[current];return s.answers[0]}
function unitsFor(i,word){
    return [...stages[i].tiles];
    }function tileValue(id) {
    return tiles.find(t => t.id === id)?.v ?? '';
    }
function startStage(i,review=false){
    const displayIndex=wordStageDisplayIndex(i);
    let unlocked = displayIndex===0 || (displayIndex>0 && wordStageOrder.slice(0,displayIndex).every(id=>!!data.completed[id]));

    if(!unlocked && !review && !d.isTeacher()){
        toast('برای باز شدن این مرحله، اول مرحله‌های قبلی را کامل کن.');
        return;
    }

    current=i;reviewMode=review;reviewIndex=review?i:null;answer=targetAnswer();answerUnits=unitsFor(i,answer);attempts=0;hinted=false;success=false;placed=[];tiles=shuffle(stages[i].tiles.map((v,id)=>({id,v})));data.session=null;save();renderGame();show('game')}
function renderGame(){
    const displayIndex=wordStageDisplayIndex(current);
    $('stageLabel').textContent=`مرحله ${fa(displayIndex+1)}`;
    $('progressBar').style.width=(stages.length?((displayIndex+1)/stages.length*100):0)+'%';

    $('target').innerHTML=Array.from({length:answerUnits.length},(_,i)=>
        `<button class="slot ${placed[i]!==undefined?'filled':''}" data-slot="${i}" style="${current===34&&i===1?'margin-inline-end:18px':''}">${placed[i]!==undefined?esc(tileValue(placed[i])):' '}</button>`
    ).join('');

    $('tiles').innerHTML=tiles.map(t=>
        `<button class="tile ${placed.includes(t.id)?'used':''}" draggable="true" data-tile="${t.id}">${esc(t.v)}</button>`
    ).join('');

    $('feedback').textContent='';
    $('feedback').className='feedback';
    $('successActions').classList.toggle('hidden',!success);


    document.querySelectorAll('[data-tile]').forEach(el=>{
        let moved=false,origin=null;

        el.addEventListener('pointerdown',e=>{
            moved=false;
            origin={x:e.clientX,y:e.clientY};
            el.setPointerCapture(e.pointerId);
        });

        el.addEventListener('pointermove',e=>{
            if(!origin||success)return;
            if(Math.hypot(e.clientX-origin.x,e.clientY-origin.y)>9)moved=true;
        });

        el.addEventListener('pointerup',e=>{
            if(!origin)return;
            if(moved){
                let hit=document.elementFromPoint(e.clientX,e.clientY);
                let slot=hit&&hit.closest('[data-slot]');
                if(slot)put(+el.dataset.tile,+slot.dataset.slot);
                else if($('target').contains(hit)){
                    let p=placed.findIndex(v=>v===undefined);
                    put(+el.dataset.tile,p<0?placed.length:p);
                }
            }
            origin=null;
        });

        el.addEventListener('click',()=>{
            if(!moved)pick(+el.dataset.tile);
            moved=false;
        });

        el.addEventListener('dragstart',e=>{
            e.dataTransfer.setData('text/plain',el.dataset.tile);
            el.classList.add('dragging');
        });

        el.addEventListener('dragend',()=>el.classList.remove('dragging'));
    });

    document.querySelectorAll('[data-slot]').forEach(el=>{
        el.addEventListener('dragover',e=>e.preventDefault());
        el.addEventListener('drop',e=>{
            e.preventDefault();
            put(+e.dataTransfer.getData('text/plain'),+el.dataset.slot);
        });
    });

    $('target').addEventListener('dragover',e=>e.preventDefault());
    $('target').addEventListener('drop',e=>{
        e.preventDefault();
        let id=+e.dataTransfer.getData('text/plain');
        let slot=placed.findIndex(x=>x===undefined);
        if(slot<0)slot=placed.length;
        put(id,slot);
    });
                }
function pick(id){if(success||placed.includes(id))return;let pos=placed.findIndex(v=>v===undefined);if(pos<0)pos=placed.length;put(id,pos)}
function put(id,pos){if(success||!tiles.some(t=>t.id===id)||placed.includes(id))return;playIslandEffect('tap');let next=[...placed];while(next.length<=pos)next.push(undefined);if(next[pos]!==undefined){let empty=next.findIndex(v=>v===undefined);if(empty<0)empty=next.length;pos=empty;while(next.length<=pos)next.push(undefined)}next[pos]=id;placed=next;renderGame();}
function wordNow(){let values=placed.filter(v=>v!==undefined).map(tileValue);return current===34?values.slice(0,2).join('')+' '+values.slice(2).join(''):values.join('')}
      function normalizeWord(s) {
    return String(s)
        .normalize('NFC')
        .replace(/\u0640/g, '')
        .replace(/[\u064B-\u065F\u0670]/g, '')
        .replace(/[\u200C\u200D]/g, '')
        .replace(/\s+/g, '')
        .replace(/[يى]/g, 'ی')
        .replace(/ك/g, 'ک');
      }
$('undoBtn').onclick=()=>{if(success)return;let p=[...placed];for(let i=p.length-1;i>=0;i--)if(p[i]!==undefined){p[i]=undefined;break}placed=p;renderGame();};$('clearBtn').onclick=()=>{if(success)return;placed=[];renderGame();};

$('checkBtn').onclick=()=>{
  if(success)return;

  let w=wordNow();

  if(placed.filter(v=>v!==undefined).length!==answerUnits.length){
    $('feedback').textContent='همه‌ی حروف رو توی جای خودشون بذار.';
    $('feedback').className='feedback soft';
    return;
  }

  progressRepository.recordAttempt(data);

  if(stages[current].answers.some(a=>normalizeWord(a)===normalizeWord(w))){

    success=true;
    playIslandEffect('success');
    let earnedPearl=false;
    progressRepository.recordCorrect(data);

    if(!reviewMode){
      earnedPearl=awardStagePearl('word_'+current,data.awarded,current);
      data.completed[current]=true;
    }

    if(reviewMode)resolveReviewMistake('word_'+current);

    data.session=null;
    save();

$('feedback').textContent = '';
$('feedback').className = 'feedback';
rainReward();
    $('successActions').classList.remove('hidden');

    $('tiles').innerHTML='';
    $('target').innerHTML=`<div style="font-size:36px;font-weight:900;color:#ffe36e;text-shadow:0 0 14px #ffc94a88;padding:5px">${esc(w)} ✨</div>`;

    if(!reviewMode&&stages.length>0&&stages.every((_,i)=>!!data.completed[i])){
      setTimeout(showIslandCelebration,900);
    }

    return;
  }

  attempts++;
  markPearlFailure('word_'+current);
  progressRepository.recordWrong(data);

  if(reviewMode||attempts===1)recordReviewMistake('word_'+current);

  save();

  $('feedback').textContent='اشکالی نداره! دوباره حروف رو مرتب کن.';
  $('feedback').className='feedback soft';

  
};
function showIslandCelebration(){modal(`<div class="chest">🎁</div><h2>جزیره واژه‌سازی رو به پایان رسوندی!</h2><p>آفرین ${esc(data.name)}! همه‌ی مراحل این جزیره رو انجام دادی.</p><p>🦪 مرواریدهای این جزیره: ${fa(Object.keys(data.awarded).length)}</p><p><button class="action primary" id="celebrateClose">ادامه ماجراجویی</button></p>`);$('celebrateClose').onclick=closeModal}
$('nextBtn').onclick = () => {

  

  if (reviewMode) {

    let keys = Object.keys(data.mistakes||{});
    let currentKey = 'word_'+current;

    let options = keys.filter(key => key !== currentKey);

    if (options.length === 0 && keys.includes(currentKey)) {
      options = [currentKey];
    }

    if (options.length === 0) {
      renderReview();
      show('review');
      return;
    }

    let nextKey = options[Math.floor(Math.random() * options.length)];

    startReviewItem(nextKey);

    return;
  }

  const displayIndex=wordStageDisplayIndex(current);
  if (displayIndex>=0 && displayIndex < wordStageOrder.length - 1) {
    startStage(wordStageOrder[displayIndex+1]);
  } else {
    renderStages();
    show('stages');
  }

};

$('backStages').onclick = () => {if(reviewMode){renderReview();show('review');}else{renderStages();show('stages');}};
      
function renderStages(){
 $('stageList').innerHTML=wordStageOrder.map((stageId,displayIndex)=>{
  const done=!!data.completed[stageId];
  const unlocked=d.isTeacher()||displayIndex===0||wordStageOrder.slice(0,displayIndex).every(id=>!!data.completed[id]);
  return `<button class="stage ${done?'done':''}" data-stage="${stageId}" ${unlocked?'':'disabled'}>${done?'🦪':unlocked?'🐚':'🔒'} مرحله ${fa(displayIndex+1)}</button>`;
 }).join('');
 document.querySelectorAll('[data-stage]:not(:disabled)').forEach(button=>{button.onclick=()=>startStage(Number(button.dataset.stage));});
}
return Object.freeze({renderStages,startStage,stageIndex:()=>current,isReviewMode:()=>reviewMode,isSolved:()=>success,attempts:()=>attempts});
}g.DPWordBuilding=Object.freeze({create});})(window);