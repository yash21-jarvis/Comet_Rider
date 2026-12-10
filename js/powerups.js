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
    items = definitions.map(item => ({
      ...item, x: item.x * width, y: item.y * height, radius: 13, collected: false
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
      if (!item.collected && CR.Collision.circleCircle(player, item)) {
        item.collected = true;
        if (item.type === "shield") { shieldAvailable = true; shieldLeft = 22; }
        if (item.type === "magnet") magnetLeft = 12;
        CR.Audio.pickup("rare");
        CR.Particles.burst(item.x, item.y, item.type === "shield" ? CR.THEME.colors.okGreen : CR.THEME.colors.ionBlue, 10);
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
    const colors = CR.THEME.colors;
    if (lane) {
      ctx.save();
      ctx.fillStyle = CR.THEME.alpha("ionBlue", .08);
      ctx.strokeStyle = CR.THEME.alpha("ionBlue", .45);
      ctx.setLineDash([12, 12]);
      ctx.fillRect(lane.x, lane.y, lane.width, lane.height);
      ctx.strokeRect(lane.x, lane.y, lane.width, lane.height);
      ctx.restore();
    }
    for (const item of items) {
      if (item.collected) continue;
      const color = item.type === "shield" ? colors.okGreen : colors.ionBlue;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.strokeRect(item.x - 8, item.y - 8, 16, 16);
      ctx.fillStyle = colors.panel;
      ctx.fillRect(item.x - 5, item.y - 5, 10, 10);
      ctx.fillStyle = color;
      if (item.type === "shield") {
        ctx.beginPath();
        ctx.moveTo(item.x, item.y - 5);
        ctx.lineTo(item.x + 4, item.y - 3);
        ctx.lineTo(item.x + 3, item.y + 2);
        ctx.lineTo(item.x, item.y + 5);
        ctx.lineTo(item.x - 3, item.y + 2);
        ctx.lineTo(item.x - 4, item.y - 3);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(item.x, item.y, 3, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = colors.ionBlue;
        ctx.beginPath(); ctx.arc(item.x, item.y, 6, Math.PI * .15, Math.PI * .85); ctx.stroke();
        ctx.beginPath(); ctx.arc(item.x, item.y, 6, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      }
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
