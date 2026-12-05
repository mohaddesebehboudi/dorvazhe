// رابط کاربری جزیرهٔ ترکیب‌ها؛ وضعیت و قواعد آموزشی از طریق callback دریافت می‌شوند.
(function (root) {
  'use strict';

  function create(config = {}) {
    const $ = config.getElement;
    const getState = config.getState;
    const documentRef = config.document || document;

    function updateProgress(stageId) {
      const state = getState();
      const index = state.stageOrder.indexOf(stageId);
      const lastIndex = state.stageOrder.length - 1;
      const progress = lastIndex > 0 && index >= 0 ? (index / lastIndex) * 100 : 0;
      $('combinationProgressBar').style.width = progress + '%';
    }

    function renderStages() {
      const state = getState();
      $('combinationStageList').innerHTML = state.stageOrder.map((stageId, displayIndex) => {
        const done = !!state.data.combinationCompleted[stageId];
        const unlocked = state.teacherMode || displayIndex === 0 ||
          state.stageOrder.slice(0, displayIndex).every(id => !!state.data.combinationCompleted[id]);
        return `<button class="stage ${done ? 'done' : ''}" data-combination-stage="${stageId}" ${unlocked ? '' : 'disabled'}>
          ${done ? '🦪' : unlocked ? '🧪' : '🔒'} آزمایش ${config.formatNumber(displayIndex + 1)}
        </button>`;
      }).join('');

      documentRef.querySelectorAll('[data-combination-stage]:not(:disabled)').forEach(button => {
        button.onclick = () => config.onStartStage(Number(button.dataset.combinationStage));
      });
    }

    function renderExtraStage(stageId) {
      const state = getState();
      const question = state.rounds[stageId];
      const displayIndex = state.stageOrder.indexOf(stageId);
      $('combinationOptions').classList.add('combination-extra-options');
      $('combinationStudentLabel').textContent = 'دانشمند ' + (state.data.name || 'کوچولو') + ' 🔬';
      $('combinationStageLabel').textContent = 'آزمایش ' + config.formatNumber(displayIndex + 1);
      $('combinationRoundCount').textContent = config.formatNumber(displayIndex + 1) + ' از ' + config.formatNumber(state.stageOrder.length);
      $('combinationTarget').textContent = question.mode === 'pictureQuiz'
        ? 'کلمه‌ای را که می‌بینی پیدا کن.'
        : 'بادکنک‌هایی که ترکیب «با» دارند را بترکان.';
      $('combinationTarget').previousElementSibling.style.display = question.mode === 'balloons' ? 'none' : '';
      $('combinationFeedback').textContent = '';
      $('combinationFeedback').className = 'feedback';
      $('combinationCheck').classList.add('hidden');
      $('combinationNext').classList.add('hidden');

      if (question.mode === 'pictureQuiz') renderPictureQuestion();
      else renderBalloons();
    }

    function renderPictureQuestion() {
      const state = getState();
      const question = state.pictureQuestions[state.extraQuestionIndex];
      updateProgress(state.index);
      $('combinationTarget').innerHTML = '<strong style="font-size:clamp(30px,7vw,46px);color:#075b91">' +
        state.pictureTargets[state.extraQuestionIndex] + '</strong>';
      $('combinationOptions').innerHTML = '<div class="extra-combo-grid">' +
        question.options.map((option, index) =>
          '<button class="combination-option extra-picture-option" data-extra-answer="' + index + '">' +
          '<span class="combo-emoji">' + option[1] + '</span><span class="combo-word">' + option[0] + '</span></button>'
        ).join('') + '</div>';

      documentRef.querySelectorAll('[data-extra-answer]').forEach(button => {
        button.onclick = () => {
          const current = getState();
          if (current.extraAnswered) return;
          const option = question.options[Number(button.dataset.extraAnswer)];
          config.onPictureOption({option, button, index: Number(button.dataset.extraAnswer)});
        };
      });
    }

    function renderBalloons() {
      const state = getState();
      $('combinationOptions').innerHTML = '<div class="extra-balloon-grid">' +
        state.balloonWords.map((word, index) =>
          '<button class="extra-balloon" data-balloon="' + index + '"><span>' + word[1] +
          '</span><b>' + word[0] + '</b></button>'
        ).join('') + '</div>';

      documentRef.querySelectorAll('[data-balloon]').forEach(button => {
        button.onclick = () => {
          const current = getState();
          const index = Number(button.dataset.balloon);
          const word = current.balloonWords[index];
          if (current.extraFound.has(index) || button.disabled) return;
          config.onBalloonClick({index, word, button});
        };
      });
    }

    function renderGame() {
      const state = getState();
      $('combinationOptions').classList.remove('combination-extra-options');
      $('combinationGame').classList.remove('connect-mode');
      $('combinationGame').querySelector('.combination-target').style.display = '';
      const round = state.rounds[state.index];
      $('combinationStudentLabel').textContent = 'دانشمند ' + (state.data.name || 'کوچولو') + ' 🔬';
      const displayIndex = state.stageOrder.indexOf(state.index);
      $('combinationStageLabel').textContent = 'آزمایش ' + config.formatNumber(displayIndex + 1);
      $('combinationRoundCount').textContent = config.formatNumber(displayIndex + 1) + ' از ' + config.formatNumber(state.stageOrder.length);
      updateProgress(state.index);
      $('combinationTarget').textContent = round.t;
      $('combinationFeedback').textContent = '';
      $('combinationFeedback').className = 'feedback';
      $('combinationCheck').classList.remove('hidden');
      $('combinationNext').classList.add('hidden');
      $('combinationOptions').innerHTML = state.items.map(item =>
        '<button class="combination-option" data-combination-option="' + item.id + '">' +
        '<span class="combo-emoji">' + item.emoji + '</span><span class="combo-word">' +
        config.escapeHtml(item.word) + '</span></button>'
      ).join('');

      documentRef.querySelectorAll('[data-combination-option]').forEach(button => {
        button.onclick = () => {
          const current = getState();
          if (current.solved) return;
          const id = Number(button.dataset.combinationOption);
          if (current.chosen.has(id)) current.chosen.delete(id);
          else current.chosen.add(id);

          documentRef.querySelectorAll('[data-combination-option]').forEach(element => {
            element.classList.remove('correct', 'wrong');
            element.classList.toggle('selected', current.chosen.has(Number(element.dataset.combinationOption)));
          });
          config.onOptionSelectionChanged();
        };
      });
    }

    return Object.freeze({
      updateProgress,
      renderStages,
      renderExtraStage,
      renderPictureQuestion,
      renderBalloons,
      renderGame
    });
  }

  const api = Object.freeze({create});
  if (typeof window !== 'undefined') window.DaryaCombinationUI = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
