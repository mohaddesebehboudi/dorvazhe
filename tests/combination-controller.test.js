const test=require('node:test');
const assert=require('node:assert/strict');

class Element{
 constructor(){this.textContent='';this.value='';this.disabled=false;this.innerHTML='';this.style={};this.attributes={};this.classes=new Set();this.dataset={};this.classList={add:x=>this.classes.add(x),remove:x=>this.classes.delete(x),toggle:(x,on)=>on?this.classes.add(x):this.classes.delete(x)};}
 setAttribute(k,v){this.attributes[k]=v;}
 querySelector(){return new Element();}
 querySelectorAll(){return [];}
}
const elements=new Map();
global.window=global;
global.document={body:new Element(),querySelectorAll(){return [];},getElementById(id){if(!elements.has(id))elements.set(id,new Element());return elements.get(id);}};
require('../js/combination-controller.js');

function setup(){
 const data={combinationCompleted:{},combinationAwarded:{},combinationScore:0,name:'آزمون'};
 const calls={shown:[],saved:0,toast:[],rendered:[],attempt:0,correct:0,wrong:0,awarded:[],resolved:[],mistakes:[],failed:[],rewards:0};
 const rounds=[
  {t:'با',items:[['باران','🌧️',1],['ماه','🌙',0]]},
  {t:'بَ',items:[['ببر','🐯',1],['ماه','🌙',0]]},
  {t:'دا',items:[['دارو','💊',1],['ماه','🌙',0]]}
 ];
 const order=[0,1,2];
 const controller=DPCombination.create({
  data,rounds,stageOrder:order,stageDisplayIndex:id=>order.indexOf(id),
  $:id=>document.getElementById(id),document,fa:String,esc:String,
  toast:m=>calls.toast.push(m),show:id=>calls.shown.push(id),save:()=>calls.saved++,
  isTeacher:()=>false,progressRepository:{recordAttempt:()=>calls.attempt++,recordCorrect:()=>calls.correct++,recordWrong:()=>calls.wrong++},
  markPearlFailure:key=>calls.failed.push(key),recordReviewMistake:key=>calls.mistakes.push(key),
  resolveReviewMistake:key=>calls.resolved.push(key),awardStagePearl:key=>calls.awarded.push(key),
  rainReward:()=>calls.rewards++,playIslandEffect(){},renderReview(){},reviewController:{cancelRandom(){}},
  getBonusReviewActive:()=>false,setBonusReviewActive(){},getRandomReviewMode:()=>false,setRandomReviewMode(){}
 });
 return {controller,data,calls};
}

test('combination stages enforce sequential unlocks and render completion state',()=>{
 const {controller,data}=setup();
 controller.renderStages();
 assert.match(document.getElementById('combinationStageList').innerHTML,/آزمایش 1/);
 assert.equal(controller.startStage(1),undefined); // locked stages do not start
 assert.equal(controller.stageIndex(),0);
 data.combinationCompleted[0]=true;
 controller.startStage(1);
 assert.equal(controller.stageIndex(),1);
 assert.deepEqual(controller.stageOrder(),[0,1,2]);
});

test('teacher can open a locked combination stage',()=>{
 const {controller}=setup();
 const teacher=DPCombination.create({
  data:{combinationCompleted:{},combinationAwarded:{}},
  rounds:[{t:'با',items:[['باران','🌧️',1]]},{t:'بَ',items:[['ببر','🐯',1]]}],
  stageOrder:[0,1],stageDisplayIndex:id=>id,$:id=>document.getElementById(id),document,
  fa:String,esc:String,toast(){},show(){},save(){},isTeacher:()=>true,
  progressRepository:{recordAttempt(){},recordCorrect(){},recordWrong(){}},
  markPearlFailure(){},recordReviewMistake(){},resolveReviewMistake(){},awardStagePearl(){},
  rainReward(){},playIslandEffect(){},renderReview(){},reviewController:{cancelRandom(){}},
  getBonusReviewActive:()=>false,setBonusReviewActive(){},getRandomReviewMode:()=>false,setRandomReviewMode(){}
 });
 teacher.startStage(1);
 assert.equal(teacher.stageIndex(),1);
});

test('review mode can open a locked stage and is exposed by controller',()=>{
 const {controller}=setup();
 controller.startStage(2,true);
 assert.equal(controller.stageIndex(),2);
 assert.equal(controller.isReviewMode(),true);
 controller.prepareBonusReview();
 assert.equal(controller.isReviewMode(),true);
 assert.equal(controller.isSolved(),false);
 controller.setSolved(true);
 assert.equal(controller.isSolved(),true);
});
