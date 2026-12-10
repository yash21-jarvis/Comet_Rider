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
    effects.push({ x: sample.x, y: sample.y, life: .45, maxLife: .45, color: CR.THEME.colors.sampleOrange });
    return true;
  }
  function draw(ctx) {
    const colors = CR.THEME.colors;
    for (const sample of samples) {
      if (sample.collected) continue;
      const pulse = 1 + Math.sin(sample.phase) * .035;
      const canisterWidth = sample.type === "rare" ? 13 : 11;
      const canisterHeight = sample.type === "rare" ? 19 : 16;
      ctx.save();
      ctx.translate(sample.x, sample.y);
      ctx.rotate(Math.sin(sample.phase * .25) * .025);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = colors.border;
      ctx.strokeStyle = colors.muted;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-canisterWidth / 2, -canisterHeight / 2 + 2, canisterWidth, canisterHeight - 4, 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = colors.sampleOrange;
      ctx.fillRect(-canisterWidth / 2 - 1, -canisterHeight / 2, canisterWidth + 2, 4);
      ctx.fillRect(-canisterWidth / 2 - 1, canisterHeight / 2 - 4, canisterWidth + 2, 4);
      ctx.fillStyle = colors.ionBlue;
      ctx.globalAlpha = .6;
      ctx.fillRect(-canisterWidth / 2 + 2, -canisterHeight / 2 + 6, 2, canisterHeight - 12);
      if (sample.type === "rare") {
        ctx.globalAlpha = 1;
        ctx.fillStyle = colors.dustGold;
        ctx.fillRect(canisterWidth / 2 - 3, -canisterHeight / 2 + 5, 2, canisterHeight - 10);
      }
      ctx.restore();
    }
    for (const effect of effects) {
      ctx.globalAlpha = effect.life / effect.maxLife;
      ctx.strokeStyle = effect.color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, 10 + (1 - effect.life / effect.maxLife) * 28, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  CR.Samples = { get all() { return samples; }, load, update, draw, collect };
})();
