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

    this.level = 1;
    this.xp = 0;
    this.xpNext = 9;
    this.taken = {};
    this.regenAcc = 0;
    this.gems = this.physics.add.group();
    this.buildHud();
  }

  buildHud() {
    const hud = (x, y, size, color) => this.add.text(x, y, '', {
      fontFamily: FONT, fontSize: size, fontStyle: 'bold', color, stroke: '#07060d', strokeThickness: 5,
    }).setScrollFactor(0).setDepth(60);
    this.hpBar = this.add.graphics().setScrollFactor(0).setDepth(60);
    this.killText = hud(W - 20, 52, '22px', '#ff8fa3').setOrigin(1, 0);
    this.xpBar = this.add.graphics().setScrollFactor(0).setDepth(60);
    this.levelText = hud(20, 52, '22px', '#7bff9c');
    this.timeText = hud(W / 2, 48, '34px', '#fff3c4').setOrigin(0.5, 0);
    this.drawHud();
  }

  drawHud() {
    const s = this.stats;
    this.hpBar.clear();
    this.hpBar.fillStyle(0x000000, 0.55).fillRoundedRect(20, H - 44, W - 40, 22, 8);
    this.hpBar.fillStyle(0xff4d6d, 1).fillRoundedRect(22, H - 42, (W - 44) * Math.max(0, s.hp / s.maxHp), 18, 7);
    this.killText.setText(`☠ ${this.kills}`);
    this.xpBar.clear();
    this.xpBar.fillStyle(0x000000, 0.55).fillRect(0, 0, W, 14);
    this.xpBar.fillStyle(0x7bff9c, 1).fillRect(0, 0, W * (this.xp / this.xpNext), 14);
    this.levelText.setText(`LV ${this.level}`);
    const left = Math.max(0, WIN_TIME - this.elapsed);
    const m = Math.floor(left / 60000);
    const sec = Math.floor((left % 60000) / 1000);
    this.timeText.setText(`${m}:${String(sec).padStart(2, '0')}`);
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
    this.pullGems(delta);
    if (this.stats.regen) {
      this.regenAcc += (delta / 1000) * this.stats.regen;
      if (this.regenAcc >= 1) {
        this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + Math.floor(this.regenAcc));
        this.regenAcc %= 1;
      }
    }
    if (this.elapsed >= WIN_TIME) this.endGame(true);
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
    Sound.shot();
    this.bullets.children.each((b) => { if (b.active && time > b.getData('die')) b.disableBody(true, true); });
  }

  hitEnemy(b, e) {
    if (!b.active || !e.active) return;
    const hits = b.getData('hits');
    if (hits.includes(e)) return;
    hits.push(e);
    const hp = e.getData('hp') - this.stats.damage;
    e.setData('hp', hp);
    this.damageNumber(e.x, e.y - 14, Math.round(this.stats.damage));
    if (b.getData('pierce') > 0) b.setData('pierce', b.getData('pierce') - 1);
    else b.disableBody(true, true);
    if (hp <= 0) this.killEnemy(e);
    else { e.setTintFill(0xffffff); this.time.delayedCall(60, () => e.active && e.clearTint()); }
  }

  killEnemy(e) {
    this.kills += 1;
    const type = e.getData('type');
    this.dropGem(e.x, e.y, ENEMY_TYPES[type].xp);
    this.burst(e.x, e.y, type === 'brute' ? 0x9ccf7a : type === 'wisp' ? 0x5be7ff : 0x8a5cff);
    Sound.blip(type === 'brute' ? 180 : 320, 0.08, 'triangle', 0.06);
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
    this.cameras.main.shake(140, 0.008);
    Sound.blip(110, 0.15, 'sawtooth', 0.1);
    if (this.stats.hp <= 0) this.endGame(false);
  }

  dropGem(x, y, value) {
    const g = this.gems.create(x, y, 'gem').setDepth(7);
    g.setData('value', value);
    g.setScale(value >= 6 ? 1.6 : value >= 2 ? 1.25 : 1);
  }

  pullGems() {
    const p = this.player;
    this.gems.children.each((g) => {
      if (!g.active) return;
      const d = Phaser.Math.Distance.Between(p.x, p.y, g.x, g.y);
      if (d < 20) { this.collectGem(g); return; }
      if (d < this.stats.magnet) this.physics.moveToObject(g, p, 420);
      else g.body.setVelocity(0, 0);
    });
  }

  collectGem(g) {
    this.xp += g.getData('value');
    g.destroy();
    Sound.blip(1200, 0.04, 'sine', 0.04);
    if (this.xp >= this.xpNext) {
      this.xp -= this.xpNext;
      this.level += 1;
      this.xpNext = 5 + this.level * 4;
      this.levelUp();
    }
  }

  // pause the action and offer three upgrade cards
  levelUp() {
    this.paused = true;
    this.blockJoystick = true;
    this.controls.origin = null;
    this.controls.gfx.clear();
    this.physics.pause();
    Sound.blip(660, 0.12, 'triangle', 0.1);
    this.time.delayedCall(90, () => Sound.blip(990, 0.16, 'triangle', 0.1));

    // overlay pieces are pinned to the screen one by one (not in a container) so taps hit them after the camera scrolls
    const parts = [];
    const layer = {
      add: (o) => { parts.push(o.setScrollFactor(0).setDepth(100)); return o; },
      destroy: () => parts.forEach((o) => o.destroy()),
    };
    layer.add(this.add.rectangle(W / 2, H / 2, W, H, 0x07060d, 0.75));
    layer.add(this.add.text(W / 2, 220, 'LEVEL UP', {
      fontFamily: FONT, fontSize: '54px', fontStyle: 'bold', color: '#ffd166', stroke: '#2a1a00', strokeThickness: 8,
    }).setOrigin(0.5));
    layer.add(this.add.text(W / 2, 278, 'Choose a blessing for your lantern', {
      fontFamily: FONT, fontSize: '22px', color: '#f3e9d2',
    }).setOrigin(0.5));

    const choices = rollUpgrades(this.taken);
    const pick = (u) => {
      if (!this.paused) return;
      u.apply(this.stats);
      this.taken[u.id] = (this.taken[u.id] || 0) + 1;
      this.input.keyboard.off('keydown', onKey);
      layer.destroy();
      this.physics.resume();
      this.paused = false;
      this.time.delayedCall(150, () => { this.blockJoystick = false; });
    };
    choices.forEach((u, i) => {
      const y = 380 + i * 150;
      const card = this.add.rectangle(W / 2, y, 420, 124, 0x1f1b33).setStrokeStyle(3, 0xffd166, 0.8);
      card.setInteractive({ useHandCursor: true });
      card.on('pointerover', () => card.setFillStyle(0x2d2748));
      card.on('pointerout', () => card.setFillStyle(0x1f1b33));
      card.on('pointerup', () => pick(u));
      const lvl = (this.taken[u.id] || 0) + 1;
      layer.add(card);
      layer.add(this.add.text(W / 2 - 190, y - 38, `${i + 1}. ${u.name}`, {
        fontFamily: FONT, fontSize: '28px', fontStyle: 'bold', color: '#ffd166',
      }));
      layer.add(this.add.text(W / 2 - 190, y + 6, u.desc, { fontFamily: FONT, fontSize: '21px', color: '#f3e9d2' }));
      layer.add(this.add.text(W / 2 + 190, y - 36, `Lv ${lvl}`, {
        fontFamily: FONT, fontSize: '20px', color: '#7bff9c',
      }).setOrigin(1, 0));
    });
    const onKey = (ev) => {
      const n = parseInt(ev.key, 10);
      if (n >= 1 && n <= choices.length) pick(choices[n - 1]);
    };
    this.input.keyboard.on('keydown', onKey);
  }

  burst(x, y, color) {
    for (let i = 0; i < 8; i++) {
      const dot = this.add.circle(x, y, Phaser.Math.Between(3, 6), color).setDepth(11);
      const a = (i / 8) * Math.PI * 2;
      this.tweens.add({
        targets: dot, x: x + Math.cos(a) * 34, y: y + Math.sin(a) * 34, alpha: 0, scale: 0.3,
        duration: 320, ease: 'Quad.easeOut', onComplete: () => dot.destroy(),
      });
    }
  }

  damageNumber(x, y, n) {
    const t = this.add.text(x, y, String(n), {
      fontFamily: FONT, fontSize: '18px', fontStyle: 'bold', color: '#fff3c4', stroke: '#07060d', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(12);
    this.tweens.add({ targets: t, y: y - 30, alpha: 0, duration: 500, onComplete: () => t.destroy() });
  }

  flashMessage(msg) {
    const t = this.add.text(W / 2, H * 0.3, msg, {
      fontFamily: FONT, fontSize: '38px', fontStyle: 'bold', color: '#ff4d6d', stroke: '#07060d', strokeThickness: 8,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(70).setAlpha(0);
    this.tweens.add({ targets: t, alpha: 1, duration: 300, yoyo: true, hold: 1400, onComplete: () => t.destroy() });
    Sound.blip(90, 0.5, 'sawtooth', 0.08);
  }

  endGame(won) {
    if (this.ended) return;
    this.ended = true;
    this.physics.pause();
    this.player.setVelocity(0, 0);
    const secs = Math.floor(Math.min(this.elapsed, WIN_TIME) / 1000);
    const score = this.kills * 10 + secs * 5 + (won ? 2000 : 0);
    const best = Store.get();
    const isBest = score > best;
    if (isBest) Store.set(score);
    if (won) Sound.blip(523, 0.5, 'triangle', 0.12);
    else Sound.blip(80, 0.6, 'sawtooth', 0.12);
    this.cameras.main.fadeOut(700, 7, 6, 13);
    this.time.delayedCall(750, () => this.scene.start('Over', {
      won, score, secs, kills: this.kills, level: this.level || 1, best: Math.max(best, score), isBest,
    }));
  }
}
