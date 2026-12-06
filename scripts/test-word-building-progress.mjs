import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const context = { module: { exports: {} } };
vm.runInNewContext(readFileSync('js/islands/word-building-progress.js', 'utf8'), context);
const {submit} = context.module.exports;

function makeData() {
  return {stats:{attempts:0,correct:0,wrong:0},streak:2,completed:{},awarded:{},session:{active:true}};
}

const calls=[];
let data=makeData();
let result=submit({
  data,stageId:3,correct:true,reviewMode:false,attempts:0,stageCount:2,
  callbacks:{
    awardPearl:(key)=>{calls.push(['award',key]);return true;},
    save:()=>calls.push(['save'])
  }
});
assert.equal(result.correct,true);
assert.equal(result.earnedPearl,true);
assert.equal(result.islandComplete,false);
assert.equal(data.completed[3],true);
assert.equal(data.stats.attempts,1);
assert.equal(data.stats.correct,1);
assert.equal(data.streak,3);
assert.equal(data.session,null);
assert.deepEqual(calls,[['award','word_3'],['save']]);

data=makeData();
const wrongCalls=[];
result=submit({
  data,stageId:1,correct:false,reviewMode:false,attempts:0,stageCount:4,
  callbacks:{
    markPearlFailure:key=>wrongCalls.push(['failure',key]),
    recordReviewMistake:key=>wrongCalls.push(['review',key]),
    save:()=>wrongCalls.push(['save'])
  }
});
assert.deepEqual({correct:result.correct,attempts:result.attempts},{correct:false,attempts:1});
assert.equal(data.stats.wrong,1);
assert.equal(data.streak,0);
assert.deepEqual(wrongCalls,[['failure','word_1'],['review','word_1'],['save']]);

data=makeData();
const reviewCalls=[];
result=submit({
  data,stageId:2,correct:true,reviewMode:true,attempts:1,stageCount:3,
  callbacks:{
    awardPearl:()=>{throw new Error('review must not award a pearl');},
    resolveReview:key=>reviewCalls.push(key),
    save:()=>reviewCalls.push('saved')
  }
});
assert.equal(result.islandComplete,false);
assert.equal(data.completed[2],undefined);
assert.deepEqual(reviewCalls,['word_2','saved']);

data=makeData();
let reviewMistakes=0;
submit({
  data,stageId:0,correct:false,reviewMode:false,attempts:1,stageCount:2,
  callbacks:{recordReviewMistake:()=>reviewMistakes++}
});
assert.equal(reviewMistakes,0,'only first non-review failure is recorded');

data=makeData();
data.completed[1]=true;
result=submit({
  data,stageId:0,correct:true,reviewMode:false,attempts:0,stageCount:2,
  callbacks:{awardPearl:()=>false}
});
assert.equal(result.islandComplete,true);
console.log('Word-building progress workflow tests passed.');
