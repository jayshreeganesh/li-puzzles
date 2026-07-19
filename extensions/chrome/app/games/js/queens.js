/* ===================== Queens ===================== */
(function () {
  'use strict';

  const boardEl = document.getElementById('board');
  const PALETTE = ['#c0562f','#3f7d4e','#4a6fb0','#b58b2a','#8a4fa3','#3e9aa6','#b0567f','#6b8f2e','#a34b4b'];

  let N = 8;
  let regions = [];      // regions[r][c] = region id
  let solution = [];     // solution[r] = col of queen
  let state = [];        // state[r][c] = 0 empty, 1 X-mark, 2 queen
  let started = false;

  // ---- generation ----
  function genPermutation(n, rnd) {
    // one queen per row/col, and no two in consecutive rows within 1 column (king-adjacency)
    const perm = new Array(n).fill(-1);
    const usedCol = new Array(n).fill(false);
    function place(r) {
      if (r === n) return true;
      const cols = Game.shuffle([...Array(n).keys()], rnd);
      for (const c of cols) {
        if (usedCol[c]) continue;
        if (r > 0 && Math.abs(perm[r - 1] - c) <= 1) continue; // adjacency with prev row
        perm[r] = c; usedCol[c] = true;
        if (place(r + 1)) return true;
        perm[r] = -1; usedCol[c] = false;
      }
      return false;
    }
    return place(0) ? perm : null;
  }

  function growRegions(n, perm, rnd) {
    const reg = Array.from({ length: n }, () => new Array(n).fill(-1));
    const frontier = []; // {r,c,id}
    for (let r = 0; r < n; r++) {
      reg[r][perm[r]] = r;
      frontier.push({ r, c: perm[r], id: r });
    }
    let remaining = n * n - n;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (remaining > 0 && frontier.length) {
      const idx = Math.floor(rnd() * frontier.length);
      const { r, c, id } = frontier[idx];
      const opts = [];
      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < n && nc >= 0 && nc < n && reg[nr][nc] === -1) opts.push([nr, nc]);
      }
      if (!opts.length) { frontier.splice(idx, 1); continue; }
      const [nr, nc] = opts[Math.floor(rnd() * opts.length)];
      reg[nr][nc] = id; remaining--;
      frontier.push({ r: nr, c: nc, id });
    }
    return reg;
  }

  // Count valid queen placements for a given region layout, capped at `cap`.
  // Rules: exactly one queen per row, per column, and per region; none adjacent (king move).
  function countSolutions(n, reg, cap) {
    const colUsed = new Array(n).fill(false);
    const regUsed = {};
    const placed = [];     // placed[r] = col chosen in row r
    let count = 0;
    (function place(r) {
      if (count >= cap) return;
      if (r === n) { count++; return; }
      for (let c = 0; c < n; c++) {
        if (colUsed[c]) continue;
        const g = reg[r][c];
        if (regUsed[g]) continue;
        if (r > 0 && Math.abs(placed[r - 1] - c) <= 1) continue; // king-adjacency with previous row
        colUsed[c] = true; regUsed[g] = true; placed[r] = c;
        place(r + 1);
        colUsed[c] = false; regUsed[g] = false;
        if (count >= cap) return;
      }
    })(0);
    return count;
  }

  function generate(seed) {
    Game.setSeed(seed);
    const rnd = Game.rng(seed);
    // Board size scales with the weekday difficulty (Mon easiest → Sun hardest).
    // The chance a random layout is uniquely solvable falls off sharply with size,
    // so we start at the target size and fall back to smaller if a seed can't reach uniqueness.
    const diff = Game.difficulty();            // 0..6
    const startN = [5, 6, 6, 7, 7, 8, 8][diff];
    let attemptSeed = 1;
    for (let n = startN; n >= 5; n--) {
      const budget = n >= 8 ? 900 : n === 7 ? 500 : 200;
      for (let a = 0; a < budget; a++) {
        const ar = Game.rng((seed + 0x9e37 * (attemptSeed++)) >>> 0);
        const perm = genPermutation(n, ar);
        if (!perm) continue;
        const reg = growRegions(n, perm, ar);
        if (countSolutions(n, reg, 2) === 1) {
          N = n; solution = perm; regions = reg;
          state = Array.from({ length: N }, () => new Array(N).fill(0));
          started = false;
          return;
        }
      }
    }
    // Fallback (practically never hit): a valid but possibly non-unique board.
    N = 5;
    let perm = null, tries = 0;
    while (!perm && tries++ < 200) perm = genPermutation(N, Game.rng((seed + tries) >>> 0));
    solution = perm;
    regions = growRegions(N, perm, rnd);
    state = Array.from({ length: N }, () => new Array(N).fill(0));
    started = false;
  }

  // ---- rendering ----
  function render() {
    boardEl.style.gridTemplateColumns = `repeat(${N}, 1fr)`;
    boardEl.innerHTML = '';
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.style.background = PALETTE[regions[r][c] % PALETTE.length];
        cell.dataset.r = r; cell.dataset.c = c;
        boardEl.appendChild(cell);
      }
    }
    paint();
  }

  function paint() {
    const conflicts = findConflicts();
    for (const cell of boardEl.children) {
      const r = +cell.dataset.r, c = +cell.dataset.c;
      const v = state[r][c];
      cell.innerHTML = v === 2 ? '<span class="mark">👑</span>'
        : v === 1 ? '<span class="mark x">✕</span>' : '';
      cell.classList.toggle('conflict', conflicts.has(r * N + c));
    }
  }

  // returns Set of cellIndex that are in conflict
  function findConflicts() {
    const bad = new Set();
    const queens = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (state[r][c] === 2) queens.push([r, c]);
    // row/col/region duplicates
    const rowCount = {}, colCount = {}, regCount = {};
    for (const [r, c] of queens) {
      (rowCount[r] = rowCount[r] || []).push([r, c]);
      (colCount[c] = colCount[c] || []).push([r, c]);
      const g = regions[r][c];
      (regCount[g] = regCount[g] || []).push([r, c]);
    }
    for (const group of [rowCount, colCount, regCount]) {
      for (const k in group) if (group[k].length > 1) group[k].forEach(([r, c]) => bad.add(r * N + c));
    }
    // adjacency (king move)
    for (let i = 0; i < queens.length; i++)
      for (let j = i + 1; j < queens.length; j++) {
        const [r1, c1] = queens[i], [r2, c2] = queens[j];
        if (Math.abs(r1 - r2) <= 1 && Math.abs(c1 - c2) <= 1) { bad.add(r1 * N + c1); bad.add(r2 * N + c2); }
      }
    return bad;
  }

  function checkWin() {
    let qCount = 0;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (state[r][c] === 2) qCount++;
    if (qCount !== N) return false;
    return findConflicts().size === 0;
  }

  // ---- interaction ----
  boardEl.addEventListener('click', (e) => {
    if (Game.isSolved()) return;
    const cell = e.target.closest('.cell');
    if (!cell) return;
    if (!started) { started = true; Game.startTimer(); }
    const r = +cell.dataset.r, c = +cell.dataset.c;
    Game.mark();
    state[r][c] = (state[r][c] + 1) % 3;
    paint();
    if (checkWin()) { Game.win('All queens placed! 👑'); }
    else Game.status('');
  });

  function hint() {
    if (Game.isSolved()) return;
    // reveal one correct queen not yet placed
    for (let r = 0; r < N; r++) {
      const c = solution[r];
      if (state[r][c] !== 2) {
        if (!started) { started = true; Game.startTimer(); }
        Game.mark();
        state[r][c] = 2;
        paint();
        if (checkWin()) Game.win('All queens placed! 👑');
        return;
      }
    }
  }

  function reset() {
    state = Array.from({ length: N }, () => new Array(N).fill(0));
    started = false; Game.timer.reset(); paint(); Game.status('');
  }

  function newGame() { generate(Game.pickSeed()); render(); }

  Game.init({
    id: 'queens',
    onNew: newGame,
    onHint: hint,
    onReset: reset,
    snapshot: () => state.map(row => row.slice()),
    restore: (s) => { state = s.map(row => row.slice()); paint(); Game.status(''); },
    help: [{
      h: 'Rules', items: [
        'Place exactly one 👑 in every row, every column, and every colored region.',
        'No two queens may touch — not even diagonally.',
        'Tap a cell to cycle: empty → ✕ (your note) → 👑 → empty.',
        'Cells in conflict are outlined in red.'
      ]
    }]
  });

  newGame();
})();
