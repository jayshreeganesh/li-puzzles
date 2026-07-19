/* ===================== Pinpoint ===================== */
(function () {
  'use strict';
  const cluesEl = document.getElementById('clues');
  const inputEl = document.getElementById('guess');
  const listEl = document.getElementById('pp-list');
  const guessBtn = document.getElementById('btn-guess');

  let puzzle = null;
  let revealed = 1;    // how many clues shown
  let wrong = 0;
  let done = false;
  let started = false;

  function begin() { if (!started) { started = true; Game.startTimer(); } }

  function load(seed) {
    const rnd = Game.rng(seed);
    puzzle = window.PINPOINT[Math.floor(rnd() * window.PINPOINT.length)];
    revealed = 1; wrong = 0; done = false; started = false;
    // datalist of all category names as loose suggestions
    listEl.innerHTML = window.PINPOINT.map(p => `<option value="${p.answer}">`).join('');
    inputEl.value = ''; inputEl.disabled = false; guessBtn.disabled = false;
  }

  function render() {
    cluesEl.innerHTML = '';
    for (let i = 0; i < 5; i++) {
      const div = document.createElement('div');
      if (i < revealed) { div.className = 'pp-clue'; div.textContent = puzzle.clues[i]; }
      else { div.className = 'pp-clue slot'; div.textContent = 'Clue ' + (i + 1) + ' — hidden'; }
      cluesEl.appendChild(div);
    }
  }

  function normalize(s) { return s.trim().toLowerCase().replace(/\s+/g, ' '); }

  function isCorrect(guess) {
    const g = normalize(guess);
    if (!g) return false;
    if (g === normalize(puzzle.answer)) return true;
    return puzzle.accept.some(a => {
      const na = normalize(a);
      return g === na || g.includes(na) || na.includes(g) && g.length >= 4;
    });
  }

  function submit() {
    if (done) return;
    const guess = inputEl.value;
    if (!guess.trim()) return;
    begin();
    if (isCorrect(guess)) {
      done = true;
      cluesEl.querySelectorAll('.pp-clue').forEach(c => c.classList.add('correct'));
      const used = revealed;
      const score = ['Flawless — one clue! 🏆', 'Two clues — brilliant!', 'Three clues — solid.', 'Four clues — got there!', 'All five — phew!'][used - 1];
      Game.status('Correct: ' + puzzle.answer, 'good');
      inputEl.disabled = true; guessBtn.disabled = true;
      Game.win(score + '  (' + used + '/5 clues)');
    } else {
      wrong++;
      Game.status('“' + guess.trim() + '” isn\'t it — here\'s another clue.', 'bad');
      if (revealed < 5) revealed++;
      render();
      inputEl.value = ''; inputEl.focus();
      if (revealed === 5 && !done) {
        // still let them keep guessing
        Game.status('Last clue shown — keep guessing!', 'bad');
      }
    }
  }

  guessBtn.addEventListener('click', submit);
  inputEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });

  function hint() {
    begin();
    if (done) return;
    if (revealed < 5) { revealed++; render(); Game.status('Extra clue revealed.'); return; }
    // all clues shown: progressively reveal the answer in the input, then submit it
    const full = puzzle.answer;
    const shownLen = inputEl.value === full ? full.length
      : (full.startsWith(inputEl.value) ? inputEl.value.length : 0);
    if (shownLen < full.length) {
      inputEl.value = full.slice(0, shownLen + 1);
      Game.status('Answer starts with “' + inputEl.value + '”…');
      if (inputEl.value === full) submit();       // last letter filled → solve it
    } else {
      submit();
    }
  }
  function reset() {
    revealed = 1; wrong = 0; done = false; started = false;
    inputEl.value = ''; inputEl.disabled = false; guessBtn.disabled = false;
    Game.timer.reset(); render(); Game.status('');
  }
  function newGame() { load(Game.pickSeed()); render(); Game.status(''); }

  Game.init({
    id: 'pinpoint', onNew: newGame, onHint: hint, onReset: reset,
    help: [{ h: 'Rules', items: [
      'All the clues belong to one hidden category — figure out what connects them.',
      'You start with one clue. Every wrong guess reveals another (up to five).',
      'The fewer clues you need, the better your result.',
      'Type your guess and press Enter. Close answers (e.g. “blue” for “Shades of Blue”) are accepted.',
      'Stuck? Hint reveals another clue; once all five are shown it starts spelling out the answer.'
    ]}]
  });

  newGame();
})();
