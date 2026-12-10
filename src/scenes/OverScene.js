// End of a run: dawn or darkness, the score breakdown and replay buttons.
class OverScene extends Phaser.Scene {
  constructor() { super('Over'); }

  create(data) {
    drawBackdrop(this);
    this.cameras.main.fadeIn(400, 7, 6, 13);

    this.add.text(W / 2, 180, data.won ? 'DAWN BREAKS' : 'THE LIGHT\nWENT OUT', {
      fontFamily: FONT, fontSize: '60px', fontStyle: 'bold', align: 'center',
      color: data.won ? '#ffd166' : '#ff4d6d', stroke: '#07060d', strokeThickness: 10,
    }).setOrigin(0.5);
    this.add.text(W / 2, 290, data.won ? 'You survived the night!' : 'The shadows took the keeper.', {
      fontFamily: FONT, fontSize: '24px', color: '#f3e9d2',
    }).setOrigin(0.5);

    this.add.text(W / 2, 380, String(data.score), {
      fontFamily: FONT, fontSize: '84px', fontStyle: 'bold', color: '#fff3c4', stroke: '#2a1a00', strokeThickness: 8,
    }).setOrigin(0.5);

    const m = Math.floor(data.secs / 60);
    const s = String(data.secs % 60).padStart(2, '0');
    this.add.text(W / 2, 480, `Survived ${m}:${s}   ·   ${data.kills} shadows   ·   Lv ${data.level}`, {
      fontFamily: FONT, fontSize: '21px', color: '#a39fc2',
    }).setOrigin(0.5);

    this.add.text(W / 2, 535, data.isBest ? 'NEW BEST!' : `Your best: ${data.best}`, {
      fontFamily: FONT, fontSize: '30px', fontStyle: 'bold', color: '#7bff9c',
    }).setOrigin(0.5);

    makeButton(this, W / 2, 660, 'PLAY AGAIN', 0xffd166, () => this.scene.start('Game'));
    makeButton(this, W / 2, 750, 'MENU', 0xa39fc2, () => this.scene.start('Start'));

    this.input.keyboard.once('keydown-ENTER', () => this.scene.start('Game'));
  }
}
