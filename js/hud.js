(() => {
  "use strict";
  const CR = window.CometRider = window.CometRider || {};
  const layer = document.querySelector("#ui-layer");
  let bar;
  const text = (tag, className) => {
    const node = document.createElement(tag);
    node.className = className;
    return node;
  };
  function show() {
    hide();
    bar = text("section", "hud-bar");
    bar.setAttribute("aria-label", "Game status");
    const level = text("span", "hud-level");
    level.dataset.field = "level";
    const score = text("span", "hud-stat");
    score.dataset.field = "score";
    const samples = text("span", "hud-stat");
    samples.dataset.field = "samples";
    const timer = text("span", "hud-stat");
    timer.dataset.field = "timer";
    const lives = text("span", "hud-stat");
    lives.dataset.field = "lives";
    const sound = text("span", "hud-stat");
    sound.dataset.field = "sound";
    bar.append(level, score, samples, timer, lives, sound);
    layer.append(bar);
    if (CR.Levels?.index === 0) {
      const hints = text("div", "training-hints");
      hints.innerHTML = "<span>MOVE · WASD / ARROWS</span><span>COLLECT · GLOWING ICE</span><span>PAUSE · SPACE</span>";
      layer.append(hints);
    }
    update();
  }
  function update(data = {}) {
    if (!bar) return;
    const level = CR.Levels?.current;
    const gathered = CR.Samples?.all.filter(sample => sample.collected).length || 0;
    const required = level?.required ?? 8;
    const time = data.timeLeft ?? level?.timeLimit;
    bar.querySelector('[data-field="level"]').textContent = `LEVEL ${String((CR.Levels?.index ?? 0) + 1).padStart(2, "0")} · ${level?.name || "Comet Training"}`;
    bar.querySelector('[data-field="score"]').textContent = `SCORE ${data.score ?? 0}`;
    bar.querySelector('[data-field="samples"]').textContent = `SAMPLES ${gathered}/${required}`;
    bar.querySelector('[data-field="timer"]').textContent = Number.isFinite(time) ? `TIME ${Math.ceil(time)}s` : "NO LIMIT";
    bar.querySelector('[data-field="lives"]').textContent = `LIVES ${data.lives ?? 3}`;
    bar.querySelector('[data-field="sound"]').textContent = `SOUND ${CR.Menu?.muted ? "OFF" : "ON"}`;
  }
  function hide() {
    if (bar?.parentNode) bar.remove();
    layer.querySelector(".training-hints")?.remove();
    bar = null;
  }
  CR.HUD = { show, update, hide };
})();
