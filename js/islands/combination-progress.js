// گردش کار پاسخ، امتیاز و ثبت خطا در جزیرهٔ ترکیب‌ها.
(function (root) {
  'use strict';

  function submit(config) {
    const {
      data, stageId, chosenIds, correctIds, attempts = 0, reviewMode = false,
      callbacks = {}
    } = config;
    const key = 'combination_' + stageId;
    const chosen = new Set(chosenIds || []);
    const correct = new Set(correctIds || []);
    const isCorrect = chosen.size === correct.size && [...correct].every(id => chosen.has(id));

    data.stats.attempts++;

    if (!isCorrect) {
      if (callbacks.markPearlFailure) callbacks.markPearlFailure(key);
      if (chosen.size && (reviewMode || attempts === 0) && callbacks.recordReviewMistake) {
        callbacks.recordReviewMistake(key);
      }
      data.stats.wrong++;
      data.streak = 0;
      if (callbacks.save) callbacks.save();
      return {
        correct: false,
        attempts: attempts + 1,
        wrongIds: [...chosen].filter(id => !correct.has(id)),
        reviewKey: key
      };
    }

    if (callbacks.playSuccess) callbacks.playSuccess();
    data.stats.correct++;
    data.streak++;

    if (reviewMode) {
      if (callbacks.resolveReview) callbacks.resolveReview(key);
    } else {
      const wasCompleted = !!data.combinationCompleted[stageId];
      if (!wasCompleted && attempts === 0) data.combinationScore++;
      if (callbacks.awardPearl) callbacks.awardPearl(key, data.combinationAwarded, stageId);
      data.combinationCompleted[stageId] = true;
    }

    if (callbacks.save) callbacks.save();
    return {
      correct: true,
      attempts,
      wrongIds: [],
      reviewKey: key
    };
  }

  const api = Object.freeze({submit});
  if (typeof window !== 'undefined') window.DaryaCombinationProgress = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
