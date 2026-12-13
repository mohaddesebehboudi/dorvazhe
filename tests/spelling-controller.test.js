const test=require('node:test');
const assert=require('node:assert/strict');

class Element{
  constructor(){this.textContent='';this.value='';this.disabled=false;this.innerHTML='';this.style={};this.attributes={};this.classes=new Set();}
  setAttribute(k,v){this.attributes[k]=v;}
  addEventListener(){}
  focus(){}
  classList={add:(x)=>this.classes.add(x),remove:(x)=>this.classes.delete(x),toggle:(x,on)=>on?this.classes.add(x):this.classes.delete(x)};
}
const elements=new Map();
global.window=global;
global.document={
  getElementById(id){if(!elements.has(id))elements.set(id,new Element());return elements.get(id);},
  querySelectorAll(){return [];}
};
global.Audio=class{constructor(){this.currentTime=0;}pause(){}play(){return Promise.resolve();}};
require('../js/spelling-controller.js');

function setup(words=['آب','باد']){
  let data={spellingCompleted:{},spellingAwarded:{},pearls:0};
  const calls={attempt:0,correct:0,wrong:0,failed:[],mistakes:[],resolved:[],saved:0,rewards:0,shown:[]};
  const controller=DPSpelling.create({
    words,getData:()=>data,isTeacher:()=>false,normalizeWord:x=>String(x).trim(),fa:String,
    show:id=>calls.shown.push(id),toast(){},save:()=>calls.saved++,
    progressRepository:{
      recordAttempt:()=>calls.attempt++,recordCorrect:()=>calls.correct++,recordWrong:()=>calls.wrong++
    },
    markPearlFailure:key=>calls.failed.push(key),
    recordReviewMistake:key=>calls.mistakes.push(key),
    resolveReviewMistake:key=>calls.resolved.push(key),
    rainReward:()=>calls.rewards++,renderReview(){}
  });
  return {controller,calls,getData:()=>data};
}

test('spelling controller exposes stable stage order and display indexes',()=>{
  const {controller}=setup();
  assert.deepEqual(controller.stageOrder(),[0,1]);
  assert.equal(controller.displayIndex(1),1);
  assert.equal(controller.displayIndex(9),-1);
});

test('spelling stages unlock sequentially and teacher/review routes bypass locks',()=>{
  const {controller,getData}=setup();
  assert.equal(controller.isUnlocked(0),true);
  assert.equal(controller.isUnlocked(1),false);
  assert.equal(controller.start(1),false);
  getData().spellingCompleted[0]=true;
  assert.equal(controller.start(1),true);
  assert.equal(controller.current(),1);
  assert.equal(controller.start(0,true),true);
  assert.equal(controller.isReviewMode(),true);
});

test('correct answer records completion, pearl, feedback and reward',()=>{
  const {controller,calls,getData}=setup(['آب']);
  controller.start(0);
  document.getElementById('spellingAnswer').value='آب';
  controller.check();
  assert.equal(controller.isSolved(),true);
  assert.equal(getData().spellingCompleted[0],true);
  assert.equal(getData().spellingAwarded[0],true);
  assert.equal(getData().pearls,1);
  assert.equal(calls.attempt,1);
  assert.equal(calls.correct,1);
  assert.equal(calls.saved,1);
  assert.equal(calls.rewards,1);
});

test('wrong answer records mistake and failure, then permits another attempt',()=>{
  const {controller,calls}=setup(['آب']);
  controller.start(0);
  document.getElementById('spellingAnswer').value='باد';
  controller.check();
  assert.equal(controller.isSolved(),false);
  assert.equal(controller.attempts(),1);
  assert.deepEqual(calls.failed,['spelling_0']);
  assert.deepEqual(calls.mistakes,['spelling_0']);
  assert.equal(calls.wrong,1);
  assert.equal(calls.saved,1);
});

test('review success resolves the existing mistake without awarding island completion',()=>{
  const {controller,calls,getData}=setup(['آب']);
  controller.start(0,true);
  document.getElementById('spellingAnswer').value='آب';
  controller.check();
  assert.deepEqual(calls.resolved,['spelling_0']);
  assert.equal(getData().spellingCompleted[0],undefined);
  assert.equal(getData().pearls,0);
});
