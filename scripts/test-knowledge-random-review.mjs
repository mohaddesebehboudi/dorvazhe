import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const context={module:{exports:{}},
 resolve:({stageId})=>({type:'route-'+stageId,soundStage:stageId===20,alefStage:false,index:stageId})
}};
vm.runInNewContext(readFileSync('js/islands/knowledge-random-review.js','utf8'),context);
const flow=context.module.exports,router={resolve:({stageId})=>({type:'route-'+stageId,soundStage:stageId===20,alefStage:false,index:stageId})},log=[];
const callbacks={
 stopSoundGame:()=>log.push('stop'),clearTimers:()=>log.push('clear'),
 setStageState:x=>log.push(['state',x]),setSoundStageActive:x=>log.push(['sound',x]),
 stopIslandMusic:()=>log.push('stop-music'),startIslandAmbient:()=>log.push('ambient'),
 prepareUI:x=>log.push(['ui',x.route.type]),
 starters:{'route-19':()=>log.push('starter-19')},
 showKnowledgeGame:()=>log.push('show')
};
const result=flow.start({stageId:19,state:{totalStages:220,soundStagePositions:[],differenceQuestionCount:8},router,callbacks});
assert.equal(result.started,true);assert.equal(result.stageId,19);
assert.deepEqual(JSON.parse(JSON.stringify(log)),['stop','clear',['state',{stageId:19,reviewMode:true}],['sound',false],['ui','route-19'],'starter-19','show']);
const soundLog=[];
flow.start({stageId:20,state:{totalStages:220,soundStagePositions:[],differenceQuestionCount:8,currentSoundIsland:'knowledge',islandSoundEnabled:true},router,callbacks:{...callbacks,stopSoundGame:()=>soundLog.push('stop'),clearTimers:()=>soundLog.push('clear'),setStageState:()=>{},setSoundStageActive:()=>{},stopIslandMusic:()=>soundLog.push('stop-music'),startIslandAmbient:()=>soundLog.push('ambient'),prepareUI:()=>{},starters:{'route-20':()=>soundLog.push('starter')},showKnowledgeGame:()=>{}}});
assert.deepEqual(soundLog,['stop','clear','stop-music','starter']);
console.log('Knowledge random-review flow tests passed.');
