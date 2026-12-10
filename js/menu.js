(() => {
  "use strict";
  const CR = window.CometRider;
  const layer = document.querySelector("#ui-layer");
  let muted = CR.Storage.get().muted;
  const attempt = { score: 0, lives: 3, timeLeft: null, finishing: false };

  function button(label, action, primary = false) {
    const element = document.createElement("button");
    element.className = `menu-button${primary ? " primary" : ""}`;
    element.type = "button";
    element.textContent = label;
    element.addEventListener("click", () => CR.Audio?.button());
    element.addEventListener("click", action);
    return element;
  }

  function showMenu() {
    layer.replaceChildren();
    const panel = document.createElement("section");
    panel.className = "menu-panel";
    panel.setAttribute("aria-label", "Main menu");
    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = "DEEP SPACE RECONNAISSANCE";
    const title = document.createElement("h1");
    title.className = "game-title";
    title.textContent = "COMET RIDER";
    const subtitle = document.createElement("p");
    subtitle.className = "menu-subtitle";
    subtitle.textContent = "Recover mission samples and navigate the field.";
    const actions = document.createElement("nav");
    actions.className = "menu-actions";
    actions.setAttribute("aria-label", "Main menu actions");
    actions.append(
      button("START MISSION", () => CR.Game.transition("playing", { level: 0 }), true),
      button("Level Select", () => CR.Game.transition("levelSelect")),
      button("Instructions", () => CR.Game.transition("instructions")),
      button(`Sound: ${muted ? "Off" : "On"}`, () => {
        CR.Menu.toggleSound();
        showMenu();
      }),
      button("Credits", () => CR.Game.transition("credits"))
    );
    panel.append(eyebrow, title, subtitle, actions);
    layer.append(panel);
    actions.querySelector("button")?.focus({ preventScroll: true });
  }

  CR.Menu = {
    get muted() { return muted; },
    hide() { layer.replaceChildren(); },
    setMuted(value) {
      muted = Boolean(value);
      CR.Storage.setMuted(muted);
      CR.Audio?.setMuted(muted);
    },
    toggleSound() { CR.Menu.setMuted(!muted); },
    renderScreen(title, message, back = "menu") {
      layer.replaceChildren();
      const panel = document.createElement("section");
      panel.className = "menu-panel compact";
      const heading = document.createElement("h1");
      heading.textContent = title;
      const copy = document.createElement("p");
      copy.className = "menu-subtitle";
      copy.textContent = message;
      panel.append(heading, copy, button("Back", () => CR.Game.transition(back)));
      layer.append(panel);
      panel.querySelector("button")?.focus({ preventScroll: true });
    }
  };
  CR.Audio?.setMuted(muted);

  CR.Game.register("menu", { enter: showMenu, exit: () => layer.replaceChildren() });
  CR.Game.register("levelSelect", {
    enter: showLevelSelect,
    exit: () => layer.replaceChildren()
  });
  CR.Game.register("instructions", {
    enter: () => CR.Menu.renderScreen("FLIGHT MANUAL", "Steer with Arrow keys or WASD. Recover orange-capped sample canisters and avoid marked hazards. Press Space to pause."),
    exit: () => layer.replaceChildren()
  });
  CR.Game.register("credits", {
    enter: () => CR.Menu.renderScreen("CREDITS", "Designed for curious explorers. Built with HTML Canvas and JavaScript."),
    exit: () => layer.replaceChildren()
  });
  CR.Game.register("playing", {
    enter: data => {
      layer.replaceChildren();
      if (data?.resume) {
        CR.HUD.show();
        return;
      }
      const level = CR.Levels.load(data?.level ?? 0, CR.Game.width, CR.Game.height);
      CR.Player.reset(CR.Game.width, CR.Game.height, level.start);
      CR.Obstacles.load(level.obstacles, CR.Game.width, CR.Game.height, level.hazards);
      CR.Powerups.load(level.powerups, level.boostLane, CR.Game.width, CR.Game.height);
      attempt.score = 0;
      attempt.lives = 3;
      attempt.timeLeft = level.timeLimit;
      attempt.finishing = false;
      CR.Scoring.reset();
      CR.HUD.show();
    },
    update: dt => {
      CR.Powerups.update(dt, CR.Player);
      CR.Player.update(dt, CR.Game.width, CR.Game.height);
      CR.Samples.update(dt);
      CR.Powerups.pullSamples(dt, CR.Player, CR.Samples.all);
      if (Number.isFinite(attempt.timeLeft)) {
        attempt.timeLeft = Math.max(0, attempt.timeLeft - dt);
      }
      if (CR.Obstacles.update(dt, CR.Player, CR.Game.width, CR.Game.height) && !CR.Powerups.absorbHit()) {
        attempt.lives -= 1;
        CR.Particles.burst(CR.Player.x, CR.Player.y, CR.THEME.colors.warningRed, 20);
        CR.Particles.shake();
        CR.Audio.hit();
      }
      for (const sample of CR.Samples.all) {
        if (!sample.collected && CR.Collision.circleCircle(CR.Player, sample) && CR.Samples.collect(sample)) {
          attempt.score = CR.Scoring.pickup(sample.type);
          CR.Particles.burst(sample.x, sample.y, sample.type === "rare" ? CR.THEME.colors.dustGold : CR.THEME.colors.sampleOrange, 14);
          CR.Audio.pickup(sample.type);
        }
      }
      CR.Scoring.update(dt);
      CR.HUD.update(attempt);
      const gathered = CR.Samples.all.filter(sample => sample.collected).length;
      if (!attempt.finishing && gathered >= CR.Levels.current.required) {
        attempt.finishing = true;
        attempt.score = CR.Scoring.finish(attempt.timeLeft);
        CR.Audio.win();
        const finalLevel = CR.Levels.index === CR.Levels.data.length - 1;
        setTimeout(() => CR.Game.transition(finalLevel ? "victory" : "levelComplete", { ...attempt }), 350);
      } else if (!attempt.finishing && (attempt.lives <= 0 || attempt.timeLeft === 0)) {
        attempt.finishing = true;
        CR.Audio.lose();
        setTimeout(() => CR.Game.transition("gameOver", { reason: attempt.lives <= 0 ? "Out of lives" : "Time ran out" }), 350);
      }
    },
    render: ctx => {
      CR.Obstacles.draw(ctx);
      CR.Powerups.draw(ctx);
      CR.Samples.draw(ctx);
      CR.Scoring.draw(ctx);
      const player = CR.Player;
      CR.Comet.draw(ctx, player.x, player.y, player.vx, player.vy, performance.now() / 1000);
      CR.Collision.drawDebug(ctx, player, CR.Samples.all);
      CR.Particles.draw(ctx);
    },
    exit: () => { CR.HUD.hide(); layer.replaceChildren(); }
  });
  function showResult(title, message, actions) {
    layer.replaceChildren();
    const panel = document.createElement("section");
    panel.className = "menu-panel compact";
    const heading = document.createElement("h1");
    heading.textContent = title;
    const copy = document.createElement("p");
    copy.className = "menu-subtitle";
    copy.textContent = message;
    const nav = document.createElement("nav");
    nav.className = "menu-actions";
    for (const [label, action, primary] of actions) nav.append(button(label, action, primary));
    panel.append(heading, copy, nav);
    layer.append(panel);
    nav.querySelector("button")?.focus({ preventScroll: true });
  }
  CR.Game.register("levelComplete", {
    enter: () => {
      CR.Storage.complete(CR.Levels.index, attempt.score);
      showResult("LEVEL COMPLETE", `${CR.Levels.current.name} cleared · Score ${attempt.score}`, [
      ["Next Level", () => CR.Game.transition("playing", { level: CR.Levels.index + 1 }), true],
      ["Replay", () => CR.Game.transition("playing", { level: CR.Levels.index })],
      ["Main Menu", () => CR.Game.transition("menu")]
      ]);
    },
    exit: () => layer.replaceChildren()
  });
  CR.Game.register("gameOver", {
    enter: data => showResult("FLIGHT ENDED", `${data?.reason || "Try again"} · You collected ${CR.Samples.all.filter(sample => sample.collected).length} samples.`, [
      ["Retry Level", () => CR.Game.transition("playing", { level: CR.Levels.index }), true],
      ["Main Menu", () => CR.Game.transition("menu")]
    ]),
    exit: () => layer.replaceChildren()
  });
  CR.Game.register("victory", {
    enter: () => {
      CR.Storage.complete(CR.Levels.index, attempt.score);
      showResult("COMET RIDER", `You crossed the deep space run with a score of ${attempt.score}. The galaxy is yours!`, [
        ["Play Again", () => CR.Game.transition("playing", { level: 0 }), true],
        ["Main Menu", () => CR.Game.transition("menu")]
      ]);
    },
    exit: () => layer.replaceChildren()
  });
  CR.Game.register("paused", {
    enter: () => showResult("PAUSED", "Take a breather. Your flight is safely suspended.", [
      ["Resume", () => CR.Game.transition("playing", { level: CR.Levels.index, resume: true }), true],
      ["Restart", () => CR.Game.transition("playing", { level: CR.Levels.index })],
      ["Level Select", () => CR.Game.transition("levelSelect")],
      ["Main Menu", () => CR.Game.transition("menu")]
    ]),
    exit: () => layer.replaceChildren()
  });
  function showLevelSelect() {
    layer.replaceChildren();
    const progress = CR.Storage.get();
    const panel = document.createElement("section");
    panel.className = "menu-panel level-panel";
    const heading = document.createElement("h1");
    heading.textContent = "LEVEL SELECT";
    const grid = document.createElement("div");
    grid.className = "level-grid";
    let selected = Math.min(progress.unlocked - 1, 4);
    CR.Levels.data.forEach((level, index) => {
      const unlocked = index < progress.unlocked;
      const card = document.createElement("button");
      card.type = "button";
      card.className = `level-card${index === selected ? " selected" : ""}`;
      card.disabled = !unlocked;
      card.setAttribute("aria-pressed", String(index === selected));
      card.innerHTML = `<span class="level-number">LEVEL ${String(index + 1).padStart(2, "0")}</span><strong></strong><span class="level-meta"></span><span class="level-best"></span>`;
      card.querySelector("strong").textContent = unlocked ? level.name : "Locked";
      card.querySelector(".level-meta").textContent = unlocked ? level.difficulty : "Complete the previous level";
      card.querySelector(".level-best").textContent = unlocked ? `Best score ${progress.bestScores[index]}` : "LOCKED";
      card.addEventListener("click", () => {
        selected = index;
        for (const other of grid.children) {
          other.classList.toggle("selected", other === card);
          other.setAttribute("aria-pressed", String(other === card));
        }
        launch.disabled = false;
      });
      grid.append(card);
    });
    const actions = document.createElement("div");
    actions.className = "level-actions";
    const back = button("Back to Menu", () => CR.Game.transition("menu"));
    const launch = button("Launch Level", () => CR.Game.transition("playing", { level: selected }), true);
    actions.append(back, launch);
    panel.append(heading, grid, actions);
    layer.append(panel);
    launch.focus({ preventScroll: true });
  }
  window.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();
    const state = CR.Game.state;
    if (key === "m") {
      CR.Menu.toggleSound();
      if (state === "menu") showMenu();
    }
    if (key === " " && (state === "playing" || state === "paused")) {
      event.preventDefault();
      if (state === "playing") CR.Game.transition("paused");
      else CR.Game.transition("playing", { level: CR.Levels.index, resume: true });
    } else if (key === "r" && ["playing", "paused", "gameOver", "levelComplete"].includes(state)) {
      event.preventDefault();
      CR.Game.transition("playing", { level: CR.Levels.index });
    }
  });
})();
