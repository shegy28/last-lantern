// Shared visuals: the menu background and buttons.
function drawBackdrop(scene) {
  scene.add.tileSprite(W / 2, H / 2, W, H, 'ground');
  scene.add.image(W / 2, H / 2, 'vignette');
}

function makeButton(scene, x, y, label, color, onClick) {
  const bg = scene.add.rectangle(x, y, 260, 66, color).setStrokeStyle(3, 0xfff3c4, 0.9);
  const txt = scene.add.text(x, y, label, { fontFamily: FONT, fontSize: '28px', fontStyle: 'bold', color: '#1b1626' }).setOrigin(0.5);
  bg.setInteractive({ useHandCursor: true });
  bg.on('pointerdown', () => { bg.setScale(0.95); txt.setScale(0.95); });
  bg.on('pointerout', () => { bg.setScale(1); txt.setScale(1); });
  bg.on('pointerup', () => {
    bg.setScale(1); txt.setScale(1);
    Sound.init();
    Sound.blip(520, 0.08, 'triangle', 0.1);
    onClick();
  });
  return { bg, txt };
}
