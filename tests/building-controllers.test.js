const test=require('node:test');
const assert=require('node:assert/strict');

class Element{
 constructor(){this.textContent='';this.innerHTML='';this.value='';this.disabled=false;this.style={};this.dataset={};this.className='';this.classList={add(){},remove(){},toggle(){}};}
 addEventListener(){}
 setAttribute(){}
 contains(){return false;}
}
const elements=new Map();
global.window=global;
global.document={
 body:new Element(),
 getElementById(id){if(!elements.has(id))elements.set(id,new Element());return elements.get(id);},
 querySelectorAll(){return [];},
 elementFromPoint(){return null;}
};
require('../js/word-building-controller.js');
require('../js/sentence-building-controller.js');

function deps(){
 const data={completed:{},awarded:{},sentenceCompleted:{},sentenceAwarded:{},mistakes:{},awarded:{},name:'test'};
 const noop=()=>{};
 return {data,$:id=>document.getElementById(id),document,fa:String,esc:String,toast:noop,show:noop,save:noop,
  isTeacher:()=>false,playIslandEffect:noop,progressRepository:{recordAttempt:noop,recordCorrect:noop,recordWrong:noop},
  awardStagePearl:()=>false,resolveReviewMistake:noop,rainReward:noop,markPearlFailure:noop,
  recordReviewMistake:noop,modal:noop,closeModal:noop,renderReview:noop,startReviewItem:noop};
}

test('word-building controller exposes island lifecycle and state',()=>{
 const d=deps();
 const controller=DPWordBuilding.create({...d,stages:[{answers:['بابا'],tiles:['ب','ا','ب','ا']}],stageOrder:[0],stageDisplayIndex:id=>id,shuffle:a=>a});
 assert.equal(typeof controller.renderStages,'function');
 assert.equal(typeof controller.startStage,'function');
 assert.equal(controller.stageIndex(),0);
 assert.equal(controller.isSolved(),false);
});

test('sentence-building controller owns sentence bank and stage ordering',()=>{
 const controller=DPSentenceBuilding.create(deps());
 assert.equal(controller.sentences().length,47);
 assert.equal(controller.stageOrder().length,47);
 assert.equal(typeof controller.startSentence,'function');
 assert.equal(typeof controller.renderStages,'function');
 assert.equal(controller.isSolved(),false);
});
