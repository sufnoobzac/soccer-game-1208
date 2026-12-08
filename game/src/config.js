/** Canvas and pitch layout (pixels). */
export const WIDTH = 1280;
export const HEIGHT = 720;

export const PITCH = {
  x: 90,
  y: 130,
  w: 1100,
  h: 460,
  line: 4,
};

export const GOAL = {
  depth: 28,
  mouth: 168,
  lineLeft: 90,
  lineRight: 1190,
};

export const TEAM = {
  DUSK: 0,
  EMBER: 1,
};

export const TEAMS = [
  {
    id: 0,
    name: 'Dusk Harbor FC',
    short: 'Dusk',
    primary: '#1ec8b0',
    secondary: '#0e5c66',
    accent: '#7ff0e3',
  },
  {
    id: 1,
    name: 'Ember Valley',
    short: 'Ember',
    primary: '#ff6b5a',
    secondary: '#8c2f36',
    accent: '#ffb199',
  },
];

export const FORMATION = [
  { role: 'gk', ax: 0.06, ay: 0.5 },
  { role: 'def', ax: 0.22, ay: 0.28 },
  { role: 'def', ax: 0.22, ay: 0.72 },
  { role: 'mid', ax: 0.38, ay: 0.5 },
  { role: 'fwd', ax: 0.52, ay: 0.5 },
];

export const DIFFICULTY = {
  easy: { reaction: 0.72, pass: 0.78, speed: 0.95, label: 'Easy' },
  normal: { reaction: 1, pass: 1, speed: 1, label: 'Normal' },
  hard: { reaction: 1.28, pass: 1.12, speed: 1.05, label: 'Hard' },
};

export const MATCH_MINUTES = [1, 2, 3];

/** Visual scale for sprites (thumbnails); collision uses radius below. */
export const SPRITE_SCALE = 1.52;

export const PLAYER = {
  radius: 17,
  maxSpeed: 210,
  accel: 680,
  friction: 0.86,
  slideBoost: 340,
  slideDuration: 0.35,
  tackleReach: 26,
};

export const BALL = {
  radius: 11,
  friction: 0.985,
  maxSpeed: 520,
  passSpeed: 300,
  shotSpeed: 460,
  carryDamp: 0.92,
};

export const CHARGE = {
  minTap: 0.18,
  maxHold: 0.85,
  shotThreshold: 0.32,
};

export const GAME_TITLE = 'Harbor Flare Five';
export const GAME_TAGLINE = 'Dusk stadium five-a-side';
export const AD_BRANDS = ['Nebula Boots', 'Tide Energy', 'Volt Rail', 'Mist Cola', 'Glint Sat', 'Harbor Air'];

export const SHIRT_NUMBERS = [1, 4, 5, 8, 9];
export const PLAYER_NAMES = {
  0: ['Rowan Vale', 'Mika Holt', 'Jules Park', 'Eden Shaw', 'Kai Moore'],
  1: ['Paz Ort', 'Rio Kest', 'Nova Han', 'Iris Long', 'Cleo Venn'],
};

export const KICKOFF_PAUSE = 0.9;
export const GOAL_CELEB_TIME = 2.6;
export const FIXED_DT = 1 / 60;
export const MAX_FRAME = 0.25;