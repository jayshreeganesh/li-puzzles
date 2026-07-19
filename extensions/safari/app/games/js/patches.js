/* ===================== Patches (Shikaku variant) ===================== */
(function () {
  'use strict';
  const boardEl = document.getElementById('board');
  let N = 6;
  let clues = [];        // {r,c,area,shape}  shape: 'square'|'wide'|'tall'|'any'
  let solRects = [];     // solution rectangles {r,c,w,h}
  let rects = [];        // player rectangles {r,c,w,h,el}
  let started = false, drawing = false, dragStart = null, dragEl = null;
  let ghost = null;      // {r,c,w,h} next solution rect being previewed by hints

  const idx = (r, c) => r * N + c;

  // ---- generate: recursively split the grid into rectangles ----
  function splitGrid(seed) {
    const rnd = Game.rng(seed);
    const out = [];
    (function split(r, c, w, h, depth) {
      const area = w * h;
      // stop splitting sometimes; keep rectangles reasonably small
      const canH = w >= 2, canV = h >= 2;
      const wantStop = area <= 3 || (area <= 6 && rnd() < 0.45) || depth > 6 || (!canH && !canV);
      if (wantStop) { out.push({ r, c, w, h }); return; }
      // choose split direction weighted to keep aspect balanced
      let vertical = canH && (!canV || rnd() < w / (w + h));
      if (vertical) {
        const cut = 1 + Math.floor(rnd() * (w - 1));
        split(r, c, cut, h, depth + 1);
        split(r, c + cut, w - cut, h, depth + 1);
      } else {
        const cut = 1 + Math.floor(rnd() * (h - 1));
        split(r, c, w, cut, depth + 1);
        split(r + cut, c, w, h - cut, depth + 1);
      }
    })(0, 0, N, N, 0);
    return out;
  }

  function shapeOf(w, h) {
    if (w === h) return 'square';
    return w > h ? 'wide' : 'tall';
  }
  const SHAPE_ICON = { square: '⬛', wide: '▭', tall: '▯', any: '＊' };

  // All rectangles matching a clue: contain the clue cell, match shape, stay in
  // bounds, and enclose no OTHER clue cell. If the clue's number is hidden
  // (hideNum), the area is unconstrained — only the shape badge limits it.
  function candidateRects(clue, allClues) {
    const out = [];
    const consider = (w, h) => {
      if (w < 1 || h < 1 || w > N || h > N) return;
      if (clue.shape !== 'any' && shapeOf(w, h) !== clue.shape) return;
      for (let r = Math.max(0, clue.r - h + 1); r <= clue.r && r + h <= N; r++) {
        for (let c = Math.max(0, clue.c - w + 1); c <= clue.c && c + w <= N; c++) {
          let ok = true;
          for (const o of allClues) {
            if (o === clue) continue;
            if (o.r >= r && o.r < r + h && o.c >= c && o.c < c + w) { ok = false; break; }
          }
          if (ok) out.push({ r, c, w, h });
        }
      }
    };
    if (clue.hideNum) {
      for (let h = 1; h <= N; h++) for (let w = 1; w <= N; w++) consider(w, h);
    } else {
      for (let h = 1; h <= N; h++) { if (clue.area % h === 0) consider(clue.area / h, h); }
    }
    return out;
  }

  // Count distinct exact-cover tilings for the clue set, capped at `cap`.
  function countSolutions(clueSet, cap) {
    const cand = clueSet.map(cl => candidateRects(cl, clueSet));
    if (cand.some(list => list.length === 0)) return 0;
    const cover = new Array(N * N).fill(-1); // cell -> clue index covering it
    const usedClue = new Array(clueSet.length).fill(false);
    let count = 0;
    const fits = (rt) => {
      for (let r = rt.r; r < rt.r + rt.h; r++) for (let c = rt.c; c < rt.c + rt.w; c++) if (cover[idx(r, c)] !== -1) return false;
      return true;
    };
    const mark = (rt, v) => { for (let r = rt.r; r < rt.r + rt.h; r++) for (let c = rt.c; c < rt.c + rt.w; c++) cover[idx(r, c)] = v; };
    (function solve(firstCell) {
      if (count >= cap) return;
      let cell = -1;
      for (let i = firstCell; i < N * N; i++) if (cover[i] === -1) { cell = i; break; }
      if (cell === -1) { count++; return; }
      const cr = Math.floor(cell / N), cc = cell % N;
      // the clue whose rectangle covers this cell must be one whose candidate includes it
      for (let ci = 0; ci < clueSet.length; ci++) {
        if (usedClue[ci]) continue;
        for (const rt of cand[ci]) {
          if (rt.r <= cr && cr < rt.r + rt.h && rt.c <= cc && cc < rt.c + rt.w && fits(rt)) {
            usedClue[ci] = true; mark(rt, ci);
            solve(cell + 1);
            mark(rt, -1); usedClue[ci] = false;
            if (count >= cap) return;
          }
        }
      }
    })(0);
    return count;
  }

  function buildClues(parts, rnd) {
    return parts.map(p => {
      const cr = p.r + Math.floor(rnd() * p.h);
      const cc = p.c + Math.floor(rnd() * p.w);
      return { r: cr, c: cc, area: p.w * p.h, shape: shapeOf(p.w, p.h) };
    });
  }

  // Hide as many clue numbers as possible (up to `maxHide`) while the board stays
  // uniquely solvable. Hiding loosens constraints, so we only keep a hide if
  // uniqueness survives. Returns the (mutated) clue array.
  function hideNumbers(cl, maxHide, rnd) {
    if (maxHide <= 0) return cl;
    const order = Game.shuffle(cl.map((_, i) => i), rnd);
    let hidden = 0;
    for (const i of order) {
      if (hidden >= maxHide) break;
      cl[i].hideNum = true;
      if (countSolutions(cl, 2) === 1) hidden++;
      else cl[i].hideNum = false;      // revert: hiding broke uniqueness
    }
    return cl;
  }

  function generate(seed) {
    Game.setSeed(seed);
    N = 6;
    // Harder days hide more clue numbers (LinkedIn-style blank clues).
    const diff = Game.difficulty();               // 0..6
    const maxHide = [0, 0, 1, 1, 2, 2, 3][diff];
    // Try layouts (and clue-cell placements) until we get a uniquely solvable board.
    let attempt = 0;
    while (attempt < 120) {
      let parts, tries = 0;
      do { parts = splitGrid((seed + attempt * 101 + tries++) >>> 0); }
      while (parts.length < 5 && tries < 30);
      const rnd = Game.rng((seed ^ (0x51ed270b + attempt)) >>> 0);
      const cl = buildClues(parts, rnd);
      if (countSolutions(cl, 2) === 1) {
        hideNumbers(cl, maxHide, Game.rng((seed ^ 0xabcdef) >>> 0));
        solRects = parts; clues = cl; rects = []; started = false; return;
      }
      attempt++;
    }
    // Fallback (extremely unlikely): keep last layout even if not proven unique.
    let parts, tries = 0;
    do { parts = splitGrid((seed + tries++) >>> 0); } while (parts.length < 5 && tries < 30);
    solRects = parts;
    clues = buildClues(parts, Game.rng((seed ^ 0x51ed270b) >>> 0));
    rects = []; started = false;
  }

  // ---- render ----
  function render() {
    boardEl.style.gridTemplateColumns = `repeat(${N}, 1fr)`;
    boardEl.innerHTML = '';
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.r = r; cell.dataset.c = c;
      const clue = clues.find(cl => cl.r === r && cl.c === c);
      if (clue) {
        const box = document.createElement('div');
        box.className = 'clue';
        const num = clue.hideNum ? '?' : clue.area;
        box.innerHTML = `<span class="shape">${SHAPE_ICON[clue.shape]}</span><span class="area">${num}</span>`;
        cell.appendChild(box);
      }
      boardEl.appendChild(cell);
    }
    redrawRects();
  }

  function cellRect(r, c) {
    return boardEl.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`).getBoundingClientRect();
  }

  function positionRectEl(el, r, c, w, h) {
    const brect = boardEl.getBoundingClientRect();
    const tl = cellRect(r, c);
    const br = cellRect(r + h - 1, c + w - 1);
    el.style.left = (tl.left - brect.left) + 'px';
    el.style.top = (tl.top - brect.top) + 'px';
    el.style.width = (br.right - tl.left) + 'px';
    el.style.height = (br.bottom - tl.top) + 'px';
  }

  function redrawRects() {
    boardEl.querySelectorAll('.patch-rect:not(.drag)').forEach(e => e.remove());
    for (const rect of rects) {
      const el = document.createElement('div');
      el.className = 'patch-rect ' + classifyRect(rect);
      positionRectEl(el, rect.r, rect.c, rect.w, rect.h);
      boardEl.appendChild(el);
      rect.el = el;
    }
    if (ghost) {
      const g = document.createElement('div');
      g.className = 'patch-rect ghost';
      positionRectEl(g, ghost.r, ghost.c, ghost.w, ghost.h);
      boardEl.appendChild(g);
    }
  }

  // does rect contain exactly one clue and match it?
  function classifyRect(rect) {
    const inside = clues.filter(cl =>
      cl.r >= rect.r && cl.r < rect.r + rect.h && cl.c >= rect.c && cl.c < rect.c + rect.w);
    if (inside.length !== 1) return 'err';
    const cl = inside[0];
    const area = rect.w * rect.h;
    if (!cl.hideNum && cl.area && area !== cl.area) return 'err';  // hidden-number clues don't fix area
    if (cl.shape !== 'any' && shapeOf(rect.w, rect.h) !== cl.shape) return 'err';
    return 'ok';
  }

  // ---- drawing rectangles ----
  function cellFromPoint(x, y) {
    const el = document.elementFromPoint(x, y);
    const cell = el && el.closest('.cell');
    if (!cell) return null;
    return { r: +cell.dataset.r, c: +cell.dataset.c };
  }

  function rectAt(r, c) {
    return rects.findIndex(rt => r >= rt.r && r < rt.r + rt.h && c >= rt.c && c < rt.c + rt.w);
  }

  boardEl.addEventListener('pointerdown', (e) => {
    if (Game.isSolved()) return;
    const cell = cellFromPoint(e.clientX, e.clientY);
    if (!cell) return;
    boardEl.setPointerCapture(e.pointerId);
    // if pointer down on an existing rect and no drag → treat as delete on pointerup
    dragStart = cell;
    drawing = true;
    dragEl = document.createElement('div');
    dragEl.className = 'patch-rect drag plain';
    boardEl.appendChild(dragEl);
    updateDrag(cell);
    e.preventDefault();
  });
  boardEl.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const cell = cellFromPoint(e.clientX, e.clientY);
    if (cell) updateDrag(cell);
  });
  function updateDrag(cell) {
    const r = Math.min(dragStart.r, cell.r), c = Math.min(dragStart.c, cell.c);
    const h = Math.abs(dragStart.r - cell.r) + 1, w = Math.abs(dragStart.c - cell.c) + 1;
    dragEl._rect = { r, c, w, h };
    positionRectEl(dragEl, r, c, w, h);
  }
  boardEl.addEventListener('pointerup', (e) => {
    if (!drawing) return;
    drawing = false;
    const rect = dragEl._rect;
    dragEl.remove(); dragEl = null;
    if (!rect) return;
    if (!started) { started = true; Game.startTimer(); }

    ghost = null;                                // any real drawing clears a stale hint preview
    if (rect.w === 1 && rect.h === 1) {
      // single-cell tap: delete any rect covering it
      const hit = rectAt(rect.r, rect.c);
      if (hit >= 0) { Game.mark(); rects.splice(hit, 1); redrawRects(); update(); return; }
      return;                                    // empty tap: nothing to undo
    }
    Game.mark();
    // remove any existing rects overlapping the new one (replace)
    rects = rects.filter(rt => !overlap(rt, rect));
    rects.push(rect);
    redrawRects();
    update();
  });
  boardEl.addEventListener('pointercancel', () => {
    drawing = false; if (dragEl) { dragEl.remove(); dragEl = null; }
  });

  function overlap(a, b) {
    return a.c < b.c + b.w && a.c + a.w > b.c && a.r < b.r + b.h && a.r + a.h > b.r;
  }

  // ---- keyboard: arrows move a cursor; Enter anchors one corner then commits the
  // rectangle to the opposite corner; Delete removes the rect under the cursor. ----
  let curR = 0, curC = 0, anchor = null;
  function paintCursor() {
    boardEl.querySelectorAll('.cell.kb-cursor, .cell.kb-anchor').forEach(e => e.classList.remove('kb-cursor', 'kb-anchor'));
    const el = boardEl.querySelector(`.cell[data-r="${curR}"][data-c="${curC}"]`);
    if (el) el.classList.add('kb-cursor');
    if (anchor) {
      const a = boardEl.querySelector(`.cell[data-r="${anchor.r}"][data-c="${anchor.c}"]`);
      if (a) a.classList.add('kb-anchor');
    }
  }
  document.addEventListener('keydown', (e) => {
    if (Game.isSolved()) return;
    if (e.key === 'ArrowUp' && curR > 0) { curR--; paintCursor(); e.preventDefault(); }
    else if (e.key === 'ArrowDown' && curR < N - 1) { curR++; paintCursor(); e.preventDefault(); }
    else if (e.key === 'ArrowLeft' && curC > 0) { curC--; paintCursor(); e.preventDefault(); }
    else if (e.key === 'ArrowRight' && curC < N - 1) { curC++; paintCursor(); e.preventDefault(); }
    else if (e.key === 'Enter' || e.key === ' ') {
      if (!started) { started = true; Game.startTimer(); }
      if (!anchor) { anchor = { r: curR, c: curC }; paintCursor(); }
      else {
        const r = Math.min(anchor.r, curR), c = Math.min(anchor.c, curC);
        const h = Math.abs(anchor.r - curR) + 1, w = Math.abs(anchor.c - curC) + 1;
        const rect = { r, c, w, h };
        ghost = null; anchor = null;
        Game.mark();
        rects = rects.filter(rt => !overlap(rt, rect));
        rects.push(rect);
        redrawRects(); update(); paintCursor();
      }
      e.preventDefault();
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      if (anchor) { anchor = null; paintCursor(); }
      else {
        const hit = rectAt(curR, curC);
        if (hit >= 0) { Game.mark(); rects.splice(hit, 1); redrawRects(); update(); paintCursor(); }
      }
      e.preventDefault();
    } else if (e.key === 'Escape' && anchor) { anchor = null; paintCursor(); e.preventDefault(); }
  });

  function update() {
    // status: coverage + validity
    const covered = new Array(N * N).fill(0);
    for (const rt of rects) for (let r = rt.r; r < rt.r + rt.h; r++) for (let c = rt.c; c < rt.c + rt.w; c++) covered[idx(r, c)]++;
    const filled = covered.filter(x => x > 0).length;
    Game.status(`${filled}/${N * N} cells covered`);
    if (checkWin(covered)) Game.win('Every patch fits! 🟦');
  }

  function checkWin(covered) {
    covered = covered || (() => {
      const cov = new Array(N * N).fill(0);
      for (const rt of rects) for (let r = rt.r; r < rt.r + rt.h; r++) for (let c = rt.c; c < rt.c + rt.w; c++) cov[idx(r, c)]++;
      return cov;
    })();
    if (covered.some(x => x !== 1)) return false;       // full cover, no overlap
    for (const rt of rects) if (classifyRect(rt) !== 'ok') return false;
    return true;
  }

  // Two-stage hint: first tap outlines the next missing rectangle (a ghost you can
  // still draw yourself); tap again to commit it. Mirrors LinkedIn's nudge-then-reveal.
  function hint() {
    if (Game.isSolved()) return;
    if (!started) { started = true; Game.startTimer(); }
    const missing = solRects.find(s =>
      !rects.some(rt => rt.r === s.r && rt.c === s.c && rt.w === s.w && rt.h === s.h));
    if (!missing) return;
    if (ghost && ghost.r === missing.r && ghost.c === missing.c && ghost.w === missing.w && ghost.h === missing.h) {
      // second tap on the same ghost → place it
      Game.mark();
      rects = rects.filter(rt => !overlap(rt, missing));
      rects.push({ r: missing.r, c: missing.c, w: missing.w, h: missing.h });
      ghost = null; redrawRects(); update();
    } else {
      // first tap → preview the outline
      ghost = { r: missing.r, c: missing.c, w: missing.w, h: missing.h };
      redrawRects();
      Game.status('Hint: try a patch here — tap Hint again to place it.');
    }
  }
  function reset() { rects = []; ghost = null; started = false; Game.timer.reset(); redrawRects(); Game.status(''); }
  function newGame() { ghost = null; anchor = null; curR = 0; curC = 0; generate(Game.pickSeed()); render(); paintCursor(); Game.status(''); }

  window.addEventListener('resize', () => requestAnimationFrame(redrawRects));

  Game.init({
    id: 'patches', onNew: newGame, onHint: hint, onReset: reset,
    // strip the DOM `el` ref from each rect when snapshotting
    snapshot: () => rects.map(rt => ({ r: rt.r, c: rt.c, w: rt.w, h: rt.h })),
    restore: (rs) => { ghost = null; rects = rs.map(rt => ({ r: rt.r, c: rt.c, w: rt.w, h: rt.h })); redrawRects(); update(); },
    help: [{ h: 'Rules', items: [
      'Split the whole grid into rectangles — no gaps, no overlaps.',
      'Every rectangle must contain exactly one clue.',
      'The number on a clue is the rectangle\'s area (its total cells).',
      'A clue showing ? has no given size — work it out from its shape and the surrounding patches.',
      'The shape badge fixes the form: ⬛ square (w = h), ▭ wide (w &gt; h), ▯ tall (h &gt; w), ＊ any.',
      'Drag across cells to draw a rectangle. Tap a single cell to delete its rectangle.',
      'Stuck? Hint outlines a correct patch — tap Hint again to place it, or draw it yourself.',
      'Keyboard: arrow keys move the cursor, Enter picks a corner then the opposite corner, Delete removes a patch.'
    ]}]
  });

  newGame();
})();
