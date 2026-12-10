(() => {
  "use strict";
  const CR = window.CometRider = window.CometRider || {};
  const key = "comet-rider-progress-v1";
  const defaults = () => ({ unlocked: 1, bestScores: [0, 0, 0, 0, 0], muted: false });
  let state = defaults();
  function valid(value) {
    return value && Number.isInteger(value.unlocked) &&
      value.unlocked >= 1 && value.unlocked <= 5 &&
      Array.isArray(value.bestScores) && value.bestScores.length === 5 &&
      value.bestScores.every(score => Number.isFinite(score) && score >= 0) &&
      typeof value.muted === "boolean";
  }
  function load() {
    try {
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (valid(parsed)) state = parsed;
      }
    } catch (error) {
      state = defaults();
      return false;
    }
    return true;
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      return true;
    } catch (error) {
      return false;
    }
  }
  function complete(levelIndex, score) {
    if (!Number.isInteger(levelIndex) || levelIndex < 0 || levelIndex > 4) {
      throw new RangeError(`Unknown level index: ${levelIndex}`);
    }
    state.unlocked = Math.max(state.unlocked, Math.min(5, levelIndex + 2));
    state.bestScores[levelIndex] = Math.max(state.bestScores[levelIndex], score);
    save();
    return get();
  }
  function setMuted(muted) {
    state.muted = Boolean(muted);
    save();
  }
  function get() { return { ...state, bestScores: [...state.bestScores] }; }
  load();
  CR.Storage = { get, complete, setMuted, reload: load };
})();
