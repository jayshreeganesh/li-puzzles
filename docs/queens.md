# 👑 Queens

A placement-logic puzzle on a grid of coloured regions. Place one queen in every
row, column, and colour region — with none touching.

- **Page:** `games/queens.html`
- **Logic:** `games/js/queens.js`
- **Board:** N×N, where N ranges 5–8 by difficulty

## Objective

Place exactly one **queen 👑** in each row, each column, and each coloured region,
such that no two queens are adjacent (not even diagonally).

## Rules

- Place exactly one 👑 in **every row**, **every column**, and **every coloured
  region**.
- **No two queens may touch** — not even diagonally (king-move adjacency is
  forbidden).

## Controls

- Tap a cell to cycle **empty → ✕ → 👑 → empty**. The **✕** is your own note for
  "this can't be a queen".
- Cells in conflict are outlined in red.

## Hints

**Hint** reveals one correct queen not yet placed — it scans for the first row whose
solution queen isn't down yet and places it. Repeated hints complete the board
(and trigger the win when the last queen lands).

## Content generation

Procedural. `genPermutation(n)` produces a one-queen-per-row/column placement with
no diagonal adjacency, then `growRegions()` grows N coloured regions by BFS around
those queens. Layouts are retried until `countSolutions(n, reg, 2) === 1` proves the
board is **uniquely solvable**.

**Adaptive sizing:** generation starts at the difficulty's target size and falls
back to smaller boards (down to 5×5) if a given seed can't reach uniqueness at that
size, so a board is always produced.

`startN = [5, 6, 6, 7, 7, 8, 8][diff]`

## Win condition

`checkWin()` (one queen per row/col/region, none adjacent) →
`Game.win('All queens placed! 👑')`.

## Difficulty (`0..6`)

| Level | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|-------|---|---|---|---|---|---|---|
| Target board size | 5×5 | 6×6 | 6×6 | 7×7 | 7×7 | 8×8 | 8×8 |

Larger boards mean more regions and tighter placement. See the
[shared difficulty notes](./README.md#shared-mechanics-all-games).
