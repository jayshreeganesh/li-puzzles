# 🔗 Zip

Draw one continuous path that fills every cell of the grid while passing through
the numbered circles in order.

- **Page:** `games/zip.html`
- **Logic:** `games/js/zip.js`
- **Board:** 6×6

## Objective

Trace a single unbroken path that visits **every** cell exactly once and passes
through the numbered checkpoints in ascending order (1 → 2 → 3 → …), never crossing
a wall.

## Rules

- Draw **one continuous path** that fills every cell in the grid.
- The path must pass through the numbered circles **in order**: 1 → 2 → 3 …
- Move only **up, down, left, or right** — never diagonally, and never across a
  **wall** (the yellow bar between two cells).

## Controls

- **Pointer:** drag from cell **1** to draw. Drag back over the path to erase, or
  tap a cell already on the path to **trim** back to it.
- **Keyboard:**
  - Arrow keys move a cursor.
  - **Enter / Space** extends the path to the cursor (or trims if the cursor is
    already on the path).
  - **Backspace / Delete** pops the last cell off the path.

## Hints

**Hint** extends your path by one correct step. If your current path has diverged
from the solution, it first trims back to the longest correct prefix, then adds the
next correct cell. Repeated hints walk the full solution out one cell at a time.

## Content generation

Procedural. A Hamiltonian path (`order`) is generated across the whole 6×6 grid,
numbered checkpoints are placed along it, and walls are added from edges **not**
used by the solution. An augmentation loop then adds checkpoints/walls until
`countSolutions(2)` proves the path is the **unique** solution
(`count === 1 && !capped`).

**Checkpoint count** scales with difficulty (more checkpoints = easier, since they
constrain the path more):

`K = [9, 8, 8, 7, 7, 6, 6][diff] + random(0..1)`

## Win condition

The path covers all 36 cells and hits every checkpoint in order without crossing a
wall → `Game.win('Every cell zipped in order! 🔗')`.

## Difficulty (`0..6`)

| Level | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|-------|---|---|---|---|---|---|---|
| Base checkpoints (`K`) | 9 | 8 | 8 | 7 | 7 | 6 | 6 |

Fewer checkpoints leave more of the path for you to deduce. See the
[shared difficulty notes](./README.md#shared-mechanics-all-games).
