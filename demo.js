const scenes = [
  {
    label: '울먹임과 안도',
    actors: [
      ['수인', '', '“훌쩍… 나 아직 여기 있어.”'],
      ['역무원', '굳었던 어깨에서 힘이 풀렸다.', '“괜찮아. 이제 안전해.”'],
    ],
  },
  {
    label: '속삭임과 공포',
    actors: [
      ['역무원', '문 너머에서 조용한 말소리가 들렸다.', '“쉿. 발소리가 가까워졌어.”'],
      ['수인', '손이 벌벌 떨렸다.', '“제발 오지 마.”'],
    ],
  },
  {
    label: '망설임에서 놀람으로',
    actors: [
      ['수인', '', '“너...” *수인이 숨을 삼켰다.* “너... 그게 정말이야!?!??!”'],
      ['역무원', '안도의 한숨을 내쉬었다.', '“무사해서 다행이야.”'],
    ],
  },
  {
    label: '번뜩임, 부끄러움, 기쁨',
    actors: [
      ['역무원', '시간표 한쪽을 다시 들여다봤다.', '“아! 좋은 생각이 났어! 이 노선으로 돌아가면 돼.”'],
      ['수인', '얼굴을 붉히며 시선을 피했다.', '“아, 아니... 네가 같이 가 줘서 그런 건 아니야.”'],
      ['역무원', '멀리서 열차가 들어왔다.', '“해냈어! 우리도 이제 집에 갈 수 있어.”'],
    ],
  },
  {
    label: '아차차, 그쪽이었네요',
    actors: [
      ['수인', '수인이 허둥지둥 버튼에서 손을 뗐다.', '“아, 그쪽이었네요.”'],
      ['역무원', '', '“그게 아냐. 그 바로 옆 버튼.”'],
    ],
  },
  {
    label: '상처와 추궁',
    actors: [
      ['수인', '팔의 상처에서 피가 번졌다.', '“괜찮아. 살짝 긁혔어.”'],
      ['역무원', '역무원이 따져 물었다.', '“거짓말하지 마! 왜 그랬어? 똑바로 대답해!”'],
    ],
  },
  {
    label: '귀신의 발걸음',
    actors: [
      ['지문', '', '*귀신이 다가왔다. 한 걸음. 또 한 걸음.*'],
    ],
  },
  {
    label: '몸짓으로 말하기',
    actors: [
      ['수인', '수인이 손을 흔들었다.', '“글쎄, 나도 잘 모르겠어.”'],
      ['역무원', '역무원이 고개를 끄덕였다.', '“수고했어! 오늘 정말 잘했어.”'],
    ],
  },
  {
    label: '공포, 슬픔, 분노 비교',
    actors: [
      ['수인', '손끝이 덜덜 떨렸다.', '“저기, 불 좀 켜 줄래?”'],
      ['수인', '', '“훌쩍, 가지 마.”'],
      ['역무원', '', '“그만해! 더는 못 참아!”'],
    ],
  },
  {
    label: '눈이 커지는 정적',
    actors: [
      ['수인', '종이컵을 집던 손이 멈췄다. 눈이 천천히 커졌다.', '...뭐? *잠시 침묵이 흘렀다.* 방금 열차가 떠났다고?'],
    ],
  },
];

const choice = document.querySelector('#scene');
const button = document.querySelector('#reply');
const story = document.createElement('optgroup');
story.label = '대화 장면';
scenes.forEach((scene, index) => story.append(new Option(scene.label, 'scene-' + index)));
choice.append(story);
for (const { key, label } of SceneEffects.families) {
  const group = document.createElement('optgroup');
  group.label = label;
  for (const preset of SceneEffects.presets.filter(item => item.key === key)) {
    group.append(new Option(preset.label, preset.id));
  }
  choice.append(group);
}

let index = 0;
const pause = delay => new Promise(resolve => setTimeout(resolve, delay));
const letters = new Intl.Segmenter('ko', { granularity: 'grapheme' });

async function feed(node, text) {
  for (const { segment } of letters.segment(text)) {
    node.textContent += segment;
    await pause(34);
  }
}

button.addEventListener('click', async () => {
  const preset = SceneEffects.presets.find(item => item.id === choice.value);
  const actors = preset ? [[preset.family, '', preset.example]] : scenes[Number(choice.value.slice(6))].actors;
  const section = document.createElement('section');
  section.className = 'reply';
  section.dataset.index = String(++index);
  section.dataset.key = 'sample-' + index;
  button.disabled = true;
  choice.disabled = true;
  const log = document.querySelector('[role="log"]');
  log.querySelector('.reply')?.remove();
  log.append(section);
  try {
    for (const [speaker, direction, speech] of actors) {
      const actor = document.createElement('article');
      actor.dataset.sceneActor = '';
      const name = document.createElement('span');
      name.dataset.speaker = '';
      name.textContent = speaker;
      const shell = document.createElement('div');
      shell.className = 'message-context-menu-trigger self-start';
      const body = document.createElement('div');
      body.className = 'chat';
      if (preset) body.dataset.previewPreset = preset.id;
      const action = document.createElement('p');
      const emphasis = document.createElement('em');
      action.append(emphasis);
      if (direction) body.append(action);
      shell.append(body);
      actor.append(name, shell);
      section.append(actor);
      await feed(emphasis, direction);
      const line = document.createElement('p');
      body.append(line);
      await feed(line, speech);
    }
  } finally {
    button.disabled = false;
    choice.disabled = false;
  }
});
