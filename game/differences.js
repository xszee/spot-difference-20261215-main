// differences.js — level data for Lantern Market.
// Each difference is a spot in the 600x460 scene picture. The painter
// (scene-paint.js) draws the left picture normally and, on the right
// picture, changes exactly the spots listed for the current level:
// something vanishes, changes colour, moves, or loses a detail.
// Coordinates are scene-local, so a click on either panel can be tested
// against the same list.

export const SCENE_W = 600;
export const SCENE_H = 460;

// The full catalogue of fair-but-not-obvious changes the market can hide.
// r is the generous click radius around the changed detail.
export const CATALOGUE = {
  moon:      { x: 512, y: 58,  r: 34, label: 'the moon lost its crescent shadow' },
  star:      { x: 96,  y: 52,  r: 24, label: 'a bright star went out' },
  bird:      { x: 238, y: 66,  r: 26, label: 'one bird flew away' },
  kite:      { x: 356, y: 84,  r: 30, label: 'the kite changed colour' },
  lanternA:  { x: 128, y: 150, r: 28, label: 'a red lantern turned teal' },
  lanternB:  { x: 452, y: 138, r: 28, label: 'a hanging lantern is missing' },
  flag:      { x: 300, y: 118, r: 26, label: 'the middle bunting flag changed' },
  sign:      { x: 176, y: 226, r: 38, label: 'the tea sign now says soup' },
  window:    { x: 492, y: 206, r: 30, label: 'a lit window went dark' },
  awning:    { x: 404, y: 196, r: 40, label: 'the awning stripes changed colour' },
  cat:       { x: 84,  y: 356, r: 34, label: 'the cat lost its striped tail tip' },
  jars:      { x: 252, y: 330, r: 34, label: 'the middle jar changed colour' },
  fruit:     { x: 150, y: 318, r: 34, label: 'an apple vanished from the crate' },
  bowls:     { x: 420, y: 326, r: 32, label: 'one bowl is missing from the stack' },
  flowers:   { x: 536, y: 340, r: 32, label: 'the flower pot changed colour' },
  boat:      { x: 330, y: 404, r: 42, label: 'the boat sail changed colour' },
  fish:      { x: 140, y: 424, r: 30, label: 'a fish jumped the other way' },
  smoke:     { x: 54,  y: 120, r: 30, label: 'the chimney smoke stopped' },
  clock:     { x: 300, y: 178, r: 28, label: 'the clock hands moved' },
  balloon:   { x: 560, y: 262, r: 28, label: 'a balloon drifted away' },
};

// Three scenes over one market, recoloured and re-dressed, with more
// (and subtler) differences each time and a clock that keeps pressure on.
export const LEVELS = [
  {
    name: 'Scene 1 · Lantern Market',
    time: 150,
    hints: 3,
    palette: {
      skyTop: '#1b2450', skyBottom: '#5a3a6e', hill: '#2c2a55',
      ground: '#3d2c4a', river: '#274b73', accent: '#ffb347',
    },
    signWord: 'TEA',
    diffs: ['moon', 'lanternA', 'sign', 'cat', 'fruit', 'boat', 'flag'],
  },
  {
    name: 'Scene 2 · River Festival',
    time: 180,
    hints: 3,
    palette: {
      skyTop: '#0d2b45', skyBottom: '#14532d', hill: '#123a3a',
      ground: '#23403a', river: '#0e5a6d', accent: '#7ef0c9',
    },
    signWord: 'FISH',
    diffs: ['star', 'bird', 'lanternB', 'window', 'jars', 'bowls',
            'fish', 'smoke', 'kite', 'flowers'],
  },
  {
    name: 'Scene 3 · Rooftop Fair',
    time: 210,
    hints: 2,
    palette: {
      skyTop: '#2a1450', skyBottom: '#8a3a5e', hill: '#3a2050',
      ground: '#46284a', river: '#3a3a7d', accent: '#ff8ab0',
    },
    signWord: 'CAKE',
    diffs: ['moon', 'star', 'bird', 'lanternA', 'lanternB', 'awning',
            'clock', 'cat', 'jars', 'fruit', 'balloon', 'boat', 'fish'],
  },
];

export function levelDiffs(levelIndex) {
  return LEVELS[levelIndex].diffs.map((id) => ({ id, ...CATALOGUE[id] }));
}
