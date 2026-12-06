import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const context={module:{exports:{}}};
vm.runInNewContext(readFileSync('js/islands/sentence-building-ui.js','utf8'),context);
const {create}=context.module.exports;

const elements=new Map();
const selectors={};
function element(id){
  if(!elements.has(id))elements.set(id,{id,innerHTML:'',textContent:'',className:'',style:{},classList:{toggle(){},remove(){},add(){}},dataset:{},onclick:null,ondragstart:null,ondragover:null,ondrop:null});
  return elements.get(id);
}
const document={
  getElementById:element,
  querySelectorAll(selector){return selectors[selector]||[];}
};
let state={
  stageOrder:[0,1,2],completed:{0:true},teacherMode:false,
  parts:['من','آب','می‌خورم','.'],displayIndex:1,stageCount:3,
  placed:[undefined,2],tokens:[{id:0,v:'من'},{id:1,v:'آب'},{id:2,v:'می‌خورم'},{id:3,v:'.'}],done:false
};
const calls=[];
const ui=create({
  document,getState:()=>state,formatNumber:n=>String(n),escapeHtml:s=>s,
  onStart:id=>calls.push(['start',id]),
  onPlace:(id,pos)=>calls.push(['place',id,pos]),
  onRemove:pos=>calls.push(['remove',pos]),
  onTap:()=>calls.push(['tap'])
});

ui.renderStages();
assert.match(element('sentenceStageList').innerHTML,/جمله 1/);
assert.match(element('sentenceStageList').innerHTML,/disabled/);
const stageButton={dataset:{sentenceStage:'1'},onclick:null};
selectors['[data-sentence-stage]:not(:disabled)']=[stageButton];
ui.renderStages();
stageButton.onclick();
assert.deepEqual(calls.pop(),['start',1]);

const tile={dataset:{sentenceTile:'1'},onclick:null,ondragstart:null};
const slot={dataset:{sentenceSlot:'2'},onclick:null,ondragover:null,ondrop:null};
selectors['[data-sentence-tile]']=[tile];
selectors['[data-sentence-slot]']=[slot];
ui.renderGame();
assert.match(element('sentenceTarget').innerHTML,/data-sentence-slot="0"/);
assert.match(element('sentenceTiles').innerHTML,/data-sentence-tile="1"/);
tile.onclick();
assert.deepEqual(calls.pop(),['place',1,0]);
slot.onclick();
assert.deepEqual(calls.pop(),['remove',2]);

let prevented=false;
slot.ondrop({preventDefault(){prevented=true;},dataTransfer:{getData:()=> '3'}});
assert.equal(prevented,true);
assert.deepEqual(calls.pop(),['place',3,2]);

let targetPrevented=false;
element('sentenceTarget').ondrop({preventDefault(){targetPrevented=true;},dataTransfer:{getData:()=> '0'}});
assert.equal(targetPrevented,true);
assert.deepEqual(calls.pop(),['place',0,0]);

state.done=true;
ui.renderGame();
tile.onclick();
assert.equal(calls.length,0);
console.log('Sentence-building UI tests passed.');
