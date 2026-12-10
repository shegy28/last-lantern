// Movement input: WASD / arrow keys on desktop, a floating thumb joystick on touch screens.
class Controls {
  constructor(scene) {
    this.scene = scene;
    this.keys = scene.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.origin = null;
    this.current = null;
    this.radius = 60;
    this.gfx = scene.add.graphics().setScrollFactor(0).setDepth(80);

    scene.input.on('pointerdown', (p) => {
      if (scene.blockJoystick) return;
      this.origin = { x: p.x, y: p.y };
      this.current = { x: p.x, y: p.y };
    });
    scene.input.on('pointermove', (p) => { if (this.origin) this.current = { x: p.x, y: p.y }; });
    scene.input.on('pointerup', () => { this.origin = null; this.gfx.clear(); });
  }

  vector() {
    const k = this.keys;
    let x = (k.D.isDown || k.RIGHT.isDown ? 1 : 0) - (k.A.isDown || k.LEFT.isDown ? 1 : 0);
    let y = (k.S.isDown || k.DOWN.isDown ? 1 : 0) - (k.W.isDown || k.UP.isDown ? 1 : 0);
    if (x || y) {
      const len = Math.hypot(x, y);
      return { x: x / len, y: y / len };
    }
    if (!this.origin) return { x: 0, y: 0 };
    let dx = this.current.x - this.origin.x;
    let dy = this.current.y - this.origin.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, this.radius);
    if (dist > 0) { dx = (dx / dist) * clamped; dy = (dy / dist) * clamped; }
    this.draw(dx, dy);
    if (dist < 8) return { x: 0, y: 0 };
    return { x: dx / this.radius, y: dy / this.radius };
  }

  draw(dx, dy) {
    this.gfx.clear();
    this.gfx.lineStyle(3, 0xffffff, 0.25).strokeCircle(this.origin.x, this.origin.y, this.radius);
    this.gfx.fillStyle(0xffd166, 0.45).fillCircle(this.origin.x + dx, this.origin.y + dy, 24);
  }
}
