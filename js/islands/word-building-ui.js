(function (root) {
  'use strict';

  function create(config) {
    const get = id => document.getElementById(id);
    const state = config.getState;

    function renderStages({stageOrder, completed, teacherMode}) {
      get('stageList').innerHTML = stageOrder.map((stageId, displayIndex) => {
        const done = !!completed[stageId];
        const unlocked = teacherMode || displayIndex === 0 ||
          stageOrder.slice(0, displayIndex).every(id => !!completed[id]);
        return `<button class="stage ${done?'done':''}" data-stage="${stageId}" ${unlocked?'':'disabled'}>
          ${done?'🦪':unlocked?'🐚':'🔒'} مرحله ${config.formatNumber(displayIndex+1)}
        </button>`;
      }).join('');

      get('stageList').querySelectorAll('[data-stage]:not(:disabled)').forEach(button => {
        button.onclick = () => config.onStart(Number(button.dataset.stage));
      });
    }

    function renderGame() {
      const current = state();
      const displayIndex = config.getDisplayIndex(current.current);
      get('stageLabel').textContent = `مرحله ${config.formatNumber(displayIndex+1)}`;
      get('progressBar').style.width = (config.stageCount ? ((displayIndex+1)/config.stageCount*100) : 0) + '%';

      get('target').innerHTML = Array.from({length:current.answerUnits.length}, (_, index) =>
        `<button class="slot ${current.placed[index]!==undefined?'filled':''}" data-slot="${index}" style="${current.current===34&&index===1?'margin-inline-end:18px':''}">${current.placed[index]!==undefined?config.escapeHtml(config.getTileValue(current.tiles,current.placed[index])):' '}</button>`
      ).join('');

      get('tiles').innerHTML = current.tiles.map(tile =>
        `<button class="tile ${current.placed.includes(tile.id)?'used':''}" draggable="true" data-tile="${tile.id}">${config.escapeHtml(tile.v)}</button>`
      ).join('');

      get('feedback').textContent = '';
      get('feedback').className = 'feedback';
      get('successActions').classList.toggle('hidden', !current.success);

      get('tiles').querySelectorAll('[data-tile]').forEach(element => {
        let moved = false;
        let origin = null;
        element.addEventListener('pointerdown', event => {
          moved = false;
          origin = {x:event.clientX, y:event.clientY};
          element.setPointerCapture(event.pointerId);
        });
        element.addEventListener('pointermove', event => {
          if (!origin || state().success) return;
          if (Math.hypot(event.clientX-origin.x, event.clientY-origin.y)>9) moved=true;
        });
        element.addEventListener('pointerup', event => {
          if (!origin) return;
          if (moved) {
            const hit = document.elementFromPoint(event.clientX,event.clientY);
            const slot = hit && hit.closest('[data-slot]');
            if (slot) config.onPut(Number(element.dataset.tile),Number(slot.dataset.slot));
            else if (get('target').contains(hit)) {
              const latest = state();
              let position = latest.placed.findIndex(value => value===undefined);
              config.onPut(Number(element.dataset.tile), position<0?latest.placed.length:position);
            }
          }
          origin = null;
        });
        element.addEventListener('click', () => {
          if (!moved) config.onPick(Number(element.dataset.tile));
          moved = false;
        });
        element.addEventListener('dragstart', event => {
          event.dataTransfer.setData('text/plain',element.dataset.tile);
          element.classList.add('dragging');
        });
        element.addEventListener('dragend', () => element.classList.remove('dragging'));
      });

      get('target').querySelectorAll('[data-slot]').forEach(element => {
        element.addEventListener('dragover', event => event.preventDefault());
        element.addEventListener('drop', event => {
          event.preventDefault();
          config.onPut(Number(event.dataTransfer.getData('text/plain')),Number(element.dataset.slot));
        });
      });
      get('target').addEventListener('dragover', event => event.preventDefault());
      get('target').addEventListener('drop', event => {
        event.preventDefault();
        const latest = state();
        const id = Number(event.dataTransfer.getData('text/plain'));
        let position = latest.placed.findIndex(value => value===undefined);
        config.onPut(id,position<0?latest.placed.length:position);
      });
    }

    function bindControls() {
      get('undoBtn').onclick = config.onUndo;
      get('clearBtn').onclick = config.onClear;
    }

    return Object.freeze({renderStages,renderGame,bindControls});
  }

  root.DaryaWordBuildingUI = Object.freeze({create});
})(typeof window !== 'undefined' ? window : globalThis);
