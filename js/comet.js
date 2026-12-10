(() => {
  "use strict";
  const CR = window.CometRider = window.CometRider || {};
  function draw(ctx, x, y, vx, vy, time) {
    const colors = CR.THEME.colors;
    const angle = Math.atan2(vy * .35, vx * .35);
    const tailLength = 92 + Math.min(Math.hypot(vx, vy) * 2, 70);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    const ionTail = ctx.createLinearGradient(-tailLength, 0, 5, 0);
    ionTail.addColorStop(0, CR.THEME.alpha("ionBlue", 0));
    ionTail.addColorStop(.7, CR.THEME.alpha("ionBlue", .08));
    ionTail.addColorStop(1, CR.THEME.alpha("ionBlue", .4));
    ctx.fillStyle = ionTail;
    ctx.beginPath();
    ctx.moveTo(-tailLength, 0);
    ctx.quadraticCurveTo(-tailLength * .45, -8 - Math.sin(time * 2) * 2, 5, -5);
    ctx.lineTo(7, 5);
    ctx.quadraticCurveTo(-tailLength * .4, 10 + Math.cos(time * 1.7) * 2, -tailLength, 0);
    ctx.fill();

    ctx.strokeStyle = CR.THEME.alpha("dustGold", .5);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-tailLength * .94, 8);
    ctx.quadraticCurveTo(-tailLength * .46, 22 + Math.sin(time * 1.3) * 2, 2, 7);
    ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const progress = (i / 7 + (time * .07) % 1) % 1;
      ctx.globalAlpha = .4 * (1 - progress);
      ctx.fillStyle = i % 2 ? colors.ionBlue : colors.dustGold;
      ctx.beginPath();
      ctx.arc(-progress * tailLength, Math.sin(time * 1.4 + i) * (2 + progress * 5), .7 + (1 - progress), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.fillStyle = colors.rockGray;
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-13, -2);
    ctx.lineTo(-9, -11);
    ctx.lineTo(-1, -14);
    ctx.lineTo(8, -9);
    ctx.lineTo(13, -2);
    ctx.lineTo(10, 7);
    ctx.lineTo(2, 12);
    ctx.lineTo(-8, 9);
    ctx.lineTo(-13, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = CR.THEME.alpha("spaceBlack", .56);
    ctx.beginPath(); ctx.ellipse(-5, -4, 3.2, 2.2, -.25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(4, 4, 2.2, 1.6, .3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = CR.THEME.alpha("border", .9);
    ctx.beginPath(); ctx.arc(-5, -4, 1.7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(4, 4, 1.1, 0, Math.PI * 2); ctx.fill();

    const warmRim = ctx.createLinearGradient(3, -8, 14, 2);
    warmRim.addColorStop(0, CR.THEME.alpha("dustGold", .55));
    warmRim.addColorStop(1, CR.THEME.alpha("dustGold", 0));
    ctx.fillStyle = warmRim;
    ctx.beginPath(); ctx.ellipse(6, -1, 5, 8, .2, -Math.PI / 2, Math.PI / 2); ctx.fill();

    ctx.fillStyle = colors.panel;
    ctx.beginPath(); ctx.ellipse(1, -13, 3.5, 4.5, -.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 1.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(1, -10); ctx.lineTo(3, -7);
    ctx.moveTo(2, -9); ctx.lineTo(-2, -5);
    ctx.moveTo(2, -9); ctx.lineTo(6, -6);
    ctx.stroke();
    ctx.restore();
  }
  CR.Comet = { draw };
})();
