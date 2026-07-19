/* ===================== Zip ===================== */
(function () {
  'use strict';
  const boardEl = document.getElementById('board');
  let N = 6;
  let order = [];      // solution: order[k] = cell index (Hamiltonian path)
  let numberAt = {};   // cellIndex -> number (1..K)
  let walls = new Set(); // key "a-b" (a<b) blocked edge between cells a and b
  let path = [];       // current player path (cell indices)
  let started = false, drawing = false;
  let svg;

  const rc = (i) => [Math.floor(i / N), i % N];
  const idx = (r, c) => r * N + c;
  const edgeKey = (a, b) => a < b ? a + '-' + b : b + '-' + a;
  const adjacent = (a, b) => {
    const [r1, c1] = rc(a), [r2, c2] = rc(b);
    return Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;
  };

  // ---- generate Hamiltonian path via randomized DFS backtracking ----
  function hamiltonian(seed) {
    const rnd = Game.rng(seed);
    const total = N * N;
    const visited = new Array(total).fill(false);
    const pathArr = [];
    const start = Math.floor(rnd() * total);
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    function dfs(cell) {
      visited[cell] = true; pathArr.push(cell);
      if (pathArr.length === total) return true;
      const [r, c] = rc(cell);
      const nbrs = Game.shuffle(dirs.slice(), rnd)
        .map(([dr, dc]) => [r + dr, c + dc])
        .filter(([nr, nc]) => nr >= 0 && nr < N && nc >= 0 && nc < N)
        .map(([nr, nc]) => idx(nr, nc))
        .filter(n => !visited[n]);
      for (const n of nbrs) if (dfs(n)) return true;
      visited[cell] = false; pathArr.pop();
      return false;
    }
    return dfs(start) ? pathArr : null;
  }

  function neighborsOf(cell) {
    const [r, c] = rc(cell); const out = [];
    if (r > 0) out.push(idx(r - 1, c));
    if (r < N - 1) out.push(idx(r + 1, c));
    if (c > 0) out.push(idx(r, c - 1));
    if (c < N - 1) out.push(idx(r, c + 1));
    return out;
  }

  // Count valid solutions (Hamiltonian paths from #1, hitting numbers in order,
  // ending on the max number, not crossing walls), capped at `cap`.
  // Uses a step budget: if exceeded, returns {count, capped:true} so the caller
  // can treat "unknown" as "keep constraining" without freezing the browser.
  function countSolutions(cap) {
    const total = N * N;
    let start = -1;
    for (const k in numberAt) if (numberAt[k] === 1) start = +k;
    const maxN = maxNumber();
    const visited = new Array(total).fill(false);
    let count = 0, steps = 0;
    const BUDGET = 400000;
    let budgetHit = false;
    (function dfs(cell, hits, depth) {
      if (count >= cap || budgetHit) return;
      if (++steps > BUDGET) { budgetHit = true; return; }
      visited[cell] = true;
      const nh = numberAt[cell] ? hits + 1 : hits;
      if (depth === total) {
        if (numberAt[cell] === maxN) count++;
        visited[cell] = false; return;
      }
      for (const n of neighborsOf(cell)) {
        if (visited[n]) continue;
        if (walls.has(edgeKey(cell, n))) continue;
        if (numberAt[n] && numberAt[n] !== nh + 1) continue;
        dfs(n, nh, depth + 1);
        if (count >= cap || budgetHit) break;
      }
      visited[cell] = false;
    })(start, 0, 1);
    return { count, capped: budgetHit };
  }

  function generate(seed) {
    Game.setSeed(seed);
    N = 6;
    let sol = null, t = 0;
    while (!sol && t < 60) sol = hamiltonian((seed + t++) >>> 0);
    if (!sol) sol = hamiltonian((seed + 777) >>> 0);
    order = sol;

    // Fewer checkpoints = harder (more freedom in the path). Scale down with difficulty.
    // The uniqueness augmenter below still adds checkpoints back if needed, so this is a floor.
    const diff = Game.difficulty();               // 0..6
    const K = [9, 8, 8, 7, 7, 6, 6][diff] + Math.floor(Game.rng(seed)() * 2);
    numberAt = {};
    const positions = new Set([0, order.length - 1]);
    const rnd = Game.rng((seed ^ 0x9e3779b9) >>> 0);
    while (positions.size < K) positions.add(1 + Math.floor(rnd() * (order.length - 2)));
    let numPositions = [...positions].sort((a, b) => a - b);
    numPositions.forEach((pos, i) => { numberAt[order[pos]] = i + 1; });

    // candidate walls = edges NOT used by the solution path
    const solEdges = new Set();
    for (let i = 0; i + 1 < order.length; i++) solEdges.add(edgeKey(order[i], order[i + 1]));
    const candidates = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (c + 1 < N) { const k = edgeKey(idx(r, c), idx(r, c + 1)); if (!solEdges.has(k)) candidates.push(k); }
      if (r + 1 < N) { const k = edgeKey(idx(r, c), idx(r + 1, c)); if (!solEdges.has(k)) candidates.push(k); }
    }
    Game.shuffle(candidates, rnd);
    walls = new Set(candidates.slice(0, 4 + Math.floor(rnd() * 4)));
    let wallPtr = walls.size;

    const addCheckpoint = () => {
      // add a checkpoint at an unnumbered solution cell to pin the path down
      const freePos = [];
      for (let p = 1; p < order.length - 1; p++) if (!numberAt[order[p]]) freePos.push(p);
      if (!freePos.length) return false;
      numPositions.push(freePos[Math.floor(rnd() * freePos.length)]);
      numPositions = [...new Set(numPositions)].sort((a, b) => a - b);
      numberAt = {};
      numPositions.forEach((pos, i) => { numberAt[order[pos]] = i + 1; });
      return true;
    };

    // Augment until the puzzle has a PROVABLY unique solution. Two failure modes:
    //  - count === 2: genuinely ambiguous → add a wall to cut the alternate path.
    //  - capped: too branchy for the counter to finish → add a checkpoint, which
    //    shrinks the search space far more than a wall, so the count can complete.
    let guard = 0;
    while (guard++ < 120) {
      const res = countSolutions(2);
      if (res.count === 1 && !res.capped) break;           // proven unique — done
      if (res.capped) {                                    // couldn't confirm: pin the path harder
        if (!addCheckpoint() && wallPtr < candidates.length) walls.add(candidates[wallPtr++]);
        continue;
      }
      if (res.count === 0) break;                          // shouldn't happen; solution path is valid
      if (wallPtr < candidates.length) {
        walls.add(candidates[wallPtr++]);                  // constrain with another wall
      } else if (!addCheckpoint()) {
        break;
      }
    }

    path = []; started = false; drawing = false;
  }

  const maxNumber = () => Math.max(...Object.values(numberAt));

  // ---- render ----
  function render() {
    boardEl.style.gridTemplateColumns = `repeat(${N}, 1fr)`;
    boardEl.innerHTML = '';
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const i = idx(r, c);
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.i = i;
      if (c + 1 < N && walls.has(edgeKey(i, idx(r, c + 1)))) cell.classList.add('wall-r');
      if (r + 1 < N && walls.has(edgeKey(i, idx(r + 1, c)))) cell.classList.add('wall-d');
      if (numberAt[i]) {
        const n = document.createElement('div');
        n.className = 'num'; n.textContent = numberAt[i];
        cell.appendChild(n);
      }
      boardEl.appendChild(cell);
    }
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'zip-path');
    boardEl.appendChild(svg);
    drawPath();
  }

  function drawPath() {
    if (!svg) return;
    const brect = boardEl.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${brect.width} ${brect.height}`);
    let d = '';
    path.forEach((i, k) => {
      const el = boardEl.querySelector(`.cell[data-i="${i}"]`);
      const cr = el.getBoundingClientRect();
      const x = cr.left - brect.left + cr.width / 2;
      const y = cr.top - brect.top + cr.height / 2;
      d += (k === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1) + ' ';
    });
    svg.innerHTML = d ? `<path d="${d}"/>` : '';
    // mark done numbers
    const visitedNums = new Set(path.map(i => numberAt[i]).filter(Boolean));
    boardEl.querySelectorAll('.num').forEach(n => {
      n.classList.toggle('done', visitedNums.has(+n.textContent));
    });
  }

  // ---- path building ----
  function nextExpectedNumber() {
    // how many numbered cells already in path
    let cnt = 0; for (const i of path) if (numberAt[i]) cnt++;
    return cnt + 1;
  }
  function canExtendTo(cell) {
    if (path.length === 0) return numberAt[cell] === 1;
    const last = path[path.length - 1];
    if (!adjacent(last, cell)) return false;
    if (walls.has(edgeKey(last, cell))) return false;
    if (path.includes(cell)) return false;
    if (numberAt[cell] && numberAt[cell] !== nextExpectedNumber()) return false;
    return true;
  }

  function tryAdd(cell) {
    // retract if going back to previous
    if (path.length >= 2 && cell === path[path.length - 2]) { path.pop(); drawPath(); return; }
    if (path.length === 0) {
      if (numberAt[cell] === 1) { path.push(cell); begin(); drawPath(); }
      return;
    }
    if (canExtendTo(cell)) { path.push(cell); drawPath(); checkWin(); }
  }

  function begin() { if (!started) { started = true; Game.startTimer(); } }

  function checkWin() {
    if (path.length !== N * N) return;
    // must end on highest number and have visited all numbers in order (guaranteed by build rules)
    if (numberAt[path[path.length - 1]] !== maxNumber()) return;
    Game.win('Every cell zipped in order! 🔗');
  }

  function cellFromPoint(x, y) {
    const el = document.elementFromPoint(x, y);
    const cell = el && el.closest('.cell');
    return cell ? +cell.dataset.i : null;
  }

  boardEl.addEventListener('pointerdown', (e) => {
    if (Game.isSolved()) return;
    const i = cellFromPoint(e.clientX, e.clientY);
    if (i == null) return;
    Game.mark();                 // one undo step per drag gesture
    drawing = true;
    boardEl.setPointerCapture(e.pointerId);
    // clicking on an existing path cell truncates to it; else try to start/extend
    const pos = path.indexOf(i);
    if (pos >= 0) { path = path.slice(0, pos + 1); drawPath(); }
    else tryAdd(i);
    e.preventDefault();
  });
  boardEl.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const i = cellFromPoint(e.clientX, e.clientY);
    if (i == null) return;
    if (path.length && i === path[path.length - 1]) return;
    tryAdd(i);
  });
  const endDraw = () => { drawing = false; };
  boardEl.addEventListener('pointerup', endDraw);
  boardEl.addEventListener('pointercancel', endDraw);
  window.addEventListener('resize', () => requestAnimationFrame(drawPath));

  // ---- keyboard: arrows move a cursor, Enter/Space extends the path, Backspace trims ----
  let cursor = 0;
  function paintCursor() {
    boardEl.querySelectorAll('.cell.kb-cursor').forEach(e => e.classList.remove('kb-cursor'));
    const el = boardEl.querySelector(`.cell[data-i="${cursor}"]`);
    if (el) el.classList.add('kb-cursor');
  }
  document.addEventListener('keydown', (e) => {
    if (Game.isSolved()) return;
    const [r, c] = rc(cursor);
    if (e.key === 'ArrowUp' && r > 0) { cursor = idx(r - 1, c); paintCursor(); e.preventDefault(); }
    else if (e.key === 'ArrowDown' && r < N - 1) { cursor = idx(r + 1, c); paintCursor(); e.preventDefault(); }
    else if (e.key === 'ArrowLeft' && c > 0) { cursor = idx(r, c - 1); paintCursor(); e.preventDefault(); }
    else if (e.key === 'ArrowRight' && c < N - 1) { cursor = idx(r, c + 1); paintCursor(); e.preventDefault(); }
    else if (e.key === 'Enter' || e.key === ' ') {
      Game.mark();
      const pos = path.indexOf(cursor);
      if (pos >= 0) { path = path.slice(0, pos + 1); drawPath(); }   // on-path → trim to here
      else tryAdd(cursor);                                          // else start/extend
      e.preventDefault();
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      if (path.length) {
        Game.mark(); path.pop(); drawPath();
        if (path.length) { cursor = path[path.length - 1]; paintCursor(); }
      }
      e.preventDefault();
    }
  });

  function hint() {
    if (Game.isSolved()) return;
    Game.mark();
    // extend the path one correct step from current progress
    begin();
    // find how far current path matches solution prefix
    let k = 0;
    while (k < path.length && path[k] === order[k]) k++;
    if (k < path.length) { // player diverged: reset to matching prefix
      path = order.slice(0, Math.max(k, 1));
    } else {
      path = order.slice(0, Math.min(path.length + 1 || 1, order.length));
    }
    if (path.length === 0) path = [order[0]];
    drawPath(); checkWin();
  }
  function reset() { path = []; started = false; Game.timer.reset(); drawPath(); }
  function newGame() { generate(Game.pickSeed()); render(); cursor = 0; paintCursor(); }

  Game.init({
    id: 'zip', onNew: newGame, onHint: hint, onReset: reset,
    snapshot: () => path.slice(),
    restore: (p) => { path = p.slice(); drawPath(); },
    help: [{ h: 'Rules', items: [
      'Draw one continuous path that fills every cell in the grid.',
      'The path must pass through the numbered circles in order: 1 → 2 → 3 …',
      'Move only up, down, left or right — never diagonally, never across a wall (yellow bar).',
      'Drag from cell 1 to draw. Drag back to erase, or tap a cell on the path to trim to it.'
    ]}]
  });

  newGame();
})();
