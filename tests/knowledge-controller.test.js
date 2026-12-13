const test=require('node:test');
const assert=require('node:assert/strict');

class Element{
 constructor(){this.textContent='';this.value='';this.disabled=false;this.innerHTML='';this.style={};this.attributes={};this.children=[];this.classes=new Set();this.classList={add:x=>this.classes.add(x),remove:x=>this.classes.delete(x),toggle:(x,on)=>on?this.classes.add(x):this.classes.delete(x)};}
 setAttribute(k,v){this.attributes[k]=v;}
 querySelector(){return new Element();}
 querySelectorAll(){return [];}
}
const elements=new Map();
global.window=global;
global.location={origin:'https://example.test'};
global.addEventListener=()=>{};
global.document={body:new Element(),addEventListener(){},getElementById(id){if(!elements.has(id))elements.set(id,new Element());return elements.get(id);},querySelectorAll(){return [];}};
require('../js/knowledge-controller.js');

function setup(){
 const data={knowledgeCompleted:{},knowledgeAwarded:{},pearls:0,knowledgeScore:0};
 const calls={rendered:[],shown:[],attempt:0,correct:0,wrong:0,failed:[],mistakes:[],resolved:[],awarded:[],saved:0,rewards:0,stopped:0,cancelled:0};
 const controller=DPKnowledge.create({
  data,stageOrder:[0,1,2],totalStages:3,isTeacher:()=>false,getElement:id=>document.getElementById(id),
  getDocument:()=>document,fa:String,esc:String,toast(){},show:id=>calls.shown.push(id),
  save:()=>calls.saved++,progressRepository:{recordAttempt:()=>calls.attempt++,recordCorrect:()=>calls.correct++,recordWrong:()=>calls.wrong++},
  markPearlFailure:key=>calls.failed.push(key),recordReviewMistake:key=>calls.mistakes.push(key),
  resolveReviewMistake:key=>calls.resolved.push(key),awardStagePearl:(key)=>calls.awarded.push(key),
  rainReward:()=>calls.rewards++,renderReview(){},reviewController:{cancelRandom:()=>calls.cancelled++},
  getBonusReviewActive:()=>false,setBonusReviewActive(){},getRandomReviewMode:()=>false,setRandomReviewMode(){},
  advanceRandomReview(){},startBonusKnowledgeQuestion(){},stopKnowledgeSoundGame:()=>calls.stopped++,
  resetExercise(){},renderExercise:(id,index)=>calls.rendered.push([id,index])
 });
 return {controller,data,calls};
}

test('knowledge stages render and unlock sequentially',()=>{
 const {controller,data}=setup();
 controller.renderStages();
 assert.match(document.getElementById('knowledgeStageList').innerHTML,/مرحله 1/);
 assert.equal(controller.isUnlocked(0),true);
 assert.equal(controller.isUnlocked(1),false);
 assert.equal(controller.startStage(1),false);
 data.knowledgeCompleted[0]=true;
 assert.equal(controller.isUnlocked(1),true);
});

test('starting a stage initializes state and dispatches its exercise renderer',()=>{
 const {controller,calls,data}=setup();
 data.knowledgeCompleted[0]=true;
 assert.equal(controller.startStage(1),true);
 assert.equal(controller.currentStage(),1);
 assert.equal(controller.displayIndex(),1);
 assert.equal(controller.isLocked(),false);
 assert.deepEqual(calls.rendered,[[1,1]]);
 assert.deepEqual(calls.shown,['knowledgeGame']);
});

test('correct and wrong answers update shared statistics and mistakes',()=>{
 const {controller,data,calls}=setup();
 controller.startStage(0);
 controller.correct();
 controller.wrong();
 assert.equal(data.knowledgeScore,1);
 assert.equal(calls.attempt,2);
 assert.equal(calls.correct,1);
 assert.equal(calls.wrong,1);
 assert.deepEqual(calls.failed,['knowledge_0']);
 assert.deepEqual(calls.mistakes,['knowledge_0']);
 assert.equal(calls.saved,1);
});

test('finishing a stage persists completion, awards once through repository and locks input',()=>{
 const {controller,data,calls}=setup();
 controller.startStage(0);
 controller.finishStage();
 controller.finishStage();
 assert.equal(controller.isLocked(),true);
 assert.equal(data.knowledgeCompleted[0],true);
 assert.deepEqual(calls.awarded,['knowledge_0']);
 assert.equal(calls.saved,1);
 assert.equal(calls.rewards,1);
});

test('review completion resolves mistake without changing island completion',()=>{
 const {controller,data,calls}=setup();
 controller.startStage(0,true,2);
 controller.finishStage();
 assert.deepEqual(calls.resolved,['knowledge_2']);
 assert.equal(data.knowledgeCompleted[2],undefined);
 assert.equal(calls.awarded.length,0);
});
