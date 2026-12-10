(() => {
  "use strict";
  const CR = window.CometRider = window.CometRider || {};
  const data = [
    { name: "Comet Training", difficulty: "Easy", required: 8, timeLimit: null, start: [.16,.52], samples: [[.31,.25,"common"],[.48,.2,"common"],[.67,.27,"common"],[.8,.4,"rare"],[.7,.58,"common"],[.52,.72,"common"],[.33,.68,"rare"],[.2,.46,"common"],[.42,.46,"common"],[.84,.72,"common"]], obstacles: [], hazards: [] },
    { name: "Moving Blockers", difficulty: "Easy", required: 12, timeLimit: 90, start: [.12,.5], samples: [[.22,.25,"common"],[.35,.2,"common"],[.48,.3,"rare"],[.64,.18,"common"],[.8,.28,"common"],[.25,.48,"common"],[.4,.58,"common"],[.56,.5,"common"],[.73,.6,"rare"],[.85,.48,"common"],[.18,.75,"common"],[.38,.8,"common"],[.62,.76,"common"],[.8,.82,"common"],[.52,.9,"common"]], obstacles: [{type:"horizontal",x:.4,y:.4,range:.12,speed:.7},{type:"vertical",x:.68,y:.5,range:.14,speed:.55},{type:"circular",x:.82,y:.58,range:.08,speed:.8}], hazards: [] },
    { name: "Asteroid Belt", difficulty: "Medium", required: 14, timeLimit: 80, start: [.12,.5], samples: [[.2,.2,"common"],[.31,.27,"common"],[.42,.18,"rare"],[.55,.25,"common"],[.7,.18,"common"],[.84,.3,"common"],[.2,.43,"rare"],[.34,.49,"common"],[.5,.42,"common"],[.65,.5,"rare"],[.82,.48,"common"],[.23,.7,"common"],[.39,.78,"common"],[.55,.69,"common"],[.7,.79,"rare"],[.85,.72,"common"],[.47,.9,"common"],[.9,.9,"common"]], obstacles: [{type:"asteroid",x:.35,y:.34,radius:22,speed:.4},{type:"asteroid",x:.62,y:.34,radius:30,speed:.3},{type:"asteroid",x:.78,y:.64,radius:17,speed:.9,fast:true}], hazards: [] },
    { name: "Solar Storm", difficulty: "Hard", required: 16, timeLimit: 75, start: [.1,.5], samples: [[.18,.2,"common"],[.29,.29,"common"],[.42,.2,"rare"],[.57,.28,"common"],[.72,.18,"common"],[.86,.27,"common"],[.22,.42,"common"],[.38,.48,"rare"],[.53,.42,"common"],[.68,.5,"common"],[.84,.44,"rare"],[.16,.67,"common"],[.32,.76,"common"],[.48,.69,"common"],[.64,.8,"rare"],[.8,.7,"common"],[.4,.9,"common"],[.9,.88,"common"],[.57,.58,"common"],[.27,.55,"common"]], obstacles: [{type:"horizontal",x:.4,y:.36,range:.14,speed:.8},{type:"vertical",x:.76,y:.6,range:.12,speed:.65},{type:"asteroid",x:.6,y:.34,radius:20,speed:.7}], hazards: [{type:"flare",x:.52,y:.52,width:.34,period:7,phase:0},{type:"flare",x:.28,y:.7,width:.24,period:8,phase:4},{type:"well",x:.78,y:.3,radius:110,strength:22,period:11}] },
    { name: "Deep Space Run", difficulty: "Expert", required: 18, timeLimit: 70, start: [.09,.52], samples: [[.18,.2,"common"],[.28,.27,"common"],[.4,.18,"rare"],[.52,.28,"common"],[.64,.2,"common"],[.8,.26,"common"],[.9,.19,"rare"],[.18,.43,"common"],[.32,.49,"rare"],[.48,.43,"common"],[.62,.5,"common"],[.77,.44,"rare"],[.9,.5,"common"],[.16,.68,"common"],[.3,.77,"common"],[.46,.68,"rare"],[.6,.79,"common"],[.75,.7,"common"],[.88,.8,"common"],[.46,.9,"common"],[.73,.9,"rare"],[.9,.92,"common"]], obstacles: [{type:"horizontal",x:.7,y:.63,range:.1,speed:.85},{type:"vertical",x:.82,y:.77,range:.1,speed:.72},{type:"circular",x:.82,y:.87,range:.055,speed:.58},{type:"asteroid",x:.45,y:.34,radius:23,speed:.75}], hazards: [{type:"flare",x:.42,y:.53,width:.3,period:6,phase:1},{type:"well",x:.68,y:.3,radius:120,strength:24,period:10}], boostLane: {x:.2,y:.6,width:.65,height:.08}, powerups: [{type:"shield",x:.55,y:.62},{type:"magnet",x:.82,y:.38}] }
  ];
  let index = 0;
  let current = null;
  function build(levelIndex, width, height) {
    const definition = data[levelIndex];
    if (!definition) throw new RangeError(`Unknown level index: ${levelIndex}`);
    return {
      ...definition,
      index: levelIndex,
      start: { x: definition.start[0] * width, y: definition.start[1] * height },
      samples: definition.samples.map(([x, y, type]) => [x, y, type]),
      obstacles: definition.obstacles.map(item => ({ ...item })),
      hazards: definition.hazards.map(item => ({ ...item }))
    };
  }
  function load(levelIndex, width, height) {
    index = levelIndex;
    current = build(index, width, height);
    CR.Samples.load(index, width, height, current.samples);
    return current;
  }
  function reset(width, height) { return load(index, width, height); }
  CR.Levels = { data, get index() { return index; }, get current() { return current; }, load, reset, build };
})();
