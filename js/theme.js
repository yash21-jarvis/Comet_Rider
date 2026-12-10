(() => {
  "use strict";
  const CR = window.CometRider = window.CometRider || {};
  const colors = Object.freeze({
    spaceBlack: "#02030a",
    panel: "#0a0f18",
    border: "#2a3a52",
    text: "#e6edf7",
    muted: "#9fb4d1",
    ionBlue: "#9fd0ff",
    dustGold: "#f1e2b8",
    rockGray: "#5a544b",
    sampleOrange: "#f2a33a",
    okGreen: "#7fd1a3",
    warningRed: "#d9534f"
  });
  function alpha(colorName, opacity) {
    const hex = colors[colorName].slice(1);
    const value = Number.parseInt(hex, 16);
    const red = (value >> 16) & 255;
    const green = (value >> 8) & 255;
    const blue = value & 255;
    return `rgba(${red}, ${green}, ${blue}, ${opacity})`;
  }
  CR.THEME = Object.freeze({ colors, alpha });
})();
