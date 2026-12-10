// The wave director: decides what spawns and how often as the night goes on.
class Director {
  constructor(scene) {
    this.scene = scene;
    this.nextSpawn = 0;
    this.nextSwarm = 60000;
  }

  update(time, elapsed) {
    const sec = elapsed / 1000;
    if (time >= this.nextSpawn) {
      const interval = Math.max(260, 1050 - sec * 5);
      this.nextSpawn = time + interval;
      const count = 1 + Math.floor(sec / 75);
      for (let i = 0; i < count; i++) this.scene.spawnEnemy(this.pick(sec));
    }
    // every minute a ring of shades closes in from all sides
    if (elapsed >= this.nextSwarm) {
      this.nextSwarm += 60000;
      const n = 14 + Math.floor(sec / 30) * 2;
      for (let i = 0; i < n; i++) this.scene.spawnEnemy('shade', (i / n) * Math.PI * 2);
      this.scene.flashMessage('THE DARK CLOSES IN');
    }
  }

  pick(sec) {
    const r = Math.random();
    if (sec > 90 && r < 0.1 + sec / 3000) return 'brute';
    if (sec > 35 && r < 0.35) return 'wisp';
    return 'shade';
  }
}
