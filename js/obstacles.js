(() => {
  "use strict";
  const CR = window.CometRider = window.CometRider || {};
  let items = [];
  let hazards = [];
  let elapsed = 0;
  let hitCooldown = 0;
  let hitFlash = 0;

  function load(definitions, width, height, hazardDefinitions = []) {
    elapsed = 0;
    hitCooldown = 0;
    hitFlash = 0;
    hazards = hazardDefinitions.map(item => ({
      ...item,
      x: item.x * width,
      y: item.y * height,
      radius: item.radius || 100,
      phase: item.phase || 0
    }));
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
    for (const hazard of hazards) {
      if (hazard.type === "well") {
        const dx = hazard.x - player.x;
        const dy = hazard.y - player.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 0 && distance < hazard.radius) {
          const force = (hazard.strength || 18) * (1 - distance / hazard.radius);
          player.vx += dx / distance * force * dt;
          player.vy += dy / distance * force * dt;
        }
      }
    }
    if (player && hitCooldown <= 0) {
      const hit = items.find(item => {
        const radius = item.radius || 22;
        return CR.Collision.circleCircle(player, { x: item.x, y: item.y, radius: item.type === "asteroid" ? radius : 18 });
      });
      const activeFlare = hazards.find(hazard => {
        if (hazard.type !== "flare") return false;
        const period = hazard.period || 7;
        const cycle = (elapsed + hazard.phase) % period;
        const active = cycle >= 1.5 && cycle < 2.85;
        const beamWidth = hazard.width * width;
        return active && Math.abs(player.y - hazard.y) < player.radius + 5 &&
          Math.abs(player.x - hazard.x) < beamWidth / 2;
      });
      if (hit || activeFlare) {
        hitCooldown = .85;
        hitFlash = .28;
        player.vx *= .55;
        player.vy *= .55;
        return hit || activeFlare;
      }
    }
    return null;
  }
  function draw(ctx) {
    const colors = CR.THEME.colors;
    for (const item of items) {
      ctx.save();
      if (item.type === "asteroid") {
        if (item.fast) {
          ctx.strokeStyle = CR.THEME.alpha("sampleOrange", .6);
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 5]);
          ctx.beginPath(); ctx.arc(item.x, item.y, item.radius + 10, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
        }
        const surface = ctx.createRadialGradient(item.x + item.radius * .35, item.y - item.radius * .32, 1, item.x, item.y, item.radius * 1.2);
        surface.addColorStop(0, colors.rockGray);
        surface.addColorStop(.7, colors.border);
        surface.addColorStop(1, colors.spaceBlack);
        ctx.fillStyle = surface;
        ctx.strokeStyle = colors.muted;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(item.x, item.y, item.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = CR.THEME.alpha("spaceBlack", .56);
        ctx.beginPath(); ctx.arc(item.x - item.radius * .3, item.y - item.radius * .2, item.radius * .24, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(item.x + item.radius * .24, item.y + item.radius * .27, item.radius * .14, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = CR.THEME.alpha("muted", .45);
        ctx.beginPath(); ctx.arc(item.x - item.radius * .3, item.y - item.radius * .2, item.radius * .24, Math.PI * 1.1, Math.PI * 1.8); ctx.stroke();
      } else {
        ctx.translate(item.x, item.y);
        ctx.rotate(.2);
        ctx.fillStyle = colors.panel;
        ctx.strokeStyle = colors.rockGray;
        ctx.lineWidth = 2;
        ctx.fillRect(-22, -9, 44, 18);
        ctx.strokeRect(-22, -9, 44, 18);
        ctx.fillStyle = colors.border;
        ctx.fillRect(-17, -6, 34, 12);
        ctx.fillStyle = colors.ionBlue;
        ctx.fillRect(-14, -2, 5, 4);
        ctx.fillRect(9, -2, 5, 4);
      }
      ctx.restore();
    }
    for (const hazard of hazards) {
      if (hazard.type === "well") {
        ctx.save();
        ctx.strokeStyle = CR.THEME.alpha("ionBlue", .38);
        ctx.lineWidth = 1;
        ctx.setLineDash([7, 7]);
        for (let ring = 0; ring < 3; ring++) {
          ctx.globalAlpha = .45 - ring * .08;
          ctx.beginPath();
          ctx.ellipse(hazard.x, hazard.y, hazard.radius * (.45 + ring * .18), hazard.radius * (.45 + ring * .18) * .6, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      } else if (hazard.type === "flare") {
        const period = hazard.period || 7;
        const cycle = (elapsed + hazard.phase) % period;
        const warning = cycle < 1.5;
        const active = cycle >= 1.5 && cycle < 2.85;
        const beamWidth = hazard.width * CR.Game.width;
        ctx.save();
        if (warning) {
          ctx.globalAlpha = .65;
          ctx.fillStyle = CR.THEME.alpha("warningRed", .14);
          ctx.fillRect(hazard.x - beamWidth / 2, hazard.y - 24, beamWidth, 48);
          ctx.save();
          ctx.beginPath();
          ctx.rect(hazard.x - beamWidth / 2, hazard.y - 24, beamWidth, 48);
          ctx.clip();
          ctx.strokeStyle = CR.THEME.alpha("warningRed", .72);
          ctx.lineWidth = 1;
          for (let stripe = -48; stripe < beamWidth + 48; stripe += 16) {
            ctx.beginPath();
            ctx.moveTo(hazard.x - beamWidth / 2 + stripe, hazard.y + 24);
            ctx.lineTo(hazard.x - beamWidth / 2 + stripe + 48, hazard.y - 24);
            ctx.stroke();
          }
          ctx.restore();
        }
        if (active) {
          ctx.strokeStyle = colors.warningRed;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(hazard.x - beamWidth / 2, hazard.y);
          ctx.lineTo(hazard.x + beamWidth / 2, hazard.y);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    if (hitFlash > 0) {
      ctx.globalAlpha = hitFlash / .28 * .65;
      ctx.strokeStyle = colors.warningRed;
      ctx.lineWidth = 2;
      ctx.strokeRect(4, 4, CR.Game.width - 8, CR.Game.height - 8);
      ctx.globalAlpha = 1;
    }
  }
  CR.Obstacles = { get all() { return items; }, get hazards() { return hazards; }, load, update, draw, get hitFlash() { return hitFlash; } };
})();
