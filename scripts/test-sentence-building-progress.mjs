import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const context={module:{exports:{}}};
vm.runInNewContext(readFileSync('js/islands/sentence-building-progress.js','utf8'),context);
const {submit}=context.module.exports;

function makeData(){
  return {stats:{attempts:0,correct:0,wrong:0},streak:4,sentenceCompleted:{},sentenceAwarded:{},mistakes:{}};
}

let data=makeData();
const calls=[];
let result=submit({
  data,stageId:3,correct:true,reviewMode:false,attempts:0,
  callbacks:{
    playSuccess:()=>calls.push('sound'),
    awardPearl:(key,awarded,id)=>{calls.push(['award',key,awarded,id]);return true;},
    save:()=>calls.push('save')
  }
});
assert.deepEqual({correct:result.correct,attempts:result.attempts,earnedPearl:result.earnedPearl},{correct:true,attempts:0,earnedPearl:true});
assert.equal(data.stats.attempts,1);
assert.equal(data.stats.correct,1);
assert.equal(data.stats.wrong,0);
assert.equal(data.streak,5);
assert.equal(data.sentenceCompleted[3],true);
assert.deepEqual(calls,['sound',['award','sentence_3',data.sentenceAwarded,3],'save']);

data=makeData();
const reviewCalls=[];
result=submit({
  data,stageId:7,correct:true,reviewMode:true,attempts:2,
  callbacks:{
    playSuccess:()=>reviewCalls.push('sound'),
    awardPearl:()=>{throw new Error('review must not award a pearl');},
    resolveReview:key=>reviewCalls.push(['resolve',key]),
    save:()=>reviewCalls.push('save')
  }
});
assert.equal(result.correct,true);
assert.equal(result.attempts,2);
assert.equal(data.sentenceCompleted[7],undefined);
assert.deepEqual(reviewCalls,['sound',['resolve','sentence_7'],'save']);

data=makeData();
const wrongCalls=[];
result=submit({
  data,stageId:1,correct:false,reviewMode:false,attempts:0,
  callbacks:{
    markPearlFailure:key=>wrongCalls.push(['failure',key]),
    recordReviewMistake:key=>wrongCalls.push(['mistake',key]),
    save:()=>wrongCalls.push('save')
  }
});
assert.equal(result.correct,false);
assert.equal(result.attempts,1);
assert.equal(data.stats.attempts,1);
assert.equal(data.stats.wrong,1);
assert.equal(data.streak,0);
assert.deepEqual(wrongCalls,[['failure','sentence_1'],['mistake','sentence_1'],'save']);

data=makeData();
let registered=0;
result=submit({data,stageId:2,correct:false,reviewMode:false,attempts:1,
  callbacks:{recordReviewMistake:()=>registered++}});
assert.equal(result.attempts,2);
assert.equal(registered,0,'only first normal-mode mistake is registered');

data=makeData();
let reviewMistakes=0;
result=submit({data,stageId:4,correct:false,reviewMode:true,attempts:1,
  callbacks:{recordReviewMistake:()=>reviewMistakes++}});
assert.equal(result.attempts,2);
assert.equal(reviewMistakes,1,'review-mode mistakes are registered again');

console.log('Sentence-building progress workflow tests passed.');
