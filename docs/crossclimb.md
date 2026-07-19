# 🪜 Crossclimb

A word-ladder puzzle. Reorder scrambled rungs so each word differs from its
neighbour by one letter, then solve the two bonus words that cap the ladder.

- **Page:** `games/crossclimb.html`
- **Logic:** `games/js/crossclimb.js`
- **Puzzle bank:** `data/crossclimb.js` (`window.CROSSCLIMB`, **36 puzzles**)

## Objective

Arrange the five middle rungs into a valid ladder (each word one letter off its
neighbour), then fill the dashed top and bottom rows with the bonus words from their
clues to complete a 7-word chain.

## Rules

- The **five middle rungs** are scrambled. Reorder them so each word differs from
  its neighbour by **exactly one letter**.
- Once the ladder is ordered, the **top** and **bottom** dashed rows unlock — type
  the bonus words from their clues.
- Each bonus word is **one letter different** from the rung it touches. Solve both
  to finish.

## Controls

- **Reorder rungs:** drag a rung up or down (mouse), or click two rungs to swap them
  (touch-friendly).
- **Bonus words:** click the dashed top/bottom row and type the answer to its clue.

## Hints

**Hint** is progressive:

1. While the middle ladder is out of order, each Hint puts **one more rung** into
   its correct place (choosing the ladder orientation you're already closer to, so
   it doesn't fight your progress).
2. Once the ladder is ordered, each Hint reveals **one more letter** of the top
   bonus word, then the bottom one.

Repeated hints solve the whole puzzle.

## Content source

Hand-authored bank in `data/crossclimb.js`. Each entry provides:

- `ladder` — the middle rungs in correct top→bottom order (each consecutive pair one
  letter apart),
- `top` / `bottom` — the two bonus words capping the ladder (each one letter off the
  adjacent rung),
- `clues` — a clue for every row, keyed by the word.

Puzzles are selected by day/seed; a curated bank keeps every ladder a valid
one-letter chain with sensible clues.

## Win condition

The middle rungs are in a valid one-letter-step order **and** both bonus words match
their answers → `Game.win('You climbed the ladder! 🪜')`.

## Difficulty

Driven by which bank puzzle the day/seed selects rather than a numeric knob. See the
[shared difficulty notes](./README.md#shared-mechanics-all-games).
