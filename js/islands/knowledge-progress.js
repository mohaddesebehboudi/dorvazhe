// گردش کار پاسخ، امتیاز و پیشرفت جزیرهٔ دانایی.
(function (root) {
  'use strict';

  function correct(config) {
    const {data, bonusReview = false} = config;
    data.stats.attempts++;
    data.stats.correct++;
    data.streak++;
    if (!bonusReview) data.knowledgeScore = (data.knowledgeScore || 0) + 1;
  }

  function wrong(config) {
    const {data, bonusReview = false, reviewMode = false, stageId, callbacks = {}} = config;
    const key = 'knowledge_' + stageId;
    if (!bonusReview) {
      if (!reviewMode && callbacks.markPearlFailure) callbacks.markPearlFailure(key);
      if (callbacks.recordReviewMistake) callbacks.recordReviewMistake(key);
    }
    data.stats.attempts++;
    data.stats.wrong++;
    data.streak = 0;
    if (callbacks.save) callbacks.save();
  }

  function finish(config) {
    const {
      data, stageId, reviewMode = false, bonusReview = false, locked = false,
      callbacks = {}
    } = config;
    if (locked) return {finished: false};

    if (callbacks.setLocked) callbacks.setLocked(true);
    if (callbacks.clearTimers) callbacks.clearTimers();

    const key = 'knowledge_' + stageId;
    if (reviewMode && !bonusReview) {
      if (callbacks.resolveReview) callbacks.resolveReview(key);
    } else if (!bonusReview) {
      data.knowledgeCompleted[stageId] = true;
      if (callbacks.updateProgress) callbacks.updateProgress();
      if (callbacks.awardPearl) callbacks.awardPearl(key, data.knowledgeAwarded, stageId);
    }

    if (callbacks.save) callbacks.save();
    if (callbacks.rainReward) callbacks.rainReward();
    return {finished: true, reviewKey: key};
  }

  const api = Object.freeze({correct, wrong, finish});
  if (typeof window !== 'undefined') window.DaryaKnowledgeProgress = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
