# Fidelity audit — our clones vs. real LinkedIn games

How closely each game matches LinkedIn's official rules, verified against LinkedIn
help pages and current how-to guides (July 2026). Where our version simplifies, it
is called out explicitly.

| Game | Fidelity | Verdict |
|------|----------|---------|
| 🐍 Wend | ✅ Faithful | Matches LinkedIn's rules exactly |
| 🟦 Patches | ✅ Faithful | Shikaku-style partition; matches |
| 🔗 Zip | ✅ Faithful | Hamiltonian path through ordered checkpoints; matches |
| 🔢 Mini Sudoku | ✅ Faithful | Standard 6×6 with 2×3 boxes |
| ☀️ Tango | ✅ Faithful | Suns/moons, =/× constraints, balance + no-three-in-a-row |
| 👑 Queens | ✅ Faithful | One per row/col/region, no diagonal touching |
| 🪜 Crossclimb | ✅ Fixed (was ❌) | Now full type-the-clues + reorder flow |
| 🎯 Pinpoint | ✅ Faithful | 5 clues, guess category, fewer = better |

## Per-game detail

### 🐍 Wend — faithful
LinkedIn: 5×5 grid, 7 fixed wall blocks, exactly four hidden words of length 3, 4,
5, 6 (18 letters filling 18 open tiles). Trace orthogonally, bending around walls;
every tile used once; unique solution. Assist tools: Hint / Undo / Reset.
**Ours matches** — same grid, wall count, word-length set, tiling constraint, and
the three assist tools. Letters are shown on tiles (as in LinkedIn); you trace to
group them into words.

### 🟦 Patches — faithful
A Shikaku-style partition: divide the grid into rectangles, one clue each, number =
area, plus shape badges. Ours matches, with a `?` (hidden-number) variant scaled by
difficulty that always preserves a unique solution.

### 🔗 Zip — faithful
LinkedIn: start on cell 1, move only horizontally/vertically, pass numbered cells in
order, fill **every** cell exactly once, never cross a wall, end on the highest
number. Hint erases back to the first wrong move and reveals the next correct step.
**Ours matches** — Hamiltonian path, ordered checkpoints, walls, and a prefix-repair
Hint. (LinkedIn sometimes adds dot "waypoints"; ours uses numbered checkpoints only,
which is within the standard rule set.)

### 🔢 Mini Sudoku — faithful
Standard 6×6 Sudoku with 2×3 boxes, unique solution, conflict highlighting. Matches.

### ☀️ Tango — faithful
LinkedIn: fill the 6×6 with 3 suns + 3 moons per row and column; `=` cells equal,
`×` cells opposite; no three of the same symbol consecutively. No guess limit,
timed. **Ours matches** all four rules exactly.

### 👑 Queens — faithful
LinkedIn: one queen per row, column, and coloured region; none touching, including
diagonally. No guess limit, timed. **Ours matches**, with adaptive board sizing
(5×5–8×8) by difficulty. (LinkedIn is typically a fixed size per day; ours varies
size as its difficulty mechanism — a deliberate, rules-compatible choice.)

### 🪜 Crossclimb — FIXED (was a simplification)
LinkedIn: seven rows; **solve a trivia clue on each rung by typing the word**, then
reorder the five middle rungs into a one-letter word ladder; the top and bottom
bookends unlock last. No guess limit, timed.

- **Previously (bug):** our version handed you all five middle words **pre-filled**
  and hid the clues — so only the reordering half existed. This was the "stack
  already filled" issue.
- **Now:** middle rungs **start empty**, each with its **own clue**; you click a
  rung, read its clue, and **type** the answer, then reorder into the ladder, then
  solve the unlocked top/bottom clues. This matches LinkedIn's real flow. The clue
  data already existed in `data/crossclimb.js`.

### 🎯 Pinpoint — faithful
LinkedIn: five clues in one category, revealed one at a time; guess with as few
reveals as possible; 1 clue = 5/5 … 5 clues = 1/5. Clues ordered hardest→easiest.
**Ours matches**, including the score tiers and close-answer acceptance.

## Cross-cutting notes

- **Difficulty curve** — LinkedIn ramps Monday→Friday (some games weekdays only).
  Ours uses a Mon=0…Sun=6 curve in daily mode across all seven procedural levels,
  which is a superset of LinkedIn's ramp.
- **No guess limits** — like LinkedIn, our logic games are timed with unlimited
  attempts; only Pinpoint is guess-scored.
- **Assist tools** — every game offers Hint (progressive), and grid games add Undo +
  Reset, mirroring LinkedIn's assist set.

## Sources

- [Play Zip on LinkedIn (official help)](https://www.linkedin.com/help/linkedin/answer/a7445030)
- [Wend — rules & background](https://wendgames.org/)
- [How to play Crossclimb (LinkedIn)](https://puzznest.com/linkedin-games/how-to-play/crossclimb)
- [LinkedIn Games guide — Pinpoint, Tango, Queens, Crossclimb](https://www.coolmathgames.com/blog/linkedin-games-guide)
- [Zip — rules & strategy](https://www.zipgameunlimited.com/how-to-play)
