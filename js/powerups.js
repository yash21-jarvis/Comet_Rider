(() => {
  "use strict";
  const CR = window.CometRider = window.CometRider || {};
  let lane = null;
  let items = [];
  let boostLeft = 0;
  let magnetLeft = 0;
  let shieldLeft = 0;
  let shieldAvailable = false;
  function load(definitions = [], boostLane, width, height) {
    lane = boostLane ? {
      x: boostLane.x * width,
      y: boostLane.y * height - boostLane.height * height / 2,
      width: boostLane.width * width,
      height: boostLane.height * height
    } : null;
    items = definitions.map((item, index) => ({
      ...item, x: item.x * width, y: item.y * height, radius: 13, phase: index * 2, collected: false
    }));
    boostLeft = magnetLeft = shieldLeft = 0;
    shieldAvailable = false;
  }
  function update(dt, player) {
    boostLeft = Math.max(0, boostLeft - dt);
    magnetLeft = Math.max(0, magnetLeft - dt);
    if (shieldAvailable) {
      shieldLeft = Math.max(0, shieldLeft - dt);
      if (shieldLeft === 0) shieldAvailable = false;
    }
    if (lane && CR.Collision.circleRect(player, lane)) {
      if (boostLeft <= dt) CR.Audio.boost();
      boostLeft = Math.max(boostLeft, 1.5);
    }
    player.setSpeedMultiplier(boostLeft > 0 ? 1.55 : 1);
    for (const item of items) {
      item.phase += dt * 2;
      if (!item.collected && CR.Collision.circleCircle(player, item)) {
        item.collected = true;
        if (item.type === "shield") { shieldAvailable = true; shieldLeft = 22; }
        if (item.type === "magnet") magnetLeft = 12;
        CR.Audio.pickup("rare");
        CR.Particles.burst(item.x, item.y, item.type === "shield" ? "#8ef7d0" : "#c5a5ff", 16);
      }
    }
  }
  function pullSamples(dt, player, samples) {
    if (magnetLeft <= 0) return;
    for (const sample of samples) {
      if (sample.collected) continue;
      const dx = player.x - sample.x;
      const dy = player.y - sample.y;
      const distance = Math.hypot(dx, dy);
      if (distance > 0 && distance < 170) {
        const step = Math.min(distance, 115 * dt);
        sample.x += dx / distance * step;
        sample.y += dy / distance * step;
      }
    }
  }
  function absorbHit() {
    if (!shieldAvailable) return false;
    shieldAvailable = false;
    shieldLeft = 0;
    return true;
  }
  function draw(ctx) {
    if (lane) {
      ctx.save();
      ctx.fillStyle = "rgba(80, 233, 255, .09)";
      ctx.strokeStyle = "rgba(113, 236, 255, .45)";
      ctx.setLineDash([12, 12]);
      ctx.fillRect(lane.x, lane.y, lane.width, lane.height);
      ctx.strokeRect(lane.x, lane.y, lane.width, lane.height);
      ctx.restore();
    }
    for (const item of items) {
      if (item.collected) continue;
      const color = item.type === "shield" ? "#8ef7d0" : "#c5a5ff";
      ctx.save();
      ctx.globalAlpha = .85 + Math.sin(item.phase) * .15;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(item.x, item.y, item.radius + 3, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(item.x, item.y, item.radius * .55, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
  CR.Powerups = {
    load, update, pullSamples, absorbHit, draw,
    get status() {
      if (shieldAvailable) return { label: "Shield", remaining: shieldLeft, duration: 22 };
      if (magnetLeft > 0) return { label: "Magnet", remaining: magnetLeft, duration: 12 };
      if (boostLeft > 0) return { label: "Boost", remaining: boostLeft, duration: 1.5 };
      return null;
    }
  };
})();
