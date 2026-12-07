import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const routerContext={module:{exports:{}}};
vm.runInNewContext(readFileSync('js/islands/knowledge-stage-router.js','utf8'),routerContext);
const flowContext={module:{exports:{}}};
vm.runInNewContext(readFileSync('js/islands/knowledge-stage-flow.js','utf8'),flowContext);
const flow=flowContext.module.exports;
const state={stageOrder:[0,1,2],completed:{0:true},teacherMode:false,totalStages:220,soundStagePositions:[],differenceQuestionCount:0,currentSoundIsland:'knowledge',islandSoundEnabled:true,knowledgeScore:7};
function callbacks(log){
 return {
  stopSoundGame:()=>log.push('stop-sound'),toast:m=>log.push(['toast',m]),
  clearTimers:()=>log.push('clear-timers'),
  setStageState:s=>log.push(['state',s]),
  setSoundStageActive:v=>log.push(['sound-active',v]),
  stopIslandMusic:()=>log.push('stop-music'),startIslandAmbient:()=>log.push('ambient'),
  prepareUI:c=>log.push(['ui',c]),
  starters:{'alef-find':r=>log.push(['start-alef-find',r.target]),external:r=>log.push(['external',r.index])},
  showKnowledgeGame:()=>log.push('show')
 };
}
let log=[];
let result=flow.start({index:2,state,callbacks:callbacks(log),router:routerContext.module.exports});
assert.equal(result.started,false);
assert.equal(result.reason,'locked');
assert.deepEqual(log,['stop-sound',['toast','اول مرحله‌های قبلی را کامل کن.']]);

log=[];
result=flow.start({index:1,review:true,state,callbacks:callbacks(log),router:routerContext.module.exports});
assert.equal(result.started,true);
assert.equal(result.stageId,1);
assert.equal(result.route.type,'alef-find');
assert.deepEqual(JSON.parse(JSON.stringify(log.slice(0,5))),['stop-sound','clear-timers',['state',{displayIndex:1,stageId:1,reviewMode:true}],['sound-active',false],'ambient']);
assert.equal(log.at(-1),'show');
assert.ok(log.some(x=>Array.isArray(x)&&x[0]==='start-alef-find'&&x[1]==='ا'));

log=[];
result=flow.start({index:2,teacherMode:true,state:{...state,teacherMode:true},stableIdOverride:166,callbacks:callbacks(log),router:routerContext.module.exports});
assert.equal(result.started,true);
assert.equal(result.stageId,166);
assert.equal(result.route.type,'external');
assert.ok(log.some(x=>Array.isArray(x)&&x[0]==='external'&&x[1]===0));
assert.equal(log.at(-1),'show');
console.log('Knowledge stage flow tests passed.');
