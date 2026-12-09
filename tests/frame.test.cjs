const test = require('node:test');
const assert = require('node:assert/strict');
const Frame = require('../src/frame.js');

test('only the actual Zeta scene route claims a recognized parent', () => {
  assert.equal(Frame.parentFor('https://frame.pingpong.ai/v2/index.html#run=example&host=https%3A%2F%2Fzeta-ai.io'), 'https://zeta-ai.io');
  assert.equal(Frame.parentFor('https://frame.pingpong.ai/v2/index.html#host=https%3A%2F%2Fexample.com'), null);
  assert.equal(Frame.parentFor('https://frame.pingpong.ai/another#host=https%3A%2F%2Fzeta-ai.io'), null);
  assert.equal(Frame.parentFor('https://example.com/v2/index.html#host=https%3A%2F%2Fzeta-ai.io'), null);
});

test('a frame message must come from the expected origin and window', () => {
  const parent = {};
  const data = { channel: 'zeta-scene-reader/1', command: 'open' };
  assert.equal(Frame.from({ source: parent, origin: 'https://zeta-ai.io', data }, parent, 'https://zeta-ai.io'), true);
  assert.equal(Frame.from({ source: parent, origin: 'https://example.com', data }, parent, 'https://zeta-ai.io'), false);
  assert.equal(Frame.from({ source: {}, origin: 'https://zeta-ai.io', data }, parent, 'https://zeta-ai.io'), false);
});
