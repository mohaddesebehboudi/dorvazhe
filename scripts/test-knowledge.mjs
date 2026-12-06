import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const context = { module: { exports: {} } };
vm.runInNewContext(readFileSync('js/islands/knowledge.js', 'utf8'), context);
const knowledge = context.module.exports;
assert.equal(knowledge.externalStages.length, 54);
assert.equal(knowledge.totalStages, 220);
assert.deepEqual(Array.from(knowledge.soundStagePositions), [34,37,40,43,46,49,52,55,58,61]);
const order = knowledge.createStageOrder();
assert.equal(order.length, 220);
assert.equal(order[0], 0);
assert.equal(order.at(-1), 219);
assert.notEqual(order, knowledge.createStageOrder());
assert.equal(knowledge.externalStages[0].file, 'shkar-kalameha-bosghab.html');
assert.equal(knowledge.externalStages.at(-1).query, 'question=9');
console.log('Knowledge island catalog tests passed.');
