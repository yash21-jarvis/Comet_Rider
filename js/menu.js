(() => {
  "use strict";
  const CR = window.CometRider;
  const layer = document.querySelector("#ui-layer");
  let muted = false;

  function button(label, action, primary = false) {
    const element = document.createElement("button");
    element.className = `menu-button${primary ? " primary" : ""}`;
    element.type = "button";
    element.textContent = label;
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
    eyebrow.textContent = "A COSMIC COLLECTION";
    const title = document.createElement("h1");
    title.textContent = "COMET RIDER";
    const subtitle = document.createElement("p");
    subtitle.className = "menu-subtitle";
    subtitle.textContent = "Find your way through the starlit unknown.";
    const actions = document.createElement("nav");
    actions.className = "menu-actions";
    actions.setAttribute("aria-label", "Main menu actions");
    actions.append(
      button("Start Game", () => CR.Game.transition("playing", { level: 0 }), true),
      button("Level Select", () => CR.Game.transition("levelSelect")),
      button("Instructions", () => CR.Game.transition("instructions")),
      button(`Sound: ${muted ? "Off" : "On"}`, () => {
        muted = !muted;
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
    setMuted(value) { muted = Boolean(value); },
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

  CR.Game.register("menu", { enter: showMenu, exit: () => layer.replaceChildren() });
  CR.Game.register("levelSelect", {
    enter: () => CR.Menu.renderScreen("LEVEL SELECT", "Choose a level to begin."),
    exit: () => layer.replaceChildren()
  });
  CR.Game.register("instructions", {
    enter: () => CR.Menu.renderScreen("HOW TO RIDE", "Move with Arrow keys or WASD. Collect glowing samples and avoid obstacles. Press Space to pause."),
    exit: () => layer.replaceChildren()
  });
  CR.Game.register("credits", {
    enter: () => CR.Menu.renderScreen("CREDITS", "Designed for curious explorers. Built with HTML Canvas and JavaScript."),
    exit: () => layer.replaceChildren()
  });
  CR.Game.register("playing", {
    enter: data => {
      layer.replaceChildren();
      const level = CR.Levels.load(data?.level ?? 0, CR.Game.width, CR.Game.height);
      CR.Player.reset(CR.Game.width, CR.Game.height, level.start);
      CR.Obstacles.load(level.obstacles, CR.Game.width, CR.Game.height);
      CR.HUD.show();
    },
    update: dt => {
      CR.Player.update(dt, CR.Game.width, CR.Game.height);
      CR.Samples.update(dt);
      CR.Obstacles.update(dt, CR.Player, CR.Game.width, CR.Game.height);
      for (const sample of CR.Samples.all) {
        if (!sample.collected && CR.Collision.circleCircle(CR.Player, sample)) CR.Samples.collect(sample);
      }
      CR.HUD.update();
    },
    render: ctx => {
      CR.Obstacles.draw(ctx);
      CR.Samples.draw(ctx);
      const player = CR.Player;
      CR.Comet.draw(ctx, player.x, player.y, player.vx, player.vy, performance.now() / 1000);
      CR.Collision.drawDebug(ctx, player, CR.Samples.all);
    },
    exit: () => { CR.HUD.hide(); layer.replaceChildren(); }
  });
})();
