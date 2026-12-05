import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const context={module:{exports:{}}};
vm.runInNewContext(readFileSync('js/islands/combination.js','utf8'),context);
const {create}=context.module.exports;
const data=create({formatNumber:n=>'FA'+n});

assert.equal(data.rounds.length,34);
assert.deepEqual(Array.from(data.stageOrder),[
  0,1,22,...Array.from({length:19},(_,i)=>i+2),21,
  ...Array.from({length:9},(_,i)=>i+23),32,33
]);
assert.equal(new Set(data.stageOrder).size,34);
assert.equal(data.getDisplayIndex(0),0);
assert.equal(data.getDisplayIndex(22),2);
assert.equal(data.getDisplayIndex(2),3);
assert.equal(data.getDisplayIndex(21),22);
assert.equal(data.getDisplayIndex(33),33);
assert.equal(data.getDisplayIndex(999),-1);

assert.equal(data.rounds[3].connect,true);
assert.equal(data.rounds[5].connect,true);
assert.equal(data.rounds[21].mode,'pictureQuiz');
assert.equal(data.rounds[22].mode,'balloons');
assert.equal(data.rounds[32].t,'بی‍');
assert.equal(data.rounds[33].t,'بی');
assert.equal(data.rounds[21].title,'آزمایش FA22');

assert.equal(data.pictureTargets.length,10);
assert.equal(data.pictureQuestions.length,10);
assert.equal(data.bonusReviewQuestions.length,10);
assert.equal(data.bonusKnowledgeQuestions.length,39);
assert.equal(data.balloonWords.length,10);
assert.equal(data.bonusReviewQuestions[0].id,'independent-picture-0');
assert.equal(data.bonusKnowledgeQuestions[0].sourceStageId,13);
assert.equal(data.balloonWords.filter(item=>item[3]).length,5);

const input=[{id:0},{id:1},{id:2},{id:3}];
const before=input.map(item=>item.id);
const shuffled=data.shuffle(input,()=>0.4);
assert.deepEqual(input.map(item=>item.id),before,'shuffle must not mutate source array');
assert.deepEqual([...shuffled].sort((a,b)=>a.id-b.id).map(item=>item.id),before);
const unchanged=data.shuffle(input,()=>0.999999);
assert.notDeepEqual(unchanged.map(item=>item.id),before,'unchanged shuffle must force a swap');
console.log('Combination island data and helpers tests passed.');
