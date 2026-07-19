/* Pinpoint puzzles. Reveal clues one at a time; guess the category.
   - clues: five items, ordered from most cryptic (revealed first) to most obvious.
   - answer: the canonical category name.
   - accept: lowercased substrings/alternatives that count as a correct guess. */
window.PINPOINT = [
  { answer: 'Planets', accept: ['planet', 'planets', 'solar system'],
    clues: ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'] },
  { answer: 'Shades of Blue', accept: ['blue', 'shades of blue', 'blues'],
    clues: ['Navy', 'Teal', 'Azure', 'Cobalt', 'Sky'] },
  { answer: 'Card Games', accept: ['card game', 'card games', 'cards'],
    clues: ['Bridge', 'Poker', 'Rummy', 'Solitaire', 'Blackjack'] },
  { answer: 'Types of Pasta', accept: ['pasta', 'types of pasta', 'noodle', 'noodles'],
    clues: ['Penne', 'Fusilli', 'Rigatoni', 'Linguine', 'Spaghetti'] },
  { answer: 'Chess Pieces', accept: ['chess', 'chess piece', 'chess pieces'],
    clues: ['Rook', 'Bishop', 'Knight', 'Queen', 'Pawn'] },
  { answer: 'Coffee Drinks', accept: ['coffee', 'coffee drink', 'coffee drinks', 'espresso drinks'],
    clues: ['Macchiato', 'Cortado', 'Latte', 'Cappuccino', 'Espresso'] },
  { answer: 'Greek Letters', accept: ['greek', 'greek letter', 'greek letters', 'greek alphabet'],
    clues: ['Sigma', 'Omega', 'Delta', 'Beta', 'Alpha'] },
  { answer: 'Tennis Grand Slams', accept: ['grand slam', 'tennis', 'grand slams', 'tennis tournaments', 'slams'],
    clues: ['Roland Garros', 'Flushing Meadows', 'Wimbledon', 'Australian Open', 'US Open'] },
  { answer: 'Zodiac Signs', accept: ['zodiac', 'zodiac sign', 'zodiac signs', 'star sign', 'star signs', 'horoscope'],
    clues: ['Scorpio', 'Libra', 'Gemini', 'Taurus', 'Leo'] },
  { answer: 'Programming Languages', accept: ['programming', 'programming language', 'programming languages', 'coding languages', 'languages'],
    clues: ['Rust', 'Kotlin', 'Ruby', 'Java', 'Python'] },
  { answer: 'Board Games', accept: ['board game', 'board games'],
    clues: ['Catan', 'Risk', 'Clue', 'Scrabble', 'Monopoly'] },
  { answer: 'Citrus Fruits', accept: ['citrus', 'citrus fruit', 'citrus fruits', 'fruit', 'fruits'],
    clues: ['Kumquat', 'Pomelo', 'Lime', 'Lemon', 'Orange'] }
];
