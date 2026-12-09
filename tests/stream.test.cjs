const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const Stream = require('../src/stream.js');
const Text = require('../src/scene.js');
const { presets } = require('../src/effects.js');
const Meaning = require('../src/meaning.js');
const index = require('../assets/meaning/index.json');
const vectors = readFileSync(`${__dirname}/../assets/meaning/vectors.bin`);
const meaning = Meaning.create(index, Uint8Array.from(vectors).buffer);

const line = (text, classifier) => Stream.plan([{ text, kind: 'speech' }], null, classifier);
function frames(stream, from, until) {
  const events = [];
  for (let time = from; time <= until; time += 16) events.push(stream.tick(time));
  return events;
}

function feed(text, classifier) {
  const stream = Stream.create();
  const events = [];
  let count = 0;
  for (let now = 0; now < 6200; now += 16) {
    const incoming = Math.min(text.length, 1 + Math.floor(now / 34));
    if (incoming > count) {
      stream.write(line(text.slice(0, incoming), classifier), now);
      count = incoming;
    }
    events.push({ ...stream.tick(now), now });
  }
  return events;
}

test('an awkward delivery brakes and reveals only the last two syllables together', () => {
  const text = '*수인이 허둥지둥 버튼을 놓았다.* “그쪽이었네요.”';
  const planned = line(text);
  const speech = planned.paragraphs[1];
  const events = feed(text);
  const docking = events.findIndex(state => state.dock);
  assert.ok(docking > 0);
  const { from, to } = events[docking].dock;
  assert.equal(speech.segments.slice(from, to).map(part => part.segment).join(''), '네요');
  assert.equal(events[docking - 1].position, speech.start + from);
  assert.equal(events[docking].position, speech.end);
  assert.equal(feed('“그쪽이었네요.”').some(state => state.dock), false);
});

test('an injury stays visible after its entrance, but correction and negation clear it', () => {
  const stream = Stream.create();
  stream.write(line('*팔의 상처에서 피가 번졌다.* “괜찮아.”'), 0);
  const visual = frames(stream, 0, 3500);
  assert.ok(visual.some(state => state.wound && state.pending));
  assert.ok(stream.tick(8000).wound);
  assert.equal(stream.tick(8000).accent, null);
  stream.write(line('*팔의 상처에서 피가 안 났다.* “괜찮아.”'), 8100);
  assert.equal(stream.tick(8200, true).wound, false);
});

test('arguments and approaching footsteps arrive in distinct, complete beats', () => {
  for (const [text, voice] of [
    ['“거짓말하지 마! 왜 그랬어? 똑바로 대답해!”', 'argument'],
    ['*귀신이 다가왔다. 한 걸음. 또 한 걸음.*', 'approach'],
  ]) {
    const planned = line(text);
    const events = feed(text);
    const deliveries = events.filter(state => state.delivery?.name === voice);
    assert.equal(deliveries.length, 3);
    assert.deepEqual(deliveries.map(state => state.position), planned.paragraphs.map(row => row.end));
    assert.deepEqual([...new Set(events.map(state => state.position))], [0, ...deliveries.map(state => state.position)]);
    if (voice === 'approach') {
      assert.ok(deliveries[1].now - deliveries[0].now > deliveries[2].now - deliveries[1].now);
    }
  }
});

test('each social cue selects a separate movement for the ink', () => {
  for (const [text, voice] of [
    ['*코웃음을 쳤다.*', 'scoff'], ['글쎄, 모르겠어.', 'shrug'], ['응응 그게 맞지.', 'nod'],
    ['그게 아냐.', 'shake'], ['*손을 흔들었다.*', 'wave'], ['*박수를 치며 웃었다.*', 'clap'],
    ['*흐뭇한 미소가 번졌다.*', 'smile'],
  ]) {
    const actual = feed(text).find(state => state.delivery?.name === voice);
    assert.ok(actual, voice);
  }
  assert.equal(feed('*고개를 저었다.* “음.”').filter(state => state.delivery?.name === 'shake').length, 1);
});

test('a streaming prefix already appears before the full answer arrives', () => {
  const stream = Stream.create();
  stream.write(line('“너...”'), 0);
  assert.equal(stream.tick(120).position, 0);
  stream.write(line('“너...” “너... 그게'), 120);
  const partial = frames(stream, 150, 374).at(-1);
  assert.ok(partial.position >= 2);
  assert.equal(partial.effect.key, 'hesitation');
  const final = line('“너...” “너... 그게 정말이야!?!??!”');
  stream.write(final, 390);
  const rest = frames(stream, 390, 3000);
  assert.ok(rest.every(state => state.position >= partial.position));
  assert.ok(rest.some((state, i) => state.effect.key === 'surprise' && i > 0 && state.position > rest[i - 1].position));
  assert.deepEqual(rest.flatMap(state => state.accent ? [state.accent.gesture] : []), ['surprise']);
  assert.equal(rest.at(-1).position, final.letters.length);
  assert.equal(rest.at(-1).pending, false);
});

test('a broken-in action and the next delivery keep their holds as new text arrives', () => {
  const text = '“너...” *수인이 숨을 삼켰다.* “너... 그게 정말이야!?!??!”';
  const full = line(text);
  const stream = Stream.create();
  const times = new Map();
  let previous = 0;
  let shockAt;
  for (let now = 0; now < 6500; now += 16) {
    stream.write(line(text.slice(0, 1 + Math.floor(now / 34))), now);
    const state = stream.tick(now);
    assert.ok(state.position >= previous);
    for (let position = previous + 1; position <= state.position; position++) times.set(position, now);
    if (state.delivery?.name === 'surprise') shockAt = now;
    previous = state.position;
  }
  const [first, direction, reply] = full.paragraphs;
  assert.ok(times.get(direction.start + 1) - times.get(first.end) >= 650);
  assert.ok(times.get(reply.start + 1) - times.get(direction.end) >= 285);
  assert.ok(times.get(reply.end) - shockAt < 245);
  assert.ok(shockAt >= times.get(reply.start + 1) + 240);
  assert.equal(previous, full.letters.length);
});

test('each of the four reference effects plays once with clear cues', () => {
  for (const [text, accent] of [
    ['“그게 정말이야!?!?”', 'surprise'],
    ['아! 좋은 생각이 났어!', 'idea'],
    ['얼굴을 붉히며 시선을 피했다.', 'shy'],
    ['해냈어! 우리가 정말 해냈다고!', 'joy'],
  ]) {
    const stream = Stream.create();
    stream.write(line(text), 0);
    assert.deepEqual(frames(stream, 0, 3500).flatMap(state => state.accent ? [state.accent.gesture] : []), [accent]);
  }
});

test('subtle cues add light without moving the bubble', () => {
  for (const [text, mood] of [
    ['눈물이 툭 떨어졌다.', 'sad'],
    ['뒤에서 발소리가 가까워졌다.', 'fear'],
    ['작은 미소가 번졌다.', 'joy'],
  ]) {
    const stream = Stream.create();
    stream.write(line(text), 0);
    const states = frames(stream, 0, 3500);
    assert.ok(states.some(state => state.effect.key === mood));
    assert.ok(states.some(state => state.accent?.mood === mood));
    assert.ok(states.every(state => !state.accent?.moves));
  }
});

test('each authored treatment is distinct and fires alongside its example cue', () => {
  const treatments = new Set();
  for (const preset of presets) {
    const { visual } = preset;
    treatments.add([visual.mood, visual.gesture, visual.edge].join('/'));
    const plan = line(preset.example);
    const unit = plan.units.find(unit => unit.visual?.id === preset.id);
    assert.ok(unit, preset.id);
    const stream = Stream.create();
    stream.write(plan, 0);
    const played = frames(stream, 0, 6000).find(state => state.accent?.id === preset.id);
    assert.ok(played?.position > unit.cueAt && played.position <= unit.end, preset.id);
  }
  assert.equal(treatments.size, presets.length);
});

test('nearby cues do not stack motion and reduced motion reveals without an accent', () => {
  const plan = line('“해냈어!” “그게 정말이야!?!?”');
  const stream = Stream.create();
  stream.write(plan, 0);
  assert.deepEqual(frames(stream, 0, 3500).flatMap(state => state.accent ? [state.accent.gesture] : []), ['joy']);
  const reduced = Stream.create();
  reduced.write(plan, 0);
  assert.equal(reduced.tick(0, true).accent, null);
  assert.equal(reduced.tick(0, true).position, plan.letters.length);
});

test('buffered bubbles reveal in order and leave a reading pause before the next speaker', () => {
  const upper = Stream.create();
  const lower = Stream.create();
  const first = line('너...');
  const second = line('너... 나도 사실 오래 기다리고 있었어.');
  upper.write(first, 0);
  lower.write(second, 0);
  let upperFinished;
  let lowerStarted;
  const stages = [
    { advance(now) {
      const state = upper.tick(now);
      if (!state.pending) upperFinished ??= now;
      return state;
    } },
    { advance(now) {
      const state = lower.tick(now);
      if (state.position > 0 && lowerStarted === undefined) {
        lowerStarted = now;
        assert.equal(state.position, 1);
      }
      return state;
    } },
  ];
  for (let now = 0; now < 5000 && lowerStarted === undefined; now += 16) {
    Stream.advanceInOrder(stages, now, false);
  }
  assert.ok(upperFinished >= 205);
  assert.ok(lowerStarted - upperFinished >= 320);
});

test('the next bubble waits for a previous movement and reduced motion skips the pause', () => {
  const stream = Stream.create();
  stream.write(line('해냈어!'), 0);
  const ending = frames(stream, 208, 300).at(-1);
  assert.equal(ending.pending, false);
  assert.equal(ending.advanceAt, 208 + 900);
  let shown = false;
  const stages = [
    { advance: stream.tick },
    { advance() {
      shown = true;
      return { pending: false };
    } },
  ];
  assert.equal(Stream.advanceInOrder(stages, 350, false), true);
  assert.equal(shown, false);
  assert.equal(Stream.advanceInOrder(stages, 350, true), false);
  assert.equal(shown, true);
});

test('a short final line drains automatically after the lookahead timeout', () => {
  const stream = Stream.create();
  stream.write(line('너...'), 0);
  assert.equal(stream.tick(193).position, 0);
  assert.equal(frames(stream, 210, 1200).at(-1).pending, false);
});

test('appending keeps the visible prefix; correcting text rewinds only to the common prefix', () => {
  const stream = Stream.create();
  stream.write(line('안녕'), 0);
  assert.equal(stream.tick(0, true).position, 2);
  stream.write(line('안녕하세요'), 50);
  assert.equal(stream.tick(90).position, 2);
  stream.write(line('안녕히'), 100);
  assert.equal(stream.tick(100).position, 2);
  stream.write(line('안가'), 110);
  assert.equal(stream.tick(110).position, 1);
  assert.equal(stream.tick(110, true).position, 2);
});

test('enabling mid-reply preserves visible text and plays only new cues', () => {
  const stream = Stream.create();
  const seen = line('*손끝을 바들바들 떨다가, 눈을 크게 뜨며* “너...”');
  stream.prime(seen, 2000);
  assert.equal(stream.visible().position, seen.letters.length);
  assert.equal(stream.tick(2000).pending, false);
  const next = line('*손끝을 바들바들 떨다가, 눈을 크게 뜨며* “너...” “그게 정말이야?!”');
  stream.write(next, 2050);
  const resumed = frames(stream, 2050, 3900);
  assert.ok(resumed.every(state => state.position >= seen.letters.length));
  assert.deepEqual(resumed.flatMap(state => state.accent ? [state.accent.gesture] : []), ['surprise']);
  assert.equal(resumed.at(-1).position, next.letters.length);
});

test('the completed reply can add quotation marks and wrap words without replay', () => {
  const stream = Stream.create();
  const spoken = line('다 괜찮아. 아직 여기 있어.');
  stream.prime(spoken, 1000);
  const formatted = line('“다 괜찮아.” “아직 여기 있어.”');
  stream.write(formatted, 1100);
  assert.ok(stream.visible().position >= formatted.letters.length - 1);
  assert.equal(frames(stream, 1100, 2000).at(-1).position, formatted.letters.length);
});

test('live horror and anger cues distinguish a reaction from scenery', () => {
  const scene = line('*온몸이 사시나무처럼 떨리기 시작했다.*\n*어둠 속에서 벌떡 일어서며 목소리를 높였다.*\n야! 누가 불 끈 거야! 지금 장난하냐?!');
  assert.deepEqual(scene.units.flatMap(unit => unit.visual ? [unit.visual.id] : []), ['fear-3', 'anger-3']);
});

test('a startled direction gives a quiet question an accent even across an ellipsis', () => {
  const blocks = [
    { kind: 'action', text: '종이컵을 집던 손이 멈췄다. 눈이 천천히 커졌다.' },
    { kind: 'speech', text: '...뭐?' },
    { kind: 'action', text: '잠시 침묵이 흘렀다. 상대의 얼굴을 뚫어져라 쳐다봤다.' },
    { kind: 'speech', text: '오늘? 지금 떠난다고?' },
  ];
  const plan = Stream.plan(blocks, null, meaning);
  const reaction = plan.units.find(unit => unit.visual?.gesture === 'quiet-shock');
  assert.equal(plan.letters[reaction.cueAt], '뭐');
  assert.equal(reaction.row, 1);
  assert.equal(reaction.visual.classification, 'emotion');
  assert.ok(plan.units.filter(unit => unit.row === 0).every(unit => !unit.visual));
  const live = feed('*종이컵을 집던 손이 멈췄다. 눈이 천천히 커졌다.* ...뭐?', meaning);
  assert.deepEqual(live.flatMap(state => state.accent ? [state.accent.id] : []), ['surprise-11']);
});

test('routine questions and expired direction cues do not play quiet surprise', () => {
  for (const text of [
    '...뭐?',
    '*서류를 정리하던 손을 멈췄다.* 뭐?',
    '*눈이 순간 커졌다.* 뭐 먹을래?',
    '*눈이 갑자기 커졌다.* “오늘은 조용하네.” “뭐?”',
  ]) assert.ok(line(text, meaning).units.every(unit => unit.visual?.gesture !== 'quiet-shock'), text);
});

test('semantic retrieval links a new reaction to the relevant clause in its dialogue', () => {
  const words = '잠깐. 오늘 들어온 신입이 네 형이라고?';
  const scene = `*포크가 접시 위에 툭 떨어졌다. 이어지던 문장이 그 자리에서 잘렸다.* ${words}`;
  const plan = line(scene, meaning);
  const inferred = plan.units.filter(unit => unit.visual?.classification);
  assert.deepEqual(inferred.map(unit => unit.visual.id), ['surprise-11']);
  assert.equal(plan.letters[inferred[0].cueAt], '오');
  assert.ok(line(words, meaning).units.every(unit => !unit.visual?.classification));
  const accents = feed(scene, meaning).filter(event => event.accent);
  assert.deepEqual(accents.map(event => event.accent.id), ['surprise-11']);
  assert.ok(accents[0].position > inferred[0].cueAt);
  assert.ok(accents[0].position < plan.letters.length);
});

test('semantic retrieval distinguishes emotion, action, and attitude', () => {
  for (const [direction, speech, preset, axis] of [
    ['오래된 외투를 빈 의자에 올려두었다. 소매에 묻은 먼지를 조용히 털어 주었다.', '이제 저녁마다 혼자 앉아 있겠지.', 'sad-10', 'emotion'],
    ['사람들 틈에서 상대에게 몸을 붙이고 입술을 귓바퀴 옆에 가져갔다.', '이건 우리 둘만 알고 있으면 돼.', 'whisper-2', 'action'],
    ['상대의 말이 끝나기도 전에 입술을 일그러뜨리고 콧방귀를 뀐다.', '거기까지가 네가 할 수 있는 전부였구나.', 'attitude-1', 'attitude'],
  ]) {
    assert.equal(meaning.classify(speech, direction)?.axis, axis);
    assert.equal(meaning.classify(speech, direction)?.preset, preset);
  }
});

test('a standalone narrator bubble can inform only the next bubble’s first dialogue', () => {
  const narrator = [{ kind: 'action', text: '유이가 인사를 건네려던 순간, 아까 자신에게 길을 물었던 행인이 이 배의 도시 시장이었다는 사실을 막 전해들은 참이었다. 바닥 위에 떨어진 열쇠 하나를 줍는 것도 잊은 채, 반쯤 벌어진 입이 그대로 멈춰버렸다.' }];
  const speech = [
    { kind: 'action', text: '굳은 표정 그대로' },
    { kind: 'speech', text: '아까 나한테 길을 물은 사람이 시장님이었다고?' },
    { kind: 'speech', text: '아까 나한테 길을 물은 사람이 시장님이었다고?' },
  ];
  const plan = Stream.plan(speech, null, meaning, Text.narration(narrator));
  assert.deepEqual(plan.units.filter(unit => unit.visual?.classification).map(unit => [unit.row, unit.visual.id]), [[1, 'surprise-11']]);
  assert.equal(Text.narration(speech), '');
  assert.ok(Stream.plan(speech, null, meaning).units.every(unit => !unit.visual?.classification));
});
