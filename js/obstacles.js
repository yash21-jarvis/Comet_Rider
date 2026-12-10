(() => {
  "use strict";
  const CR = window.CometRider = window.CometRider || {};
  let items = [];
  let elapsed = 0;
  let hitCooldown = 0;
  let hitFlash = 0;

  function load(definitions, width, height) {
    elapsed = 0;
    hitCooldown = 0;
    hitFlash = 0;
    items = definitions.map((definition, index) => ({
      ...definition,
      cx: definition.x * width,
      cy: definition.y * height,
      x: definition.x * width,
      y: definition.y * height,
      phase: index * 1.73,
      radius: definition.radius || 22
    }));
    return items;
  }
  function update(dt, player, width, height) {
    elapsed += dt;
    hitCooldown = Math.max(0, hitCooldown - dt);
    hitFlash = Math.max(0, hitFlash - dt);
    for (const item of items) {
      const swing = Math.sin(elapsed * (item.speed || .6) + item.phase);
      if (item.type === "horizontal") item.x = item.cx + swing * item.range * width;
      else if (item.type === "vertical") item.y = item.cy + swing * item.range * height;
      else if (item.type === "circular") {
        item.x = item.cx + Math.cos(elapsed * (item.speed || .6) + item.phase) * item.range * width;
        item.y = item.cy + Math.sin(elapsed * (item.speed || .6) + item.phase) * item.range * height;
      } else {
        item.x = item.cx + Math.sin(elapsed * (item.speed || .5) + item.phase) * Math.min(20, width * .02);
        item.y = item.cy + Math.sin(elapsed * (item.speed || .5) * .7 + item.phase) * 22;
      }
    }
    if (player && hitCooldown <= 0) {
      const hit = items.find(item => {
        const radius = item.radius || 22;
        return CR.Collision.circleCircle(player, { x: item.x, y: item.y, radius: item.type === "asteroid" ? radius : 18 });
      });
      if (hit) {
        hitCooldown = .85;
        hitFlash = .28;
        player.vx *= .55;
        player.vy *= .55;
        return hit;
      }
    }
    return null;
  }
  function draw(ctx) {
    for (const item of items) {
      ctx.save();
      if (item.type === "asteroid") {
        if (item.fast) {
          ctx.globalAlpha = .4 + Math.sin(elapsed * 5 + item.phase) * .18;
          ctx.strokeStyle = "#ffca8a";
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(item.x, item.y, item.radius + 11 + Math.sin(elapsed * 4) * 2, 0, Math.PI * 2); ctx.stroke();
          ctx.globalAlpha = .65;
          ctx.strokeStyle = "rgba(255, 159, 112, .65)";
          ctx.beginPath(); ctx.moveTo(item.x - item.radius - 24, item.y); ctx.lineTo(item.x - item.radius - 8, item.y); ctx.stroke();
        }
        ctx.fillStyle = item.fast ? "#a28478" : "#59677f";
        ctx.strokeStyle = item.fast ? "#ffc08a" : "#9eafc6";
        ctx.lineWidth = item.fast ? 2 : 1;
        ctx.beginPath(); ctx.arc(item.x, item.y, item.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.globalAlpha = .3;
        ctx.fillStyle = "#192238";
        ctx.beginPath(); ctx.arc(item.x - item.radius * .3, item.y - item.radius * .2, item.radius * .25, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.translate(item.x, item.y);
        ctx.rotate(.2);
        ctx.fillStyle = "#253853";
        ctx.strokeStyle = "#95c5e1";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-22, -9, 44, 18, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#c8f2ff";
        ctx.beginPath(); ctx.arc(-10, 0, 3, 0, Math.PI * 2); ctx.arc(10, 0, 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    if (hitFlash > 0) {
      ctx.fillStyle = `rgba(255, 104, 132, ${hitFlash * .18})`;
      ctx.fillRect(0, 0, CR.Game.width, CR.Game.height);
    }
  }
  CR.Obstacles = { get all() { return items; }, load, update, draw, get hitFlash() { return hitFlash; } };
})();
