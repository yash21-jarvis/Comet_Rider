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
    const power = text("span", "hud-power");
    power.dataset.field = "power";
    const sound = text("button", "hud-button hud-sound");
    sound.type = "button";
    sound.dataset.field = "sound";
    sound.addEventListener("click", () => CR.Menu.toggleSound());
    const actions = text("nav", "hud-actions");
    actions.setAttribute("aria-label", "Gameplay controls");
    const pause = text("button", "hud-button");
    pause.type = "button";
    pause.textContent = "Pause";
    pause.addEventListener("click", () => CR.Game.transition("paused"));
    const restart = text("button", "hud-button");
    restart.type = "button";
    restart.textContent = "Restart";
    restart.addEventListener("click", () => CR.Game.transition("playing", { level: CR.Levels.index }));
    const menu = text("button", "hud-button");
    menu.type = "button";
    menu.textContent = "Menu";
    menu.addEventListener("click", () => CR.Game.transition("menu"));
    actions.append(pause, restart, menu);
    bar.append(level, score, samples, timer, lives, power, sound, actions);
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
    const power = CR.Powerups?.status;
    const powerNode = bar.querySelector('[data-field="power"]');
    powerNode.textContent = power ? power.label.toUpperCase() : "";
    powerNode.style.setProperty("--charge", `${power ? power.remaining / power.duration * 100 : 0}%`);
    powerNode.setAttribute("aria-label", power ? `${power.label} active for ${Math.ceil(power.remaining)} seconds` : "No active power-up");
    bar.querySelector('[data-field="sound"]').textContent = `SOUND ${CR.Menu?.muted ? "OFF" : "ON"}`;
  }
  function hide() {
    if (bar?.parentNode) bar.remove();
    layer.querySelector(".training-hints")?.remove();
    bar = null;
  }
  CR.HUD = { show, update, hide };
})();
