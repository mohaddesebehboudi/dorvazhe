import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const context={module:{exports:{}}};
vm.runInNewContext(readFileSync('js/systems/game-progress.js','utf8'),context);
const {create}=context.module.exports;
function fixture(){
 const calls=[];
 const data={stats:{attempts:0,correct:0,wrong:0},streak:2,pearls:3,pearlFailed:{},mistakes:{}};
 const mistakeReview={
  record:(items,key)=>{calls.push(['record',key]);const item=items[key]||(items[key]={count:0,reviewCorrect:0});item.count++;return item;},
  resolve:(items,key)=>{calls.push(['resolve',key]);if(!items[key])return false;items[key].reviewCorrect++;return items[key].reviewCorrect>=2;}
 };
 return {calls,data,service:create({data,mistakeReview,onPearlFailure:key=>calls.push(['failure-sound',key])})};
}
let {calls,data,service}=fixture();
assert.deepEqual({...service.recordAnswer(true)},{attempts:1,correct:1,wrong:0,streak:3});
assert.deepEqual({...service.recordAnswer(false)},{attempts:2,correct:1,wrong:1,streak:0});
assert.equal(data.stats.attempts,2);
assert.equal(data.stats.correct,1);
assert.equal(data.stats.wrong,1);
assert.equal(data.streak,0);
assert.deepEqual(service.recordMistake('word_2'),{count:1,reviewCorrect:0});
assert.equal(service.resolveMistake('word_2'),false,'the first correct review keeps the item');
assert.equal(service.resolveMistake('word_2'),true,'the second correct review resolves the item');
assert.equal(data.mistakes.word_2.reviewCorrect,2);
assert.deepEqual(calls,[['record','word_2'],['resolve','word_2'],['resolve','word_2']]);
service.markPearlFailure('word_2');
assert.equal(data.pearlFailed.word_2,true);
assert.deepEqual(calls.at(-1),['failure-sound','word_2']);
assert.equal(service.awardPearl('word_2',{},2),false,'a failed stage cannot earn a pearl');
assert.equal(service.awardPearl('word_3',data.awarded||(data.awarded={}),3),true);
assert.equal(data.pearls,4);
assert.equal(service.awardPearl('word_3',data.awarded,3),false,'the same stage cannot earn twice');
assert.throws(()=>create({data}),/mistakeReview service is required/);
assert.throws(()=>create({mistakeReview:{record(){},resolve(){}}}),/data state is required/);
console.log('Shared game progress service tests passed.');
