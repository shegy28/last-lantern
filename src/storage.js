// Best score saved in the browser. Storage can be blocked, so every access is guarded.
const Store = {
  get() {
    try { return parseInt(localStorage.getItem('lastLanternBest') || '0', 10) || 0; }
    catch (e) { return 0; }
  },
  set(v) {
    try { localStorage.setItem('lastLanternBest', String(v)); } catch (e) { /* storage blocked */ }
  },
};
