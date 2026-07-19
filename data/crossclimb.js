/* Crossclimb puzzles.
   Each puzzle: an ordered "ladder" of same-length words where each consecutive
   pair differs by exactly one letter. The player must order the middle rungs and
   then solve the top & bottom bonus words (one letter off the current ends).
   - ladder: the middle rungs, in correct order (top→bottom)
   - top / bottom: the two bonus words that cap the ladder (each one letter off the adjacent rung)
   - clues: a clue for every row, keyed by the word */
window.CROSSCLIMB = [
  {
    ladder: ['CARD', 'CORD', 'CORE', 'BORE', 'BONE'],
    top: 'WARD', bottom: 'BODE',
    clues: {
      WARD: 'A hospital section',
      CARD: 'You might play this in poker',
      CORD: 'A length of rope or cable',
      CORE: 'The center of an apple',
      BORE: 'To drill a hole — or to dull with tedium',
      BONE: 'Part of a skeleton',
      BODE: 'To be an omen of (___ well)'
    }
  },
  {
    ladder: ['COLD', 'CORD', 'WORD', 'WORM', 'WARM'],
    top: 'GOLD', bottom: 'WARY',
    clues: {
      GOLD: 'A precious yellow metal',
      COLD: 'The opposite of hot',
      CORD: 'Electrical ___',
      WORD: 'A single unit of language',
      WORM: 'It wriggles in the soil',
      WARM: 'Pleasantly hot',
      WARY: 'Cautious and watchful'
    }
  },
  {
    ladder: ['SEAT', 'SEAL', 'MEAL', 'MEAT', 'MOAT'],
    top: 'BEAT', bottom: 'GOAT',
    clues: {
      BEAT: 'The rhythm of a song',
      SEAT: 'Somewhere to sit',
      SEAL: 'An arctic marine mammal',
      MEAL: 'Breakfast, lunch or dinner',
      MEAT: 'Steak or chicken, for example',
      MOAT: 'Water ring around a castle',
      GOAT: 'A bearded, horned farm animal'
    }
  },
  {
    ladder: ['LANE', 'LINE', 'LIME', 'TIME', 'TILE'],
    top: 'CANE', bottom: 'TALE',
    clues: {
      CANE: 'A walking stick',
      LANE: 'A narrow road',
      LINE: 'A straight mark',
      LIME: 'A small green citrus fruit',
      TIME: 'What a clock measures',
      TILE: 'A flat square on a floor',
      TALE: 'A story'
    }
  },
  {
    ladder: ['PARK', 'PART', 'PORT', 'SORT', 'SOOT'],
    top: 'DARK', bottom: 'SHOT',
    clues: {
      DARK: 'Without light',
      PARK: 'Green public space',
      PART: 'A piece of a whole',
      PORT: 'A harbor town',
      SORT: 'To arrange in order',
      SOOT: 'Black powder from a fire',
      SHOT: 'A single attempt or a photo'
    }
  },
  {
    ladder: ['FIND', 'FINE', 'WINE', 'WANE', 'CANE'],
    top: 'MIND', bottom: 'CAKE',
    clues: {
      MIND: 'The seat of thought',
      FIND: 'To locate something',
      FINE: 'Perfectly okay — or a penalty',
      WINE: 'Fermented grape drink',
      WANE: 'To gradually decrease',
      CANE: 'Sugar ___',
      CAKE: 'A birthday dessert'
    }
  },
  {
    ladder: ['BALL', 'BELL', 'BELT', 'MELT', 'MEAT'],
    top: 'TALL', bottom: 'MEAL',
    clues: {
      TALL: 'Of great height',
      BALL: 'A round toy you throw',
      BELL: 'It rings',
      BELT: 'It holds up your trousers',
      MELT: 'What ice does in the sun',
      MEAT: 'Butcher’s product',
      MEAL: 'A sitting of food'
    }
  }
];
