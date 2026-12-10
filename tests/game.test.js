"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function runtime(files, extras = {}) {
  const listeners = {};
  const window = {
    addEventListener(name, callback) { listeners[name] = callback; },
    ...extras.window
  };
  const context = vm.createContext({
    window,
    document: extras.document || {},
    localStorage: extras.localStorage,
    Math,
    Number,
    JSON,
    RangeError,
    performance: { now: () => 0 },
    requestAnimationFrame: extras.requestAnimationFrame || (() => 0)
  });
  for (const file of files) {
    const source = fs.readFileSync(path.join(__dirname, "..", "js", file), "utf8");
    vm.runInContext(source, context, { filename: file });
  }
  return { CR: window.CometRider, context, listeners };
}

test("all five levels keep their sample goals, timers and deterministic data", () => {
  const { CR } = runtime(["samples.js", "levels.js"]);
  const expected = [[8, 10, null], [12, 15, 90], [14, 18, 80], [16, 20, 75], [18, 22, 70]];
  assert.equal(CR.Levels.data.length, 5);
  expected.forEach(([required, sampleCount, timeLimit], index) => {
    const level = CR.Levels.load(index, 1000, 700);
    assert.equal(level.required, required);
    assert.equal(level.samples.length, sampleCount);
    assert.equal(level.timeLimit, timeLimit);
    assert.equal(CR.Samples.all.length, sampleCount);
    const firstLayout = CR.Samples.all.map(sample => [sample.x, sample.y, sample.type]);
    CR.Levels.reset(1000, 700);
    assert.deepEqual(CR.Samples.all.map(sample => [sample.x, sample.y, sample.type]), firstLayout);
  });
});

test("theme defines the requested palette in one runtime object", () => {
  const { CR } = runtime(["theme.js"]);
  assert.deepEqual(Object.keys(CR.THEME.colors), [
    "spaceBlack", "panel", "border", "text", "muted", "ionBlue",
    "dustGold", "rockGray", "sampleOrange", "okGreen", "warningRed"
  ]);
  const stylesheet = fs.readFileSync(path.join(__dirname, "..", "css", "style.css"), "utf8");
  for (const [name, color] of Object.entries(CR.THEME.colors)) {
    assert.match(color, /^#[0-9a-f]{6}$/i);
    const variable = `--theme-${name.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)}`;
    const declaration = stylesheet.match(new RegExp(`${variable}:\\s*(#[\\da-f]{6});`, "i"));
    assert.equal(declaration?.[1], color);
  }
  const hex = CR.THEME.colors.ionBlue.slice(1);
  const value = Number.parseInt(hex, 16);
  const expected = `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, 0.5)`;
  assert.equal(CR.THEME.alpha("ionBlue", .5), expected);
});

test("game transitions call lifecycle hooks and dispatch update and render once", () => {
  const calls = [];
  let frame;
  const ctx = { setTransform() {}, fillRect() {}, save() {}, restore() {}, translate() {} };
  const canvas = { getContext: () => ctx };
  const { CR } = runtime(["theme.js", "game.js"], {
    document: { querySelector: () => canvas },
    window: { addEventListener() {}, innerWidth: 800, innerHeight: 600, devicePixelRatio: 1 },
    requestAnimationFrame(callback) { frame = callback; }
  });
  CR.Game.register("menu", { enter: () => calls.push("menu:enter"), exit: () => calls.push("menu:exit") });
  CR.Game.register("playing", {
    enter: () => calls.push("playing:enter"),
    update: () => calls.push("playing:update"),
    render: () => calls.push("playing:render")
  });
  CR.Game.start();
  CR.Game.transition("playing");
  frame(16);
  assert.deepEqual(calls, ["menu:enter", "menu:exit", "playing:enter", "playing:update", "playing:render"]);
});

test("collision helpers include tangencies and closest-point rectangle edges", () => {
  const { CR } = runtime(["collision.js"], { window: { addEventListener() {} } });
  assert.equal(CR.Collision.circleCircle({ x: 0, y: 0, radius: 5 }, { x: 10, y: 0, radius: 5 }), true);
  assert.equal(CR.Collision.circleCircle({ x: 0, y: 0, radius: 4 }, { x: 10, y: 0, radius: 5 }), false);
  assert.equal(CR.Collision.circleRect({ x: 2, y: 5, radius: 2 }, { x: 4, y: 0, width: 10, height: 10 }), true);
  assert.equal(CR.Collision.circleRect({ x: 1, y: 1, radius: 1 }, { x: 4, y: 4, width: 5, height: 5 }), false);
});

test("player accelerates, caps speed and remains inside the viewport", () => {
  const { CR } = runtime(["player.js"]);
  CR.Game = { state: "playing" };
  CR.Player.reset(400, 300);
  CR.Player.held.add("d");
  for (let frame = 0; frame < 60; frame++) CR.Player.update(1 / 60, 400, 300);
  assert.ok(CR.Player.vx > 0);
  assert.ok(Math.hypot(CR.Player.vx, CR.Player.vy) <= 250.001);
  for (let frame = 0; frame < 600; frame++) CR.Player.update(1 / 60, 400, 300);
  assert.ok(CR.Player.x <= 400 - CR.Player.radius - 8);
});

test("scoring awards rare samples, fast combos and one time bonus", () => {
  const { CR } = runtime(["scoring.js"]);
  CR.Player = { x: 100, y: 100 };
  CR.Game = { width: 800 };
  CR.Scoring.reset();
  assert.equal(CR.Scoring.pickup("common"), 100);
  assert.equal(CR.Scoring.pickup("common"), 225);
  assert.equal(CR.Scoring.pickup("rare"), 575);
  assert.equal(CR.Scoring.finish(10.9), 625);
  assert.equal(CR.Scoring.finish(10), 625);
});

test("progress unlocks in order and stores best scores and mute preference", () => {
  const values = new Map();
  const storage = {
    getItem(key) { return values.get(key) || null; },
    setItem(key, value) { values.set(key, value); }
  };
  const { CR } = runtime(["storage.js"], { localStorage: storage });
  assert.equal(CR.Storage.get().unlocked, 1);
  CR.Storage.complete(0, 1200);
  assert.equal(CR.Storage.get().unlocked, 2);
  CR.Storage.complete(0, 900);
  assert.equal(CR.Storage.get().bestScores[0], 1200);
  CR.Storage.setMuted(true);
  assert.equal(JSON.parse(values.get("comet-rider-progress-v1")).muted, true);
  assert.throws(() => CR.Storage.complete(5, 0), RangeError);
});

test("moving blockers apply a hit cooldown instead of repeated frame damage", () => {
  const { CR } = runtime(["collision.js", "obstacles.js"], {
    window: { addEventListener() {} }
  });
  CR.Game = { width: 800, height: 600 };
  CR.Obstacles.load([{ type: "horizontal", x: .5, y: .5, range: 0, speed: .5 }], 800, 600);
  const player = { x: 400, y: 300, radius: 22, vx: 100, vy: 0 };
  assert.ok(CR.Obstacles.update(1 / 60, player, 800, 600));
  assert.ok(player.vx < 100);
  assert.equal(CR.Obstacles.update(.1, player, 800, 600), null);
});

test("shield absorbs one hit and magnet pulls nearby samples", () => {
  const { CR } = runtime(["theme.js", "collision.js", "powerups.js"], {
    window: { addEventListener() {} }
  });
  CR.Game = { state: "playing" };
  CR.Audio = { pickup() {}, boost() {} };
  CR.Particles = { burst() {} };
  const player = { x: 50, y: 50, radius: 10, setSpeedMultiplier(value) { this.speed = value; } };
  CR.Powerups.load([{ type: "shield", x: .5, y: .5 }, { type: "magnet", x: .8, y: .5 }], { x: .25, y: .5, width: .3, height: .1 }, 100, 100);
  CR.Powerups.update(.016, player);
  assert.equal(CR.Powerups.absorbHit(), true);
  assert.equal(CR.Powerups.absorbHit(), false);
  player.x = 80;
  CR.Powerups.update(.016, player);
  assert.equal(CR.Powerups.status.label, "Magnet");
  const sample = { x: 95, y: 50, collected: false };
  CR.Powerups.pullSamples(.2, player, [sample]);
  assert.ok(sample.x < 95);
});
