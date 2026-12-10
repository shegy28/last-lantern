// Every sprite is drawn in code at startup, so the game ships with no image files.
function makeTextures(scene) {
  if (scene.textures.exists('player')) return;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  // ground tile: dark moss with scattered pebbles
  g.fillStyle(0x15131f, 1).fillRect(0, 0, 96, 96);
  const rnd = new Phaser.Math.RandomDataGenerator(['lantern']);
  for (let i = 0; i < 26; i++) {
    g.fillStyle(rnd.pick([0x1d1a2b, 0x221f33, 0x191726]), 1);
    g.fillCircle(rnd.between(0, 96), rnd.between(0, 96), rnd.between(2, 6));
  }
  g.generateTexture('ground', 96, 96);
  g.clear();

  // the lantern keeper: hooded cloak, two eyes, lantern held out front
  g.fillStyle(0x000000, 0.35).fillEllipse(24, 40, 30, 10);
  g.fillStyle(0x3d3a63, 1).fillCircle(24, 24, 16);
  g.fillStyle(0x2a2847, 1).fillCircle(24, 20, 11);
  g.fillStyle(0xf3e9d2, 1).fillCircle(20, 20, 2.4).fillCircle(28, 20, 2.4);
  g.fillStyle(0xffd166, 0.35).fillCircle(40, 30, 9);
  g.fillStyle(0xffd166, 1).fillCircle(40, 30, 5);
  g.fillStyle(0xfff3c4, 1).fillCircle(40, 30, 2.5);
  g.generateTexture('player', 50, 46);
  g.clear();

  // spark shot
  g.fillStyle(0xffd166, 0.3).fillCircle(8, 8, 8);
  g.fillStyle(0xffe08a, 1).fillCircle(8, 8, 4.5);
  g.fillStyle(0xffffff, 1).fillCircle(8, 8, 2);
  g.generateTexture('spark', 16, 16);
  g.clear();

  // shade: a purple shadow blob with red eyes
  g.fillStyle(0x2c2147, 1).fillCircle(15, 15, 14);
  g.fillStyle(0x3d2f63, 1).fillCircle(13, 12, 9);
  g.fillStyle(0xff4d6d, 1).fillCircle(10, 14, 2.6).fillCircle(20, 14, 2.6);
  g.generateTexture('shade', 30, 30);
  g.clear();

  // wisp: a cold blue flame that dashes
  g.fillStyle(0x5be7ff, 0.25).fillCircle(12, 13, 12);
  g.fillStyle(0x5be7ff, 1).fillTriangle(12, 0, 3, 16, 21, 16);
  g.fillStyle(0x5be7ff, 1).fillCircle(12, 16, 8);
  g.fillStyle(0x0b2a33, 1).fillCircle(9, 15, 1.8).fillCircle(15, 15, 1.8);
  g.generateTexture('wisp', 24, 26);
  g.clear();

  // brute: a horned hulk of shadow
  g.fillStyle(0x6b5b3e, 1).fillTriangle(8, 14, 14, 0, 20, 16).fillTriangle(48, 14, 42, 0, 36, 16);
  g.fillStyle(0x243024, 1).fillCircle(28, 30, 25);
  g.fillStyle(0x31402f, 1).fillCircle(25, 25, 16);
  g.fillStyle(0xffb347, 1).fillCircle(20, 28, 3.4).fillCircle(36, 28, 3.4);
  g.generateTexture('brute', 56, 56);
  g.clear();

  // ember gem
  g.fillStyle(0x7bff9c, 0.3).fillCircle(8, 8, 8);
  g.fillStyle(0x7bff9c, 1).fillPoints([{ x: 8, y: 1 }, { x: 14, y: 8 }, { x: 8, y: 15 }, { x: 2, y: 8 }], true);
  g.fillStyle(0xd9ffe3, 1).fillCircle(7, 6, 1.8);
  g.generateTexture('gem', 16, 16);
  g.clear();
  g.destroy();

  // darkness around the lantern light, fixed to the camera
  const tex = scene.textures.createCanvas('vignette', W, H);
  const ctx = tex.getContext();
  const grad = ctx.createRadialGradient(W / 2, H / 2, 70, W / 2, H / 2, H * 0.62);
  grad.addColorStop(0, 'rgba(7,6,13,0)');
  grad.addColorStop(0.45, 'rgba(7,6,13,0.35)');
  grad.addColorStop(1, 'rgba(7,6,13,0.93)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  tex.refresh();

  // warm lantern light, blended additively around the keeper
  const light = scene.textures.createCanvas('light', 320, 320);
  const lc = light.getContext();
  const lg = lc.createRadialGradient(160, 160, 0, 160, 160, 160);
  lg.addColorStop(0, 'rgba(255,209,102,0.32)');
  lg.addColorStop(0.5, 'rgba(255,170,60,0.12)');
  lg.addColorStop(1, 'rgba(255,170,60,0)');
  lc.fillStyle = lg;
  lc.fillRect(0, 0, 320, 320);
  light.refresh();
}
