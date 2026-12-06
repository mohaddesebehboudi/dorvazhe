import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const context={module:{exports:{}}};
vm.runInNewContext(readFileSync('js/islands/combination-progress.js','utf8'),context);
const {submit}=context.module.exports;

function makeData(){
  return {
    stats:{attempts:0,correct:0,wrong:0},streak:3,
    combinationCompleted:{},combinationAwarded:{},combinationScore:0
  };
}

let data=makeData();
const calls=[];
let result=submit({
  data,stageId:4,chosenIds:[0,2],correctIds:[0,2],attempts:0,
  callbacks:{
    playSuccess:()=>calls.push('sound'),
    awardPearl:(key,awarded,id)=>{calls.push(['pearl',key,id]);return true;},
    save:()=>calls.push('save')
  }
});
assert.equal(result.correct,true);
assert.equal(result.attempts,0);
assert.deepEqual(Array.from(result.wrongIds),[]);
assert.equal(data.stats.attempts,1);
assert.equal(data.stats.correct,1);
assert.equal(data.stats.wrong,0);
assert.equal(data.streak,4);
assert.equal(data.combinationScore,1);
assert.equal(data.combinationCompleted[4],true);
assert.deepEqual(calls,['sound',['pearl','combination_4',4],'save']);

data=makeData();
const wrongCalls=[];
result=submit({
  data,stageId:2,chosenIds:[0,1],correctIds:[0,3],attempts:0,
  callbacks:{
    markPearlFailure:key=>wrongCalls.push(['failure',key]),
    recordReviewMistake:key=>wrongCalls.push(['mistake',key]),
    save:()=>wrongCalls.push('save')
  }
});
assert.equal(result.correct,false);
assert.equal(result.attempts,1);
assert.deepEqual(Array.from(result.wrongIds),[1]);
assert.equal(data.stats.attempts,1);
assert.equal(data.stats.wrong,1);
assert.equal(data.streak,0);
assert.deepEqual(wrongCalls,[['failure','combination_2'],['mistake','combination_2'],'save']);

data=makeData();
let registered=0;
result=submit({data,stageId:5,chosenIds:[0],correctIds:[0,1],attempts:1,
  callbacks:{recordReviewMistake:()=>registered++}});
assert.equal(result.attempts,2);
assert.equal(registered,0,'only first normal-mode mistake is registered');

data=makeData();
let emptyMistakes=0;
result=submit({data,stageId:5,chosenIds:[],correctIds:[0],attempts:0,
  callbacks:{recordReviewMistake:()=>emptyMistakes++}});
assert.equal(result.correct,false);
assert.equal(emptyMistakes,0,'empty submission must not register a review mistake');

data=makeData();
const reviewCalls=[];
result=submit({
  data,stageId:7,chosenIds:[1],correctIds:[1],attempts:2,reviewMode:true,
  callbacks:{
    resolveReview:key=>reviewCalls.push(['resolve',key]),
    awardPearl:()=>{throw new Error('review mode must not award a pearl');},
    save:()=>reviewCalls.push('save')
  }
});
assert.equal(result.correct,true);
assert.equal(data.combinationCompleted[7],undefined);
assert.equal(data.combinationScore,0);
assert.deepEqual(reviewCalls,[['resolve','combination_7'],'save']);

data=makeData();
data.combinationCompleted[3]=true;
result=submit({data,stageId:3,chosenIds:[0],correctIds:[0],attempts:0});
assert.equal(data.combinationScore,0,'replaying a completed stage must not increase score');

console.log('Combination progress workflow tests passed.');
