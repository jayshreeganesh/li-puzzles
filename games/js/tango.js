/* ===================== Tango ===================== */
(function () {
  'use strict';
  const boardEl = document.getElementById('board');
  const SIZE = 6;
  const SUN = 1, MOON = 2;
  const ICON = { 1: '☀️', 2: '🌙' };

  let solution = [];   // full solved grid
  let given = [];      // boolean grid: pre-filled
  let state = [];      // current player grid (0 empty)
  let cons = [];       // constraints: {r1,c1,r2,c2,type:'=' | 'x'}
  let started = false;

  // ---------- solver / generator ----------
  function emptyGrid() { return Array.from({ length: SIZE }, () => new Array(SIZE).fill(0)); }

  function validPartial(g, r, c) {
    const v = g[r][c];
    // no 3 in a row horizontally
    if (c >= 2 && g[r][c-1] === v && g[r][c-2] === v) return false;
    if (c >= 1 && c < SIZE-1 && g[r][c-1] === v && g[r][c+1] === v) return false;
    if (r >= 2 && g[r-1][c] === v && g[r-2][c] === v) return false;
    if (r >= 1 && r < SIZE-1 && g[r-1][c] === v && g[r+1][c] === v) return false;
    // count per row/col <= 3
    let rowc = 0, colc = 0;
    for (let i = 0; i < SIZE; i++) { if (g[r][i] === v) rowc++; if (g[i][c] === v) colc++; }
    if (rowc > SIZE/2 || colc > SIZE/2) return false;
    return true;
  }

  function fillSolve(g, rnd) {
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
      if (g[r][c] === 0) {
        const vals = rnd ? Game.shuffle([SUN, MOON], rnd) : [SUN, MOON];
        for (const v of vals) {
          g[r][c] = v;
          if (validPartial(g, r, c) && fillSolve(g, rnd)) return true;
          g[r][c] = 0;
        }
        return false;
      }
    }
    return true;
  }

  // Count solutions of a puzzle defined by (fixed grid + constraints), cap at 2
  function countSolutions(fixed, constraints) {
    const g = fixed.map(row => row.slice());
    let count = 0;
    function consOK(r, c) {
      for (const k of constraints) {
        const cells = [[k.r1, k.c1], [k.r2, k.c2]];
        // only check when both endpoints filled and this cell is one of them
        if ((k.r1 === r && k.c1 === c) || (k.r2 === r && k.c2 === c)) {
          const a = g[k.r1][k.c1], b = g[k.r2][k.c2];
          if (a && b) {
            if (k.type === '=' && a !== b) return false;
            if (k.type === 'x' && a === b) return false;
          }
        }
      }
      return true;
    }
    function rec() {
      if (count >= 2) return;
      let r = -1, c = -1;
      outer: for (let i = 0; i < SIZE; i++) for (let j = 0; j < SIZE; j++) if (g[i][j] === 0) { r = i; c = j; break outer; }
      if (r === -1) { count++; return; }
      for (const v of [SUN, MOON]) {
        g[r][c] = v;
        if (validPartial(g, r, c) && consOK(r, c)) rec();
        g[r][c] = 0;
        if (count >= 2) return;
      }
    }
    rec();
    return count;
  }

  function generate(seed) {
    Game.setSeed(seed);
    const rnd = Game.rng(seed);
    solution = emptyGrid();
    fillSolve(solution, rnd);

    // Difficulty (Mon easiest → Sun hardest): easy days get more constraints and
    // keep more givens; hard days get fewer of both.
    const diff = Game.difficulty();               // 0..6
    const consTarget = [10, 9, 9, 8, 7, 6, 6][diff];
    const minGivens = [12, 10, 9, 8, 6, 5, 4][diff];

    // candidate constraints between all adjacent pairs
    const pairs = [];
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
      if (c < SIZE - 1) pairs.push({ r1: r, c1: c, r2: r, c2: c + 1 });
      if (r < SIZE - 1) pairs.push({ r1: r, c1: c, r2: r + 1, c2: c });
    }
    Game.shuffle(pairs, rnd);

    cons = [];
    for (const p of pairs) {
      if (cons.length >= consTarget) break;
      const a = solution[p.r1][p.c1], b = solution[p.r2][p.c2];
      cons.push({ ...p, type: a === b ? '=' : 'x' });
    }

    // choose givens: start from full solution, remove cells while unique solution
    // holds, but stop once we hit the difficulty's minimum-givens floor.
    const cells = [];
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) cells.push([r, c]);
    Game.shuffle(cells, rnd);
    const fixed = solution.map(row => row.slice());
    let givenCount = SIZE * SIZE;
    for (const [r, c] of cells) {
      if (givenCount <= minGivens) break;
      const saved = fixed[r][c];
      fixed[r][c] = 0;
      if (countSolutions(fixed, cons) !== 1) fixed[r][c] = saved; // keep it
      else givenCount--;
    }
    given = fixed.map(row => row.map(v => v !== 0));
    state = fixed.map(row => row.slice());
    started = false;
  }

  // ---------- render ----------
  function render() {
    boardEl.style.gridTemplateColumns = `repeat(${SIZE}, 1fr)`;
    boardEl.innerHTML = '';
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell' + (given[r][c] ? ' given' : '');
      cell.dataset.r = r; cell.dataset.c = c;
      boardEl.appendChild(cell);
    }
    // constraint badges — placed after layout using requestAnimationFrame
    requestAnimationFrame(placeConstraints);
    paint();
  }

  function placeConstraints() {
    boardEl.querySelectorAll('.tango-cons').forEach(e => e.remove());
    const brect = boardEl.getBoundingClientRect();
    for (const k of cons) {
      const a = cellEl(k.r1, k.c1).getBoundingClientRect();
      const b = cellEl(k.r2, k.c2).getBoundingClientRect();
      const badge = document.createElement('div');
      badge.className = 'tango-cons';
      badge.textContent = k.type === '=' ? '=' : '×';
      badge.style.left = ((a.left + b.left) / 2 + a.width / 2 - brect.left) + 'px';
      badge.style.top = ((a.top + b.top) / 2 + a.height / 2 - brect.top) + 'px';
      boardEl.appendChild(badge);
    }
  }
  function cellEl(r, c) { return boardEl.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`); }

  function paint() {
    const bad = findViolations();
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
      const el = cellEl(r, c);
      el.textContent = state[r][c] ? ICON[state[r][c]] : '';
      el.classList.toggle('bad', bad.has(r * SIZE + c));
    }
  }

  function findViolations() {
    const bad = new Set();
    const g = state;
    // three in a row
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
      const v = g[r][c]; if (!v) continue;
      if (c < SIZE-2 && g[r][c+1]===v && g[r][c+2]===v) { bad.add(r*SIZE+c); bad.add(r*SIZE+c+1); bad.add(r*SIZE+c+2); }
      if (r < SIZE-2 && g[r+1][c]===v && g[r+2][c]===v) { bad.add(r*SIZE+c); bad.add((r+1)*SIZE+c); bad.add((r+2)*SIZE+c); }
    }
    // row/col counts over half
    for (let r = 0; r < SIZE; r++) {
      let s=0,m=0; for (let c=0;c<SIZE;c++){ if(g[r][c]===SUN)s++; if(g[r][c]===MOON)m++; }
      if (s>SIZE/2||m>SIZE/2) for (let c=0;c<SIZE;c++) if(g[r][c])bad.add(r*SIZE+c);
    }
    for (let c = 0; c < SIZE; c++) {
      let s=0,m=0; for (let r=0;r<SIZE;r++){ if(g[r][c]===SUN)s++; if(g[r][c]===MOON)m++; }
      if (s>SIZE/2||m>SIZE/2) for (let r=0;r<SIZE;r++) if(g[r][c])bad.add(r*SIZE+c);
    }
    // constraints
    for (const k of cons) {
      const a = g[k.r1][k.c1], b = g[k.r2][k.c2];
      if (a && b) {
        if ((k.type === '=' && a !== b) || (k.type === 'x' && a === b)) {
          bad.add(k.r1*SIZE+k.c1); bad.add(k.r2*SIZE+k.c2);
        }
      }
    }
    return bad;
  }

  function checkWin() {
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) if (!state[r][c]) return false;
    return findViolations().size === 0;
  }

  // ---------- interaction ----------
  boardEl.addEventListener('click', (e) => {
    if (Game.isSolved()) return;
    const cell = e.target.closest('.cell');
    if (!cell || cell.classList.contains('given')) return;
    if (!started) { started = true; Game.startTimer(); }
    const r = +cell.dataset.r, c = +cell.dataset.c;
    Game.mark();
    state[r][c] = (state[r][c] + 1) % 3; // empty -> sun -> moon
    paint();
    if (checkWin()) Game.win('Balanced! ☀️🌙');
  });

  function hint() {
    if (Game.isSolved()) return;
    for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
      if (state[r][c] !== solution[r][c]) {
        if (!started) { started = true; Game.startTimer(); }
        Game.mark();
        state[r][c] = solution[r][c]; paint();
        if (checkWin()) Game.win('Balanced! ☀️🌙');
        return;
      }
    }
  }
  function reset() {
    state = given.map((row, r) => row.map((g, c) => g ? solution[r][c] : 0));
    started = false; Game.timer.reset(); paint();
  }
  function newGame() { generate(Game.pickSeed()); render(); }

  window.addEventListener('resize', () => requestAnimationFrame(placeConstraints));

  Game.init({
    id: 'tango', onNew: newGame, onHint: hint, onReset: reset,
    snapshot: () => state.map(row => row.slice()),
    restore: (s) => { state = s.map(row => row.slice()); paint(); },
    help: [{ h: 'Rules', items: [
      'Fill every cell with a sun ☀️ or moon 🌙.',
      'No more than two of the same symbol may sit next to each other (no three in a row).',
      'Each row and column must have an equal number of suns and moons (three each).',
      'Cells joined by = must be the same; cells joined by × must be different.',
      'Tap a cell to cycle empty → ☀️ → 🌙. Pre-filled cells are locked.'
    ]}]
  });

  newGame();
})();
