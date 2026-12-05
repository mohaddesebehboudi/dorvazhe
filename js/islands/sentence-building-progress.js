// گردش کار پاسخ، امتیاز و ثبت خطای مرور در جزیرهٔ جمله‌سازی.
(function (root) {
  'use strict';

  function submit(config) {
    const {data, stageId, correct, reviewMode, attempts, callbacks = {}} = config;
    const key = 'sentence_' + stageId;
    const nextAttempts = correct ? attempts : attempts + 1;

    data.stats.attempts++;

    if (correct) {
      let earnedPearl = false;
      if (callbacks.playSuccess) callbacks.playSuccess();
      data.stats.correct++;
      data.streak++;

      if (reviewMode) {
        if (callbacks.resolveReview) callbacks.resolveReview(key);
      } else {
        earnedPearl = callbacks.awardPearl
          ? callbacks.awardPearl(key, data.sentenceAwarded, stageId)
          : false;
        data.sentenceCompleted[stageId] = true;
      }

      if (callbacks.save) callbacks.save();
      return {correct: true, attempts: nextAttempts, earnedPearl, reviewKey: key};
    }

    if (callbacks.markPearlFailure) callbacks.markPearlFailure(key);
    data.stats.wrong++;
    data.streak = 0;

    // در حالت عادی فقط خطای تلاش اول ثبت می‌شود؛ در مرور، خطا دوباره ثبت می‌شود.
    if (reviewMode || attempts === 0) {
      if (callbacks.recordReviewMistake) callbacks.recordReviewMistake(key);
    }

    if (callbacks.save) callbacks.save();
    return {correct: false, attempts: nextAttempts, earnedPearl: false, reviewKey: key};
  }

  const api = Object.freeze({submit});
  if (typeof window !== 'undefined') window.DaryaSentenceBuildingProgress = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
