// The three scenes of Lantern Row and every difference hidden in them.
// Coordinates live in one picture's own space: 584 wide, 500 tall, origin top-left.
// Each painter (scene-market.js, scene-greenhouse.js, scene-station.js) draws the
// left picture with alt=false and the right twin with alt=true, branching at
// exactly the spots listed here, so a marker ring always lands on the change.

export const PANEL_W = 584;
export const PANEL_H = 500;

export const LEVELS = [
  {
    id: 'market',
    name: 'Lantern Row',
    subtitle: 'the night market at full glow',
    parSeconds: 150,
    hints: 3,
    differences: [
      { id: 'big-lantern', x: 104, y: 122, r: 54, label: 'The big lantern changed colour' },
      { id: 'moon', x: 504, y: 60, r: 36, label: 'The moon filled in' },
      { id: 'sign', x: 208, y: 266, r: 36, label: 'The hanging sign shows a different emblem' },
      { id: 'roof-cat', x: 440, y: 192, r: 34, label: 'The cat left the awning' },
      { id: 'vendor-hat', x: 148, y: 322, r: 32, label: "The vendor's hat changed colour" },
      { id: 'bowls', x: 88, y: 382, r: 32, label: 'A bowl vanished from the stack' },
      { id: 'ground-lantern', x: 514, y: 432, r: 34, label: 'The ground lantern went out' },
    ],
  },
  {
    id: 'greenhouse',
    name: 'The Glasshouse',
    subtitle: 'morning among the ferns',
    parSeconds: 150,
    hints: 3,
    differences: [
      { id: 'sun-cloud', x: 96, y: 74, r: 40, label: 'A cloud swallowed the sun' },
      { id: 'hanging-fern', x: 292, y: 118, r: 38, label: 'A hanging fern is missing' },
      { id: 'butterfly', x: 424, y: 182, r: 34, label: 'The butterfly changed colour' },
      { id: 'sunflower', x: 148, y: 326, r: 38, label: 'The tall bloom turned pink' },
      { id: 'mushrooms', x: 366, y: 404, r: 34, label: 'A mushroom is gone' },
      { id: 'frog', x: 246, y: 440, r: 34, label: 'The frog hopped away' },
      { id: 'watering-can', x: 472, y: 426, r: 36, label: 'The watering can walked off' },
    ],
  },
  {
    id: 'station',
    name: 'Willow Creek Station',
    subtitle: 'the last train, at dusk',
    parSeconds: 180,
    hints: 3,
    differences: [
      { id: 'clock', x: 126, y: 108, r: 38, label: 'The station clock tells another time' },
      { id: 'poster', x: 66, y: 302, r: 36, label: 'The poster changed its picture' },
      { id: 'signal', x: 320, y: 236, r: 34, label: 'The signal flipped to red' },
      { id: 'passenger', x: 432, y: 264, r: 34, label: 'A passenger left the window' },
      { id: 'platform-lamp', x: 540, y: 208, r: 36, label: 'The platform lamp went dark' },
      { id: 'suitcase', x: 210, y: 397, r: 36, label: 'The top suitcase changed colour' },
      { id: 'dog', x: 140, y: 452, r: 34, label: 'The station dog wandered off' },
      { id: 'pigeon', x: 484, y: 452, r: 34, label: 'One pigeon flew away' },
    ],
  },
];
