(() => {
  "use strict";
  const CR = window.CometRider = window.CometRider || {};
  const layer = document.querySelector("#ui-layer");
  let elements = null;
  const text = (tag, className) => {
    const node = document.createElement(tag);
    node.className = className;
    return node;
  };
  const button = (label, className, action) => {
    const node = text("button", className);
    node.type = "button";
    node.textContent = label;
    node.addEventListener("click", action);
    return node;
  };

  function show() {
    hide();
    const bar = text("section", "hud-bar");
    bar.setAttribute("aria-label", "Mission status");
    const level = text("span", "hud-level");
    level.dataset.field = "level";
    const samples = text("span", "hud-stat");
    samples.dataset.field = "samples";
    const score = text("span", "hud-stat");
    score.dataset.field = "score";
    const timer = text("span", "hud-stat");
    timer.dataset.field = "timer";
    const pause = button("PAUSE", "hud-button", () => CR.Game.transition("paused"));
    bar.append(level, samples, score, timer, pause);

    const hull = text("section", "hull-widget");
    hull.setAttribute("aria-label", "Hull and lives");
    const hullCaption = text("div", "hull-caption");
    const hullLabel = text("span", "");
    hullLabel.textContent = "HULL";
    const lives = text("strong", "hull-lives");
    lives.dataset.field = "lives";
    hullCaption.append(hullLabel, lives);
    const hullTrack = text("div", "hull-track");
    const hullFill = text("span", "hull-fill");
    hullFill.dataset.field = "hull";
    hullTrack.append(hullFill);
    hull.append(hullCaption, hullTrack);

    const power = text("div", "power-ring");
    power.setAttribute("role", "status");
    power.dataset.field = "power";
    const powerLabel = text("span", "power-label");
    powerLabel.textContent = "POWER";
    power.append(powerLabel);

    const utility = text("nav", "hud-utility");
    utility.setAttribute("aria-label", "Mission controls");
    const sound = button("SOUND ON", "hud-button hud-sound", () => {
      CR.Menu.toggleSound();
      update();
    });
    sound.dataset.field = "sound";
    const restart = button("RESTART", "hud-button", () => CR.Game.transition("playing", { level: CR.Levels.index }));
    const menu = button("MENU", "hud-button", () => CR.Game.transition("menu"));
    utility.append(sound, restart, menu);

    layer.append(bar, hull, power, utility);
    elements = { bar, level, samples, score, timer, lives, hullFill, power, powerLabel, sound };
    if (CR.Levels?.index === 0) {
      const hints = text("div", "training-hints");
      hints.innerHTML = "<span>MOVE · WASD / ARROWS</span><span>COLLECT · SAMPLE CANISTERS</span><span>PAUSE · SPACE</span>";
      layer.append(hints);
    }
    update();
  }

  function update(data = {}) {
    if (!elements) return;
    const level = CR.Levels?.current;
    const gathered = CR.Samples?.all.filter(sample => sample.collected).length || 0;
    const required = level?.required ?? 8;
    const time = data.timeLeft ?? level?.timeLimit;
    elements.level.textContent = `LEVEL ${String((CR.Levels?.index ?? 0) + 1).padStart(2, "0")} · ${level?.name || "Comet Training"}`;
    elements.samples.textContent = `SAMPLES ${gathered}/${required}`;
    elements.score.textContent = `SCORE ${data.score ?? 0}`;
    elements.timer.textContent = Number.isFinite(time) ? `TIME ${Math.ceil(time)}s` : "NO LIMIT";
    const lives = data.lives ?? 3;
    elements.lives.textContent = `${lives} LIVES`;
    elements.hullFill.style.width = `${Math.max(0, Math.min(100, lives / 3 * 100))}%`;
    elements.hullFill.dataset.low = String(lives <= 1);
    const power = CR.Powerups?.status;
    elements.power.style.setProperty("--charge", `${power ? power.remaining / power.duration * 100 : 0}%`);
    elements.powerLabel.textContent = power ? `${power.label.toUpperCase()} ${Math.ceil(power.remaining)}s` : "POWER";
    elements.power.setAttribute("aria-label", power ? `${power.label} active for ${Math.ceil(power.remaining)} seconds` : "No active power-up");
    elements.sound.textContent = `SOUND ${CR.Menu?.muted ? "OFF" : "ON"}`;
  }

  function hide() {
    if (elements) elements.bar.remove();
    layer.querySelector(".hull-widget")?.remove();
    layer.querySelector(".power-ring")?.remove();
    layer.querySelector(".hud-utility")?.remove();
    layer.querySelector(".training-hints")?.remove();
    elements = null;
  }
  CR.HUD = { show, update, hide };
})();
