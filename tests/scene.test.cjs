const test = require('node:test');
const assert = require('node:assert/strict');
const Effects = require('../src/effects.js');
const Scene = require('../src/scene.js');

const compact = value => value.replace(/\s/gu, '');
const beatsFor = blocks => Scene.makeBeats(Scene.layout(blocks));

test('authored presets have unique identifiers and support an effect-free fallback', () => {
  assert.equal(Effects.presets.length, 119);
  assert.equal(new Set(Effects.presets.map(preset => preset.id)).size, Effects.presets.length);
  assert.equal(Effects.search('역에 도착했어.').id, undefined);
  assert.equal(Effects.search('오늘 수업은 3시에 끝나요.').key, 'neutral');
  assert.equal(Effects.search('안녕. 반갑습니다.').pace, 'instant');
});

test('a hesitation and its surprise variant choose different text timing', () => {
  assert.deepEqual(
    ['너...', '너... 그게 정말이야!?!??!'].map(text => Effects.search(text).pace),
    ['slow', 'burst'],
  );
  assert.equal(Effects.search('그녀는 손이 벌벌 떨렸다').visual.gesture, 'tremor');
  assert.equal(Effects.search('손끝을 바들바들 떨다가').id, 'fear-3');
  assert.equal(Effects.search('손끝이 미세하게 떨리기 시작했다.').id, 'fear-11');
  assert.equal(Effects.search('훌쩍, 가지 마.').visual.gesture, 'sob');
  assert.equal(Effects.search('“너...”', '뒤에서 발소리가 가까워졌다.').key, 'hesitation');
});

test('lays out action separately and splits a spoken thought after a hesitation', () => {
  const text = '*수인이 작게 훌쩍였다.* “너...” “너... 그게 정말이야!?!??!”';
  const lines = Scene.layout([{ text }]);
  const beats = Scene.makeBeats(lines);
  assert.deepEqual(lines.map(line => line.kind), ['action', 'speech', 'speech']);
  assert.deepEqual(beats.map(beat => beat.effect.key), ['sad', 'hesitation', 'hesitation', 'surprise']);
  assert.equal(compact(beats.map(beat => beat.text).join('')), compact(text.replaceAll('*', '')));
});

test('an open action streams in place and preserves escaped stars, bold and multiplication', () => {
  const opening = Scene.layout([{ text: '“너...” *숨을' }]);
  const closed = Scene.layout([{ text: '“너...” *숨을 삼켰다* “잠깐.”' }]);
  assert.deepEqual(opening.map(({ kind, text }) => [kind, text]), [['speech', '“너...”'], ['action', '숨을']]);
  assert.equal(closed[1].kind, 'action');
  assert.ok(closed[1].text.startsWith(opening[1].text));
  assert.equal(closed[2].text, '“잠깐.”');
  assert.deepEqual(Scene.layout([{ text: '“그래, *한숨을 쉰다* 알겠어.”' }]).map(line => line.kind), ['speech', 'action', 'speech']);
  const literal = '**굵게** 2 * 3 \\*별표\\*';
  assert.deepEqual(Scene.layout([{ text: literal }]).map(line => line.text), [literal]);
});

test('a direction provides context to the next speech unit and no further', () => {
  const beats = beatsFor([
    { text: '손이 벌벌 떨렸다.', kind: 'action' },
    { text: '“그렇구나.”' },
    { text: '이제 출발한다.' },
  ]);
  assert.deepEqual(beats.map(beat => beat.effect.key), ['fear', 'fear', 'neutral']);
  assert.deepEqual(beats.map(beat => Effects.cueOffset(beat.effect, beat.text) >= 0), [true, false, false]);
});

test('breaks long responses without splitting emoji clusters or dropping content', () => {
  const text = ('가족👩‍👩‍👧 그리고 나 '.repeat(38)).trim();
  const beats = beatsFor([{ text }]);
  assert.ok(beats.length > 1);
  assert.equal(compact(beats.map(beat => beat.text).join('')), compact(text));
  assert.ok(beats.every(beat => !beat.text.startsWith('\u200d') && !beat.text.endsWith('\u200d')));
});
