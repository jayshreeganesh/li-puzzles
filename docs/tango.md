# ☀️ Tango

A binary-logic puzzle on a 6×6 grid. Fill every cell with a sun or moon so each row
and column is balanced, no three-in-a-row occur, and all edge constraints hold.

- **Page:** `games/tango.html`
- **Logic:** `games/js/tango.js`
- **Board:** 6×6

## Objective

Fill the whole grid with **suns ☀️** and **moons 🌙** so every rule is satisfied.

## Rules

- Fill every cell with a sun ☀️ or a moon 🌙.
- **No more than two** of the same symbol may sit adjacent — i.e. **no three in a
  row** (horizontally or vertically).
- Each **row and column** must have an **equal** number of suns and moons (three
  each).
- Cells joined by **`=`** must be the **same** symbol; cells joined by **`×`** must
  be **different**.
- Pre-filled cells are locked.

## Controls

- Tap a cell to cycle **empty → ☀️ → 🌙**.
- Rule violations are highlighted so you can spot and fix them.

## Hints

**Hint** fills one correct cell — it finds the first cell that differs from the
solution and sets it. Repeated hints complete the board.

## Content generation

Procedural. A full valid solution satisfying all balance/adjacency rules is
generated first. Then `=`/`×` edge constraints and given cells are chosen, and cells
are removed while `countSolutions(fixed, cons) === 1` holds — so the revealed
constraints always admit a **unique** solution.

**Constraint & given counts** scale with difficulty (fewer of each = harder):

- `consTarget = [10, 9, 9, 8, 7, 6, 6][diff]` — number of `=`/`×` edges
- `minGivens = [12, 10, 9, 8, 6, 5, 4][diff]` — number of pre-filled cells

## Win condition

`checkWin()` (all cells filled, `findViolations().size === 0`) →
`Game.win('Balanced! ☀️🌙')`.

## Difficulty (`0..6`)

| Level | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|-------|---|---|---|---|---|---|---|
| `=`/`×` constraints | 10 | 9 | 9 | 8 | 7 | 6 | 6 |
| Given cells | 12 | 10 | 9 | 8 | 6 | 5 | 4 |

See the [shared difficulty notes](./README.md#shared-mechanics-all-games).
