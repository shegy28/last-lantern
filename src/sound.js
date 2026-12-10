// Procedural sound effects from the Web Audio API, so no audio files are needed.
const Sound = {
  ctx: null,
  init() {
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      else if (this.ctx.state === 'suspended') this.ctx.resume();
    } catch (e) { this.ctx = null; }
  },
  blip(freq, dur = 0.12, type = 'sine', vol = 0.15) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * 1.8, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(this.ctx.destination);
    o.start(t);
    o.stop(t + dur);
  },
};

// shots fire constantly, so they are throttled to keep the mix clean
Sound.lastShot = 0;
Sound.shot = function () {
  const now = performance.now();
  if (now - this.lastShot < 120) return;
  this.lastShot = now;
  this.blip(880, 0.04, 'square', 0.025);
};
