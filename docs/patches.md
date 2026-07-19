# 🟦 Patches

A spatial-partition puzzle (a Shikaku variant). Divide the whole grid into
rectangles, each holding exactly one clue, so that every clue's number and shape
badge are satisfied.

- **Page:** `games/patches.html`
- **Logic:** `games/js/patches.js`
- **Styles:** `games/css/patches.css`
- **Board:** 6×6

## Objective

Tile the entire grid with rectangles — no gaps, no overlaps — such that each
rectangle contains exactly one clue and matches that clue's area and shape.

## Rules

- Split the whole grid into rectangles: **no gaps, no overlaps**.
- Every rectangle must contain **exactly one clue**.
- A clue's **number** is the rectangle's **area** (its total cell count).
- A clue showing **`?`** has no given size — deduce it from its shape badge and the
  surrounding patches.
- The **shape badge** fixes the rectangle's form:
  - `⬛` **square** — width = height
  - `▭` **wide** — width > height
  - `▯` **tall** — height > width
  - `＊` **any** — no shape constraint

## Controls

- **Pointer:** drag across cells to draw a rectangle. Tap a single cell to delete
  the rectangle covering it.
- **Keyboard:**
  - Arrow keys move the cursor.
  - **Enter** picks the first corner, then the opposite corner to commit the
    rectangle.
  - **Delete** removes the patch under the cursor (or clears a pending anchor).
  - **Esc** clears a pending anchor.

## Hints

**Hint** is two-stage: the first tap outlines a correct patch as a pulsing dashed
**ghost**; a second tap on the same ghost **places** it. You can also just draw the
outlined rectangle yourself. Repeated hints place one correct patch each round.

## Content generation

Procedural. `splitGrid(seed)` recursively partitions the 6×6 grid into rectangles,
one clue cell is chosen per rectangle, and the shape badge is computed. Layouts are
retried until `countSolutions(clues, 2) === 1` proves the board is **uniquely
solvable**.

**Hidden numbers:** difficulty controls how many clue numbers are replaced with `?`
(`maxHide = [0,0,1,1,2,2,3][diff]`). Each hide is only kept if uniqueness survives
(`countSolutions(cl, 2) === 1`), so harder boards omit more numbers without ever
becoming ambiguous.

## Win condition

Every cell is covered by exactly one rectangle, each rectangle contains one clue,
and all area/shape constraints hold → `Game.win('Every patch fits! 🟦')`.

## Difficulty (`0..6`)

| Level | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|-------|---|---|---|---|---|---|---|
| Max hidden numbers | 0 | 0 | 1 | 1 | 2 | 2 | 3 |

See the [shared difficulty notes](./README.md#shared-mechanics-all-games).
