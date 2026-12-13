const test=require('node:test');
const assert=require('node:assert/strict');
global.window=global;
require('../js/spelling-controller.js');

test('spelling controller exposes stable stage order and display indexes',()=>{
  const c=DPSpelling.create({words:['آب','باد'],getCompleted:()=>({}),isTeacher:()=>false});
  assert.deepEqual(c.stageOrder(),[0,1]);
  assert.equal(c.displayIndex(1),1);
  assert.equal(c.displayIndex(9),-1);
});

test('spelling stages unlock sequentially and teacher/review routes bypass locks',()=>{
  let completed={};let teacher=false;
  const c=DPSpelling.create({words:['آب','باد','باران'],getCompleted:()=>completed,isTeacher:()=>teacher});
  assert.equal(c.isUnlocked(0),true);
  assert.equal(c.isUnlocked(1),false);
  assert.equal(c.start(1),false);
  completed={0:true};
  assert.equal(c.start(1),true);
  teacher=true;
  assert.equal(c.isUnlocked(2),true);
  teacher=false;
  assert.equal(c.start(2,true),true);
});

test('starting a spelling stage resets exercise state and tracks completion',()=>{
  const c=DPSpelling.create({words:['آب'],getCompleted:()=>({}),isTeacher:()=>false});
  assert.equal(c.start(0),true);
  c.recordAttempt();c.markSolved();
  assert.equal(c.current(),0);
  assert.equal(c.attempts(),1);
  assert.equal(c.isSolved(),true);
  assert.equal(c.start(0,true),true);
  assert.equal(c.attempts(),0);
  assert.equal(c.isSolved(),false);
  assert.equal(c.isReviewMode(),true);
});
