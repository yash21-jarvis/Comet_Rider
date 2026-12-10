(() => {
  "use strict";
  const CR = window.CometRider = window.CometRider || {};
  let particles = [];
  let shakeTime = 0;
  function burst(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 35 + Math.random() * 145;
      const life = .35 + Math.random() * .55;
      particles.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        radius: 1 + Math.random() * 2.4, color, life, maxLife: life
      });
    }
  }
  function update(dt) {
    shakeTime = Math.max(0, shakeTime - dt);
    for (const particle of particles) {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vx *= Math.pow(.2, dt);
      particle.vy *= Math.pow(.2, dt);
      particle.life -= dt;
    }
    particles = particles.filter(particle => particle.life > 0);
  }
  function draw(ctx) {
    ctx.save();
    for (const particle of particles) {
      ctx.globalAlpha = particle.life / particle.maxLife;
      ctx.fillStyle = particle.color;
      ctx.beginPath(); ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  CR.Particles = {
    burst, update, draw,
    shake() { shakeTime = .28; },
    offset() {
      if (shakeTime <= 0) return { x: 0, y: 0 };
      return { x: (Math.random() - .5) * 9 * shakeTime / .28, y: (Math.random() - .5) * 9 * shakeTime / .28 };
    }
  };
})();
