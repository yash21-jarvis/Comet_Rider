(() => {
  "use strict";
  const CR = window.CometRider = window.CometRider || {};
  function draw(ctx, x, y, vx, vy, time) {
    const angle = Math.atan2(vy * .35, vx * .35);
    const tailLength = 92 + Math.min(Math.hypot(vx, vy) * 2, 70);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const tail = ctx.createLinearGradient(-tailLength, 0, 4, 0);
    tail.addColorStop(0, "rgba(90, 177, 255, 0)");
    tail.addColorStop(.58, "rgba(92, 178, 255, .13)");
    tail.addColorStop(1, "rgba(181, 244, 255, .86)");
    ctx.fillStyle = tail;
    ctx.beginPath();
    ctx.moveTo(-tailLength, 0);
    ctx.quadraticCurveTo(-tailLength * .45, -13 - Math.sin(time * 5) * 3, 5, -8);
    ctx.lineTo(8, 8);
    ctx.quadraticCurveTo(-tailLength * .4, 16 + Math.cos(time * 4) * 3, -tailLength, 0);
    ctx.fill();
    for (let i = 0; i < 9; i++) {
      const progress = (i / 9 + (time * .17) % 1) % 1;
      ctx.globalAlpha = .68 * (1 - progress);
      ctx.fillStyle = i % 2 ? "#84d9ff" : "#c0f7ff";
      ctx.beginPath();
      ctx.arc(-progress * tailLength, Math.sin(time * 3 + i) * (3 + progress * 9), 1 + (1 - progress) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 27);
    halo.addColorStop(0, "rgba(255,255,255,.95)");
    halo.addColorStop(.25, "rgba(143,232,255,.9)");
    halo.addColorStop(1, "rgba(66,166,255,0)");
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#eaffff";
    ctx.beginPath(); ctx.arc(0, 0, 8 + Math.sin(time * 6) * .8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffe2b8";
    ctx.beginPath(); ctx.ellipse(-1, -8, 4, 5, -.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#18213c"; ctx.lineWidth = 2.2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-1, -7); ctx.lineTo(2, -13); ctx.lineTo(5, -12); ctx.moveTo(0, -5); ctx.lineTo(-4, -1); ctx.moveTo(0, -5); ctx.lineTo(4, -2); ctx.stroke();
    ctx.restore();
  }
  CR.Comet = { draw };
})();
