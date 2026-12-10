(() => {
  "use strict";
  const CR = window.CometRider = window.CometRider || {};
  const layouts = [
    [[.31,.25,"common"],[.48,.2,"common"],[.67,.27,"common"],[.8,.4,"rare"],[.7,.58,"common"],[.52,.72,"common"],[.33,.68,"rare"],[.2,.46,"common"],[.42,.46,"common"],[.84,.72,"common"]],
    [[.22,.25,"common"],[.35,.2,"common"],[.48,.3,"rare"],[.64,.18,"common"],[.8,.28,"common"],[.25,.48,"common"],[.4,.58,"common"],[.56,.5,"common"],[.73,.6,"rare"],[.85,.48,"common"],[.18,.75,"common"],[.38,.8,"common"],[.62,.76,"common"],[.8,.82,"common"],[.52,.9,"common"]]
  ];
  let samples = [];
  let effects = [];

  function load(levelIndex, width, height, definitions) {
    const layout = definitions || layouts[levelIndex] || layouts[0];
    samples = layout.map(([x, y, type], index) => ({
      id: `${levelIndex}-${index}`, x: x * width, y: y * height,
      radius: type === "rare" ? 11 : 9, type, phase: index * 1.7, collected: false
    }));
    effects = [];
    return samples;
  }
  function update(dt) {
    for (const sample of samples) sample.phase += dt * 2.4;
    for (const effect of effects) effect.life -= dt;
    effects = effects.filter(effect => effect.life > 0);
  }
  function collect(sample) {
    if (!sample || sample.collected) return false;
    sample.collected = true;
    effects.push({ x: sample.x, y: sample.y, life: .45, maxLife: .45, color: sample.type === "rare" ? "#ffd078" : "#71efff" });
    return true;
  }
  function draw(ctx) {
    for (const sample of samples) {
      if (sample.collected) continue;
      const pulse = 1 + Math.sin(sample.phase) * .12;
      const color = sample.type === "rare" ? "#ffd078" : "#71efff";
      ctx.save();
      ctx.globalAlpha = .22;
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(sample.x, sample.y, sample.radius * 2.8 * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = .96;
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(sample.x, sample.y, sample.radius * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(sample.x - 2, sample.y - 2, sample.radius * .25, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    for (const effect of effects) {
      ctx.globalAlpha = effect.life / effect.maxLife;
      ctx.strokeStyle = effect.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, 10 + (1 - effect.life / effect.maxLife) * 28, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  CR.Samples = { get all() { return samples; }, load, update, draw, collect };
})();
