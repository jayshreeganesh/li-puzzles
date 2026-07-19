# LI Puzzles — Game Documentation

Detailed reference for each of the 8 games. Every game runs fully offline from
`file://` with no build step, and shares the common shell in
[`js/common.js`](../js/common.js) (timer, daily/free mode, stats, undo, hints,
results modal, sharing, accessibility).

| Game | File | Type | Board | Content source |
|------|------|------|-------|----------------|
| [🐍 Wend](./wend.md) | `games/wend.html` | Word trace | 5×5 grid | Procedural (carved paths + word bank) |
| [🟦 Patches](./patches.md) | `games/patches.html` | Spatial / Shikaku | 6×6 grid | Procedural |
| [🔗 Zip](./zip.md) | `games/zip.html` | Path / Hamiltonian | 6×6 grid | Procedural |
| [🔢 Mini Sudoku](./sudoku.md) | `games/sudoku.html` | Number logic | 6×6 (2×3 boxes) | Procedural |
| [☀️ Tango](./tango.md) | `games/tango.html` | Binary logic | 6×6 grid | Procedural |
| [👑 Queens](./queens.md) | `games/queens.html` | Placement logic | 5×5–8×8 regions | Procedural |
| [🪜 Crossclimb](./crossclimb.md) | `games/crossclimb.html` | Word ladder | 7 rungs | Hand-authored bank |
| [🎯 Pinpoint](./pinpoint.md) | `games/pinpoint.html` | Category guess | 5 clues | Hand-authored bank |

> ⚖️ See [**FIDELITY.md**](./FIDELITY.md) for how closely each clone matches the real LinkedIn game.

## Shared mechanics (all games)

- **Daily vs Free mode** — a segmented toggle in the toolbar. *Daily* seeds the
  puzzle from today's date (`hashStr(id + '|' + todayStr())`) so everyone gets the
  same puzzle each day; *Free* uses a random seed for endless new puzzles.
- **Difficulty curve** — `Game.difficulty()` returns `0..6`. In **daily** mode it
  follows the weekday (Mon = 0 … Sun = 6), a LinkedIn-style ramp that gets harder
  toward the weekend. In **free** mode it is `1 + (seed % 5)` so "New puzzle" still
  varies. Each generator reads this to scale its parameters (see per-game docs).
- **Timer** — starts on first interaction, stops on win. Best time per game is kept
  in `localStorage` and shown next to the timer.
- **Stats & streaks** — played, solved, win %, best time, current/max daily streak,
  stored under `lipuz.stats.<id>`. View via **📊 Stats**.
- **Undo** — grid games snapshot state before each move; **↶ Undo** steps back.
  Undo is cleared once solved (matching LinkedIn).
- **Progressive hints** — **Hint** reveals the solution one increment at a time
  rather than solving outright; repeated taps eventually complete the puzzle.
- **Results & sharing** — on solving, a results modal shows your time; **🏆 Results**
  reopens it. Share as text (emoji grid / summary) or a generated **🖼 PNG card**.
- **Offline backup** — **📊 Stats → ⬇ Export / ⬆ Import** serialises every
  `lipuz.*` key to JSON for moving progress between devices.
- **Accessibility** — modals use `role="dialog"` + `aria-modal` with a focus trap
  and focus restore; icon buttons are labelled; the status line is an `aria-live`
  region; boards expose `role="grid"`. Keyboard support is documented per game.

## Themes

A 🎨 theme picker sits in each game's toolbar and on the hub. The choice is saved
to `localStorage` (`lipuz.theme`) and applied to every page. `js/theme.js` runs in
`<head>` so the saved theme is applied before first paint (no flash).

| Theme | Look |
|-------|------|
| **Midnight** (default) | The original dark blue palette |
| **LinkedIn Light** | LinkedIn blue (`#0a66c2`) on warm white — closest to real LinkedIn Games |
| **LinkedIn Dark** | Light LinkedIn blue on near-black |
| **Slate** | Cool neutral grey with a teal accent |
| **Rosé Pine** | Warm low-contrast plum/rose |

Each theme is just a `html[data-theme="..."]` block in `css/common.css` overriding
the `:root` CSS custom properties, so every component re-themes automatically. To
add another theme: add a `[data-theme]` block in `common.css` and one entry to the
`THEMES` array in `js/theme.js`.
## Verification

Automated end-to-end coverage lives in [`test/regression.ps1`](../test/README.md):
it loads each real page headless, drives it to a win, and asserts the win modal,
undo, results reopen, and zero console errors.
