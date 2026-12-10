// Shared constants: view size, world size and balance numbers.
const W = 540;
const H = 960;
const WORLD = 2400;
const WIN_TIME = 5 * 60 * 1000; // survive five minutes to see the dawn
const FONT = '"Trebuchet MS", "Arial Black", Arial, sans-serif';

const PLAYER_START = {
  speed: 170,
  maxHp: 100,
  damage: 10,
  fireDelay: 560,
  projectiles: 1,
  range: 430,
  pierce: 0,
  magnet: 90,
  regen: 0,
};

// enemy archetypes: hp, speed, contact damage, xp dropped, body radius
const ENEMY_TYPES = {
  shade: { hp: 12, speed: 72, damage: 10, xp: 1, r: 13 },
  wisp: { hp: 8, speed: 46, damage: 12, xp: 2, r: 10 },
  brute: { hp: 70, speed: 42, damage: 22, xp: 6, r: 24 },
};
