/* ===================== Mini Sudoku (6x6, 2x3 boxes) ===================== */
(function () {
  'use strict';
  const boardEl = document.getElementById('board');
  const padEl = document.getElementById('pad');
  const SIZE = 6, BR = 2, BC = 3; // box is 2 rows x 3 cols

  let solution = [], given = [], state = [], started = false, sel = null;

  function boxId(r, c) { return Math.floor(r / BR) * (SIZE / BC) + Math.floor(c / BC); }

  function canPlace(g, r, c, v) {
    for (let i = 0; i < SIZE; i++) { if (g[r][i] === v) return false; if (g[i][c] === v) return false; }
    const br = Math.floor(r / BR) * BR, bc = Math.floor(c / BC) * BC;
    for (let i = 0; i < BR; i++) for (let j = 0; j < BC; j++) if (g[br + i][bc + j] === v) return false;
    return true;
  }

  function solveFill(g, rnd) {
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
      if (g[r][c] === 0) {
        const vals = Game.shuffle([1, 2, 3, 4, 5, 6], rnd);
        for (const v of vals) if (canPlace(g, r, c, v)) {
          g[r][c] = v; if (solveFill(g, rnd)) return true; g[r][c] = 0;
        }
        return false;
      }
    }
    return true;
  }

  function countSolutions(g, cap) {
    let count = 0;
    (function rec() {
      if (count >= cap) return;
      let r = -1, c = -1;
      outer: for (let i = 0; i < SIZE; i++) for (let j = 0; j < SIZE; j++) if (g[i][j] === 0) { r = i; c = j; break outer; }
      if (r === -1) { count++; return; }
      for (let v = 1; v <= SIZE; v++) if (canPlace(g, r, c, v)) { g[r][c] = v; rec(); g[r][c] = 0; if (count >= cap) return; }
    })();
    return count;
  }

  function generate(seed) {
    Game.setSeed(seed);
    const rnd = Game.rng(seed);
    // More givens on easy days → fewer on hard days (min-givens floor).
    const diff = Game.difficulty();               // 0..6
    const minGivens = [22, 20, 18, 17, 16, 15, 14][diff];
    solution = Array.from({ length: SIZE }, () => new Array(SIZE).fill(0));
    solveFill(solution, rnd);
    const puz = solution.map(row => row.slice());
    const cells = [];
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) cells.push([r, c]);
    Game.shuffle(cells, rnd);
    let givenCount = SIZE * SIZE;
    for (const [r, c] of cells) {
      if (givenCount <= minGivens) break;
      const saved = puz[r][c]; puz[r][c] = 0;
      const g = puz.map(row => row.slice());
      if (countSolutions(g, 2) !== 1) puz[r][c] = saved;
      else givenCount--;
    }
    given = puz.map(row => row.map(v => v !== 0));
    state = puz.map(row => row.slice());
    started = false; sel = null;
  }

  function render() {
    boardEl.innerHTML = '';
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell' + (given[r][c] ? ' given' : '');
      if ((c + 1) % BC === 0 && c !== SIZE - 1) cell.classList.add('box-right');
      if ((r + 1) % BR === 0 && r !== SIZE - 1) cell.classList.add('box-bottom');
      cell.dataset.r = r; cell.dataset.c = c;
      boardEl.appendChild(cell);
    }
    // number pad
    padEl.innerHTML = '';
    for (let v = 1; v <= SIZE; v++) {
      const b = document.createElement('button');
      b.className = 'btn'; b.textContent = v; b.dataset.v = v;
      padEl.appendChild(b);
    }
    const er = document.createElement('button');
    er.className = 'btn'; er.textContent = '⌫'; er.dataset.v = '0';
    padEl.appendChild(er);
    paint();
  }

  function cellEl(r, c) { return boardEl.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`); }

  function paint() {
    const bad = findConflicts();
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
      const el = cellEl(r, c);
      el.textContent = state[r][c] || '';
      el.classList.remove('sel', 'peer', 'bad', 'same');
      el.classList.toggle('bad', bad.has(r * SIZE + c));
    }
    if (sel) {
      const [sr, sc] = sel;
      const selVal = state[sr][sc];
      for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
        const el = cellEl(r, c);
        if (r === sr && c === sc) el.classList.add('sel');
        else if (r === sr || c === sc || boxId(r, c) === boxId(sr, sc)) el.classList.add('peer');
        if (selVal && state[r][c] === selVal) el.classList.add('same');
      }
    }
  }

  function findConflicts() {
    const bad = new Set();
    const check = (cells) => {
      const seen = {};
      for (const [r, c] of cells) { const v = state[r][c]; if (v) (seen[v] = seen[v] || []).push([r, c]); }
      for (const v in seen) if (seen[v].length > 1) seen[v].forEach(([r, c]) => bad.add(r * SIZE + c));
    };
    for (let r = 0; r < SIZE; r++) check([...Array(SIZE)].map((_, c) => [r, c]));
    for (let c = 0; c < SIZE; c++) check([...Array(SIZE)].map((_, r) => [r, c]));
    for (let b = 0; b < SIZE; b++) {
      const br = Math.floor(b / (SIZE / BC)) * BR, bc = (b % (SIZE / BC)) * BC;
      const cells = [];
      for (let i = 0; i < BR; i++) for (let j = 0; j < BC; j++) cells.push([br + i, bc + j]);
      check(cells);
    }
    return bad;
  }

  function checkWin() {
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) if (state[r][c] !== solution[r][c]) return false;
    return true;
  }

  function setValue(v) {
    if (Game.isSolved()) return;
    if (!sel) return;
    const [r, c] = sel;
    if (given[r][c]) return;
    if (state[r][c] === v) return;           // no-op; don't record an undo step
    if (!started) { started = true; Game.startTimer(); }
    Game.mark();
    state[r][c] = v;
    paint();
    if (checkWin()) Game.win('Sudoku solved! 🔢');
  }

  boardEl.addEventListener('click', (e) => {
    const cell = e.target.closest('.cell');
    if (!cell) return;
    sel = [+cell.dataset.r, +cell.dataset.c];
    paint();
  });
  padEl.addEventListener('click', (e) => {
    const b = e.target.closest('.btn'); if (!b) return;
    setValue(+b.dataset.v);
  });
  document.addEventListener('keydown', (e) => {
    if (!sel) return;
    if (e.key >= '1' && e.key <= '6') setValue(+e.key);
    else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') setValue(0);
    else if (e.key.startsWith('Arrow')) {
      let [r, c] = sel;
      if (e.key === 'ArrowUp') r = (r + SIZE - 1) % SIZE;
      if (e.key === 'ArrowDown') r = (r + 1) % SIZE;
      if (e.key === 'ArrowLeft') c = (c + SIZE - 1) % SIZE;
      if (e.key === 'ArrowRight') c = (c + 1) % SIZE;
      sel = [r, c]; paint(); e.preventDefault();
    }
  });

  function hint() {
    let target = sel && !given[sel[0]][sel[1]] && state[sel[0]][sel[1]] !== solution[sel[0]][sel[1]] ? sel : null;
    if (!target) {
      outer: for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++)
        if (state[r][c] !== solution[r][c]) { target = [r, c]; break outer; }
    }
    if (target) { sel = target; setValue(solution[target[0]][target[1]]); }
  }
  function reset() {
    state = given.map((row, r) => row.map((g, c) => g ? solution[r][c] : 0));
    started = false; sel = null; Game.timer.reset(); paint();
  }
  function newGame() { generate(Game.pickSeed()); render(); }

  Game.init({
    id: 'sudoku', onNew: newGame, onHint: hint, onReset: reset,
    snapshot: () => ({ s: state.map(row => row.slice()), sel }),
    restore: (snap) => { state = snap.s.map(row => row.slice()); sel = snap.sel; paint(); },
    help: [{ h: 'Rules', items: [
      'Fill the 6×6 grid so every row, every column, and every 2×3 box contains 1–6 exactly once.',
      'Tap a cell, then tap a number (or use your keyboard 1–6).',
      'Use ⌫ or Backspace to clear a cell. Arrow keys move the selection.',
      'Matching numbers and conflicts are highlighted to help you.'
    ]}]
  });

  newGame();
})();
