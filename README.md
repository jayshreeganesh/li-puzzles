# LI Puzzles

A collection of 8 brain-teasing puzzles and logic games, each with unique rules and mechanics.

> 🎨 **5 colour themes** — a picker in every toolbar and on the hub: Midnight (default), LinkedIn Light, LinkedIn Dark, Slate, and Rosé Pine. Your choice is saved and applied across all games. See [docs/README.md#themes](./docs/README.md#themes).

> 📖 **Detailed per-game documentation** lives in [docs/](./docs/README.md) — rules, controls, keyboard shortcuts, hints, difficulty scaling, and how each puzzle is generated.

## Games Overview

### 🪜 Crossclimb
A word ladder puzzle: solve a clue on each rung, then order them.
* **Rules**: 
  * The five middle rungs start empty, each with its own clue. Click a rung, read the clue, and type the answer.
  * Reorder the rungs (drag by the handle, or tap two handles to swap) so each word differs from its neighbour by exactly one letter.
  * Once the ladder is ordered, the dashed top and bottom rungs unlock — click each and solve its clue.
  * Each bonus word is one letter different from the rung it touches. Solve both to finish.
* **Hints**: Stuck? Hint types one letter of an unsolved rung, then orders a rung, then fills the bonus words.

### 🟦 Patches
A spatial reasoning game where you partition the grid based on clues.
* **Rules**:
  * Split the whole grid into rectangles — no gaps, no overlaps.
  * Every rectangle must contain exactly one clue.
  * The number on a clue is the rectangle's area (its total cells).
  * A clue showing `?` has no given size — work it out from its shape and the surrounding patches.
  * The shape badge fixes the form: `⬛` square (w = h), `▭` wide (w > h), `▯` tall (h > w), `＊` any.
* **Controls**:
  * Drag across cells to draw a rectangle. Tap a single cell to delete its rectangle.
  * **Keyboard**: arrow keys move the cursor, Enter picks a corner then the opposite corner, Delete removes a patch.
* **Hints**: Hint outlines a correct patch — tap Hint again to place it, or draw it yourself.

### 🎯 Pinpoint
A category guessing game.
* **Rules**:
  * All the clues belong to one hidden category — figure out what connects them.
  * You start with one clue. Every wrong guess reveals another (up to five).
  * The fewer clues you need, the better your result.
  * Type your guess and press Enter. Close answers (e.g. "blue" for "Shades of Blue") are accepted.
* **Hints**: Hint reveals another clue; once all five are shown it starts spelling out the answer.

### 👑 Queens
A logic placement puzzle based on the classic n-queens problem on colored regions.
* **Rules**:
  * Place exactly one `👑` in every row, every column, and every colored region.
  * No two queens may touch — not even diagonally.
  * Tap a cell to cycle: empty → `✕` (your note) → `👑` → empty.
  * Cells in conflict are outlined in red.

### 🔢 Mini Sudoku
A compact version of the classic number puzzle.
* **Rules**:
  * Fill the 6×6 grid so every row, every column, and every 2×3 box contains 1–6 exactly once.
  * Tap a cell, then tap a number (or use your keyboard 1–6).
  * Use `⌫` or Backspace to clear a cell. Arrow keys move the selection.
  * Matching numbers and conflicts are highlighted to help you.

### ☀️ Tango
A binary logic puzzle featuring suns and moons.
* **Rules**:
  * Fill every cell with a sun `☀️` or moon `🌙`.
  * No more than two of the same symbol may sit next to each other (no three in a row).
  * Each row and column must have an equal number of suns and moons (three each).
  * Cells joined by `=` must be the same; cells joined by `×` must be different.
  * Tap a cell to cycle empty → `☀️` → `🌙`. Pre-filled cells are locked.

### 🐍 Wend
A winding word search puzzle.
* **Rules**:
  * Four words are hidden in the grid — of length 3, 4, 5 and 6 (18 tiles total).
  * Trace a word by dragging between neighbouring tiles (up/down/left/right — no diagonals). Paths may bend.
  * Every letter tile belongs to exactly one word and is used exactly once. Dark tiles are walls.
  * Drag over a word forwards or backwards; release to submit. Found words lock in colour.
* **Controls**:
  * **Keyboard**: arrow keys move the cursor, Enter starts/extends a trace (Enter again on the last tile submits), Esc cancels.
* **Hints**: Each Hint lights up one more tile of the shortest remaining word — tap again to reveal it fully.

### 🔗 Zip
A continuous path drawing puzzle.
* **Rules**:
  * Draw one continuous path that fills every cell in the grid.
  * The path must pass through the numbered circles in order: 1 → 2 → 3 …
  * Move only up, down, left or right — never diagonally, never across a wall (yellow bar).
  * Drag from cell 1 to draw. Drag back to erase, or tap a cell on the path to trim to it.
