// Shared visuals: the menu background and buttons.
function drawBackdrop(scene) {
  scene.add.tileSprite(W / 2, H / 2, W, H, 'ground');
  scene.add.image(W / 2, H / 2, 'vignette');
}
