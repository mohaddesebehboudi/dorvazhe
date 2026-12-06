import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const context={module:{exports:{}}};
vm.runInNewContext(readFileSync('js/islands/knowledge-progress.js','utf8'),context);
const progress=context.module.exports;
function makeData(){return {stats:{attempts:0,correct:0,wrong:0},streak:2,knowledgeScore:0,knowledgeCompleted:{},knowledgeAwarded:{}};}

let data=makeData();
progress.correct({data});
assert.deepEqual(data.stats,{attempts:1,correct:1,wrong:0});
assert.equal(data.streak,3);
assert.equal(data.knowledgeScore,1);
progress.correct({data,bonusReview:true});
assert.equal(data.knowledgeScore,1,'bonus review does not increase knowledge score');
assert.equal(data.stats.correct,2);

data=makeData();
const wrongCalls=[];
progress.wrong({data,stageId:8,reviewMode:false,callbacks:{
 markPearlFailure:key=>wrongCalls.push(['pearl-failure',key]),
 recordReviewMistake:key=>wrongCalls.push(['review-mistake',key]),
 save:()=>wrongCalls.push('save')
}});
assert.deepEqual(data.stats,{attempts:1,correct:0,wrong:1});
assert.equal(data.streak,0);
assert.deepEqual(wrongCalls,[['pearl-failure','knowledge_8'],['review-mistake','knowledge_8'],'save']);

data=makeData();
const reviewWrong=[];
progress.wrong({data,stageId:4,reviewMode:true,callbacks:{
 markPearlFailure:key=>reviewWrong.push(['pearl-failure',key]),
 recordReviewMistake:key=>reviewWrong.push(['review-mistake',key]),
 save:()=>reviewWrong.push('save')
}});
assert.deepEqual(reviewWrong,[['review-mistake','knowledge_4'],'save']);

data=makeData();
const bonusWrong=[];
progress.wrong({data,stageId:3,bonusReview:true,callbacks:{
 markPearlFailure:key=>bonusWrong.push('pearl-failure'),
 recordReviewMistake:key=>bonusWrong.push('review-mistake'),
 save:()=>bonusWrong.push('save')
}});
assert.deepEqual(bonusWrong,['save']);

data=makeData();
const calls=[];
let result=progress.finish({data,stageId:6,callbacks:{
 setLocked:value=>calls.push(['locked',value]),
 clearTimers:()=>calls.push('clear-timers'),
 updateProgress:()=>calls.push('progress'),
 awardPearl:(key,awarded,id)=>calls.push(['pearl',key,id]),
 save:()=>calls.push('save'),
 rainReward:()=>calls.push('reward')
}});
assert.equal(result.finished,true);
assert.equal(data.knowledgeCompleted[6],true);
assert.deepEqual(calls,[['locked',true],'clear-timers','progress',['pearl','knowledge_6',6],'save','reward']);

data=makeData();
const reviewCalls=[];
progress.finish({data,stageId:5,reviewMode:true,callbacks:{
 setLocked:value=>reviewCalls.push(['locked',value]),
 clearTimers:()=>reviewCalls.push('clear-timers'),
 resolveReview:key=>reviewCalls.push(['resolve',key]),
 awardPearl:()=>{throw new Error('review must not award pearl');},
 save:()=>reviewCalls.push('save'),
 rainReward:()=>reviewCalls.push('reward')
}});
assert.equal(data.knowledgeCompleted[5],undefined);
assert.deepEqual(reviewCalls,[['locked',true],'clear-timers',['resolve','knowledge_5'],'save','reward']);

data=makeData();
const bonusFinish=[];
progress.finish({data,stageId:2,bonusReview:true,callbacks:{
 setLocked:value=>bonusFinish.push(['locked',value]),
 clearTimers:()=>bonusFinish.push('clear-timers'),
 resolveReview:()=>bonusFinish.push('resolve'),
 awardPearl:()=>bonusFinish.push('pearl'),
 save:()=>bonusFinish.push('save'),
 rainReward:()=>bonusFinish.push('reward')
}});
assert.equal(data.knowledgeCompleted[2],undefined);
assert.deepEqual(bonusFinish,[['locked',true],'clear-timers','save','reward']);

result=progress.finish({data,stageId:1,locked:true,callbacks:{setLocked:()=>{throw new Error('locked stage must be ignored');}}});
assert.equal(result.finished,false);
console.log('Knowledge progress workflow tests passed.');
