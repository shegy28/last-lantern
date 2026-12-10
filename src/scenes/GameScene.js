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
    this.buildHud();
  }

  buildHud() {
    const hud = (x, y, size, color) => this.add.text(x, y, '', {
      fontFamily: FONT, fontSize: size, fontStyle: 'bold', color, stroke: '#07060d', strokeThickness: 5,
    }).setScrollFactor(0).setDepth(60);
    this.drawHud();
  }

  drawHud() {
  }

  update(time, delta) {
    if (this.ended || this.paused) return;
    this.elapsed += delta;

    const v = this.controls.vector();
    this.player.setVelocity(v.x * this.stats.speed, v.y * this.stats.speed);
    if (v.x) this.player.setFlipX(v.x < 0);
    this.glow.setPosition(this.player.x, this.player.y);
    this.drawHud();
  }
}
