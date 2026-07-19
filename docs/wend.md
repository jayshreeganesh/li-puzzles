# 🐍 Wend

A word-trace puzzle on a 5×5 grid. Four hidden words are woven through the letter
tiles; trace each one to light it up. Every tile belongs to exactly one word.

- **Page:** `games/wend.html`
- **Logic:** `games/js/wend.js`
- **Styles:** `games/css/wend.css`
- **Word bank:** `data/words.js` (`window.WORDS`, keyed by length)

## Objective

Find all four words — of length **3, 4, 5, and 6** (18 tiles total, filling every
non-wall cell). When all four are traced, the puzzle is solved.

## Rules

- Four words are hidden in the grid, one each of length 3, 4, 5 and 6.
- Trace a word by moving between **orthogonally neighbouring** tiles (up / down /
  left / right — never diagonally). Paths may bend around walls.
- Every letter tile belongs to **exactly one** word and is used **exactly once**.
- Dark tiles are **walls** — they are not part of any word.
- A word may be traced **forwards or backwards**; release to submit. Found words
  lock in their own colour.

## Controls

- **Pointer:** drag across a run of neighbouring tiles, then release to submit the
  traced word.
- **Keyboard:**
  - Arrow keys move a cursor over the letter tiles (skipping walls).
  - **Enter** starts a trace at the cursor, then extends it; pressing **Enter** on
    the last tile submits the word.
  - **Esc** cancels the current trace.

## Hints

Each **Hint** lights up one more tile of the **shortest remaining** word. Tap Hint
repeatedly on the same word to reveal it fully (and thereby solve it). Because it
advances one tile at a time, you can take just a nudge without giving away the
whole answer.

## Content generation

Wend is **procedural**. `carve(seed)` lays down four disjoint, self-avoiding
orthogonal paths that together cover all 18 non-wall cells, then fills each path
with a real word of the matching length drawn from `window.WORDS` (`data/words.js`).
The four solution paths are retained for validation and hinting. This guarantees
every generated board is solvable with real words and no leftover tiles.

## Win condition

`words.every(w => w.solved)` → `Game.win('Every tile used! 🐍')`. All 18 tiles are
covered exactly once by the four traced words.

## Difficulty

Board size is fixed at 5×5 with the same 3/4/5/6 word-length set at all levels; the
daily/free difficulty value mainly affects which seed family is drawn. See the
[shared difficulty notes](./README.md#shared-mechanics-all-games).
