/* ============================================================
   LI Puzzles — shared game shell
   Exposes a global `Game` object used by every game page.
   Features: seeded RNG, timer, daily/free mode, stats & streaks,
             share strings, win confetti + sound.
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
  function hashStr(s) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function todayStr() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function yesterdayStr() {
    const d = new Date(); d.setDate(d.getDate() - 1);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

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

  // ---------- Stats storage ----------
  function statsKey(id) { return 'lipuz.stats.' + id; }
  function getStats(id) {
    try {
      const raw = localStorage.getItem(statsKey(id));
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    return { played: 0, wins: 0, best: null, dailyStreak: 0, dailyMax: 0, lastDaily: null };
  }
  function setStats(id, s) { localStorage.setItem(statsKey(id), JSON.stringify(s)); }

  // ---------- global prefs ----------
  function getMode() { return localStorage.getItem('lipuz.mode') || 'daily'; }
  function setMode(m) { localStorage.setItem('lipuz.mode', m); }
  function isMuted() { return localStorage.getItem('lipuz.mute') === '1'; }
  function setMuted(v) { localStorage.setItem('lipuz.mute', v ? '1' : '0'); }

  // ---------- Win effects: confetti + sound ----------
  let confettiCanvas = null, confettiCtx = null, confettiParticles = [], confettiRaf = null;
  function ensureConfetti() {
    if (confettiCanvas) return;
    confettiCanvas = document.createElement('canvas');
    confettiCanvas.className = 'confetti-canvas';
    document.body.appendChild(confettiCanvas);
    confettiCtx = confettiCanvas.getContext('2d');
    window.addEventListener('resize', sizeConfetti);
    sizeConfetti();
  }
  function sizeConfetti() {
    if (!confettiCanvas) return;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  function burstConfetti() {
    ensureConfetti();
    const colors = ['#4aa3ff', '#2ecc71', '#f5c451', '#ff5d5d', '#8a4fa3', '#3e9aa6'];
    const cx = window.innerWidth / 2;
    for (let i = 0; i < 140; i++) {
      const ang = (Math.PI * 2 * i) / 140 + Math.random();
      const speed = 4 + Math.random() * 7;
      confettiParticles.push({
        x: cx, y: window.innerHeight * 0.32,
        vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed - 4,
        g: 0.16 + Math.random() * 0.12,
        size: 5 + Math.random() * 6,
        color: colors[i % colors.length],
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3,
        life: 90 + Math.random() * 40
      });
    }
    if (!confettiRaf) confettiRaf = requestAnimationFrame(stepConfetti);
  }
  function stepConfetti() {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiParticles = confettiParticles.filter(p => p.life > 0 && p.y < confettiCanvas.height + 40);
    for (const p of confettiParticles) {
      p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life--;
      confettiCtx.save();
      confettiCtx.translate(p.x, p.y); confettiCtx.rotate(p.rot);
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      confettiCtx.restore();
    }
    if (confettiParticles.length) { confettiRaf = requestAnimationFrame(stepConfetti); }
    else { confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height); confettiRaf = null; }
  }

  let audioCtx = null;
  function playChime() {
    if (isMuted()) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const now = audioCtx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C E G C
      notes.forEach((f, i) => {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'triangle'; o.frequency.value = f;
        const t = now + i * 0.09;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(t); o.stop(t + 0.4);
      });
    } catch (e) { /* audio not available */ }
  }

  // ---------- The Game shell ----------
  const Game = {
    id: null,
    title: null,
    timer: null,
    mode: 'daily',
    _onNew: null,
    _bestEl: null,
    _lastWin: null,   // {ms, streak, wasDaily, isBest, message}
    _solved: false,
    _undo: [],        // stack of snapshots (JSON strings)
    _snapshot: null,  // game-supplied () => stateObject
    _restore: null,   // game-supplied (stateObject) => void

    init(opts) {
      this.id = opts.id;
      this.title = opts.title || document.title.split('—')[0].trim();
      this.mode = getMode();
      const header = document.querySelector('.app-header');
      const timerEl = header.querySelector('.timer');
      this.timer = new Timer(timerEl);
      this._bestEl = header.querySelector('.best');
      this.renderBest();

      // --- accessibility: live regions & labels ---
      const statusEl = document.querySelector('.status-line');
      if (statusEl) { statusEl.setAttribute('role', 'status'); statusEl.setAttribute('aria-live', 'polite'); }
      if (timerEl) { timerEl.setAttribute('role', 'timer'); timerEl.setAttribute('aria-label', 'Elapsed time'); }
      const boardEl = document.getElementById('board');
      if (boardEl) {
        if (!boardEl.getAttribute('role')) boardEl.setAttribute('role', 'grid');
        if (!boardEl.getAttribute('aria-label')) boardEl.setAttribute('aria-label', this.title + ' board');
      }

      this._onNew = opts.onNew;
      this._snapshot = opts.snapshot || null;
      this._restore = opts.restore || null;
      const btnNew = document.getElementById('btn-new');
      const btnHint = document.getElementById('btn-hint');
      const btnReset = document.getElementById('btn-reset');
      const btnHelp = document.getElementById('btn-help');
      if (btnNew && opts.onNew) btnNew.addEventListener('click', () => { this.newGame(); });
      if (btnHint) { opts.onHint ? btnHint.addEventListener('click', opts.onHint) : btnHint.classList.add('hidden'); }
      if (btnReset) {
        if (opts.onReset) btnReset.addEventListener('click', () => { this.clearUndo(); opts.onReset(); });
        else btnReset.classList.add('hidden');
      }
      this._injectUndo(btnHint || btnReset || btnNew, opts);

      // Help drawer
      const help = document.querySelector('.help');
      if (help && opts.help) {
        help.innerHTML = opts.help.map(s =>
          `<h3>${s.h}</h3><ul>${s.items.map(i => `<li>${i}</li>`).join('')}</ul>`).join('');
        if (btnHelp) btnHelp.addEventListener('click', () => help.classList.toggle('open'));
      }

      this._injectControls(btnNew);
      this._injectStatsModal();
      this._injectShare();

      // Modal buttons
      const mNew = document.getElementById('modal-new');
      const mHub = document.getElementById('modal-hub');
      if (mNew) mNew.addEventListener('click', () => { this.hideWin(); this.newGame(); });
      if (mHub) mHub.addEventListener('click', () => { location.href = '../index.html'; });

      this._setupResultsModal();
    },

    /* Add a ✕ close, backdrop-dismiss, and a 'View board' button to the win modal,
       plus a 'Results' toolbar button to reopen it — so solvers can inspect the
       finished puzzle and return to the results at will (LinkedIn-style). */
    _setupResultsModal() {
      const modal = document.querySelector('.modal-backdrop');
      if (modal && !modal.dataset.wired) {
        modal.dataset.wired = '1';
        const box = modal.querySelector('.modal');
        // close (✕)
        const close = document.createElement('button');
        close.className = 'modal-close'; close.id = 'modal-close';
        close.setAttribute('aria-label', 'Close');
        close.innerHTML = '✕';
        close.addEventListener('click', () => this.hideWin());
        box.insertBefore(close, box.firstChild);
        // "View board" button inside the modal
        const row = box.querySelector('.btn-row');
        if (row && !document.getElementById('modal-view')) {
          const view = document.createElement('button');
          view.className = 'btn ghost'; view.id = 'modal-view'; view.textContent = 'View board';
          view.addEventListener('click', () => this.hideWin());
          row.appendChild(view);
        }
        // click on backdrop (outside the box) dismisses
        modal.addEventListener('click', (e) => { if (e.target === modal) this.hideWin(); });
        // Esc handled by the modal focus-trap (see _activateModal)
      }

      // Toolbar "Results" reopen button (hidden until solved)
      const toolbar = document.querySelector('.toolbar');
      if (toolbar && !this._resultsBtn) {
        const btn = document.createElement('button');
        btn.className = 'btn hidden'; btn.id = 'btn-results'; btn.textContent = '🏆 Results';
        btn.addEventListener('click', () => { this._renderResults(); this.showWin(); });
        // sit next to New puzzle
        const newBtn = document.getElementById('btn-new');
        if (newBtn && newBtn.nextSibling) toolbar.insertBefore(btn, newBtn.nextSibling);
        else toolbar.appendChild(btn);
        this._resultsBtn = btn;
      }
    },

    /* --- inject mode toggle, stats & mute buttons into the toolbar --- */
    _injectControls(btnNew) {
      const toolbar = document.querySelector('.toolbar');
      if (!toolbar) return;

      // segmented Daily/Free toggle
      const seg = document.createElement('div');
      seg.className = 'seg';
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', 'Puzzle mode');
      seg.innerHTML = `<button data-mode="daily" aria-label="Daily puzzle">Daily</button><button data-mode="free" aria-label="Free play">Free</button>`;
      seg.querySelectorAll('button').forEach(b => {
        b.classList.toggle('on', b.dataset.mode === this.mode);
        b.setAttribute('aria-pressed', String(b.dataset.mode === this.mode));
        b.addEventListener('click', () => {
          if (this.mode === b.dataset.mode) return;
          this.mode = b.dataset.mode; setMode(this.mode);
          seg.querySelectorAll('button').forEach(x => { const on = x.dataset.mode === this.mode; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
          this._updateNewLabel(btnNew);
          this.newGame();
        });
      });
      toolbar.insertBefore(seg, toolbar.firstChild);
      this._updateNewLabel(btnNew);

      // stats + mute
      const stats = document.createElement('button');
      stats.className = 'btn'; stats.id = 'btn-stats'; stats.textContent = '📊 Stats';
      stats.addEventListener('click', () => this.showStats());
      toolbar.appendChild(stats);

      const mute = document.createElement('button');
      mute.className = 'btn ghost'; mute.id = 'btn-mute';
      const paint = () => {
        mute.textContent = isMuted() ? '🔇' : '🔊';
        mute.setAttribute('aria-label', isMuted() ? 'Unmute sound' : 'Mute sound');
        mute.setAttribute('aria-pressed', String(isMuted()));
      };
      paint();
      mute.addEventListener('click', () => { setMuted(!isMuted()); paint(); });
      toolbar.appendChild(mute);
    },
    _updateNewLabel(btnNew) {
      if (btnNew) btnNew.textContent = this.mode === 'daily' ? "Today's puzzle" : 'New puzzle';
    },

    /* --- Undo button + stack --- */
    _injectUndo(anchor, opts) {
      const toolbar = document.querySelector('.toolbar');
      if (!toolbar || this._undoBtn) return;
      const btn = document.createElement('button');
      btn.className = 'btn'; btn.id = 'btn-undo'; btn.textContent = '↶ Undo';
      // place Undo right before Hint (or before Reset) so it sits with the play controls
      const before = document.getElementById('btn-hint') || document.getElementById('btn-reset');
      if (before) toolbar.insertBefore(btn, before); else toolbar.appendChild(btn);
      btn.addEventListener('click', () => this.undo());
      this._undoBtn = btn;
      // games that support undo must provide snapshot/restore; otherwise hide it
      if (!opts.snapshot || !opts.restore) btn.classList.add('hidden');
      this._refreshUndoBtn();
    },
    _refreshUndoBtn() {
      if (this._undoBtn) this._undoBtn.disabled = this._solved || this._undo.length === 0;
    },
    /* Call BEFORE mutating game state in response to a user move. */
    mark() {
      if (!this._snapshot || this._solved) return;
      try { this._undo.push(JSON.stringify(this._snapshot())); } catch (e) { /* ignore */ }
      if (this._undo.length > 300) this._undo.shift();
      this._refreshUndoBtn();
    },
    undo() {
      if (this._solved || !this._undo.length || !this._restore) return;
      const snap = this._undo.pop();
      try { this._restore(JSON.parse(snap)); } catch (e) { /* ignore */ }
      this._refreshUndoBtn();
    },
    clearUndo() { this._undo = []; this._refreshUndoBtn(); },
    isSolved() { return this._solved; },

    /* --- pick the seed for the next puzzle based on mode --- */
    pickSeed() {
      if (this.mode === 'daily') return hashStr(this.id + '|' + todayStr());
      return randomSeed();
    },
    isDaily() { return this.mode === 'daily'; },

    /* Difficulty 0..6 (Mon=0 … Sun=6), LinkedIn-style ramp.
       Daily mode uses the real weekday. Free mode derives a level from the
       current seed so "New puzzle" still varies difficulty. Games call
       Game.setSeed(seed) at generation time so free mode can read it. */
    difficulty() {
      if (this.mode === 'daily') {
        const dow = new Date().getDay();      // 0=Sun..6=Sat
        return (dow + 6) % 7;                 // remap so Mon=0 … Sun=6
      }
      // free mode: spread across 1..5 based on seed (avoid extremes every time)
      return 1 + ((this._seed >>> 0) % 5);
    },
    /* Games call this at the top of generate(seed) so difficulty() works in free mode. */
    setSeed(seed) { this._seed = seed >>> 0; return seed; },

    newGame() {
      this.timer.reset();
      this.hideWin();
      this._solved = false;
      this._lastWin = null;
      this.clearUndo();
      this._refreshResultsBtn();
      const st = getStats(this.id); st.played++; setStats(this.id, st);
      if (this._onNew) this._onNew();
    },

    renderBest() {
      if (!this._bestEl) return;
      const b = getStats(this.id).best;
      this._bestEl.textContent = b != null ? 'best ' + this.timer.fmt(b) : '';
    },

    startTimer() { this.timer.begin(); },

    /* Call on solve. Stops timer, records stats/streak, shows win modal + FX. */
    win(message) {
      if (this._solved) return;             // ignore double-fire
      const ms = this.timer.stop() || this.timer.elapsed;
      const st = getStats(this.id);
      st.wins++;
      const isBest = (st.best == null || ms < st.best);
      if (isBest) st.best = ms;

      const wasDaily = this.mode === 'daily';
      if (wasDaily) {
        const today = todayStr();
        if (st.lastDaily !== today) { // credit once per day
          if (st.lastDaily === yesterdayStr()) st.dailyStreak = (st.dailyStreak || 0) + 1;
          else st.dailyStreak = 1;
          st.lastDaily = today;
          if (st.dailyStreak > (st.dailyMax || 0)) st.dailyMax = st.dailyStreak;
        }
      }
      setStats(this.id, st);

      this._solved = true;
      this._lastWin = { ms, streak: st.dailyStreak, wasDaily, isBest, message };
      this.renderBest();
      this.clearUndo();               // no undo after solving (matches LinkedIn)
      this._refreshUndoBtn();
      this._refreshResultsBtn();

      this._renderResults();
      this.showWin();
      burstConfetti();
      playChime();
    },

    /* Populate the win modal from the stored result (reusable for reopen). */
    _renderResults() {
      const w = this._lastWin;
      if (!w) return;
      const modal = document.querySelector('.modal-backdrop');
      if (!modal) return;
      modal.querySelector('.big-time').textContent = this.timer.fmt(w.ms);
      const sub = modal.querySelector('.win-sub');
      if (sub) {
        const streakMsg = w.wasDaily ? '🔥 ' + w.streak + ' day streak' : '';
        const base = w.message || (w.isBest ? 'New best time! 🎉' : 'Nicely done.');
        sub.innerHTML = base + (streakMsg ? '<br><span class="streak">' + streakMsg + '</span>' : '');
      }
    },
    showWin() {
      this._activateModal(document.querySelector('.modal-backdrop'));
    },
    hideWin() {
      this._deactivateModal(document.querySelector('.modal-backdrop'));
    },

    /* --- accessible modal helpers: dialog semantics, focus trap, focus restore --- */
    _focusables(root) {
      return Array.from(root.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )).filter(el => !el.disabled && el.offsetParent !== null);
    },
    _activateModal(back) {
      if (!back) return;
      this._focusReturn = document.activeElement;
      const box = back.querySelector('.modal') || back;
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      const h = box.querySelector('h2');
      if (h && !box.getAttribute('aria-label')) box.setAttribute('aria-label', h.textContent.trim());
      back.classList.add('show');
      if (!back._trap) {
        back._trap = (e) => {
          if (e.key === 'Escape') { this._deactivateModal(back); return; }
          if (e.key !== 'Tab') return;
          const items = this._focusables(box);
          if (!items.length) return;
          const first = items[0], last = items[items.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        };
        back.addEventListener('keydown', back._trap);
      }
      const f = this._focusables(box);
      const target = f[0] || box;
      if (target === box && !box.hasAttribute('tabindex')) box.setAttribute('tabindex', '-1');
      target.focus();
    },
    _deactivateModal(back) {
      if (!back) return;
      back.classList.remove('show');
      const r = this._focusReturn;
      this._focusReturn = null;
      if (r && r.focus) { try { r.focus(); } catch (e) { /* ignore */ } }
    },
    /* Show/hide the "View results" button depending on whether the puzzle is solved. */
    _refreshResultsBtn() {
      if (this._resultsBtn) this._resultsBtn.classList.toggle('hidden', !this._solved);
    },

    /* --- share --- */
    _injectShare() {
      const row = document.querySelector('.modal .btn-row');
      if (!row || document.getElementById('modal-share')) return;
      const btn = document.createElement('button');
      btn.className = 'btn'; btn.id = 'modal-share'; btn.textContent = '🔗 Share';
      btn.addEventListener('click', () => this.share(btn));
      row.insertBefore(btn, row.firstChild);
      // "🖼 Card" — opens a visual PNG result card with copy-image / download
      const card = document.createElement('button');
      card.className = 'btn'; card.id = 'modal-card'; card.textContent = '🖼 Card';
      card.addEventListener('click', () => this.showShareCard());
      row.insertBefore(card, btn.nextSibling);
    },

    /* Draw a themed PNG result card onto a canvas and return it. */
    _drawShareCard() {
      const w = this._lastWin || { ms: this.timer.elapsed, streak: getStats(this.id).dailyStreak, wasDaily: this.isDaily(), isBest: false };
      const scale = 2;                        // crisp on retina / when scaled down
      const W = 600, H = 315;
      const cv = document.createElement('canvas');
      cv.width = W * scale; cv.height = H * scale;
      const x = cv.getContext('2d');
      x.scale(scale, scale);
      // background gradient (matches app theme)
      const g = x.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#16273a'); g.addColorStop(1, '#0e1621');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      // accent frame
      x.strokeStyle = '#2c4056'; x.lineWidth = 2; x.strokeRect(12, 12, W - 24, H - 24);
      x.textBaseline = 'alphabetic';
      // brand
      x.fillStyle = '#90a4bd'; x.font = '600 16px system-ui, sans-serif';
      x.fillText('LI PUZZLES', 40, 58);
      // game title
      x.fillStyle = '#e8eef5'; x.font = '800 40px system-ui, sans-serif';
      x.fillText(this.title, 40, 108);
      // date / mode chip
      x.fillStyle = '#4aa3ff'; x.font = '600 16px system-ui, sans-serif';
      x.fillText(w.wasDaily ? '● Daily · ' + todayStr() : '● Free play', 40, 140);
      // big time
      x.fillStyle = '#e8eef5'; x.font = '700 22px system-ui, sans-serif';
      x.fillText('Solved in', 40, 210);
      x.fillStyle = '#4aa3ff'; x.font = '800 68px ui-monospace, Consolas, monospace';
      x.fillText(this.timer.fmt(w.ms), 40, 268);
      // right-side badges
      x.textAlign = 'right';
      if (w.isBest) { x.fillStyle = '#2ecc71'; x.font = '800 20px system-ui, sans-serif'; x.fillText('★ NEW BEST', W - 40, 210); }
      if (w.wasDaily && w.streak) { x.fillStyle = '#f5c451'; x.font = '800 30px system-ui, sans-serif'; x.fillText('🔥 ' + w.streak, W - 40, 262); }
      x.textAlign = 'left';
      // footer
      x.fillStyle = '#90a4bd'; x.font = '500 15px system-ui, sans-serif';
      x.fillText('🧩 Can you beat my time?', 40, H - 30);
      return cv;
    },

    /* Popup previewing the share card with Copy-image + Download actions. */
    showShareCard() {
      let back = document.getElementById('card-backdrop');
      if (!back) {
        back = document.createElement('div');
        back.className = 'modal-backdrop'; back.id = 'card-backdrop';
        back.innerHTML = `
          <div class="modal card-modal">
            <button class="modal-close" id="card-close" aria-label="Close">✕</button>
            <h2>🖼 Your result card</h2>
            <div class="card-preview" id="card-preview"></div>
            <div class="btn-row">
              <button class="btn primary" id="card-copy">📋 Copy image</button>
              <button class="btn" id="card-download">⬇ Download</button>
            </div>
          </div>`;
        document.body.appendChild(back);
        back.addEventListener('click', (e) => { if (e.target === back) this._deactivateModal(back); });
        back.querySelector('#card-close').addEventListener('click', () => this._deactivateModal(back));
      }
      const cv = this._drawShareCard();
      const preview = back.querySelector('#card-preview');
      preview.innerHTML = '';
      cv.style.width = '100%'; cv.style.height = 'auto'; cv.style.borderRadius = '10px';
      cv.style.display = 'block';
      preview.appendChild(cv);

      const fname = 'li-puzzles-' + this.id + (this.isDaily() ? '-' + todayStr() : '') + '.png';
      back.querySelector('#card-download').onclick = () => {
        const a = document.createElement('a');
        a.href = cv.toDataURL('image/png'); a.download = fname;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
      };
      const copyBtn = back.querySelector('#card-copy');
      copyBtn.onclick = () => {
        const restore = () => { const o = copyBtn.textContent; copyBtn.textContent = '✓ Copied!'; setTimeout(() => copyBtn.textContent = o, 1600); };
        if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
          cv.toBlob((blob) => {
            navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]).then(restore)
              .catch(() => { copyBtn.textContent = 'Use Download ⬇'; });
          }, 'image/png');
        } else {
          copyBtn.textContent = 'Use Download ⬇';    // clipboard image unsupported (e.g. file://)
        }
      };
      this._activateModal(back);
    },
    shareText() {
      const w = this._lastWin || { ms: this.timer.elapsed, streak: getStats(this.id).dailyStreak, wasDaily: this.isDaily() };
      const line1 = 'LI Puzzles · ' + this.title + (w.wasDaily ? ' · ' + todayStr() : '');
      let line2 = '⏱ ' + this.timer.fmt(w.ms);
      if (w.wasDaily && w.streak) line2 += '   🔥 ' + w.streak;
      return line1 + '\n' + line2 + '\n' + '🧩 Can you beat my time?';
    },
    share(btn) {
      const text = this.shareText();
      const done = () => { if (btn) { const o = btn.textContent; btn.textContent = '✓ Copied!'; setTimeout(() => btn.textContent = o, 1600); } };
      if (navigator.share) { navigator.share({ text }).then(done).catch(() => copyFallback(text, done)); }
      else copyFallback(text, done);
    },

    /* --- stats modal --- */
    _injectStatsModal() {
      if (document.getElementById('stats-backdrop')) return;
      const back = document.createElement('div');
      back.className = 'modal-backdrop'; back.id = 'stats-backdrop';
      back.innerHTML = `
        <div class="modal">
          <h2>📊 ${this.title} stats</h2>
          <div class="stat-grid" id="stat-grid"></div>
          <div class="btn-row">
            <button class="btn" id="stats-share">🔗 Share</button>
            <button class="btn primary" id="stats-close">Close</button>
          </div>
          <div class="stats-backup">
            <span class="stats-backup-label">All games · offline backup</span>
            <div class="btn-row">
              <button class="btn ghost" id="stats-export">⬇ Export</button>
              <button class="btn ghost" id="stats-import">⬆ Import</button>
            </div>
          </div>
          <input type="file" id="stats-import-file" accept="application/json,.json" class="hidden" />
        </div>`;
      document.body.appendChild(back);
      back.addEventListener('click', (e) => { if (e.target === back) this._deactivateModal(back); });
      back.querySelector('#stats-close').addEventListener('click', () => this._deactivateModal(back));
      back.querySelector('#stats-share').addEventListener('click', (e) => this.share(e.target));
      back.querySelector('#stats-export').addEventListener('click', (e) => this.exportStats(e.target));
      const fileInput = back.querySelector('#stats-import-file');
      back.querySelector('#stats-import').addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) this.importStatsFile(file);
        e.target.value = '';                       // allow re-importing the same file
      });
    },

    /* --- offline backup: export / import every lipuz.* key across all games --- */
    _collectBackup() {
      const data = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.indexOf('lipuz.') === 0) data[k] = localStorage.getItem(k);
      }
      return { app: 'li-puzzles', version: 1, exported: todayStr(), data };
    },
    exportStats(btn) {
      const json = JSON.stringify(this._collectBackup(), null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'li-puzzles-stats-' + todayStr() + '.json';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      if (btn) { const o = btn.textContent; btn.textContent = '✓ Saved'; setTimeout(() => { btn.textContent = o; }, 1600); }
    },
    importStatsFile(file) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          const data = parsed && parsed.data ? parsed.data : parsed;   // accept a bare {key:val} map too
          if (!data || typeof data !== 'object') throw new Error('bad format');
          let n = 0;
          for (const k in data) {
            if (k.indexOf('lipuz.') === 0) { localStorage.setItem(k, data[k]); n++; }
          }
          if (!n) throw new Error('no li-puzzles data found');
          this.status('Imported ' + n + ' entries — reloading…', 'good');
          setTimeout(() => location.reload(), 700);
        } catch (err) {
          this.status('Import failed: ' + err.message, 'bad');
        }
      };
      reader.onerror = () => this.status('Could not read file', 'bad');
      reader.readAsText(file);
    },
    showStats() {
      const st = getStats(this.id);
      const pct = st.played ? Math.round((st.wins / st.played) * 100) : 0;
      const grid = document.getElementById('stat-grid');
      grid.innerHTML = [
        ['Played', st.played], ['Solved', st.wins], ['Win %', pct + '%'],
        ['Best', st.best != null ? this.timer.fmt(st.best) : '—'],
        ['Streak', (st.dailyStreak || 0) + ' 🔥'], ['Max streak', st.dailyMax || 0]
      ].map(([k, v]) => `<div class="stat"><div class="v">${v}</div><div class="k">${k}</div></div>`).join('');
      this._activateModal(document.getElementById('stats-backdrop'));
    },

    // helpers exposed to games
    rng: mulberry32,
    randomSeed,
    hashStr,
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

  function copyFallback(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => legacyCopy(text, done));
    } else legacyCopy(text, done);
  }
  function legacyCopy(text, done) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); document.body.removeChild(ta);
      done && done();
    } catch (e) { /* give up silently */ }
  }

  window.Game = Game;
})();
