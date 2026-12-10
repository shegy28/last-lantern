// Title screen with the lantern, how-to-play notes and the player's best score.
class StartScene extends Phaser.Scene {
  constructor() { super('Start'); }

  create() {
    makeTextures(this);
    drawBackdrop(this);

    const glow = this.add.circle(W / 2, 330, 120, 0xffd166, 0.12);
    this.tweens.add({ targets: glow, scale: 1.18, alpha: 0.2, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const keeper = this.add.image(W / 2, 330, 'player').setScale(3);
    this.tweens.add({ targets: keeper, y: 318, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.add.text(W / 2, 140, 'LAST\nLANTERN', {
      fontFamily: FONT, fontSize: '76px', fontStyle: 'bold', color: '#ffd166', align: 'center',
      stroke: '#2a1a00', strokeThickness: 10, lineSpacing: -10,
    }).setOrigin(0.5);

    this.add.text(W / 2, 500, 'Survive five minutes of night.\nYour lantern fires on its own.\nCollect gems, level up, choose blessings.', {
      fontFamily: FONT, fontSize: '22px', color: '#f3e9d2', align: 'center', lineSpacing: 8,
    }).setOrigin(0.5);

    this.add.text(W / 2, 598, 'Move: WASD / arrows, or drag anywhere', {
      fontFamily: FONT, fontSize: '19px', color: '#a39fc2',
    }).setOrigin(0.5);

    makeButton(this, W / 2, 700, 'LIGHT IT', 0xffd166, () => this.scene.start('Game'));

    this.add.text(W / 2, 800, `Your best: ${Store.get()}`, {
      fontFamily: FONT, fontSize: '24px', fontStyle: 'bold', color: '#7bff9c',
    }).setOrigin(0.5);

    this.input.keyboard.once('keydown-ENTER', () => this.scene.start('Game'));
    this.input.keyboard.once('keydown-SPACE', () => this.scene.start('Game'));
  }
}
