# 🎯 Pinpoint

A category-guessing game. Clues are revealed one at a time — name the hidden
category that connects them, using as few clues as possible.

- **Page:** `games/pinpoint.html`
- **Logic:** `games/js/pinpoint.js`
- **Puzzle bank:** `data/pinpoint.js` (`window.PINPOINT`, **43 puzzles**)

## Objective

Identify the single category that links all five clues. You start with one clue and
earn a better result the fewer you need to reveal.

## Rules

- All the clues belong to **one hidden category** — work out what connects them.
- You start with **one clue**. Every **wrong guess** reveals another, up to five.
- The **fewer clues** you need, the better your result.
- Type your guess and press **Enter**. Close answers are accepted (e.g. "blue" for
  "Shades of Blue") via each puzzle's `accept` list.

## Controls

- Type into the guess box and press **Enter** (or click the guess button).
- A datalist offers all category names as loose suggestions.

## Scoring

Your result reflects how many clues you used when you guessed correctly:

| Clues used | Result |
|-----------|--------|
| 1 | Flawless — one clue! 🏆 |
| 2 | Two clues — brilliant! |
| 3 | Three clues — solid. |
| 4 | Four clues — got there! |
| 5 | All five — phew! |

## Hints

**Hint** first reveals another clue (up to five). Once **all five** clues are shown,
each further Hint **spells out one more letter** of the answer in the input box, and
fills/submits it on the last letter — so hint-driven play reaches a win like every
other game.

## Content source

Hand-authored bank in `data/pinpoint.js`. Each entry provides:

- `clues` — five items ordered from **most cryptic** (revealed first) to **most
  obvious**,
- `answer` — the canonical category name,
- `accept` — lowercased substrings/alternatives that count as correct.

## Win condition

A guess matches the answer (exact, or an accepted alternative/substring ≥ 4 chars) →
`Game.win(score + '  (' + used + '/5 clues)')`.

## Difficulty

Driven by which bank puzzle the day/seed selects, and by how cryptic the early clues
are. See the [shared difficulty notes](./README.md#shared-mechanics-all-games).
