(() => {
  "use strict";

  const canvas = document.querySelector("#game-canvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  let width = 0;
  let height = 0;
  let lastTime = 0;
  let stars = [];

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    stars = Array.from({ length: Math.min(180, Math.round(width * height / 6500)) }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.4 + 0.3,
      speed: Math.random() * 12 + 5,
      alpha: Math.random() * 0.6 + 0.2
    }));
  }

  function frame(time) {
    const dt = Math.min((time - lastTime) / 1000 || 0, 0.05);
    lastTime = time;
    ctx.fillStyle = "#070b1b";
    ctx.fillRect(0, 0, width, height);
    for (const star of stars) {
      star.y += star.speed * dt;
      if (star.y > height + 2) {
        star.y = -2;
        star.x = Math.random() * width;
      }
      ctx.globalAlpha = star.alpha;
      ctx.fillStyle = "#d9e7ff";
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(frame);
})();
