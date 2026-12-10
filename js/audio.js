(() => {
  "use strict";
  const CR = window.CometRider = window.CometRider || {};
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  let context = null;
  let master = null;
  let started = false;
  let muted = false;
  function start() {
    if (!AudioContext) return;
    if (!context) {
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = muted ? 0 : .16;
      master.connect(context.destination);
      for (const [frequency, volume] of [[55, .12], [82.4, .045]]) {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        gain.gain.value = volume;
        oscillator.connect(gain);
        gain.connect(master);
        oscillator.start();
      }
    }
    if (!started) {
      started = true;
      if (context.state === "suspended") context.resume();
    }
  }
  function setMuted(value) {
    muted = Boolean(value);
    if (master && context) master.gain.setTargetAtTime(muted ? 0 : .16, context.currentTime, .06);
  }
  function tone(frequency, duration = .12, wave = "sine", volume = .22, delay = 0) {
    start();
    if (!context || muted) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const startAt = context.currentTime + delay;
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(frequency, startAt);
    gain.gain.setValueAtTime(.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(volume, startAt + .015);
    gain.gain.exponentialRampToValueAtTime(.0001, startAt + duration);
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start(startAt);
    oscillator.stop(startAt + duration + .02);
  }
  CR.Audio = {
    start, setMuted, get muted() { return muted; },
    button: () => tone(510, .055, "sine", .08),
    pickup: type => {
      tone(type === "rare" ? 880 : 660, .16, "sine", .14);
      if (type === "rare") tone(1175, .2, "sine", .1, .07);
    },
    hit: () => tone(125, .24, "triangle", .24),
    boost: () => { tone(420, .18, "sawtooth", .1); tone(760, .28, "sine", .1, .08); },
    win: () => { [523, 659, 784].forEach((frequency, index) => tone(frequency, .36, "sine", .16, index * .13)); },
    lose: () => { tone(260, .32, "triangle", .18); tone(165, .5, "triangle", .18, .18); }
  };
})();
