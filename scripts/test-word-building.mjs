import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync('js/islands/word-building.js', 'utf8');
const context = { module: { exports: {} } };
vm.runInNewContext(source, context, { filename: 'word-building.js' });
const api = context.module.exports;

assert.ok(api.stages.length > 0, 'stage data is available');
assert.deepEqual(Array.from(api.stages[0].tiles), ['آ', 'ب']);
assert.deepEqual(Array.from(api.stages[0].answers), ['آب']);
assert.equal(api.getTargetAnswer(1), 'بابا');
assert.deepEqual(Array.from(api.getUnits(1)), ['بـ', 'ا', 'بـ', 'ا']);
assert.deepEqual(Array.from(api.createStageOrder()), Array.from({ length: api.stages.length }, (_, i) => i));
assert.equal(api.getDisplayIndex(0), 0);
assert.equal(api.getDisplayIndex(2, [2, 0, 1]), 0);
assert.equal(api.getTargetAnswer(-1), '');
assert.deepEqual(Array.from(api.getUnits(-1)), []);
assert.ok(Object.isFrozen(api.stages));
assert.ok(Object.isFrozen(api.stages[0]));
assert.ok(Object.isFrozen(api.stages[0].tiles));
console.log('Word-building island module tests passed.');
