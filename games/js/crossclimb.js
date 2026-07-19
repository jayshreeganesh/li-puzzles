/* ===================== Crossclimb ===================== */
(function () {
  'use strict';
  const boardEl = document.getElementById('board');
  const clueEl = document.getElementById('clue');

  let puzzle = null;
  let len = 4;
  let midOrder = [];   // current order of the 5 ladder words (strings)
  let topInput = [];   // letters typed in top bonus row
  let botInput = [];   // letters typed in bottom bonus row
  let active = null;   // 'top' | 'bottom' | null
  let started = false;
  let dragIdx = null;  // index within midOrder being dragged
  let selIdx = null;   // click-swap selection

  function begin() { if (!started) { started = true; Game.startTimer(); } }

  function load(seed) {
    const rnd = Game.rng(seed);
    puzzle = window.CROSSCLIMB[Math.floor(rnd() * window.CROSSCLIMB.length)];
    len = puzzle.ladder[0].length;
    midOrder = Game.shuffle(puzzle.ladder.slice(), rnd);
    // guard: don't start already-solved
    if (midOrder.join() === puzzle.ladder.join() || midOrder.join() === puzzle.ladder.slice().reverse().join()) {
      // rotate to guarantee scrambled
      midOrder.push(midOrder.shift());
    }
    topInput = new Array(len).fill('');
    botInput = new Array(len).fill('');
    active = null; started = false; selIdx = null;
  }

  function render() {
    boardEl.innerHTML = '';
    boardEl.appendChild(bonusRow('top'));
    midOrder.forEach((w, i) => boardEl.appendChild(midRow(w, i)));
    boardEl.appendChild(bonusRow('bottom'));
    updateClue();
  }

  function tilesRow(letters, opts) {
    opts = opts || {};
    const wrap = document.createElement('div');
    wrap.className = 'cc-tiles';
    for (let k = 0; k < len; k++) {
      const t = document.createElement('div');
      t.className = 'tile' + (opts.given ? ' given' : (letters[k] ? ' filled' : ''));
      t.textContent = letters[k] || '';
      wrap.appendChild(t);
    }
    return wrap;
  }

  function midRow(word, i) {
    const row = document.createElement('div');
    row.className = 'cc-row draggable';
    row.dataset.mid = i;
    if (selIdx === i) row.classList.add('active');
    row.draggable = true;
    const handle = document.createElement('span');
    handle.className = 'cc-handle'; handle.textContent = '⠿';
    row.appendChild(handle);
    row.appendChild(tilesRow(word.split(''), { given: true }));
    const cl = document.createElement('span');
    cl.className = 'cc-clue-inline'; cl.textContent = '';
    row.appendChild(cl);

    // drag events
    row.addEventListener('dragstart', (e) => { dragIdx = i; row.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; });
    row.addEventListener('dragend', () => { row.classList.remove('dragging'); dragIdx = null; boardEl.querySelectorAll('.dragover').forEach(x => x.classList.remove('dragover')); });
    row.addEventListener('dragover', (e) => { e.preventDefault(); row.classList.add('dragover'); });
    row.addEventListener('dragleave', () => row.classList.remove('dragover'));
    row.addEventListener('drop', (e) => { e.preventDefault(); row.classList.remove('dragover'); doMove(dragIdx, i); });

    // click-to-swap fallback
    row.addEventListener('click', () => {
      active = null;
      if (selIdx === null) { selIdx = i; render(); }
      else if (selIdx === i) { selIdx = null; render(); }
      else { doSwap(selIdx, i); selIdx = null; }
    });
    return row;
  }

  function bonusRow(which) {
    const row = document.createElement('div');
    row.className = 'cc-row bonus';
    if (active === which) row.classList.add('active');
    row.dataset.bonus = which;
    const handle = document.createElement('span');
    handle.className = 'cc-handle hidden-handle'; handle.textContent = '⠿';
    row.appendChild(handle);
    row.appendChild(tilesRow(which === 'top' ? topInput : botInput, {}));
    const cl = document.createElement('span');
    cl.className = 'cc-clue-inline'; cl.textContent = 'clue ▸';
    row.appendChild(cl);
    row.addEventListener('click', () => { selIdx = null; active = which; begin(); render(); });
    return row;
  }

  function doMove(from, to) {
    if (Game.isSolved()) return;
    if (from == null || to == null || from === to) return;
    begin(); Game.mark();
    const [item] = midOrder.splice(from, 1);
    midOrder.splice(to, 0, item);
    render(); checkWin();
  }
  function doSwap(a, b) {
    if (Game.isSolved()) return;
    begin(); Game.mark();
    [midOrder[a], midOrder[b]] = [midOrder[b], midOrder[a]];
    render(); checkWin();
  }

  function updateClue() {
    if (active === 'top') clueEl.textContent = '⬆ Top word: ' + (puzzle.clues[puzzle.top] || '');
    else if (active === 'bottom') clueEl.textContent = '⬇ Bottom word: ' + (puzzle.clues[puzzle.bottom] || '');
    else clueEl.textContent = 'Drag the rungs so each word changes ONE letter from the next. Then click a dashed row to solve the caps.';
  }

  document.addEventListener('keydown', (e) => {
    if (Game.isSolved() || !active) return;
    const arr = active === 'top' ? topInput : botInput;
    if (/^[a-zA-Z]$/.test(e.key)) {
      const k = arr.findIndex(x => !x);
      if (k >= 0) { begin(); Game.mark(); arr[k] = e.key.toUpperCase(); render(); checkWin(); }
    } else if (e.key === 'Backspace') {
      let k = arr.map(x => !!x).lastIndexOf(true);
      if (k >= 0) { Game.mark(); arr[k] = ''; render(); }
      e.preventDefault();
    }
  });

  function midMatches() {
    const cur = midOrder.join(',');
    const fwd = puzzle.ladder.join(',');
    const rev = puzzle.ladder.slice().reverse().join(',');
    if (cur === fwd) return 'fwd';
    if (cur === rev) return 'rev';
    return null;
  }

  function checkWin() {
    const m = midMatches();
    // lock visual for middle when matched
    boardEl.querySelectorAll('.cc-row.draggable').forEach(r => r.classList.toggle('locked', !!m));
    if (!m) { Game.status('Keep ordering the rungs…'); return; }
    const wantTop = m === 'fwd' ? puzzle.top : puzzle.bottom;
    const wantBot = m === 'fwd' ? puzzle.bottom : puzzle.top;
    const topStr = topInput.join(''), botStr = botInput.join('');
    Game.status('Ladder ordered! Now fill the top & bottom words.', 'good');
    if (topStr === wantTop && botStr === wantBot) {
      Game.win('You climbed the ladder! 🪜');
    }
  }

  function hint() {
    if (Game.isSolved()) return;
    begin(); Game.mark();
    const m = midMatches();
    if (!m) {
      // put ONE more rung into its correct place (matching the nearer ladder orientation)
      const target = nearerLadder();
      const wrong = midOrder.findIndex((w, i) => w !== target[i]);
      if (wrong >= 0) {
        const correct = target[wrong];
        const from = midOrder.indexOf(correct);
        [midOrder[wrong], midOrder[from]] = [midOrder[from], midOrder[wrong]];
      }
      selIdx = null; render(); checkWin(); return;
    }
    const wantTop = m === 'fwd' ? puzzle.top : puzzle.bottom;
    const wantBot = m === 'fwd' ? puzzle.bottom : puzzle.top;
    // reveal ONE next letter of the top word, then the bottom word
    if (topInput.join('') !== wantTop) { revealLetter(topInput, wantTop, 'top'); return; }
    if (botInput.join('') !== wantBot) { revealLetter(botInput, wantBot, 'bottom'); return; }
  }
  // choose the ladder orientation the player is closer to, so hints don't fight their progress
  function nearerLadder() {
    const fwd = puzzle.ladder, rev = puzzle.ladder.slice().reverse();
    const score = (t) => midOrder.reduce((n, w, i) => n + (w === t[i] ? 1 : 0), 0);
    return score(rev) > score(fwd) ? rev : fwd;
  }
  function revealLetter(arr, want, which) {
    active = which;
    // fix the first wrong/blank slot to its correct letter
    let k = arr.findIndex((ch, i) => ch !== want[i]);
    if (k < 0) k = arr.findIndex(ch => !ch);
    if (k >= 0) arr[k] = want[k];
    render(); checkWin();
  }
  function reset() {
    const rnd = Game.rng(Game.randomSeed());
    midOrder = Game.shuffle(puzzle.ladder.slice(), rnd);
    topInput = new Array(len).fill(''); botInput = new Array(len).fill('');
    active = null; selIdx = null; started = false; Game.timer.reset(); render();
  }
  function newGame() { load(Game.pickSeed()); render(); Game.status(''); }

  Game.init({
    id: 'crossclimb', onNew: newGame, onHint: hint, onReset: reset,
    snapshot: () => ({ mid: midOrder.slice(), top: topInput.slice(), bot: botInput.slice(), active }),
    restore: (s) => { midOrder = s.mid.slice(); topInput = s.top.slice(); botInput = s.bot.slice(); active = s.active; selIdx = null; render(); checkWin(); },
    help: [{ h: 'Rules', items: [
      'The five middle rungs are scrambled. Reorder them so each word differs from its neighbour by exactly one letter.',
      'Drag a rung up or down (mouse), or click two rungs to swap them (touch).',
      'Once the ladder is ordered, click the dashed top and bottom rows and type the bonus words from their clues.',
      'Each bonus word is one letter different from the rung it touches. Solve both to finish.',
      'Stuck? Hint fixes one rung at a time, then fills one bonus-word letter per tap.'
    ]}]
  });

  newGame();
})();
