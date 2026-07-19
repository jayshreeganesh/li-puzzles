/* ===================== Crossclimb =====================
   Faithful LinkedIn flow: each of the 5 middle rungs starts EMPTY with its own
   clue. Click a rung, read its clue, and TYPE the answer. Then drag the rungs
   into a one-letter word ladder. The top & bottom bookends unlock last. */
(function () {
  'use strict';
  const boardEl = document.getElementById('board');
  const clueEl = document.getElementById('clue');

  let puzzle = null;
  let len = 4;
  let mid = [];        // [{answer, typed:[]}] in current (draggable) order
  let topInput = [];   // letters typed in top bonus row
  let botInput = [];   // letters typed in bottom bonus row
  let active = null;   // integer index | 'top' | 'bottom' | null
  let started = false;
  let dragIdx = null;  // index within mid being dragged
  let selIdx = null;   // handle click-swap selection (middle only)

  function begin() { if (!started) { started = true; Game.startTimer(); } }
  function blank(n) { return new Array(n).fill(''); }

  function load(seed) {
    const rnd = Game.rng(seed);
    puzzle = window.CROSSCLIMB[Math.floor(rnd() * window.CROSSCLIMB.length)];
    len = puzzle.ladder[0].length;
    let order = Game.shuffle(puzzle.ladder.slice(), rnd);
    // guard: never start already in ladder order
    if (order.join() === puzzle.ladder.join() || order.join() === puzzle.ladder.slice().reverse().join()) {
      order.push(order.shift());
    }
    mid = order.map(a => ({ answer: a, typed: blank(len) }));
    topInput = blank(len); botInput = blank(len);
    active = null; started = false; selIdx = null;
  }

  /* ---- state predicates ---- */
  function rowDone(m) { return m.typed.join('') === m.answer; }
  function middleSolved() { return mid.every(rowDone); }
  function orderStr() { return mid.map(m => m.answer).join(','); }
  function orientation() {
    if (orderStr() === puzzle.ladder.join(',')) return 'fwd';
    if (orderStr() === puzzle.ladder.slice().reverse().join(',')) return 'rev';
    return null;
  }
  function middleOrdered() { return orientation() !== null; }
  function bonusUnlocked() { return middleSolved() && middleOrdered(); }

  /* ---- render ---- */
  function render() {
    boardEl.innerHTML = '';
    boardEl.appendChild(bonusRow('top'));
    mid.forEach((m, i) => boardEl.appendChild(midRow(m, i)));
    boardEl.appendChild(bonusRow('bottom'));
    updateClue();
  }

  function tilesRow(letters, cls) {
    const wrap = document.createElement('div');
    wrap.className = 'cc-tiles';
    for (let k = 0; k < len; k++) {
      const t = document.createElement('div');
      t.className = 'tile' + (letters[k] ? ' filled' : '') + (cls ? ' ' + cls : '');
      t.textContent = letters[k] || '';
      wrap.appendChild(t);
    }
    return wrap;
  }

  function midRow(m, i) {
    const row = document.createElement('div');
    row.className = 'cc-row draggable';
    row.dataset.mid = i;
    const locked = bonusUnlocked();
    if (active === i) row.classList.add('active');
    if (selIdx === i) row.classList.add('swap');
    if (rowDone(m)) row.classList.add('done');
    if (locked) row.classList.add('locked');
    row.draggable = true;

    const handle = document.createElement('span');
    handle.className = 'cc-handle'; handle.textContent = '⠿';
    handle.title = 'Drag to reorder (or tap two handles to swap)';
    row.appendChild(handle);
    row.appendChild(tilesRow(m.typed, rowDone(m) ? 'ok' : ''));
    const tag = document.createElement('span');
    tag.className = 'cc-clue-inline'; tag.textContent = rowDone(m) ? '✓' : 'clue ▸';
    row.appendChild(tag);

    // drag to reorder
    row.addEventListener('dragstart', (e) => { dragIdx = i; row.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; });
    row.addEventListener('dragend', () => { row.classList.remove('dragging'); dragIdx = null; boardEl.querySelectorAll('.dragover').forEach(x => x.classList.remove('dragover')); });
    row.addEventListener('dragover', (e) => { e.preventDefault(); row.classList.add('dragover'); });
    row.addEventListener('dragleave', () => row.classList.remove('dragover'));
    row.addEventListener('drop', (e) => { e.preventDefault(); row.classList.remove('dragover'); doMove(dragIdx, i); });

    // handle = touch swap; row body = select for typing
    handle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (selIdx === null) { selIdx = i; active = null; render(); }
      else if (selIdx === i) { selIdx = null; render(); }
      else { doSwap(selIdx, i); selIdx = null; }
    });
    row.addEventListener('click', () => { selIdx = null; active = i; begin(); render(); });
    return row;
  }

  function bonusRow(which) {
    const row = document.createElement('div');
    row.className = 'cc-row bonus';
    const unlocked = bonusUnlocked();
    if (!unlocked) row.classList.add('locked-bonus');
    if (active === which) row.classList.add('active');
    row.dataset.bonus = which;
    const handle = document.createElement('span');
    handle.className = 'cc-handle hidden-handle'; handle.textContent = '⠿';
    row.appendChild(handle);
    const arr = which === 'top' ? topInput : botInput;
    row.appendChild(tilesRow(arr, ''));
    const tag = document.createElement('span');
    tag.className = 'cc-clue-inline'; tag.textContent = unlocked ? 'clue ▸' : '🔒';
    row.appendChild(tag);
    if (unlocked) row.addEventListener('click', () => { selIdx = null; active = which; begin(); render(); });
    return row;
  }

  /* ---- moves ---- */
  function doMove(from, to) {
    if (Game.isSolved() || from == null || to == null || from === to) return;
    begin(); Game.mark();
    const [item] = mid.splice(from, 1);
    mid.splice(to, 0, item);
    update();
  }
  function doSwap(a, b) {
    if (Game.isSolved()) return;
    begin(); Game.mark();
    [mid[a], mid[b]] = [mid[b], mid[a]];
    update();
  }

  /* ---- typing ---- */
  document.addEventListener('keydown', (e) => {
    if (Game.isSolved() || active === null) return;
    let arr = null;
    if (active === 'top' || active === 'bottom') {
      if (!bonusUnlocked()) return;
      arr = active === 'top' ? topInput : botInput;
    } else {
      arr = mid[active] && mid[active].typed;
    }
    if (!arr) return;
    if (/^[a-zA-Z]$/.test(e.key)) {
      const k = arr.findIndex(x => !x);
      if (k >= 0) { begin(); Game.mark(); arr[k] = e.key.toUpperCase(); update(); }
    } else if (e.key === 'Backspace') {
      const k = arr.map(x => !!x).lastIndexOf(true);
      if (k >= 0) { Game.mark(); arr[k] = ''; update(); }
      e.preventDefault();
    }
  });

  /* ---- clue + evaluation ---- */
  function updateClue() {
    if (typeof active === 'number' && mid[active]) {
      clueEl.textContent = '▸ ' + (puzzle.clues[mid[active].answer] || '');
    } else if (active === 'top' && bonusUnlocked()) {
      clueEl.textContent = '⬆ Top word: ' + (puzzle.clues[puzzle.top] || '');
    } else if (active === 'bottom' && bonusUnlocked()) {
      clueEl.textContent = '⬇ Bottom word: ' + (puzzle.clues[puzzle.bottom] || '');
    } else if (!middleSolved()) {
      clueEl.textContent = 'Click a rung, read its clue, and type the answer.';
    } else if (!middleOrdered()) {
      clueEl.textContent = 'All five found! Drag the rungs so each word changes ONE letter from the next.';
    } else {
      clueEl.textContent = 'Ladder locked! Click the dashed top & bottom rows and solve their clues.';
    }
  }

  function update() { render(); evaluate(); }

  function evaluate() {
    const solved = middleSolved(), ordered = middleOrdered();
    if (!solved) { Game.status('Solve the five clues by typing each answer.'); return; }
    if (!ordered) { Game.status('All five found — now order them into a one-letter ladder.', 'good'); return; }
    const or = orientation();
    const wantTop = or === 'fwd' ? puzzle.top : puzzle.bottom;
    const wantBot = or === 'fwd' ? puzzle.bottom : puzzle.top;
    if (topInput.join('') === wantTop && botInput.join('') === wantBot) {
      Game.win('You climbed the ladder! 🪜');
    } else {
      Game.status('Ladder locked! Now solve the top & bottom clues.', 'good');
    }
  }

  /* ---- hint (progressive) ---- */
  function nearerLadder() {
    const fwd = puzzle.ladder, rev = puzzle.ladder.slice().reverse();
    const score = (t) => mid.reduce((n, m, i) => n + (m.answer === t[i] ? 1 : 0), 0);
    return score(rev) > score(fwd) ? rev : fwd;
  }
  function revealInto(arr, want) {
    let k = arr.findIndex((ch, i) => ch !== want[i]);
    if (k < 0) k = arr.findIndex(ch => !ch);
    if (k >= 0) arr[k] = want[k];
  }
  function hint() {
    if (Game.isSolved()) return;
    begin(); Game.mark();
    // 1) fill a letter into the first unsolved rung
    if (!middleSolved()) {
      const idx = mid.findIndex(m => !rowDone(m));
      active = idx;
      revealInto(mid[idx].typed, mid[idx].answer);
      update(); return;
    }
    // 2) move one rung into its correct ladder position
    if (!middleOrdered()) {
      const target = nearerLadder();
      const wrong = mid.findIndex((m, i) => m.answer !== target[i]);
      if (wrong >= 0) {
        const from = mid.findIndex(m => m.answer === target[wrong]);
        [mid[wrong], mid[from]] = [mid[from], mid[wrong]];
      }
      selIdx = null; update(); return;
    }
    // 3) reveal the bonus words, top then bottom
    const or = orientation();
    const wantTop = or === 'fwd' ? puzzle.top : puzzle.bottom;
    const wantBot = or === 'fwd' ? puzzle.bottom : puzzle.top;
    if (topInput.join('') !== wantTop) { active = 'top'; revealInto(topInput, wantTop); update(); return; }
    if (botInput.join('') !== wantBot) { active = 'bottom'; revealInto(botInput, wantBot); update(); return; }
  }

  function reset() {
    mid.forEach(m => m.typed = blank(len));
    // reshuffle order too, for a genuine restart
    const rnd = Game.rng(Game.randomSeed());
    mid = Game.shuffle(mid, rnd);
    topInput = blank(len); botInput = blank(len);
    active = null; selIdx = null; started = false; Game.timer.reset(); update();
  }
  function newGame() { load(Game.pickSeed()); render(); Game.status(''); }

  Game.init({
    id: 'crossclimb', onNew: newGame, onHint: hint, onReset: reset,
    snapshot: () => ({ mid: mid.map(m => ({ answer: m.answer, typed: m.typed.slice() })), top: topInput.slice(), bot: botInput.slice(), active }),
    restore: (s) => { mid = s.mid.map(m => ({ answer: m.answer, typed: m.typed.slice() })); topInput = s.top.slice(); botInput = s.bot.slice(); active = s.active; selIdx = null; update(); },
    help: [{ h: 'Rules', items: [
      'Seven rungs form a word ladder where each word changes ONE letter from the next.',
      'The five middle rungs start empty, each with its own clue. Click a rung, read the clue, and type the answer.',
      'Drag a rung by its handle to reorder (or tap two handles to swap) until the five words form a one-letter ladder.',
      'When the ladder is ordered, the dashed top and bottom rungs unlock — click each and solve its clue.',
      'Each bonus word is one letter different from the rung it touches. Solve both to finish.',
      'Stuck? Hint types one letter of an unsolved rung, then orders a rung, then fills the bonus words.'
    ]}]
  });

  newGame();
})();