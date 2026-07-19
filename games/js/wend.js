/* ===================== Wend ===================== */
(function () {
  'use strict';
  const boardEl = document.getElementById('board');
  const legendEl = document.getElementById('wend-legend');
  const SIZE = 5;
  const LENS = [6, 5, 4, 3];
  const COLORS = ['#c0562f', '#3f7d4e', '#4a6fb0', '#8a4fa3'];

  let letters = [];       // letters[i] letter or null (wall)
  let wallSet = new Set();
  let words = [];         // {word, path:[cellIdx], color, solved}
  let started = false;

  // tracing
  let tracing = false, tracePath = [];

  const rc = (i) => [Math.floor(i / SIZE), i % SIZE];
  const idx = (r, c) => r * SIZE + c;
  const adj = (a, b) => { const [r1, c1] = rc(a), [r2, c2] = rc(b); return Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1; };

  // ---- generation: carve 4 disjoint self-avoiding paths totaling 18 cells ----
  function neighbors(i) {
    const [r, c] = rc(i); const out = [];
    if (r > 0) out.push(idx(r - 1, c));
    if (r < SIZE - 1) out.push(idx(r + 1, c));
    if (c > 0) out.push(idx(r, c - 1));
    if (c < SIZE - 1) out.push(idx(r, c + 1));
    return out;
  }

  function carve(seed) {
    const rnd = Game.rng(seed);
    const used = new Array(SIZE * SIZE).fill(false);
    const paths = [];
    for (const len of LENS) {
      let got = null;
      for (let attempt = 0; attempt < 400 && !got; attempt++) {
        // pick a random free start
        const free = [];
        for (let i = 0; i < SIZE * SIZE; i++) if (!used[i]) free.push(i);
        const start = free[Math.floor(rnd() * free.length)];
        const path = [start]; const local = new Set([start]);
        let ok = true;
        while (path.length < len) {
          const cur = path[path.length - 1];
          const opts = neighbors(cur).filter(n => !used[n] && !local.has(n));
          if (!opts.length) { ok = false; break; }
          const nxt = opts[Math.floor(rnd() * opts.length)];
          path.push(nxt); local.add(nxt);
        }
        if (ok && path.length === len) got = path;
      }
      if (!got) return null;
      got.forEach(i => used[i] = true);
      paths.push(got);
    }
    return paths;
  }

  function pickWord(len, rnd) {
    const list = window.WORDS[len];
    return list[Math.floor(rnd() * list.length)];
  }

  function generate(seed) {
    let paths = null, t = 0;
    while (!paths && t < 40) paths = carve((seed + t++) >>> 0);
    if (!paths) paths = carve((seed + 4242) >>> 0);

    const rnd = Game.rng((seed ^ 0x1234abcd) >>> 0);
    letters = new Array(SIZE * SIZE).fill(null);
    words = paths.map((path, wi) => {
      const w = pickWord(path.length, rnd);
      path.forEach((cell, k) => { letters[cell] = w[k]; });
      return { word: w, path: path.slice(), color: COLORS[wi], solved: false, hintLen: 0 };
    });
    wallSet = new Set();
    for (let i = 0; i < SIZE * SIZE; i++) if (letters[i] === null) wallSet.add(i);
    started = false; tracePath = []; tracing = false;
  }

  // ---- render ----
  function render() {
    boardEl.innerHTML = '';
    for (let i = 0; i < SIZE * SIZE; i++) {
      const cell = document.createElement('div');
      cell.className = 'cell' + (wallSet.has(i) ? ' wall' : '');
      cell.dataset.i = i;
      cell.textContent = wallSet.has(i) ? '' : letters[i];
      boardEl.appendChild(cell);
    }
    paint();
    renderLegend();
  }

  function renderLegend() {
    legendEl.innerHTML = words
      .slice().sort((a, b) => a.word.length - b.word.length)
      .map(w => `<span class="wend-chip ${w.solved ? 'done' : ''}">
        <span class="dot" style="background:${w.color}"></span>${w.solved ? w.word : (w.word.length + ' letters')}</span>`).join('');
  }

  function cellEl(i) { return boardEl.querySelector(`.cell[data-i="${i}"]`); }

  function paint() {
    for (let i = 0; i < SIZE * SIZE; i++) {
      if (wallSet.has(i)) continue;
      const el = cellEl(i);
      el.classList.remove('tracing', 'solved', 'hinted');
      el.style.background = ''; el.style.color = '';
      const solvedWord = words.find(w => w.solved && w.path.includes(i));
      if (solvedWord) {
        el.classList.add('solved');
        el.style.background = solvedWord.color;
      }
    }
    // progressive hint: first hintLen tiles of each unsolved word glow in its colour
    for (const w of words) {
      if (w.solved || !w.hintLen) continue;
      for (let k = 0; k < w.hintLen; k++) {
        const el = cellEl(w.path[k]);
        el.classList.add('hinted');
        el.style.background = w.color;
      }
    }
    for (const i of tracePath) {
      const el = cellEl(i);
      el.classList.add('tracing'); el.style.background = ''; el.style.color = '';
    }
  }

  // ---- tracing interaction ----
  function cellFromPoint(x, y) {
    const el = document.elementFromPoint(x, y);
    const cell = el && el.closest('.cell');
    if (!cell || cell.classList.contains('wall')) return null;
    const i = +cell.dataset.i;
    // can't trace through already-solved cells
    if (words.some(w => w.solved && w.path.includes(i))) return null;
    return i;
  }

  function beginTrace(i) {
    if (!started) { started = true; Game.startTimer(); }
    tracing = true; tracePath = [i]; paint();
  }
  function extendTrace(i) {
    if (!tracing) return;
    const pos = tracePath.indexOf(i);
    if (pos >= 0) { tracePath = tracePath.slice(0, pos + 1); paint(); return; } // backtrack
    const last = tracePath[tracePath.length - 1];
    if (adj(last, i)) { tracePath.push(i); paint(); }
  }
  function endTrace() {
    if (!tracing) return;
    tracing = false;
    const str = tracePath.map(i => letters[i]).join('');
    const rev = str.split('').reverse().join('');
    const match = words.find(w => !w.solved && (w.word === str || w.word === rev));
    if (match) {
      Game.mark();
      match.solved = true;
      Game.status('Found ' + match.word + '!', 'good');
      tracePath = []; paint(); renderLegend();
      if (words.every(w => w.solved)) Game.win('Every tile used! 🐍');
    } else {
      tracePath = []; paint();
      if (str.length > 1) { boardEl.classList.add('shake'); setTimeout(() => boardEl.classList.remove('shake'), 300); }
    }
  }

  boardEl.addEventListener('pointerdown', (e) => {
    if (Game.isSolved()) return;
    const i = cellFromPoint(e.clientX, e.clientY);
    if (i == null) return;
    boardEl.setPointerCapture(e.pointerId);
    beginTrace(i); e.preventDefault();
  });
  boardEl.addEventListener('pointermove', (e) => {
    if (!tracing) return;
    const i = cellFromPoint(e.clientX, e.clientY);
    if (i != null) extendTrace(i);
  });
  boardEl.addEventListener('pointerup', endTrace);
  boardEl.addEventListener('pointercancel', endTrace);

  // ---- keyboard: arrows move a cursor over letter tiles; Enter starts/extends the
  // trace (Enter on the current end submits it); Backspace backtracks; Esc cancels. ----
  let curI = 0;
  function firstLetterCell() { for (let i = 0; i < SIZE * SIZE; i++) if (!wallSet.has(i)) return i; return 0; }
  function paintCursor() {
    boardEl.querySelectorAll('.cell.kb-cursor').forEach(e => e.classList.remove('kb-cursor'));
    const el = cellEl(curI);
    if (el && !wallSet.has(curI)) el.classList.add('kb-cursor');
  }
  document.addEventListener('keydown', (e) => {
    if (Game.isSolved()) return;
    const [r, c] = rc(curI);
    const move = (nr, nc) => {
      if (nr < 0 || nr >= SIZE || nc < 0 || nc >= SIZE) return;
      const ni = idx(nr, nc);
      if (wallSet.has(ni)) return;            // skip walls
      curI = ni; paintCursor(); e.preventDefault();
    };
    if (e.key === 'ArrowUp') move(r - 1, c);
    else if (e.key === 'ArrowDown') move(r + 1, c);
    else if (e.key === 'ArrowLeft') move(r, c - 1);
    else if (e.key === 'ArrowRight') move(r, c + 1);
    else if (e.key === 'Enter' || e.key === ' ') {
      if (wallSet.has(curI) || words.some(w => w.solved && w.path.includes(curI))) { e.preventDefault(); return; }
      if (!tracing) beginTrace(curI);
      else if (curI === tracePath[tracePath.length - 1]) endTrace();   // Enter on end → submit
      else extendTrace(curI);
      e.preventDefault();
    } else if (e.key === 'Backspace') {
      if (tracing && tracePath.length > 1) { tracePath.pop(); curI = tracePath[tracePath.length - 1]; paint(); paintCursor(); }
      e.preventDefault();
    } else if (e.key === 'Escape') { if (tracing) { tracing = false; tracePath = []; paint(); paintCursor(); } e.preventDefault(); }
  });

  function hint() {
    if (Game.isSolved()) return;
    // reveal ONE more tile of the shortest unsolved word; solve it once fully lit
    const target = words.filter(w => !w.solved).sort((a, b) => a.word.length - b.word.length)[0];
    if (!target) return;
    if (!started) { started = true; Game.startTimer(); }
    Game.mark();
    target.hintLen = (target.hintLen || 0) + 1;
    if (target.hintLen >= target.word.length) {
      target.solved = true; target.hintLen = 0;
      Game.status('Revealed ' + target.word, 'good');
    } else {
      Game.status('Hint: ' + target.word.slice(0, target.hintLen) + '…', 'good');
    }
    tracePath = []; paint(); renderLegend();
    if (words.every(w => w.solved)) Game.win('Every tile used! 🐍');
  }
  function reset() {
    words.forEach(w => { w.solved = false; w.hintLen = 0; });
    tracePath = []; tracing = false; started = false;
    Game.timer.reset(); paint(); renderLegend(); Game.status('');
  }
  function newGame() { generate(Game.pickSeed()); render(); curI = firstLetterCell(); paintCursor(); Game.status(''); }

  Game.init({
    id: 'wend', onNew: newGame, onHint: hint, onReset: reset,
    snapshot: () => words.map(w => ({ solved: w.solved, hintLen: w.hintLen || 0 })),
    restore: (s) => { words.forEach((w, i) => { w.solved = s[i].solved; w.hintLen = s[i].hintLen; }); tracePath = []; paint(); renderLegend(); Game.status(''); },
    help: [{ h: 'Rules', items: [
      'Four words are hidden in the grid — of length 3, 4, 5 and 6 (18 tiles total).',
      'Trace a word by dragging between neighbouring tiles (up/down/left/right — no diagonals). Paths may bend.',
      'Every letter tile belongs to exactly one word and is used exactly once. Dark tiles are walls.',
      'Drag over a word forwards or backwards; release to submit. Found words lock in colour.',
      'Stuck? Each Hint lights up one more tile of the shortest remaining word — tap again to reveal it fully.',
      'Keyboard: arrow keys move the cursor, Enter starts/extends a trace (Enter again on the last tile submits), Esc cancels.'
    ]}]
  });

  newGame();
})();
