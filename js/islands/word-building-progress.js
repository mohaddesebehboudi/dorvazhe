(function (root) {
  'use strict';

  function submit(config) {
    const {data, stageId, correct, reviewMode, attempts, stageCount, callbacks = {}} = config;
    const key = 'word_' + stageId;
    const nextAttempts = correct ? attempts : attempts + 1;

    data.stats.attempts++;

    if (correct) {
      let earnedPearl = false;
      data.stats.correct++;
      data.streak++;

      if (!reviewMode) {
        earnedPearl = callbacks.awardPearl ? callbacks.awardPearl(key, data.awarded, stageId) : false;
        data.completed[stageId] = true;
      }

      if (reviewMode && callbacks.resolveReview) callbacks.resolveReview(key);
      data.session = null;
      if (callbacks.save) callbacks.save();

      return {
        correct: true,
        attempts: nextAttempts,
        earnedPearl,
        islandComplete: !reviewMode && stageCount > 0 &&
          Array.from({length: stageCount}, (_, index) => !!data.completed[index]).every(Boolean)
      };
    }

    if (callbacks.markPearlFailure) callbacks.markPearlFailure(key);
    data.stats.wrong++;
    data.streak = 0;
    if (reviewMode || nextAttempts === 1) {
      if (callbacks.recordReviewMistake) callbacks.recordReviewMistake(key);
    }
    if (callbacks.save) callbacks.save();

    return {correct: false, attempts: nextAttempts, earnedPearl: false, islandComplete: false};
  }

  const api = Object.freeze({submit});
  if (typeof window !== 'undefined') window.DaryaWordBuildingProgress = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
