import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const context = { window: {} };
runInNewContext(readFileSync('js/systems/backup.js', 'utf8'), context);
const backup = context.window.DaryaBackup;

assert.equal(typeof backup.createPayload, 'function');
assert.equal(typeof backup.isValid, 'function');
assert.equal(typeof backup.mergeInto, 'function');

const original = { name: 'بازیکن', stats: { attempts: 4, correct: 3, wrong: 1 } };
const payload = backup.createPayload(original);
assert.equal(payload.app, 'DaryayeParsi');
assert.equal(payload.schema, 2);
assert.equal(backup.isValid(payload), true);
assert.equal(backup.isValid({ app: 'OtherGame', data: original }), false);
assert.equal(backup.isValid({ data: { stats: {} } }), false);
payload.data.name = 'تغییر';
assert.equal(original.name, 'بازیکن', 'export must deep-clone player data');

const current = {
  name: '', avatar: '', pearls: 5,
  completed: { 0: true }, sentenceCompleted: {}, combinationCompleted: {},
  knowledgeCompleted: {}, knowledgeAwarded: {}, spellingCompleted: {},
  spellingAwarded: {}, sentenceAwarded: {}, pearlFailed: {}, awarded: {},
  combinationAwarded: {}, mistakes: { word_1: { count: 2, reviewCorrect: 1, last: 10 } },
  knowledgeScore: 7, combinationScore: 3,
  stats: { attempts: 4, correct: 3, wrong: 1 }, streak: 2, maxStreak: 4,
  bonusReviewStats: { a: { attempts: 1, correct: 1, wrong: 0 } }
};
const incoming = {
  name: 'پشتیبان', avatar: 'avatar.png', pearls: 9,
  completed: { 1: true }, sentenceCompleted: { 0: true }, combinationCompleted: {},
  knowledgeCompleted: {}, knowledgeAwarded: {}, spellingCompleted: {},
  spellingAwarded: {}, sentenceAwarded: {}, pearlFailed: {}, awarded: {},
  combinationAwarded: {}, mistakes: { word_1: { count: 5, reviewCorrect: 2, last: 20 }, word_2: { count: 1, reviewCorrect: 0, last: 5 } },
  knowledgeScore: 2, combinationScore: 8,
  stats: { attempts: 8, correct: 6, wrong: 2 }, streak: 5, maxStreak: 6,
  bonusReviewStats: { a: { attempts: 3, correct: 2, wrong: 1 }, b: { attempts: 2, correct: 1, wrong: 1 } }
};

backup.mergeInto(current, incoming);
assert.equal(current.name, 'پشتیبان');
assert.equal(current.avatar, 'avatar.png');
assert.equal(current.pearls, 9);
assert.equal(current.completed[0], true);
assert.equal(current.completed[1], true);
assert.equal(current.sentenceCompleted[0], true);
assert.equal(current.mistakes.word_1.count, 5);
assert.equal(current.mistakes.word_1.reviewCorrect, 2);
assert.equal(current.mistakes.word_2.count, 1);
assert.equal(current.pearlFailed.word_1, true);
assert.equal(current.pearlFailed.word_2, true);
assert.equal(current.knowledgeScore, 7);
assert.equal(current.combinationScore, 8);
assert.deepEqual({ ...current.stats }, { attempts: 8, correct: 6, wrong: 2 });
assert.equal(current.streak, 5);
assert.equal(current.maxStreak, 6);
assert.deepEqual({ ...current.bonusReviewStats.a }, { attempts: 3, correct: 2, wrong: 1 });
assert.deepEqual({ ...current.bonusReviewStats.b }, { attempts: 2, correct: 1, wrong: 1 });

console.log('PASS backup service behavior');
