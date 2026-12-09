const SceneMeaning = (() => {
  // Each reference pairs a direction with a line. The pair is compared by
  // meaning; none of its text has to occur verbatim in the incoming scene.
  const references = [
    ['emotion', 'surprise-11', [
      ['손에 들고 있던 것을 내려놓지도 못한 채 시선이 고정된다. 눈동자가 한순간 커진다.', '방금 들은 이야기가 사실이라고? 도저히 믿기지 않아.'],
      ['예상과 너무 다른 소식에 움직임이 뚝 끊긴다. 한동안 입만 벌린 채 아무 말도 하지 못한다.', '잠깐. 내가 제대로 들은 거야?'],
      ['한창 하던 동작이 멎고 눈이 동그래진다. 상대의 얼굴을 다시 확인한다.', '그럴 리가. 진짜 그렇게 된 거야?'],
      ['평범한 이야기를 듣다가 표정이 텅 빈다. 뒤늦게 들은 말의 의미를 깨닫고 말문이 막힌다.', '잠깐만. 그게 지금 무슨 소리야?'],
      ['컵을 입으로 가져가던 자세 그대로 굳는다. 뜻밖의 소식에 입술이 벌어진다.', '아니, 정말로? 전혀 상상도 못 했어.'],
      ['반쯤 벌어진 입에서 말이 나오지 않는다. 들고 있던 물건이 손에서 툭 빠진다.', '잠깐, 그 사람이 가족이었다고? 방금 말을 다시 해 봐.'],
    ]],
    ['emotion', 'fear-11', [
      ['가까워지는 소리를 듣고 몸을 웅크린다. 손끝을 감싸 쥐고 뒤로 물러선다.', '누가 우리를 따라오는 것 같아. 여기서 나가자.'],
      ['뒷덜미가 서늘해지고 숨을 죽인다. 문고리를 잡은 손에 힘이 들어간다.', '아무 소리도 내지 마. 아직 여기 있어.'],
      ['위험을 알아차리고 얼굴이 창백해진다. 떨리는 다리를 간신히 붙들고 있다.', '오지 마. 제발 거기서 멈춰 줘.'],
    ]],
    ['emotion', 'sad-10', [
      ['시선을 떨구자 눈가에 물기가 맺힌다. 힘없이 허공을 보며 한숨을 쉰다.', '다시 볼 수 없다는 게 아직 실감나지 않아.'],
      ['입술을 꾹 물어도 울음이 새어나온다. 어깨가 축 내려앉는다.', '조금만 혼자 있게 해 줄래? 지금은 아무 말도 못 하겠어.'],
      ['빈 의자를 바라보다가 힘없이 주저앉는다. 오래 아껴온 물건을 꼭 쥔다.', '이제는 돌아오지 않는 거지. 보고 싶을 거야.'],
    ]],
    ['emotion', 'anger-1', [
      ['턱을 굳힌 채 주먹에 힘을 준다. 억누르던 불만이 더 이상 참아지지 않는다.', '누구 마음대로 그랬어. 이건 도저히 그냥 넘어갈 수 없어.'],
      ['목소리가 날카로워지고 얼굴이 굳는다. 상대가 변명할 틈도 주지 않는다.', '네가 한 일을 똑바로 봐. 내가 몇 번을 말했어.'],
      ['입술을 악다물고 눈썹을 찌푸린다. 모욕감을 감추기 어려운 표정이다.', '그런 식으로 사람을 대하면 안 되는 거잖아.'],
    ]],
    ['emotion', 'joy-1', [
      ['결과를 확인하자 얼굴이 환해진다. 자리에서 뛰어나와 친구와 기쁨을 나눈다.', '우리 이겼어! 지금 당장 다들한테 알려야 해.'],
      ['오랫동안 기다리던 사람을 발견하고 웃음이 터진다. 반가워서 가만있지 못한다.', '와, 얼마 만이야! 만나서 너무 좋아.'],
      ['오랜 노력이 드디어 결실을 맺는다. 입가에 미소가 번지고 눈에 생기가 돈다.', '드디어 됐구나. 이렇게 기쁜 날이 올 줄 몰랐어.'],
    ]],
    ['emotion', 'relief-1', [
      ['다친 사람이 없는 것을 확인한다. 힘주고 있던 어깨가 내려가고 긴 숨이 새어 나온다.', '다들 괜찮아서 정말 천만다행이야. 이제야 살 것 같아.'],
      ['위험이 사라지자 떨리던 손을 내려둔다. 급한 숨이 천천히 고르게 돌아온다.', '이제 끝난 거지? 더는 걱정 안 해도 되겠네.'],
      ['잃어버린 줄 알았던 것을 되찾고 가슴을 쓸어내린다. 굳은 표정이 풀린다.', '큰일 난 줄 알았어. 찾았으니 됐어.'],
    ]],
    ['emotion', 'shy-1', [
      ['칭찬을 듣자 귀가 달아오른다. 상대와 눈이 마주치기 전에 시선을 바닥에 내린다.', '그렇게 말하면 괜히 민망하잖아.'],
      ['수줍게 어깨를 말아 쥔다. 제 손가락을 만지작거리며 말을 더듬는다.', '나한테 그런 말 하지 마. 얼굴 빨개지는 것 같아.'],
    ]],
    ['attitude', 'hesitation-1', [
      ['말을 꺼내려다 입술을 닫는다. 어떤 말부터 해야 할지 한참 고른다.', '저, 할 얘기가 하나 있는데… 지금 말해도 될까.'],
      ['결정을 미루려는 듯 잠시 망설인다. 끝까지 말할 용기가 나지 않는다.', '나도 잘 모르겠어. 조금만 생각할 시간을 줘.'],
    ]],
    ['attitude', 'attitude-1', [
      ['상대를 얕보듯 입가를 비튼다. 상대의 진지함이 우습다는 표정이다.', '그 정도로 이긴 줄 알았어? 애쓰는 모습은 보기 좋네.'],
      ['한쪽 입꼬리를 치켜올리며 대수롭지 않게 웃어넘긴다. 비꼬는 투가 묻어난다.', '대단하기도 해라. 그래서 그게 네 최선이야?'],
    ]],
    ['attitude', 'attitude-3', [
      ['상대의 의견에 동의한다는 뜻으로 턱을 아래로 내렸다 올린다.', '내 생각도 같아. 바로 그 얘기였어.'],
      ['수긍하는 기색으로 가볍게 머리를 두 번 내린다.', '그래, 그렇게 하면 되겠다.'],
    ]],
    ['attitude', 'attitude-4', [
      ['반대한다는 표시로 머리를 좌우로 짧게 움직인다.', '그런 말이 아니었어. 전혀 다른 얘기야.'],
      ['표정은 차분하지만 턱을 가로로 돌려 상대의 제안을 물리친다.', '나는 그 의견에 동의하기 어려워.'],
    ]],
    ['attitude', 'attitude-7', [
      ['기특한 모습을 지켜보다 입꼬리가 조용히 올라간다. 마음에 든다는 표정이다.', '이제 제법 잘하네. 그 모습을 보고 있으니 좋다.'],
      ['가만히 팔짱 끼고 바라본다. 뿌듯함이 얼굴에 은근히 번진다.', '많이 자랐구나. 자랑스럽다.'],
    ]],
    ['action', 'whisper-2', [
      ['상대의 귀 가까이 몸을 기울이고 새어나가면 안 된다는 듯 목소리를 낮춘다.', '우리끼리만 알자. 밖에서는 이 얘기 하지 마.'],
      ['입을 손으로 가리고 아주 낮은 소리로 말을 건넨다.', '옆 사람이 듣겠다. 작게 말해.'],
      ['다른 사람을 깨우지 않으려고 숨소리처럼 말한다.', '조심해. 아직 자고 있어.'],
    ]],
    ['action', 'attitude-5', [
      ['멀리 있는 상대를 발견하고 팔을 올려 손바닥을 좌우로 흔든다.', '나 여기 있어! 이쪽으로 와.'],
      ['떠나는 사람에게 손을 높이 들어 가볍게 인사한다.', '다음에 또 만나. 조심히 가.'],
    ]],
    ['action', 'attitude-6', [
      ['기특한 성과를 보고 양쪽 손바닥을 두어 번 맞부딪친다.', '해낸 걸 기념하자. 노력한 만큼 좋은 결과네.'],
      ['무대가 끝나자 사람들이 일어나며 손뼉을 울린다.', '공연 정말 훌륭했어. 준비한 보람이 있네.'],
    ]],
    ['neutral', null, [
      ['종이와 펜을 챙기고 의자에 앉는다.', '오늘은 뭘 먼저 할까?'],
      ['상대의 말이 잘 들리지 않아 얼굴을 잠깐 바라본다.', '뭐? 잘 안 들렸어. 한 번만 더 말해 줘.'],
      ['컵을 식탁 위에 내려놓고 물을 따른다.', '마실 거 필요해?'],
      ['문을 열고 옆으로 비켜선다.', '먼저 들어가도 돼.'],
      ['화면을 읽으려고 몸을 앞으로 기울이고 눈을 깜박인다.', '어디에 적혀 있는 거야?'],
      ['웃으며 농담을 건네고 차를 한 모금 마신다.', '그냥 물어본 거야. 별뜻 없어.'],
      ['창밖을 보고 시간을 확인한다.', '조금 있다가 가자. 아직 늦지 않았어.'],
      ['가방과 책을 내려놓고 종이를 정리한다.', '이 줄은 다음 페이지에 있어. 이어서 볼래?'],
      ['손을 잠시 멈추고 어떤 재료가 필요한지 생각한다.', '아까 뭐 사 달라고 했지?'],
      ['목소리는 평소와 같다. 말이 끝날 때까지 기다린다.', '응, 계속 얘기해.'],
      ['며칠 전에 있었던 일을 차분한 목소리로 설명한다.', '그때 그랬다고 들었어. 나는 거기 없었거든.'],
      ['책상에 놓인 자료를 정리하다 잠시 손을 멈춘다. 차분하게 서류를 넘긴다.', '잘 못 들었어. 어느 쪽을 말한 거야?'],
      ['연필을 주워 공책 옆에 놓는다. 책장 빈 곳을 살핀다.', '이건 어디에 둘까?'],
    ]],
  ];

  function create(index, bytes) {
    const { dimension, pieces } = index;
    const stride = dimension + 4;
    if (bytes.byteLength !== pieces.length * stride) throw new Error('Invalid local embedding asset');
    const weights = new Int8Array(bytes);
    const scales = new DataView(bytes);
    const vocabulary = new Map(pieces.map(([piece, score], id) => [piece, { id, score }]));
    const maxLength = Math.max(...pieces.map(([piece]) => piece.length));
    const space = vocabulary.get('▁').id;
    const cache = new Map();

    function embed(text) {
      const input = '▁' + text.normalize('NFKC').replace(/[^가-힣ㄱ-ㅎㅏ-ㅣ]+/gu, '▁').replace(/▁$/u, '');
      if (cache.has(input)) return cache.get(input);

      // Find the highest scoring Unigram segmentation of the Korean text.
      const scores = new Float64Array(input.length + 1).fill(-Infinity);
      const previous = new Int16Array(input.length + 1);
      const tokens = new Int32Array(input.length + 1).fill(-1);
      scores[0] = 0;
      for (let start = 0; start < input.length; start++) {
        if (scores[start] - 28 > scores[start + 1]) {
          scores[start + 1] = scores[start] - 28;
          previous[start + 1] = start;
          tokens[start + 1] = -1;
        }
        for (let end = start + 1; end <= Math.min(start + maxLength, input.length); end++) {
          const token = vocabulary.get(input.slice(start, end));
          if (token && scores[start] + token.score > scores[end]) {
            scores[end] = scores[start] + token.score;
            previous[end] = start;
            tokens[end] = token.id;
          }
        }
      }

      const vector = new Float32Array(dimension);
      for (let at = input.length; at > 0; at = previous[at]) {
        const token = tokens[at];
        if (token === -1 || token === space) continue;
        const offset = token * stride;
        const scale = scales.getFloat32(offset, true);
        for (let j = 0; j < dimension; j++) vector[j] += scale * weights[offset + 4 + j];
      }
      let norm = 0;
      for (const value of vector) norm += value * value;
      const result = norm ? vector.map(value => value / Math.sqrt(norm)) : null;
      if (cache.size >= 240) cache.delete(cache.keys().next().value);
      cache.set(input, result);
      return result;
    }

    function similarity(left, right) {
      if (!left || !right) return 0;
      let sum = 0;
      for (let index = 0; index < dimension; index++) sum += left[index] * right[index];
      return sum;
    }

    const bank = references.map(([axis, preset, examples]) => ({
      axis, preset, examples: examples.map(([direction, speech]) => [embed(direction), embed(speech)]),
    }));

    function classify(text, direction) {
      if (!direction) return null;
      const speechText = text.slice(0, 160);
      const syllables = (speechText.match(/[가-힣]/gu) || []).length;
      if (!syllables || (syllables < 12 && !/[.!?。！？…][”"」』’']*$/u.test(speechText))) return null;
      const context = embed(direction);
      const speech = embed(speechText);
      if (!context || !speech) return null;
      const contextWeight = syllables <= 3 ? .9 : .55;

      const candidates = bank
        .map(item => {
          const scores = item.examples.map(([action, line]) => {
            const speechMatch = similarity(speech, line);
            return { speechMatch, score: contextWeight * similarity(context, action) + (1 - contextWeight) * speechMatch };
          });
          const [nearest, next] = scores.sort((left, right) => right.score - left.score);
          return {
            preset: item.preset, axis: item.axis, score: nearest.score * .78 + next.score * .22,
            speechMatch: nearest.speechMatch,
          };
        })
        .sort((left, right) => right.score - left.score);

      const [best, alternate] = candidates;
      const margin = best.axis === 'action' && best.score >= .48 ? .014 : .022;
      if (!best.preset || best.score < .435 || best.score - alternate.score < margin) return null;
      if (best.preset === 'surprise-11' && syllables > 3 && best.speechMatch < .34) return null;
      return best;
    }

    return { classify };
  }

  function load() {
    const base = typeof chrome !== 'undefined' && chrome.runtime?.getURL
      ? chrome.runtime.getURL('assets/meaning/')
      : new URL('assets/meaning/', document.baseURI).href;
    return Promise.all([fetch(base + 'index.json'), fetch(base + 'vectors.bin')]).then(async ([index, vectors]) => {
      if (!index.ok || !vectors.ok) throw new Error('Local scene model assets unavailable');
      return create(await index.json(), await vectors.arrayBuffer());
    });
  }

  return { create, load };
})();

if (typeof module !== 'undefined') module.exports = SceneMeaning;
