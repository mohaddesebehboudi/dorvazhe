import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

class MockElement {
  constructor(dataset = {}) {
    this.dataset = dataset;
    this.style = {};
    this.disabled = false;
    this.textContent = '';
    this.innerHTML = '';
    this.removed = false;
    this.classes = new Set();
    this.classList = {
      add: (...names) => names.forEach(name => this.classes.add(name)),
      remove: (...names) => names.forEach(name => this.classes.delete(name)),
      contains: name => this.classes.has(name),
      toggle: (name, force) => {
        const shouldAdd = force === undefined ? !this.classes.has(name) : force;
        if (shouldAdd) this.classes.add(name); else this.classes.delete(name);
        return shouldAdd;
      }
    };
  }
  remove() { this.removed = true; }
  querySelector() { return this.targetElement || new MockElement(); }
}

const elements = new Map();
for (const id of [
  'combinationProgressBar','combinationStageList','combinationOptions','combinationGame',
  'combinationStudentLabel','combinationStageLabel','combinationRoundCount','combinationTarget',
  'combinationFeedback','combinationCheck','combinationNext'
]) elements.set(id,new MockElement());
elements.get('combinationTarget').previousElementSibling = new MockElement();
elements.get('combinationGame').targetElement = new MockElement();
elements.get('combinationGame').querySelector = () => elements.get('combinationGame').targetElement;

let stageButtons=[], optionButtons=[], pictureButtons=[], balloonButtons=[];
const document = {
  querySelectorAll(selector) {
    if (selector === '[data-combination-stage]:not(:disabled)') return stageButtons.filter(button=>!button.disabled);
    if (selector === '[data-combination-option]') return optionButtons;
    if (selector === '[data-extra-answer]') return pictureButtons;
    if (selector === '[data-balloon]') return balloonButtons;
    return [];
  }
};

const context = {module:{exports:{}}, document};
vm.runInNewContext(readFileSync('js/islands/combination-ui.js','utf8'),context);
const {create} = context.module.exports;

const state = {
  data:{name:'آوا',combinationCompleted:{0:true},stats:{}},
  teacherMode:false,
  stageOrder:[0,1,2],
  rounds:[
    {t:'با',items:[['بابا','👨',1],['ماه','🌙',0]]},
    {t:'دا',items:[['داد','🎁',1],['ماه','🌙',0]]},
    {mode:'pictureQuiz',questionIndex:0}
  ],
  index:0, chosen:new Set(), items:[{id:0,word:'بابا',emoji:'👨'},{id:1,word:'ماه',emoji:'🌙'}],
  solved:false,extraQuestionIndex:0,extraFound:new Set(),extraAnswered:false,
  pictureTargets:['بابا'],pictureQuestions:[{options:[['بابا','👨',1],['ماه','🌙',0]]}],
  balloonWords:[['باران','🌧️','با',true],['ماه','🌙','ما',false]]
};
const calls=[];
const ui=create({
  getElement:id=>elements.get(id),
  document,
  escapeHtml:value=>String(value),
  formatNumber:value=>'FA'+value,
  getState:()=>state,
  onStartStage:id=>calls.push(['start',id]),
  onPictureOption:payload=>calls.push(['picture',payload.option[0]]),
  onBalloonClick:payload=>calls.push(['balloon',payload.word[0]]),
  onOptionSelectionChanged:()=>calls.push(['selection'])
});

stageButtons=[new MockElement({combinationStage:'0'}),new MockElement({combinationStage:'1'}),new MockElement({combinationStage:'2'})];
ui.renderStages();
assert.match(elements.get('combinationStageList').innerHTML,/آزمایش FA1/);
assert.match(elements.get('combinationStageList').innerHTML,/disabled/);
stageButtons[0].onclick();
stageButtons[1].onclick();
assert.deepEqual(calls.splice(0),[['start',0],['start',1]]);

optionButtons=[new MockElement({combinationOption:'0'}),new MockElement({combinationOption:'1'})];
ui.renderGame();
assert.equal(elements.get('combinationStageLabel').textContent,'آزمایش FA1');
assert.equal(elements.get('combinationRoundCount').textContent,'FA1 از FA3');
assert.equal(elements.get('combinationProgressBar').style.width,'0%');
optionButtons[0].onclick();
assert.equal(state.chosen.has(0),true);
assert.equal(optionButtons[0].classList.contains('selected'),true);
optionButtons[0].onclick();
assert.equal(state.chosen.has(0),false);
assert.deepEqual(calls.splice(0),[['selection'],['selection']]);

state.index=2;
pictureButtons=[new MockElement({extraAnswer:'0'}),new MockElement({extraAnswer:'1'})];
ui.renderExtraStage(2);
assert.equal(elements.get('combinationTarget').textContent,'کلمه‌ای را که می‌بینی پیدا کن.');
assert.match(elements.get('combinationTarget').innerHTML,/بابا/);
pictureButtons[0].onclick();
assert.deepEqual(calls.splice(0),[['picture','بابا']]);

state.rounds[2]={mode:'balloons'};
balloonButtons=[new MockElement({balloon:'0'}),new MockElement({balloon:'1'})];
ui.renderExtraStage(2);
assert.equal(elements.get('combinationTarget').previousElementSibling.style.display,'none');
balloonButtons[0].onclick();
assert.deepEqual(calls.splice(0),[['balloon','باران']]);
state.extraFound.add(0);
balloonButtons[0].onclick();
assert.deepEqual(calls.splice(0),[]);

console.log('Combination island UI tests passed.');
