(() => {
  "use strict";
  const CR = window.CometRider = window.CometRider || {};
  let score = 0;
  let combo = 0;
  let sincePickup = Infinity;
  let popups = [];
  let timeBonusAwarded = false;
  function reset() {
    score = 0;
    combo = 0;
    sincePickup = Infinity;
    popups = [];
    timeBonusAwarded = false;
  }
  function pickup(type) {
    combo = sincePickup <= 3 ? combo + 1 : 1;
    sincePickup = 0;
    const base = type === "rare" ? 300 : 100;
    const bonus = Math.max(0, combo - 1) * 25;
    const gained = base + bonus;
    score += gained;
    popups.push({ x: CR.Player.x, y: CR.Player.y - 24, text: `+${gained}${combo > 1 ? `  x${combo}` : ""}`, life: 1.15 });
    return score;
  }
  function finish(timeLeft) {
    if (!timeBonusAwarded && Number.isFinite(timeLeft)) {
      timeBonusAwarded = true;
      const bonus = Math.floor(Math.max(0, timeLeft)) * 5;
      score += bonus;
      if (bonus > 0) popups.push({ x: CR.Game.width / 2, y: 120, text: `TIME BONUS +${bonus}`, life: 1.8 });
    }
    return score;
  }
  function update(dt) {
    sincePickup += dt;
    for (const popup of popups) {
      popup.life -= dt;
      popup.y -= 24 * dt;
    }
    popups = popups.filter(popup => popup.life > 0);
  }
  function draw(ctx) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "600 15px 'DM Mono', monospace";
    for (const popup of popups) {
      ctx.globalAlpha = Math.min(1, popup.life);
      ctx.fillStyle = CR.THEME.colors.dustGold;
      ctx.shadowColor = CR.THEME.alpha("dustGold", .35);
      ctx.shadowBlur = 2;
      ctx.fillText(popup.text, popup.x, popup.y);
    }
    ctx.restore();
  }
  CR.Scoring = { reset, pickup, finish, update, draw, get score() { return score; } };
})();
