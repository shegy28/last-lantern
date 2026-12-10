// The night itself: movement, the lantern's sparks, enemies, gems and level ups.
class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  create() {
    makeTextures(this);
    this.physics.world.setBounds(0, 0, WORLD, WORLD);
    this.cameras.main.setBounds(0, 0, WORLD, WORLD);
    this.add.tileSprite(WORLD / 2, WORLD / 2, WORLD, WORLD, 'ground');

    this.stats = { ...PLAYER_START, hp: PLAYER_START.maxHp };
    this.elapsed = 0;
    this.ended = false;
    this.blockJoystick = false;

    this.player = this.physics.add.image(WORLD / 2, WORLD / 2, 'player').setDepth(10).setScale(1.2);
    this.player.setCollideWorldBounds(true);
    this.player.body.setCircle(15, 9, 9);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.controls = new Controls(this);

    // the lantern glow follows the keeper; everything else falls into darkness
    this.glow = this.add.image(this.player.x, this.player.y, 'light').setDepth(5).setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({ targets: this.glow, scale: 1.08, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.add.image(W / 2, H / 2, 'vignette').setScrollFactor(0).setDepth(50);

    this.kills = 0;
    this.nextFire = 0;
    this.invulnUntil = 0;
    this.bullets = this.physics.add.group({ defaultKey: 'spark', maxSize: 120 });
    this.enemies = this.physics.add.group();
    this.physics.add.overlap(this.bullets, this.enemies, (b, e) => this.hitEnemy(b, e));
    this.physics.add.overlap(this.player, this.enemies, (p, e) => this.touchEnemy(e));
    this.director = new Director(this);
    this.buildHud();
  }

  buildHud() {
    const hud = (x, y, size, color) => this.add.text(x, y, '', {
      fontFamily: FONT, fontSize: size, fontStyle: 'bold', color, stroke: '#07060d', strokeThickness: 5,
    }).setScrollFactor(0).setDepth(60);
    this.hpBar = this.add.graphics().setScrollFactor(0).setDepth(60);
    this.killText = hud(W - 20, 52, '22px', '#ff8fa3').setOrigin(1, 0);
    this.drawHud();
  }

  drawHud() {
    const s = this.stats;
    this.hpBar.clear();
    this.hpBar.fillStyle(0x000000, 0.55).fillRoundedRect(20, H - 44, W - 40, 22, 8);
    this.hpBar.fillStyle(0xff4d6d, 1).fillRoundedRect(22, H - 42, (W - 44) * Math.max(0, s.hp / s.maxHp), 18, 7);
    this.killText.setText(`☠ ${this.kills}`);
  }

  update(time, delta) {
    if (this.ended || this.paused) return;
    this.elapsed += delta;

    const v = this.controls.vector();
    this.player.setVelocity(v.x * this.stats.speed, v.y * this.stats.speed);
    if (v.x) this.player.setFlipX(v.x < 0);
    this.glow.setPosition(this.player.x, this.player.y);

    this.autoFire(time);
    this.moveEnemies(time);
    this.director.update(time, this.elapsed);
    this.drawHud();
  }

  spawnEnemy(type, angle) {
    if (this.enemies.countActive() >= 160) return;
    const cam = this.cameras.main;
    const a = angle === undefined ? Math.random() * Math.PI * 2 : angle;
    const dist = Math.hypot(W, H) / 2 + 40;
    const x = Phaser.Math.Clamp(this.player.x + Math.cos(a) * dist, 20, WORLD - 20);
    const y = Phaser.Math.Clamp(this.player.y + Math.sin(a) * dist, 20, WORLD - 20);
    const t = ENEMY_TYPES[type];
    const e = this.enemies.create(x, y, type).setDepth(8);
    e.body.setCircle(t.r, e.width / 2 - t.r, e.height / 2 - t.r);
    e.setData({ type, hp: t.hp * (1 + this.elapsed / 120000), state: 'chase', until: 0 });
    return e;
  }

  moveEnemies(time) {
    const p = this.player;
    this.enemies.children.each((e) => {
      if (!e.active) return;
      const t = ENEMY_TYPES[e.getData('type')];
      const ang = Phaser.Math.Angle.Between(e.x, e.y, p.x, p.y);
      if (e.getData('type') === 'wisp') { this.moveWisp(e, ang, time); return; }
      this.physics.velocityFromRotation(ang, t.speed, e.body.velocity);
      e.setFlipX(p.x < e.x);
    });
  }

  // wisps drift closer, glow white as a warning, then dash in a straight line
  moveWisp(e, ang, time) {
    const state = e.getData('state');
    const d = Phaser.Math.Distance.Between(e.x, e.y, this.player.x, this.player.y);
    if (state === 'chase') {
      this.physics.velocityFromRotation(ang, ENEMY_TYPES.wisp.speed, e.body.velocity);
      if (d < 220 && time > e.getData('until')) {
        e.setData({ state: 'aim', until: time + 500 });
        e.body.setVelocity(0, 0);
        e.setTint(0xffffff);
      }
    } else if (state === 'aim' && time > e.getData('until')) {
      e.clearTint();
      e.setData({ state: 'dash', until: time + 450 });
      this.physics.velocityFromRotation(ang, 380, e.body.velocity);
    } else if (state === 'dash' && time > e.getData('until')) {
      e.setData({ state: 'chase', until: time + 900 });
    }
  }

  autoFire(time) {
    if (time < this.nextFire) return;
    const s = this.stats;
    let target = null;
    let best = s.range;
    this.enemies.children.each((e) => {
      if (!e.active) return;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, e.x, e.y);
      if (d < best) { best = d; target = e; }
    });
    if (!target) return;
    this.nextFire = time + s.fireDelay;
    const base = Phaser.Math.Angle.Between(this.player.x, this.player.y, target.x, target.y);
    for (let i = 0; i < s.projectiles; i++) {
      const ang = base + (i - (s.projectiles - 1) / 2) * 0.18;
      const b = this.bullets.get(this.player.x, this.player.y);
      if (!b) break;
      b.enableBody(true, this.player.x, this.player.y, true, true).setDepth(9);
      b.body.setCircle(6, 2, 2);
      this.physics.velocityFromRotation(ang, 480, b.body.velocity);
      b.setData({ die: time + 1100, pierce: s.pierce || 0, hits: [] });
    }
    this.bullets.children.each((b) => { if (b.active && time > b.getData('die')) b.disableBody(true, true); });
  }

  hitEnemy(b, e) {
    if (!b.active || !e.active) return;
    const hits = b.getData('hits');
    if (hits.includes(e)) return;
    hits.push(e);
    const hp = e.getData('hp') - this.stats.damage;
    e.setData('hp', hp);
    if (b.getData('pierce') > 0) b.setData('pierce', b.getData('pierce') - 1);
    else b.disableBody(true, true);
    if (hp <= 0) this.killEnemy(e);
    else { e.setTintFill(0xffffff); this.time.delayedCall(60, () => e.active && e.clearTint()); }
  }

  killEnemy(e) {
    this.kills += 1;
    const type = e.getData('type');
    e.destroy();
  }

  touchEnemy(e) {
    if (this.ended || this.time.now < this.invulnUntil) return;
    this.invulnUntil = this.time.now + 600;
    this.stats.hp -= ENEMY_TYPES[e.getData('type')].damage;
    const ang = Phaser.Math.Angle.Between(this.player.x, this.player.y, e.x, e.y);
    e.x += Math.cos(ang) * 40;
    e.y += Math.sin(ang) * 40;
    this.player.setTint(0xff4d6d);
    this.time.delayedCall(200, () => this.player.clearTint());
    if (this.stats.hp <= 0) this.endGame(false);
  }
}
