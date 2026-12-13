/* Progress repository: persistence and shared progress operations. */
(function (global) {
  'use strict';

  function createProgressRepository(storage, key, createDefault) {
    if (!storage || typeof storage.readJSON !== 'function' ||
        typeof storage.writeJSON !== 'function' || typeof storage.remove !== 'function') {
      throw new TypeError('A compatible storage adapter is required.');
    }
    if (typeof key !== 'string' || !key) {
      throw new TypeError('A non-empty progress key is required.');
    }
    if (typeof createDefault !== 'function') {
      throw new TypeError('A default progress factory is required.');
    }

    return Object.freeze({
      load() {
        return storage.readJSON(key, createDefault()) || createDefault();
      },
      save(progress) {
        return storage.writeJSON(key, progress);
      },
      remove() {
        return storage.remove(key);
      },
      recordAttempt(progress) {
        if (!progress.stats || typeof progress.stats !== 'object') progress.stats = {};
        progress.stats.attempts = Math.max(0, Number(progress.stats.attempts) || 0) + 1;
      },
      recordCorrect(progress) {
        if (!progress.stats || typeof progress.stats !== 'object') progress.stats = {};
        progress.stats.correct = Math.max(0, Number(progress.stats.correct) || 0) + 1;
        progress.streak = Math.max(0, Number(progress.streak) || 0) + 1;
        progress.maxStreak = Math.max(Number(progress.maxStreak) || 0, progress.streak);
      },
      recordWrong(progress) {
        if (!progress.stats || typeof progress.stats !== 'object') progress.stats = {};
        progress.stats.wrong = Math.max(0, Number(progress.stats.wrong) || 0) + 1;
        progress.streak = 0;
      },
      markPearlFailure(progress, exerciseKey) {
        if (!progress.pearlFailed || typeof progress.pearlFailed !== 'object') {
          progress.pearlFailed = {};
        }
        progress.pearlFailed[exerciseKey] = true;
      },
      recordMistake(progress, exerciseKey, timestamp = Date.now()) {
        if (!progress.mistakes || typeof progress.mistakes !== 'object') {
          progress.mistakes = {};
        }
        const item = progress.mistakes[exerciseKey] ||
          (progress.mistakes[exerciseKey] = { count: 0, reviewCorrect: 0 });
        item.count = Math.max(0, Number(item.count) || 0) + 1;
        item.last = timestamp;
      },
      resolveMistake(progress, exerciseKey) {
        const item = progress.mistakes && progress.mistakes[exerciseKey];
        if (!item) return;
        item.reviewCorrect = Math.max(0, Number(item.reviewCorrect) || 0) + 1;
        if (item.reviewCorrect >= 2) delete progress.mistakes[exerciseKey];
      },
      awardStagePearl(progress, exerciseKey, awards, index) {
        if (!awards || typeof awards !== 'object' || progress.pearlFailed?.[exerciseKey] || awards[index]) return false;
        awards[index] = true;
        progress.pearls++;
        return true;
      }
    });
  }

  global.DPProgress = Object.freeze({ create: createProgressRepository });
})(window);
