(() => {
  "use strict";
  const CR = window.CometRider = window.CometRider || {};
  const layers = [[], [], []];
  const dust = [];
  let seed = 49211;

  function random() {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  }

  function configure(width, height) {
    layers.forEach((layer, index) => {
      layer.length = 0;
      for (let i = 0; i < [90, 60, 34][index]; i++) {
        layer.push({
          x: random() * width,
          y: random() * height,
          radius: (random() * .8 + .35) * (index + 1) * .45,
          alpha: random() * .28 + .15,
          speed: (8 + random() * 15) * (index + 1) * .32
        });
      }
    });
    dust.length = 0;
    for (let i = 0; i < 30; i++) {
      dust.push({ x: random() * width, y: random() * height, r: random() * 1.1 + .35, speed: random() * 7 + 3 });
    }
  }

  function update(dt) {
    const width = CR.Game?.width || innerWidth;
    const height = CR.Game?.height || innerHeight;
    for (const layer of layers) {
      for (const star of layer) {
        star.x -= star.speed * dt;
        if (star.x < -2) { star.x = width + 2; star.y = random() * height; }
      }
    }
    for (const speck of dust) {
      speck.x -= speck.speed * dt;
      if (speck.x < -4) { speck.x = width + 4; speck.y = random() * height; }
    }
  }

  function draw(ctx, width, height) {
    const colors = CR.THEME.colors;
    const glow = (x, y, radius, color) => {
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, CR.THEME.alpha("spaceBlack", 0));
      ctx.fillStyle = gradient;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    };
    glow(width * .24, height * .38, Math.max(width, height) * .44, CR.THEME.alpha("ionBlue", .035));
    glow(width * .63, height * .82, Math.max(width, height) * .34, CR.THEME.alpha("ionBlue", .025));

    const sunX = width * .98;
    const sunY = height * .34;
    const sunRadius = Math.max(width, height) * .34;
    glow(sunX, sunY, sunRadius, CR.THEME.alpha("dustGold", .1));

    const planetX = width * .82;
    const planetY = height * .21;
    const planetR = Math.min(width, height) * .062;
    const planet = ctx.createRadialGradient(planetX + planetR * .55, planetY - planetR * .2, planetR * .08, planetX, planetY, planetR);
    planet.addColorStop(0, colors.rockGray);
    planet.addColorStop(.72, colors.border);
    planet.addColorStop(1, colors.spaceBlack);
    ctx.save();
    ctx.globalAlpha = .72;
    ctx.fillStyle = planet;
    ctx.beginPath(); ctx.arc(planetX, planetY, planetR, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = CR.THEME.alpha("dustGold", .28);
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(planetX, planetY, planetR * 1.6, planetR * .35, -.2, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    for (const layer of layers) {
      for (const star of layer) {
        ctx.globalAlpha = star.alpha;
        ctx.fillStyle = colors.ionBlue;
        ctx.beginPath(); ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = .42;
    ctx.fillStyle = colors.dustGold;
    for (const speck of dust) {
      ctx.beginPath(); ctx.arc(speck.x, speck.y, speck.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  CR.Environment = { configure, update, draw };
})();
