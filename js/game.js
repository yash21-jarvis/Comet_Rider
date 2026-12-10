(() => {
  "use strict";
  const CR = window.CometRider = window.CometRider || {};
  const canvas = document.querySelector("#game-canvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  const states = new Map();
  let stateName = "menu";
  let stateData = {};
  let width = 0;
  let height = 0;
  let lastTime = 0;
  let started = false;
  let stateEntered = false;

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (CR.Environment) CR.Environment.configure(width, height);
    if (states.get(stateName)?.resize) states.get(stateName).resize(width, height);
  }

  function transition(next, data = {}) {
    if (!states.has(next)) throw new Error(`Unknown game state: ${next}`);
    const current = states.get(stateName);
    if (stateEntered && current.exit) current.exit(next);
    stateName = next;
    stateData = data;
    const target = states.get(stateName);
    if (target.enter) target.enter(data);
    stateEntered = true;
  }

  function frame(time) {
    if (!started) return;
    const dt = Math.min(Math.max((time - lastTime) / 1000 || 0, 0), 0.05);
    lastTime = time;
    const state = states.get(stateName);
    if (state.update) state.update(dt, stateData);
    if (CR.Particles) CR.Particles.update(dt);
    ctx.fillStyle = CR.THEME.colors.spaceBlack;
    ctx.fillRect(0, 0, width, height);
    if (CR.Environment) {
      CR.Environment.update(dt);
      CR.Environment.draw(ctx, width, height);
    }
    if (state.render) {
      ctx.save();
      if (CR.Particles) {
        const offset = CR.Particles.offset();
        ctx.translate(offset.x, offset.y);
      }
      state.render(ctx, width, height, stateData);
      ctx.restore();
    }
    requestAnimationFrame(frame);
  }

  CR.Game = {
    canvas, ctx,
    get width() { return width; },
    get height() { return height; },
    get state() { return stateName; },
    get stateData() { return stateData; },
    register(name, state) { states.set(name, state); },
    transition,
    start() {
      if (started) return;
      started = true;
      resize();
      transition(stateName);
      requestAnimationFrame(frame);
    }
  };
  states.set("playing", {
    enter: () => { if (CR.Menu) CR.Menu.hide(); },
    render: (renderCtx) => {
      if (CR.Comet) CR.Comet.draw(renderCtx, width * .5, height * .53, 0, 0, 0);
    }
  });
  window.addEventListener("resize", resize);
})();
