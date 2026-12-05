// رابط کاربری جزیرهٔ جمله‌سازی؛ وضعیت بازی و قواعد آموزشی از طریق callback دریافت می‌شوند.
(function (root) {
  'use strict';

  function create(config) {
    const {
      document,
      getState,
      formatNumber,
      escapeHtml,
      onStart,
      onPlace,
      onRemove,
      onTap
    } = config;

    function renderStages() {
      const state = getState();
      document.getElementById('sentenceStageList').innerHTML = state.stageOrder.map((stageId, displayIndex) => {
        const done = !!state.completed[stageId];
        const unlocked = state.teacherMode || displayIndex === 0 ||
          state.stageOrder.slice(0, displayIndex).every(id => !!state.completed[id]);
        return `<button class="stage ${done ? 'done' : ''}" data-sentence-stage="${stageId}" ${unlocked ? '' : 'disabled'}>
          ${done ? '🦪' : unlocked ? '🐚' : '🔒'} جمله ${formatNumber(displayIndex + 1)}
        </button>`;
      }).join('');

      document.querySelectorAll('[data-sentence-stage]:not(:disabled)').forEach(button => {
        button.onclick = () => onStart(+button.dataset.sentenceStage);
      });
    }

    function renderGame() {
      const state = getState();
      const parts = state.parts;
      const displayIndex = state.displayIndex;
      document.getElementById('sentenceStageLabel').textContent = 'جمله ' + formatNumber(displayIndex + 1);
      document.getElementById('sentenceProgressLabel').textContent = '';
      document.getElementById('sentenceProgressBar').style.width =
        ((displayIndex + 1) / state.stageCount * 100) + '%';

      document.getElementById('sentenceTarget').innerHTML = parts.map((value, index) => {
        const id = state.placed[index];
        const tile = id !== undefined ? state.tokens.find(item => item.id === id) : null;
        return `<button class="slot ${id !== undefined ? 'filled' : 'empty-slot'}" data-sentence-slot="${index}">${tile ? escapeHtml(tile.v) : '+'}</button>`;
      }).join('');

      document.getElementById('sentenceTiles').innerHTML = state.tokens.map(token => `
        <button class="tile ${state.placed.includes(token.id) ? 'used' : ''}" draggable="true" data-sentence-tile="${token.id}">
          ${escapeHtml(token.v)}
        </button>
      `).join('');

      const feedback = document.getElementById('sentenceFeedback');
      feedback.textContent = '';
      feedback.className = 'feedback';
      document.getElementById('sentenceSuccessActions').classList.toggle('hidden', !state.done);

      document.querySelectorAll('[data-sentence-tile]').forEach(element => {
        element.onclick = () => {
          const latest = getState();
          if (latest.done) return;
          const id = +element.dataset.sentenceTile;
          if (latest.placed.includes(id)) return;
          let position = latest.placed.findIndex(value => value === undefined);
          if (position < 0) position = latest.placed.length;
          onPlace(id, position);
        };
        element.ondragstart = event => {
          event.dataTransfer.setData('text/plain', element.dataset.sentenceTile);
        };
      });

      document.querySelectorAll('[data-sentence-slot]').forEach(element => {
        element.onclick = () => {
          if (getState().done) return;
          onRemove(+element.dataset.sentenceSlot);
        };
        element.ondragover = event => event.preventDefault();
        element.ondrop = event => {
          event.preventDefault();
          onPlace(+event.dataTransfer.getData('text/plain'), +element.dataset.sentenceSlot);
        };
      });

      const target = document.getElementById('sentenceTarget');
      target.ondragover = event => event.preventDefault();
      target.ondrop = event => {
        event.preventDefault();
        const latest = getState();
        const id = +event.dataTransfer.getData('text/plain');
        const position = latest.placed.findIndex(value => value === undefined);
        onPlace(id, position < 0 ? latest.placed.length : position);
      };
    }

    return Object.freeze({renderStages, renderGame});
  }

  const api = Object.freeze({create});
  if (typeof window !== 'undefined') window.DaryaSentenceBuildingUI = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
