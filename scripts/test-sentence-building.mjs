import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const context={module:{exports:{}}};
vm.runInNewContext(readFileSync('js/islands/sentence-building.js','utf8'),context);
const api=context.module.exports;

assert.equal(api.sentences.length,47);
assert.equal(api.getParts(0).join('|'),'بابا|آب|داد|.');
assert.deepEqual(Array.from(api.createStageOrder()),Array.from({length:api.sentences.length},(_,i)=>i));
assert.equal(api.getDisplayIndex(7,api.createStageOrder()),7);
assert.equal(api.isCorrectAnswer(7,'او با سام بود .'),true);
assert.equal(api.isCorrectAnswer(7,'سام با او بود .'),true);
assert.equal(api.isCorrectAnswer(7,'او سام با بود .'),false);
assert.equal(api.isCorrectAnswer(0,'بابا آب داد .'),true);

const source=api.getParts(0).map((v,id)=>({id,v}));
const shuffled=api.shuffleTokens(source,()=>0.5);
assert.equal(shuffled.length,source.length);
assert.deepEqual(
  Array.from(shuffled).map(x=>x.id).sort((a,b)=>a-b),
  Array.from(source).map(x=>x.id)
);
assert.notDeepEqual(Array.from(shuffled).map(x=>x.v),Array.from(source).map(x=>x.v),
  'the helper should avoid leaving a sentence in its original order');
console.log('Sentence-building data and helper tests passed.');
