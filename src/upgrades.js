// Upgrades offered on level up. Each run picks three at random from the ones not yet maxed.
const UPGRADES = [
  { id: 'dmg', name: 'Brighter Flame', desc: '+25% damage', apply: (s) => { s.damage *= 1.25; } },
  { id: 'rate', name: 'Quick Wick', desc: 'Fire 18% faster', apply: (s) => { s.fireDelay *= 0.82; } },
  { id: 'multi', name: 'Twin Sparks', desc: '+1 spark per shot', max: 5, apply: (s) => { s.projectiles += 1; } },
  { id: 'pierce', name: 'Piercing Light', desc: 'Sparks pass through +1 enemy', max: 4, apply: (s) => { s.pierce += 1; } },
  { id: 'speed', name: 'Light Boots', desc: '+12% move speed', max: 5, apply: (s) => { s.speed *= 1.12; } },
  { id: 'hp', name: 'Warm Heart', desc: '+20 max HP and heal 20', apply: (s) => { s.maxHp += 20; s.hp = Math.min(s.maxHp, s.hp + 20); } },
  { id: 'magnet', name: 'Ember Pull', desc: 'Collect gems from further away', max: 4, apply: (s) => { s.magnet *= 1.4; } },
  { id: 'regen', name: 'Slow Burn', desc: 'Regenerate 1 HP every 2 seconds', max: 4, apply: (s) => { s.regen += 0.5; } },
];

function rollUpgrades(taken, count = 3) {
  const pool = UPGRADES.filter((u) => !u.max || (taken[u.id] || 0) < u.max);
  Phaser.Utils.Array.Shuffle(pool);
  return pool.slice(0, count);
}
