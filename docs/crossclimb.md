# 🪜 Crossclimb

A word-ladder puzzle. **Solve a clue on each rung by typing its word**, then
reorder the rungs so each word is one letter off its neighbour, and finish the two
bonus words that cap the ladder.

- **Page:** `games/crossclimb.html`
- **Logic:** `games/js/crossclimb.js`
- **Puzzle bank:** `data/crossclimb.js` (`window.CROSSCLIMB`, **36 puzzles**)

## Objective

Complete a 7-word ladder: solve the five middle rungs from their clues, arrange
them so each word changes exactly one letter from the next, then solve the top and
bottom bookend words that unlock afterwards.

## Rules (matches LinkedIn)

- Seven rungs form a word ladder where each word changes **one letter** from the
  next.
- The **five middle rungs start empty**, each with its **own clue**. Click a rung,
  read its clue, and **type** the answer.
- Reorder the rungs (drag by the handle, or tap two handles to swap) until the five
  solved words form a valid **one-letter ladder**.
- Once the ladder is ordered, the dashed **top and bottom** rungs **unlock** — click
  each and solve its clue.
- Each bonus word is one letter different from the rung it touches. Solve both to
  finish.

## Controls

- **Type a word:** click a middle rung to select it (its clue shows above the
  board), then type letters; **Backspace** deletes.
- **Reorder rungs:** drag a rung by its **⠿ handle** (mouse), or **tap two handles**
  to swap them (touch-friendly).
- **Bonus words:** after the ladder is ordered, click the dashed top/bottom row and
  type the answer to its clue.

## Hints

**Hint** is progressive and mirrors the solving order:

1. If a middle word is unsolved, it **types one correct letter** into the first
   unsolved rung.
2. Once all five are solved, each Hint **moves one rung** into its correct ladder
   position (choosing the orientation you're closer to).
3. Once the ladder is ordered, each Hint **fills one letter** of the top bonus word,
   then the bottom one.

Repeated hints solve the whole puzzle.

## Content source

Hand-authored bank in `data/crossclimb.js`. Each entry provides:

- `ladder` — the five middle rungs in correct top→bottom order (each consecutive
  pair one letter apart),
- `top` / `bottom` — the two bonus words capping the ladder (each one letter off the
  adjacent rung),
- `clues` — a clue for **every** word (all seven rows), keyed by the word.

Puzzles are selected by day/seed. On load the middle rungs are shuffled (and rotated
if they happen to land in order) so play always starts scrambled and empty.

## Win condition

All five middle words are typed correctly **and** ordered into a valid one-letter
ladder, **and** both bonus words match their answers →
`Game.win('You climbed the ladder! 🪜')`.

## Difficulty

Driven by which bank puzzle the day/seed selects rather than a numeric knob. See the
[shared difficulty notes](./README.md#shared-mechanics-all-games).
