(() => {
  "use strict";
  const CR = window.CometRider = window.CometRider || {};
  const held = new Set();
  const player = { x: 0, y: 0, vx: 0, vy: 0, radius: 22, elapsed: 0 };
  let speedMultiplier = 1;
  const bindings = {
    left: ["ArrowLeft", "a"], right: ["ArrowRight", "d"],
    up: ["ArrowUp", "w"], down: ["ArrowDown", "s"]
  };
  window.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();
    if (Object.values(bindings).some(keys => keys.includes(key))) {
      held.add(key);
      if (CR.Game?.state === "playing") event.preventDefault();
    }
  });
  window.addEventListener("keyup", event => held.delete(event.key.toLowerCase()));
  window.addEventListener("blur", () => held.clear());

  function reset(width, height, start) {
    player.x = start?.x ?? width * .18;
    player.y = start?.y ?? height * .52;
    player.vx = 0;
    player.vy = 0;
    player.elapsed = 0;
    speedMultiplier = 1;
    held.clear();
  }

  function update(dt, width, height) {
    const acceleration = 420;
    const friction = Math.pow(.035, dt);
    const inputX = Number(bindings.right.some(key => held.has(key))) - Number(bindings.left.some(key => held.has(key)));
    const inputY = Number(bindings.down.some(key => held.has(key))) - Number(bindings.up.some(key => held.has(key)));
    player.vx += inputX * acceleration * dt;
    player.vy += inputY * acceleration * dt;
    player.vx *= friction;
    player.vy *= friction;
    const speed = Math.hypot(player.vx, player.vy);
    const maxSpeed = 250 * speedMultiplier;
    if (speed > maxSpeed) {
      player.vx *= maxSpeed / speed;
      player.vy *= maxSpeed / speed;
    }
    player.elapsed += dt;
    player.x += (player.vx + Math.sin(player.elapsed * .8) * 4) * dt;
    player.y += (player.vy + Math.cos(player.elapsed * .65) * 3) * dt;
    player.x = Math.max(player.radius + 8, Math.min(width - player.radius - 8, player.x));
    player.y = Math.max(player.radius + 8, Math.min(height - player.radius - 8, player.y));
  }

  CR.Player = Object.assign(player, { reset, update, held, setSpeedMultiplier(value) { speedMultiplier = value; } });
})();
