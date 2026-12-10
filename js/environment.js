(() => {
  "use strict";
  const CR = window.CometRider = window.CometRider || {};
  const layers = [[], [], []];
  const dust = [];
  let time = 0;
  let seed = 49211;

  function random() {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  }

  function configure(width, height) {
    layers.forEach((layer, index) => {
      layer.length = 0;
      const count = [90, 60, 34][index];
      for (let i = 0; i < count; i++) {
        layer.push({
          x: random() * width,
          y: random() * height,
          radius: (random() * 1.1 + .35) * (index + 1) * .55,
          alpha: random() * .55 + .22,
          speed: (8 + random() * 15) * (index + 1) * .32,
          twinkle: random() * 5
        });
      }
    });
    dust.length = 0;
    for (let i = 0; i < 36; i++) {
      dust.push({ x: random() * width, y: random() * height, r: random() * 1.4 + .4, speed: random() * 8 + 4 });
    }
  }

  function update(dt) {
    time += dt;
    const width = CR.Game?.width || innerWidth;
    const height = CR.Game?.height || innerHeight;
    for (const [index, layer] of layers.entries()) {
      for (const star of layer) {
        star.x -= star.speed * dt;
        if (star.x < -2) { star.x = width + 2; star.y = random() * height; }
      }
      void index;
    }
    for (const speck of dust) {
      speck.x -= speck.speed * dt;
      if (speck.x < -4) { speck.x = width + 4; speck.y = random() * height; }
    }
  }

  function draw(ctx, width, height) {
    const glow = (x, y, radius, color) => {
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, "rgba(14, 23, 55, 0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    };
    glow(width * .23 + Math.sin(time * .08) * 18, height * .32, Math.max(width, height) * .5, "rgba(67, 55, 151, .17)");
    glow(width * .77, height * .72 + Math.cos(time * .07) * 14, Math.max(width, height) * .38, "rgba(27, 105, 154, .13)");
    const planetX = width * .83;
    const planetY = height * .2;
    const planetR = Math.min(width, height) * .065;
    ctx.save();
    ctx.globalAlpha = .68;
    ctx.fillStyle = "#202d62";
    ctx.beginPath(); ctx.arc(planetX, planetY, planetR, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(147, 161, 255, .35)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(planetX, planetY, planetR * 1.7, planetR * .45, -.25, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    for (const [index, layer] of layers.entries()) {
      for (const star of layer) {
        ctx.globalAlpha = star.alpha * (.72 + Math.sin(time * 2 + star.twinkle) * .25);
        ctx.fillStyle = index === 2 ? "#ffffff" : "#b9d1ff";
        ctx.beginPath(); ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = .22;
    ctx.fillStyle = "#9ceaff";
    for (const speck of dust) {
      ctx.beginPath(); ctx.arc(speck.x, speck.y, speck.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  CR.Environment = { configure, update, draw };
})();
