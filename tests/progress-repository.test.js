const test = require('node:test');
const assert = require('node:assert/strict');

global.window = global;
require('../js/progress-repository.js');

function createMemoryStorage() {
  const values = new Map();
  return {
    readJSON(key, fallback) {
      try {
        return values.has(key) ? JSON.parse(values.get(key)) : fallback;
      } catch {
        return fallback;
      }
    },
    writeJSON(key, value) {
      try {
        values.set(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      return values.delete(key);
    }
  };
}

test('repository loads defaults and stored progress, then saves and removes', () => {
  const storage = createMemoryStorage();
  const repository = DPProgress.create(storage, 'progress', () => ({ pearls: 0 }));

  assert.deepEqual(repository.load(), { pearls: 0 });
  assert.equal(repository.save({ pearls: 12 }), true);
  assert.deepEqual(repository.load(), { pearls: 12 });
  assert.equal(repository.remove(), true);
  assert.deepEqual(repository.load(), { pearls: 0 });
});

test('repository records and resolves review mistakes', () => {
  const repository = DPProgress.create(createMemoryStorage(), 'progress', () => ({}));
  const progress = { mistakes: {} };

  repository.recordMistake(progress, 'word_4', 1234);
  assert.deepEqual(progress.mistakes.word_4, {
    count: 1,
    reviewCorrect: 0,
    last: 1234
  });

  repository.resolveMistake(progress, 'word_4');
  assert.equal(progress.mistakes.word_4.reviewCorrect, 1);
  repository.resolveMistake(progress, 'word_4');
  assert.equal(Object.hasOwn(progress.mistakes, 'word_4'), false);
});

test('repository marks pearl failures and prevents duplicate or failed awards', () => {
  const repository = DPProgress.create(createMemoryStorage(), 'progress', () => ({}));
  const progress = { pearls: 0, pearlFailed: {} };
  const awards = {};

  assert.equal(repository.awardStagePearl(progress, 'word_1', awards, 1), true);
  assert.equal(progress.pearls, 1);
  assert.equal(repository.awardStagePearl(progress, 'word_1', awards, 1), false);
  assert.equal(progress.pearls, 1);

  repository.markPearlFailure(progress, 'word_2');
  assert.equal(repository.awardStagePearl(progress, 'word_2', awards, 2), false);
  assert.equal(progress.pearls, 1);
});

test('repository centralizes attempts, correct answers, wrong answers, and streaks', () => {
  const repository = DPProgress.create(createMemoryStorage(), 'progress', () => ({}));
  const progress = { stats: { attempts: 0, correct: 0, wrong: 0 }, streak: 0, maxStreak: 0 };

  repository.recordAttempt(progress);
  repository.recordCorrect(progress);
  repository.recordAttempt(progress);
  repository.recordCorrect(progress);
  repository.recordAttempt(progress);
  repository.recordWrong(progress);

  assert.deepEqual(progress.stats, { attempts: 3, correct: 2, wrong: 1 });
  assert.equal(progress.streak, 0);
  assert.equal(progress.maxStreak, 2);
});
