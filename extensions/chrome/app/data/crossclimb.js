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
  },
  {
    ladder: ['HEAD', 'BEAD', 'BEAN', 'BEAM', 'TEAM'],
    top: 'HEAT', bottom: 'TERM',
    clues: {
      HEAT: 'Warmth, or a preliminary race',
      HEAD: 'It sits atop your neck',
      BEAD: 'A small ball on a necklace',
      BEAN: 'A coffee ___',
      BEAM: 'A ray of light or a wooden support',
      TEAM: 'A group working together',
      TERM: 'A semester, or a word’s definition'
    }
  },
  {
    ladder: ['GOAT', 'GOAD', 'ROAD', 'READ', 'BEAD'],
    top: 'COAT', bottom: 'BEAT',
    clues: {
      COAT: 'A warm outer garment',
      GOAT: 'A horned, bearded animal',
      GOAD: 'To prod into action',
      ROAD: 'Cars drive on it',
      READ: 'What you do with a book',
      BEAD: 'Threaded onto a string',
      BEAT: 'The pulse of music'
    }
  },
  {
    ladder: ['SLOT', 'SLIT', 'SPIT', 'SPIN', 'SHIN'],
    top: 'SLOW', bottom: 'CHIN',
    clues: {
      SLOW: 'Not fast',
      SLOT: 'A narrow opening for coins',
      SLIT: 'A long thin cut',
      SPIT: 'To eject from the mouth',
      SPIN: 'To rotate rapidly',
      SHIN: 'Front of the lower leg',
      CHIN: 'Below your mouth'
    }
  },
  {
    ladder: ['HARM', 'WARM', 'WORM', 'WORD', 'CORD'],
    top: 'HARD', bottom: 'CORE',
    clues: {
      HARD: 'Difficult, or not soft',
      HARM: 'To injure',
      WARM: 'Gently hot',
      WORM: 'A garden wriggler',
      WORD: 'A unit of speech',
      CORD: 'A thin rope or cable',
      CORE: 'The very center'
    }
  },
  {
    ladder: ['PANE', 'CANE', 'CARE', 'CORE', 'BORE'],
    top: 'PALE', bottom: 'BONE',
    clues: {
      PALE: 'Light in color',
      PANE: 'A sheet of window glass',
      CANE: 'A walking aid',
      CARE: 'To look after',
      CORE: 'Apple’s middle',
      BORE: 'To tire someone, or to drill',
      BONE: 'Skeleton part'
    }
  },
  {
    ladder: ['MAIN', 'MAID', 'MAIL', 'MALL', 'BALL'],
    top: 'RAIN', bottom: 'BELL',
    clues: {
      RAIN: 'Falling water from clouds',
      MAIN: 'The principal one',
      MAID: 'A household helper',
      MAIL: 'Letters and parcels',
      MALL: 'A shopping center',
      BALL: 'A round plaything',
      BELL: 'It chimes'
    }
  },
  {
    ladder: ['BEAR', 'BEAD', 'BEND', 'BAND', 'BANK'],
    top: 'DEAR', bottom: 'TANK',
    clues: {
      DEAR: 'Beloved, or expensive',
      BEAR: 'A large forest mammal',
      BEAD: 'Necklace piece',
      BEND: 'To curve',
      BAND: 'A musical group',
      BANK: 'Where you keep money',
      TANK: 'An armored vehicle'
    }
  },
  {
    ladder: ['FOOD', 'GOOD', 'GOLD', 'BOLD', 'BOLT'],
    top: 'FOOT', bottom: 'BELT',
    clues: {
      FOOT: 'You stand on it',
      FOOD: 'What you eat',
      GOOD: 'The opposite of bad',
      GOLD: 'A precious metal',
      BOLD: 'Daring',
      BOLT: 'A metal fastener, or to dash off',
      BELT: 'Worn around the waist'
    }
  },
  {
    ladder: ['STAY', 'SLAY', 'PLAY', 'PRAY', 'PRAM'],
    top: 'STAR', bottom: 'PRIM',
    clues: {
      STAR: 'A twinkling point in the night sky',
      STAY: 'To remain',
      SLAY: 'To defeat utterly',
      PLAY: 'To have fun, or a stage drama',
      PRAY: 'To address a deity',
      PRAM: 'A baby carriage (British)',
      PRIM: 'Prim and proper'
    }
  },
  {
    ladder: ['LOOT', 'LOST', 'LIST', 'LISP', 'LIMP'],
    top: 'LOOK', bottom: 'LAMP',
    clues: {
      LOOK: 'To use your eyes',
      LOOT: 'Stolen treasure',
      LOST: 'Unable to find the way',
      LIST: 'Items written in order',
      LISP: 'A speech quirk with S sounds',
      LIMP: 'To walk unevenly',
      LAMP: 'A light on your desk'
    }
  },
  {
    ladder: ['BAND', 'BOND', 'FOND', 'FIND', 'FINE'],
    top: 'SAND', bottom: 'WINE',
    clues: {
      SAND: 'It covers a beach',
      BAND: 'A group of musicians',
      BOND: 'A close connection',
      FOND: 'Having affection for',
      FIND: 'To discover',
      FINE: 'Okay — or a penalty fee',
      WINE: 'A drink from grapes'
    }
  },
  {
    ladder: ['CHAP', 'CHIP', 'CHIN', 'SHIN', 'SHIP'],
    top: 'CHAT', bottom: 'SHOP',
    clues: {
      CHAT: 'A casual conversation',
      CHAP: 'A fellow (British)',
      CHIP: 'A small fragment, or a fry',
      CHIN: 'Below the mouth',
      SHIN: 'Lower leg front',
      SHIP: 'A large boat',
      SHOP: 'A place to buy things'
    }
  },
  {
    ladder: ['CAME', 'CAMP', 'LAMP', 'LIMP', 'LISP'],
    top: 'GAME', bottom: 'LIST',
    clues: {
      GAME: 'Something you play',
      CAME: 'Arrived (past tense)',
      CAMP: 'Tents in the outdoors',
      LAMP: 'A light source',
      LIMP: 'An uneven walk',
      LISP: 'S-sound speech pattern',
      LIST: 'A written sequence'
    }
  },
  {
    ladder: ['BOOT', 'BOAT', 'COAT', 'COST', 'CAST'],
    top: 'BOOK', bottom: 'CART',
    clues: {
      BOOK: 'You read it',
      BOOT: 'A sturdy shoe',
      BOAT: 'It floats on water',
      COAT: 'A warm jacket',
      COST: 'The price of something',
      CAST: 'The actors in a play',
      CART: 'You push it around a store'
    }
  },
  {
    ladder: ['DECK', 'DESK', 'DISK', 'DISH', 'FISH'],
    top: 'DUCK', bottom: 'WISH',
    clues: {
      DUCK: 'A quacking bird',
      DECK: 'A ship’s floor, or a set of cards',
      DESK: 'You work at it',
      DISK: 'A round flat object',
      DISH: 'A plate of food',
      FISH: 'It swims',
      WISH: 'A hopeful desire'
    }
  },
  {
    ladder: ['CAVE', 'CAKE', 'LAKE', 'LACE', 'FACE'],
    top: 'WAVE', bottom: 'FADE',
    clues: {
      WAVE: 'A ripple on the ocean',
      CAVE: 'A hollow in a hillside',
      CAKE: 'A sweet baked treat',
      LAKE: 'A body of fresh water',
      LACE: 'Delicate fabric, or a shoe tie',
      FACE: 'The front of your head',
      FADE: 'To gradually vanish'
    }
  },
  {
    ladder: ['MOOD', 'GOOD', 'GOLD', 'COLD', 'COLT'],
    top: 'MOON', bottom: 'BOLT',
    clues: {
      MOON: 'It orbits the Earth',
      MOOD: 'Your emotional state',
      GOOD: 'Not bad',
      GOLD: 'Shiny precious metal',
      COLD: 'Chilly',
      COLT: 'A young male horse',
      BOLT: 'A fastener, or lightning'
    }
  },
  {
    ladder: ['RACE', 'RACK', 'ROCK', 'LOCK', 'LICK'],
    top: 'RICE', bottom: 'KICK',
    clues: {
      RICE: 'A grain served with curry',
      RACE: 'A speed contest',
      RACK: 'A frame for hanging things',
      ROCK: 'A stone, or a music genre',
      LOCK: 'A key opens it',
      LICK: 'What a dog does with its tongue',
      KICK: 'To strike with your foot'
    }
  },
  {
    ladder: ['WARD', 'WORD', 'CORD', 'CORE', 'BORE'],
    top: 'WARM', bottom: 'BONE',
    clues: {
      WARM: 'Gently hot',
      WARD: 'A hospital section',
      WORD: 'A unit of language',
      CORD: 'A length of cable',
      CORE: 'The centre of an apple',
      BORE: 'To drill — or to dull',
      BONE: 'Part of the skeleton'
    }
  },
  {
    ladder: ['COOL', 'COAL', 'COAT', 'GOAT', 'GOAD'],
    top: 'COOK', bottom: 'ROAD',
    clues: {
      COOK: 'To prepare food with heat',
      COOL: 'Mildly cold — or stylish',
      COAL: 'Black fuel from a mine',
      COAT: 'A warm outer garment',
      GOAT: 'A horned farm animal',
      GOAD: 'To prod into action',
      ROAD: 'Cars travel on it'
    }
  },
  {
    ladder: ['SILK', 'SILT', 'SALT', 'MALT', 'MELT'],
    top: 'SICK', bottom: 'BELT',
    clues: {
      SICK: 'Unwell',
      SILK: 'Smooth fabric from silkworms',
      SILT: 'Fine river sediment',
      SALT: 'Seasoning from the sea',
      MALT: 'Grain used in brewing',
      MELT: 'What ice does when warm',
      BELT: 'Worn around the waist'
    }
  },
  {
    ladder: ['DINE', 'WINE', 'VINE', 'VANE', 'CANE'],
    top: 'DIME', bottom: 'CAKE',
    clues: {
      DIME: 'A ten-cent coin',
      DINE: 'To eat dinner',
      WINE: 'A drink from grapes',
      VINE: 'A climbing plant',
      VANE: 'A weather ___ shows wind direction',
      CANE: 'A walking stick',
      CAKE: 'A birthday treat'
    }
  },
  {
    ladder: ['BAND', 'BEND', 'BEAD', 'READ', 'ROAD'],
    top: 'HAND', bottom: 'TOAD',
    clues: {
      HAND: 'At the end of your arm',
      BAND: 'A group of musicians',
      BEND: 'To curve',
      BEAD: 'A small ball on a string',
      READ: 'What you do with a book',
      ROAD: 'A route for vehicles',
      TOAD: 'A warty amphibian'
    }
  },
  {
    ladder: ['TALL', 'TELL', 'BELL', 'BALL', 'BALD'],
    top: 'FALL', bottom: 'BOLD',
    clues: {
      FALL: 'To drop — or autumn',
      TALL: 'Of great height',
      TELL: 'To inform',
      BELL: 'It rings',
      BALL: 'A round plaything',
      BALD: 'Without hair',
      BOLD: 'Daring'
    }
  },
  {
    ladder: ['PACK', 'PACE', 'RACE', 'RICE', 'RIDE'],
    top: 'PICK', bottom: 'RIPE',
    clues: {
      PICK: 'To choose',
      PACK: 'To fill a suitcase',
      PACE: 'Speed of movement',
      RACE: 'A speed contest',
      RICE: 'A staple grain',
      RIDE: 'To travel on a bike or horse',
      RIPE: 'Ready to eat'
    }
  },
  {
    ladder: ['BEAR', 'BEAD', 'BEND', 'BAND', 'BALD'],
    top: 'NEAR', bottom: 'BALL',
    clues: {
      NEAR: 'Close by',
      BEAR: 'A large forest mammal',
      BEAD: 'Necklace piece',
      BEND: 'To curve',
      BAND: 'A musical group',
      BALD: 'Hairless',
      BALL: 'A round toy'
    }
  },
  {
    ladder: ['SAND', 'BAND', 'BIND', 'FIND', 'FINE'],
    top: 'SEND', bottom: 'WINE',
    clues: {
      SEND: 'To dispatch',
      SAND: 'It covers a beach',
      BAND: 'A ring, or a group',
      BIND: 'To tie together',
      FIND: 'To discover',
      FINE: 'Okay — or a penalty',
      WINE: 'A grape drink'
    }
  },
  {
    ladder: ['MAST', 'MASK', 'TASK', 'TUSK', 'DUSK'],
    top: 'MOST', bottom: 'DUST',
    clues: {
      MOST: 'The greatest amount',
      MAST: 'A ship’s vertical pole',
      MASK: 'It covers the face',
      TASK: 'A job to be done',
      TUSK: 'An elephant’s long tooth',
      DUSK: 'Twilight',
      DUST: 'Fine dry particles'
    }
  }
];
