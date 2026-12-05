import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

class MockElement {
  constructor(name='div') {
    this.name=name;
    this.dataset={};
    this.style={};
    this.attributes={};
    this.children=[];
    this.listeners={};
    this.classes=new Set();
    this.classList={
      add:(...names)=>names.forEach(name=>this.classes.add(name)),
      remove:(...names)=>names.forEach(name=>this.classes.delete(name)),
      contains:name=>this.classes.has(name)
    };
    this.textContent='';
    this.innerHTML='';
    this.offsetWidth=40;
    this.offsetHeight=40;
    this.disabled=false;
  }
  append(element){this.children.push(element);}
  replaceChildren(...elements){this.children=[...elements];}
  addEventListener(name,fn){this.listeners[name]=fn;}
  removeEventListener(name){delete this.listeners[name];}
  setAttribute(name,value){this.attributes[name]=String(value);}
  getBoundingClientRect(){
    if(this.name==='board')return {left:0,top:0,width:400,height:400};
    if(this.name==='target')return {left:170,top:170,width:60,height:60};
    return {left:20,top:20,width:40,height:40};
  }
  querySelector(selector){return this.parts?.[selector]||null;}
  remove(){this.removed=true;}
}

const elements=new Map();
for(const id of ['combinationGame','combinationOptions','combinationStudentLabel','combinationStageLabel',
  'combinationRoundCount','combinationTarget','combinationFeedback','combinationCheck','combinationNext']){
  elements.set(id,new MockElement(id));
}
elements.get('combinationGame').querySelector=()=>new MockElement('target-shell');
elements.get('combinationNext').classList.add('hidden');
let documentListeners={};
const document={
  createElement:()=>{const board=new MockElement('board');board.parts={'.daa-lines':new MockElement('svg'),'.daa-center-target':new MockElement('target'),'.daa-match-items':new MockElement('items')};return board;},
  createElementNS:()=>new MockElement('line'),
  addEventListener:(name,fn)=>{documentListeners[name]=fn;},
  removeEventListener:name=>{delete documentListeners[name];}
};
let resizeObserved=null,resizeDisconnected=0;
class MockResizeObserver {
  constructor(callback){this.callback=callback;}
  observe(element){resizeObserved=element;}
  disconnect(){resizeDisconnected++;}
}
const context={module:{exports:{}},document,ResizeObserver:MockResizeObserver,Math,setTimeout:()=>0};
vm.runInNewContext(readFileSync('js/islands/combination-connect-ui.js','utf8'),context);
const {create}=context.module.exports;
const state={
  data:{name:'آوا'},
  rounds:[{connect:true,t:'با',items:[['بابا','👨',1],['ماه','🌙',0]]}],
  displayIndex:0,
  stageCount:34
};
const calls=[];
const ui=create({
  getElement:id=>elements.get(id),
  document,
  ResizeObserver:MockResizeObserver,
  escapeHtml:value=>String(value),
  formatNumber:value=>'FA'+value,
  shuffle:items=>items,
  random:()=>0,
  getState:()=>state,
  onProgress:id=>calls.push(['progress',id]),
  onCorrectConnection:payload=>calls.push(['correct',payload.item,payload.selected,payload.total]),
  onWrongConnection:payload=>calls.push(['wrong',payload.item]),
  onComplete:payload=>{calls.push(['complete',payload.stageIndex,payload.selected,payload.total]);elements.get('combinationNext').classList.remove('hidden');}
});

ui.start(0);
const board=elements.get('combinationOptions').children[0];
assert.ok(board);
assert.equal(elements.get('combinationGame').classList.contains('connect-mode'),true);
assert.equal(elements.get('combinationStageLabel').textContent,'آزمایش FA1');
assert.equal(elements.get('combinationRoundCount').textContent,'FA1 از FA34');
assert.deepEqual(calls.splice(0),[['progress',0]]);
assert.equal(resizeObserved,board);

const items=board.parts['.daa-match-items'].children;
assert.equal(items.length,2);
const correct=items.find(item=>item.dataset.correct==='true');
let wrong=items.find(item=>item.dataset.correct==='false');
const startDrag=(item)=>{
  item.listeners.pointerdown({preventDefault(){},clientX:30,clientY:30});
  assert.equal(typeof documentListeners.pointermove,'function');
  assert.equal(typeof documentListeners.pointerup,'function');
  documentListeners.pointermove({clientX:100,clientY:100});
};
const finishAtTarget=()=>{
  documentListeners.pointerup({clientX:200,clientY:200});
};
startDrag(correct);
finishAtTarget();
assert.equal(correct.classList.contains('connected'),true);
assert.equal(correct.style.pointerEvents,'none');
assert.deepEqual(calls.splice(0),[['correct','بابا',1,1],['complete',0,1,1]]);
assert.equal(elements.get('combinationNext').classList.contains('hidden'),false);
assert.ok(resizeDisconnected>=1);

ui.start(0);
let currentBoard=elements.get('combinationOptions').children[0];
let currentItems=currentBoard.parts['.daa-match-items'].children;
wrong=currentItems.find(item=>item.dataset.correct==='false');
startDrag(wrong);
finishAtTarget();
assert.deepEqual(calls.splice(0),[['progress',0],['wrong','ماه']]);
assert.equal(elements.get('combinationFeedback').className,'feedback soft');

startDrag(wrong);
documentListeners.pointerup({clientX:390,clientY:390});
assert.deepEqual(calls.splice(0),[]);
assert.equal(documentListeners.pointerup,undefined);

ui.start(0);
currentBoard=elements.get('combinationOptions').children[0];
currentItems=currentBoard.parts['.daa-match-items'].children;
startDrag(currentItems.find(item=>item.dataset.correct==='false'));
ui.destroy();
assert.equal(documentListeners.pointermove,undefined);
assert.equal(documentListeners.pointerup,undefined);
assert.ok(resizeDisconnected>=2);

console.log('Combination connect UI tests passed.');
