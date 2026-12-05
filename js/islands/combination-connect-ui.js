// رابط کاربری تعاملی مرحله‌های وصل‌کردنی جزیرهٔ ترکیب‌ها.
(function (root) {
  'use strict';

  function create(config = {}) {
    const $ = config.getElement;
    const documentRef = config.document || document;
    let activeCleanup = null;

    function destroy() {
      if (activeCleanup) {
        activeCleanup();
        activeCleanup = null;
      }
    }

    function start(stageIndex) {
      destroy();
      const state = config.getState();
      const question = state.rounds[stageIndex];
      if (!question || !question.connect) throw new Error('مرحلهٔ وصل‌کردنی معتبر نیست.');

      const total = question.items.filter(item => item[2]).length;
      let selected = 0;
      let isDragging = false;
      let activeItem = null;
      let currentLine = null;
      let completing = false;
      let disposed = false;

      const game = $('combinationGame');
      const options = $('combinationOptions');
      const board = documentRef.createElement('div');
      game.classList.add('connect-mode');
      $('combinationStudentLabel').textContent = 'دانشمند ' + (state.data.name || 'کوچولو') + ' 🔬';
      $('combinationStageLabel').textContent = 'آزمایش ' + config.formatNumber(state.displayIndex + 1);
      $('combinationRoundCount').textContent = config.formatNumber(state.displayIndex + 1) + ' از ' + config.formatNumber(state.stageCount);
      if (config.onProgress) config.onProgress(stageIndex);
      $('combinationTarget').textContent = question.t;
      game.querySelector('.combination-target').style.display = 'none';
      $('combinationFeedback').textContent = 'هر کلمه‌ای را که ترکیبِ وسط را دارد، به آن وصل کن.';
      $('combinationFeedback').className = 'feedback';
      $('combinationCheck').classList.add('hidden');
      $('combinationNext').classList.add('hidden');

      board.className = 'daa-match-board';
      board.innerHTML = '<svg class="daa-lines" aria-hidden="true"><defs><filter id="comboDaaGlow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs></svg><div class="daa-center-target">' + config.escapeHtml(question.t) + '</div><div class="daa-match-items"></div>';
      options.replaceChildren(board);

      const lines = board.querySelector('.daa-lines');
      const target = board.querySelector('.daa-center-target');
      const itemsBox = board.querySelector('.daa-match-items');
      const birdSvg = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="55" rx="25" ry="30" fill="#1a1a1a"/><ellipse cx="45" cy="50" rx="8" ry="12" fill="#fff"/><ellipse cx="55" cy="60" rx="6" ry="10" fill="#fff"/><circle cx="50" cy="30" r="18" fill="#1a1a1a"/><path d="M40 20 Q45 10 50 15 Q55 10 60 20" fill="#e74c3c"/><ellipse cx="50" cy="18" rx="12" ry="6" fill="#e74c3c"/><circle cx="45" cy="28" r="4" fill="#fff"/><circle cx="45" cy="28" r="2.5" fill="#000"/><path d="M55 30 L75 28 L75 32 Z" fill="#f39c12"/><line x1="45" y1="80" x2="45" y2="90" stroke="#7f8c8d" stroke-width="2"/><line x1="55" y1="80" x2="55" y2="90" stroke="#7f8c8d" stroke-width="2"/><path d="M45 90 L42 93 M45 90 L45 93 M45 90 L48 93 M55 90 L52 93 M55 90 L55 93 M55 90 L58 93" stroke="#7f8c8d" stroke-width="1.5"/></svg>';
      const shuffled = config.shuffle(question.items.map((item, index) => ({
        word: item[0], emoji: item[1], correct: !!item[2], id: index
      })));
      const placed = [];
      const rotationOffset = (config.random || Math.random)() * 360;
      const radiusFactor = 0.38;

      shuffled.forEach((item, index) => {
        const element = documentRef.createElement('div');
        element.className = 'daa-match-item';
        element.dataset.correct = String(item.correct);
        element.dataset.word = item.word;
        element.innerHTML = (item.word === 'دارکوب' ? birdSvg : '<span class="daa-item-emoji">' + item.emoji + '</span>') +
          '<span class="daa-item-word">' + config.escapeHtml(item.word) + '</span>';
        element.dataset.angle = String((index * (360 / shuffled.length) - 90 + rotationOffset) * (Math.PI / 180));
        itemsBox.append(element);
        placed.push(element);
      });

      function positionItems() {
        const rect = board.getBoundingClientRect();
        const radius = Math.min(rect.width, rect.height) * radiusFactor;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        placed.forEach(element => {
          const angle = Number(element.dataset.angle);
          element.style.left = (centerX + radius * Math.cos(angle) - element.offsetWidth / 2) + 'px';
          element.style.top = (centerY + radius * Math.sin(angle) - element.offsetHeight / 2) + 'px';
        });
        lines.setAttribute('viewBox', '0 0 ' + rect.width + ' ' + rect.height);
        lines.setAttribute('width', rect.width);
        lines.setAttribute('height', rect.height);
      }

      positionItems();
      const ResizeObserverRef = config.ResizeObserver || ResizeObserver;
      const resizeObserver = new ResizeObserverRef(positionItems);
      resizeObserver.observe(board);

      function makeLine(item) {
        const boardRect = board.getBoundingClientRect();
        const itemRect = item.getBoundingClientRect();
        const line = documentRef.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', itemRect.left + itemRect.width / 2 - boardRect.left);
        line.setAttribute('y1', itemRect.top + itemRect.height / 2 - boardRect.top);
        line.setAttribute('x2', itemRect.left + itemRect.width / 2 - boardRect.left);
        line.setAttribute('y2', itemRect.top + itemRect.height / 2 - boardRect.top);
        line.setAttribute('stroke', 'rgba(255,255,255,.9)');
        line.setAttribute('stroke-width', '5');
        line.setAttribute('stroke-linecap', 'round');
        line.setAttribute('stroke-dasharray', '9 8');
        lines.append(line);
        return line;
      }

      function pointerPosition(event) {
        const rect = board.getBoundingClientRect();
        return {x: event.clientX - rect.left, y: event.clientY - rect.top};
      }

      function onMove(event) {
        if (!isDragging || !currentLine || disposed) return;
        const point = pointerPosition(event);
        currentLine.setAttribute('x2', point.x);
        currentLine.setAttribute('y2', point.y);
      }

      function removePointerListeners() {
        documentRef.removeEventListener('pointermove', onMove);
        documentRef.removeEventListener('pointerup', onUp);
      }

      function onUp(event) {
        if (!isDragging || disposed) return;
        isDragging = false;
        removePointerListeners();
        activeItem.classList.remove('dragging');

        const point = pointerPosition(event);
        const targetRect = target.getBoundingClientRect();
        const boardRect = board.getBoundingClientRect();
        const targetX = targetRect.left + targetRect.width / 2 - boardRect.left;
        const targetY = targetRect.top + targetRect.height / 2 - boardRect.top;

        if (Math.hypot(point.x - targetX, point.y - targetY) < Math.max(58, targetRect.width * 0.58)) {
          if (activeItem.dataset.correct === 'true') {
            currentLine.setAttribute('x2', targetX);
            currentLine.setAttribute('y2', targetY);
            currentLine.setAttribute('stroke', '#42e6a4');
            currentLine.setAttribute('stroke-width', '7');
            currentLine.setAttribute('stroke-dasharray', 'none');
            currentLine.setAttribute('filter', 'url(#comboDaaGlow)');
            activeItem.classList.add('connected');
            activeItem.style.pointerEvents = 'none';
            selected++;
            $('combinationFeedback').textContent = 'آفرین! درست وصل کردی.';
            $('combinationFeedback').className = 'feedback good';
            config.onCorrectConnection({stageIndex, item: activeItem.dataset.word, selected, total});

            if (selected === total) {
              completing = true;
              resizeObserver.disconnect();
              config.onComplete({stageIndex, selected, total});
            }
          } else {
            config.onWrongConnection({stageIndex, item: activeItem.dataset.word});
            const failedLine = currentLine;
            failedLine.style.transition = 'opacity .35s';
            failedLine.style.opacity = '0';
            setTimeout(() => failedLine.remove(), 380);
            $('combinationFeedback').textContent = 'این کلمه ترکیبِ وسط را ندارد؛ دوباره با دقت امتحان کن.';
            $('combinationFeedback').className = 'feedback soft';
          }
        } else {
          const cancelledLine = currentLine;
          cancelledLine.style.transition = 'opacity .25s';
          cancelledLine.style.opacity = '0';
          setTimeout(() => cancelledLine.remove(), 280);
        }

        activeItem = null;
        currentLine = null;
      }

      placed.forEach(element => element.addEventListener('pointerdown', event => {
        if (completing || disposed || element.classList.contains('connected')) return;
        event.preventDefault();
        isDragging = true;
        activeItem = element;
        element.classList.add('dragging');
        currentLine = makeLine(element);
        documentRef.addEventListener('pointermove', onMove);
        documentRef.addEventListener('pointerup', onUp);
      }));

      activeCleanup = () => {
        disposed = true;
        isDragging = false;
        removePointerListeners();
        resizeObserver.disconnect();
        if (activeItem) activeItem.classList.remove('dragging');
        activeItem = null;
        currentLine = null;
      };
      return {destroy};
    }

    return Object.freeze({start, destroy});
  }

  const api = Object.freeze({create});
  if (typeof window !== 'undefined') window.DaryaCombinationConnectUI = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
