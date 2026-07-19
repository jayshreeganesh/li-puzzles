# 🔢 Mini Sudoku

A compact 6×6 Sudoku with 2×3 boxes. Fill the grid so every row, column, and box
holds the digits 1–6 exactly once.

- **Page:** `games/sudoku.html`
- **Logic:** `games/js/sudoku.js`
- **Board:** 6×6, boxes are 2 rows × 3 columns

## Objective

Complete the grid so that each of the six rows, six columns, and six 2×3 boxes
contains every digit from **1 to 6** exactly once.

## Rules

- Fill the 6×6 grid so every **row**, every **column**, and every **2×3 box**
  contains **1–6 exactly once**.
- Given (pre-filled) cells are fixed and cannot be changed.

## Controls

- Tap a cell, then tap a number (or press keyboard **1–6**) to enter a value.
- **⌫ / Backspace** clears the selected cell.
- Arrow keys move the selection.
- Matching numbers and conflicts are highlighted to guide you.

## Hints

**Hint** fills one correct digit. If a wrong/empty cell is selected it fixes that
one; otherwise it finds the first cell that differs from the solution and fills it.
Repeated hints complete the grid.

## Content generation

Procedural. `solveFill()` builds a complete valid 6×6 solution by randomized
backtracking. Cells are then removed one at a time, and each removal is **kept only
if the puzzle still has exactly one solution** (`countSolutions(g, 2) === 1`) —
guaranteeing a unique answer.

**Givens floor** scales with difficulty (fewer givens = harder):

`minGivens = [22, 20, 18, 17, 16, 15, 14][diff]`

## Win condition

Every cell matches the unique solution (all rows/cols/boxes valid) →
`Game.win('Sudoku solved! 🔢')`.

## Difficulty (`0..6`)

| Level | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|-------|---|---|---|---|---|---|---|
| Minimum givens | 22 | 20 | 18 | 17 | 16 | 15 | 14 |

`minGivens` is a floor on how many clues remain; removal always preserves
uniqueness. See the [shared difficulty notes](./README.md#shared-mechanics-all-games).
