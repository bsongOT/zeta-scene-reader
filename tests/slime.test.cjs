const test = require('node:test');
const assert = require('node:assert/strict');
const { presets } = require('../src/effects.js');
const { outline, tremblingStrokes } = require('../src/slime.js');

const preset = id => presets.find(effect => effect.id === id).visual;
const path = (visual, t) => outline(300, 110, visual, t);
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

test('fear makes the sides and upper contour jitter without moving the base', () => {
  const before = path(null, 0);
  const after = path(preset('fear-3'), 140);
  const delta = before.map((point, index) => distance(point, after[index]));
  assert.ok(Math.max(...delta) > 3 && Math.max(...delta) < 6);
  assert.ok(before.every((point, index) => point.nx !== 0 || point.ny !== 1 || delta[index] === 0));
  assert.notDeepEqual(after, path(preset('fear-3'), 197));
});

test('trembling strokes alternate on both sides and settle out of view', () => {
  const fear = preset('fear-3');
  const early = tremblingStrokes(300, 110, fear, 135);
  assert.ok(early.some(mark => mark.points.every(([x]) => x < 12) && mark.opacity > .6));
  assert.ok(early.some(mark => mark.points.every(([x]) => x > 288) && mark.opacity > .6));
  assert.notDeepEqual(early, tremblingStrokes(300, 110, fear, 200));
  assert.deepEqual(tremblingStrokes(300, 110, preset('sad-1'), 135), []);
  assert.deepEqual(tremblingStrokes(300, 110, fear, fear.duration), []);
});

test('a sob pulls the edge in before the asymmetric release', () => {
  const visual = preset('sad-1');
  const base = path(null, 0);
  const bottom = base.findIndex(point => point.ny === 1 && Math.abs(point.x - 150) < 5);
  assert.ok(path(visual, 214)[bottom].y < base[bottom].y - 2);
  assert.ok(path(visual, 495)[bottom].y > base[bottom].y + 5);
  const lowerEdge = path(visual, 555).filter((_, index) => base[index].ny === 1);
  const peakX = lowerEdge.reduce((peak, point) => peak.y > point.y ? peak : point).x;
  assert.ok(peakX > base[bottom].x);
});

test('all contour gestures settle and lighting-only gestures keep a stable outline', () => {
  const rest = path(null, 0);
  for (const { visual } of presets) {
    assert.deepEqual(path(visual, visual.duration), rest);
    if (!visual.moves) {
      const during = path(visual, visual.duration / 2);
      assert.ok(rest.every((point, index) => distance(point, during[index]) === 0));
    }
  }
});

test('a shout has a single contour impact and then rests', () => {
  const anger = preset('anger-2');
  const rest = path(null, 0);
  assert.ok(path(anger, 120).some((point, index) => distance(point, rest[index]) > 3));
  assert.ok(path(anger, 280).every((point, index) => distance(point, rest[index]) < .001));
});
