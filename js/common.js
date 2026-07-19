/* ============================================================
   LI Puzzles — shared game shell
   Exposes a global `Game` object used by every game page.
   ============================================================ */
(function () {
  'use strict';

  // ---------- Seeded RNG (mulberry32) ----------
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function randomSeed() { return (Math.floor(Math.random() * 0xffffffff)) >>> 0; }

  // ---------- Timer ----------
  function Timer(el) {
    this.el = el; this.start = 0; this.elapsed = 0; this.raf = null; this.running = false;
  }
  Timer.prototype.fmt = function (ms) {
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    return String(m).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  };
  Timer.prototype.tick = function () {
    if (!this.running) return;
    this.el.textContent = this.fmt(Date.now() - this.start);
    this.raf = requestAnimationFrame(this.tick.bind(this));
  };
  Timer.prototype.begin = function () {
    if (this.running) return;
    this.running = true; this.start = Date.now() - this.elapsed; this.tick();
  };
  Timer.prototype.stop = function () {
    if (!this.running) return;
    this.running = false; this.elapsed = Date.now() - this.start;
    if (this.raf) cancelAnimationFrame(this.raf);
    return this.elapsed;
  };
  Timer.prototype.reset = function () {
    this.stop(); this.elapsed = 0; if (this.el) this.el.textContent = '00:00';
  };

  // ---------- Best-time storage ----------
  function bestKey(id) { return 'lipuz.best.' + id; }
  function getBest(id) {
    const v = localStorage.getItem(bestKey(id));
    return v ? parseInt(v, 10) : null;
  }
  function saveBest(id, ms) {
    const cur = getBest(id);
    if (cur == null || ms < cur) { localStorage.setItem(bestKey(id), String(ms)); return true; }
    return false;
  }

  // ---------- The Game shell ----------
  const Game = {
    id: null,
    timer: null,
    _onNew: null,
    _bestEl: null,

    /* Build the standard header + toolbar into #app-header and #toolbar.
       opts: { id, title, onNew, onHint, onReset, help:[{h, items:[]}] } */
    init(opts) {
      this.id = opts.id;
      const header = document.querySelector('.app-header');
      const timerEl = header.querySelector('.timer');
      this.timer = new Timer(timerEl);
      this._bestEl = header.querySelector('.best');
      this.renderBest();

      this._onNew = opts.onNew;
      const btnNew = document.getElementById('btn-new');
      const btnHint = document.getElementById('btn-hint');
      const btnReset = document.getElementById('btn-reset');
      const btnHelp = document.getElementById('btn-help');
      if (btnNew && opts.onNew) btnNew.addEventListener('click', () => { this.newGame(); });
      if (btnHint) { opts.onHint ? btnHint.addEventListener('click', opts.onHint) : btnHint.classList.add('hidden'); }
      if (btnReset) { opts.onReset ? btnReset.addEventListener('click', opts.onReset) : btnReset.classList.add('hidden'); }

      // Help drawer
      const help = document.querySelector('.help');
      if (help && opts.help) {
        help.innerHTML = opts.help.map(s =>
          `<h3>${s.h}</h3><ul>${s.items.map(i => `<li>${i}</li>`).join('')}</ul>`).join('');
        if (btnHelp) btnHelp.addEventListener('click', () => help.classList.toggle('open'));
      }

      // Modal buttons
      const mNew = document.getElementById('modal-new');
      const mHub = document.getElementById('modal-hub');
      if (mNew) mNew.addEventListener('click', () => { this.hideWin(); this.newGame(); });
      if (mHub) mHub.addEventListener('click', () => { location.href = '../index.html'; });
    },

    newGame() {
      this.timer.reset();
      this.hideWin();
      if (this._onNew) this._onNew();
    },

    renderBest() {
      if (!this._bestEl) return;
      const b = getBest(this.id);
      this._bestEl.textContent = b != null ? 'best ' + this.timer.fmt(b) : '';
    },

    startTimer() { this.timer.begin(); },

    /* Call on solve. Stops timer, saves best, shows win modal. */
    win(message) {
      const ms = this.timer.stop() || this.timer.elapsed;
      const isBest = saveBest(this.id, ms);
      this.renderBest();
      const modal = document.querySelector('.modal-backdrop');
      if (!modal) return;
      modal.querySelector('.big-time').textContent = this.timer.fmt(ms);
      const sub = modal.querySelector('.win-sub');
      if (sub) sub.textContent = message || (isBest ? 'New best time! 🎉' : 'Nicely done.');
      modal.classList.add('show');
    },
    hideWin() {
      const modal = document.querySelector('.modal-backdrop');
      if (modal) modal.classList.remove('show');
    },

    // helpers exposed to games
    rng: mulberry32,
    randomSeed,
    // Fisher–Yates using a provided rng function
    shuffle(arr, rnd) {
      rnd = rnd || Math.random;
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(rnd() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    },
    status(text, kind) {
      const el = document.querySelector('.status-line');
      if (!el) return;
      el.textContent = text || '';
      el.classList.remove('good', 'bad');
      if (kind) el.classList.add(kind);
    }
  };

  window.Game = Game;
})();
