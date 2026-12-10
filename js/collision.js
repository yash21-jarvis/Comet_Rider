(() => {
  "use strict";
  const CR = window.CometRider = window.CometRider || {};
  function circleCircle(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const radius = a.radius + b.radius;
    return dx * dx + dy * dy <= radius * radius;
  }
  function circleRect(circle, rect) {
    const x = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
    const y = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));
    const dx = circle.x - x;
    const dy = circle.y - y;
    return dx * dx + dy * dy <= circle.radius * circle.radius;
  }
  let debug = false;
  window.addEventListener("keydown", event => {
    if (event.key.toLowerCase() === "d" && CR.Game?.state === "playing") {
      debug = !debug;
    }
  });
  function drawDebug(ctx, player, samples) {
    if (!debug) return;
    ctx.save();
    ctx.strokeStyle = CR.THEME.colors.warningRed;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2); ctx.stroke();
    for (const sample of samples) if (!sample.collected) {
      ctx.beginPath(); ctx.arc(sample.x, sample.y, sample.radius, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
  CR.Collision = { circleCircle, circleRect, drawDebug, get debug() { return debug; } };
})();
