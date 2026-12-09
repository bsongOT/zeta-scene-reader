const SceneEffects = (() => {
  // Each cue has a text pace, visual gesture, point of origin, duration, and intensity.
  const groups = [
    { label: '공포', key: 'fear', rows: [
      ['숨죽인 비명', '너무 무서워', '무서워|두려워', 'stutter', 'gather', 'topStart', 940, 0.66],
      ['등골의 한기', '등골에 소름이 돋았다', '소름|등골|섬뜩|공기가 순간 얼어붙|불안한 눈', 'slow', 'trace', 'top', 1120, 0.44],
      ['떨리는 손', '손끝이 덜덜 떨렸다', '덜덜 떨|벌벌|바들바들 떨|사시나무처럼 떨|손이 떨|손끝이 떨|몸을 떨며|몸이 덜덜|파르르 떨', 'stutter', 'tremor', 'topEnd', 870, 0.85],
      ['문밖의 시선', '문밖에 누가 있는 것 같아', '문밖에 누가|누가 보고 있', 'slow', 'veil', 'end', 1080, 0.51],
      ['숨 막힘', '그녀는 공포에 질렸다', '공포에|겁에 질', 'burst', 'tremor', 'top', 725, 0.67],
      ['한 걸음 뒤로', '겁이 나서 뒷걸음질 쳤다', '겁이 나|뒷걸음질', 'stutter', 'wick', 'start', 720, 0.59],
      ['식은땀', '이마에 식은땀이 맺혔다', '식은땀|등줄기', 'slow', 'pin', 'topStart', 1050, 0.52],
      ['뒤의 발소리', '뒤에서 발소리가 가까워졌다', '뒤에서 발소리|발소리가 가까', 'whisper', 'thread', 'bottomEnd', 1180, 0.62],
      ['다가오지 마', '오지 마. 제발 오지 마.', '제발 오지 마|다가오지 마', 'rush', 'flare', 'end', 590, 0.76],
      ['불 꺼진 복도', '어둠 속에서 뭔가 움직였다', '어둠 속에서 뭔가|뭔가 움직|어둠 속의 인기척', 'slow', 'veil', 'topEnd', 1200, 0.38],
      ['가늘게 떠는 손끝', '손끝이 미세하게 떨리기 시작했다', '손끝이 미세하게 떨|손끝이 가늘게 떨|손끝이 미묘하게 떨', 'whisper', 'tremor', 'start', 575, 0.43],
    ] },
    { label: '슬픔', key: 'sad', rows: [
      ['훌쩍임', '훌쩍, 가지 마', '훌쩍|울음을 삼', 'stutter', 'sob', 'bottom', 970, 0.84],
      ['흐느낌', '그녀는 작게 흐느꼈다', '흐느꼈|흐느끼|흐느낌', 'stutter', 'sob', 'bottomStart', 1100, 0.6],
      ['울먹임', '울먹이며 간신히 말을 이었다', '울먹|울음을 참', 'stutter', 'crease', 'bottom', 850, 0.47],
      ['떨어진 눈물', '눈물이 툭 떨어졌다', '눈물이|눈물 한 방울', 'slow', 'pin', 'bottomEnd', 1030, 0.66],
      ['참을 수 없는 울음', '끝내 참지 못하고 오열했다', '오열|울음이 터', 'rush', 'sob', 'bottomEnd', 940, 1],
      ['잠긴 목소리', '목이 메어 말을 잇지 못했다', '목이 메|목소리가 잠', 'slow', 'gather', 'start', 1100, 0.42],
      ['떠나는 사람', '제발 가지 마', '가지 마|떠나지 마', 'whisper', 'wick', 'end', 1100, 0.44],
      ['말하지 못한 사과', '미안해. 내가 너무 늦었지.', '내가 너무 늦|미안했어', 'slow', 'veil', 'bottomStart', 1180, 0.48],
      ['마지막 작별', '마지막 작별 인사를 건넸다', '마지막 작별|다신 볼 수', 'slow', 'trace', 'bottom', 1220, 0.44],
      ['가라앉은 어깨', '그는 슬픈 얼굴로 고개를 숙였다', '슬픈 얼굴|서러운', 'whisper', 'soften', 'bottomEnd', 1230, 0.42],
    ] },
    { label: '놀람', key: 'surprise', rows: [
      ['믿기지 않는 소식', '너... 그게 정말이야!?!??!', '그게 정말이야|!?!|?!?', 'burst', 'surprise', 'topEnd', 550, 0.91],
      ['화들짝', '화들짝 놀라 벌떡 일어났다', '화들짝|놀라 벌떡|갑작스러운 등장', 'burst', 'lift', 'top', 480, 0.92],
      ['숨을 들이킴', '헉! 너 언제 왔어?', '헉!|숨을 들이켰', 'burst', 'pin', 'center', 460, 0.75],
      ['깜짝 등장', '깜짝 놀라 고개를 들었다', '깜짝|깜짝이야', 'rush', 'surprise', 'topStart', 550, 0.72],
      ['예상 밖의 얼굴', '어?! 네가 왜 여기 있어?', '네가 왜 여기|너 왜 여기', 'rush', 'flare', 'start', 590, 0.77],
      ['되묻기', '뭐라고?! 지금 뭐라고 했어?', '뭐라고?!|지금 뭐라고', 'burst', 'trace', 'topEnd', 640, 0.83],
      ['뒤늦게 깨달음', '그제야 무슨 일인지 알아차렸다', '그제야 무슨 일인지 알아|뒤늦게 깨달', 'warm', 'soften', 'center', 850, 0.58],
      ['멈칫한 손끝', '그는 움찔했다', '움찔|멈칫 놀', 'burst', 'crease', 'end', 410, 0.62],
      ['예상 못한 온기', '세상에, 이건 정말 뜻밖이야', '세상에|뜻밖이야', 'rush', 'release', 'bottom', 860, 0.64],
      ['뒤늦은 반응', '놀란 눈으로 화면을 바라봤다', '놀란 눈|놀랐어|놀라서', 'burst', 'gather', 'topStart', 670, 0.6],
      ['정적 뒤의 놀람', '설마 그 말이 맞아?', '설마 그 말이 맞아|설마 그게 사실이야|설마 그 말을 한 거야', 'steady', 'quiet-shock', 'topEnd', 610, 0.75],
    ] },
    { label: '분노', key: 'anger', rows: [
      ['악문 이', '이를 악물고 입을 열었다', '이를 악물|어금니를', 'steady', 'gather', 'bottomStart', 660, 0.59],
      ['버럭', '그가 버럭 소리를 질렀다', '버럭|소리를 질렀', 'burst', 'anger', 'topStart', 600, 0.9],
      ['선을 긋기', '그만해! 더는 못 참아!', '더는 못 참|그만해!|지금 장난하냐|지금 장난해?', 'burst', 'anger', 'bottom', 650, 0.89],
      ['날카로운 경고', '다시 한 번 더 그러면 가만두지 않아', '가만두지 않|경고하는데', 'steady', 'pin', 'end', 850, 0.7],
      ['주먹을 쥠', '주먹을 꽉 쥔 채 떨었다', '주먹을 꽉|주먹을 쥐', 'stutter', 'crease', 'bottomEnd', 700, 0.62],
      ['격분', '그는 분노를 숨기지 않았다', '격분|분노를|분노에', 'rush', 'flare', 'center', 690, 0.76],
      ['화를 걸러 냄', '분명히 화가 났지만 목소리를 낮췄다', '화가 났|화가 나', 'slow', 'veil', 'bottom', 1010, 0.52],
      ['밀어냄', '비켜. 당장 내 앞에서 사라져', '당장 내 앞|당장 사라|비켜.', 'rush', 'wick', 'end', 570, 0.86],
      ['이마의 주름', '미간을 찌푸리며 불쾌한 표정을 지었다', '미간을 찌푸|불쾌한 표정', 'steady', 'crease', 'topStart', 770, 0.54],
      ['못 참은 짜증', '짜증이 섞인 목소리로 끊었다', '짜증이 섞|짜증나', 'rush', 'thread', 'start', 620, 0.63],
    ] },
    { label: '기쁨', key: 'joy', rows: [
      ['활짝 웃음', '그녀는 활짝 웃었다', '활짝 웃|환하게 웃', 'warm', 'release', 'top', 920, 0.69],
      ['환호', '우와! 해냈다!', '해냈다|해냈어|해냈다고|환호', 'burst', 'joy', 'topEnd', 900, 0.98],
      ['먼저 달려옴', '반가워! 많이 기다렸어', '반가워|보고 싶었어', 'warm', 'trace', 'topStart', 850, 0.64],
      ['차오른 설렘', '마음이 설렜다', '설렜|설레는', 'warm', 'soften', 'bottom', 1030, 0.56],
      ['참지 못한 웃음', '웃음을 참지 못하고 터뜨렸다', '웃음을 참지|웃음이 터', 'rush', 'lift', 'topEnd', 700, 0.72],
      ['작은 미소', '입가에 작은 미소가 번졌다', '작은 미소|미소가 번', 'warm', 'pin', 'bottomStart', 1020, 0.51],
      ['기쁜 소식', '기뻐서 발을 동동 굴렀다', '기뻐서|기쁜 소식', 'rush', 'joy', 'center', 900, 0.75],
      ['함께 박수', '모두가 박수를 치며 웃었다', '박수를 치|짝짝', 'burst', 'clap', 'top', 740, 0.8, 'pose'],
      ['들뜬 걸음', '신이 나서 발걸음이 가벼웠다', '신이 나|발걸음이 가벼', 'rush', 'wick', 'topEnd', 850, 0.63],
      ['드디어 만남', '드디어 같이 갈 수 있겠다', '드디어 같이|기대된다', 'warm', 'release', 'end', 990, 0.67],
    ] },
    { label: '망설임', key: 'hesitation', rows: [
      ['말머리의 침묵', '너...', '너...|너…', 'slow', 'gather', 'bottomStart', 1040, 0.48],
      ['말을 고름', '그, 그러니까...', '그러니까...|그러니까…|그, 그', 'stutter', 'thread', 'start', 960, 0.55],
      ['망설인 고백', '그게 말이야, 나 사실...', '그게 말이야|나 사실', 'slow', 'veil', 'bottom', 1240, 0.43],
      ['천천히 되물음', '저기... 혹시 괜찮다면', '저기...|혹시 괜찮다면', 'slow', 'pin', 'topStart', 940, 0.47],
      ['말끝을 흐림', '그는 말끝을 흐렸다', '말끝을 흐|입을 달싹', 'slow', 'wick', 'bottomEnd', 1080, 0.45],
      ['시선 피함', '시선을 피하며 대답을 미뤘다', '시선을 피|대답을 미루', 'whisper', 'veil', 'end', 1000, 0.45],
      ['어쩔 줄 모름', '잠시 머뭇거리다 말을 꺼냈다', '머뭇거리|어쩔 줄', 'stutter', 'gather', 'center', 1150, 0.42],
      ['기다리는 대답', '한동안 아무 말도 하지 않았다', '한동안 아무 말|침묵이 이어', 'slow', 'soften', 'bottomEnd', 1250, 0.36],
      ['미완성 문장', '아니, 그건... 잊어 줘', '그건...|잊어 줘', 'stutter', 'wick', 'start', 1020, 0.5],
      ['다가서기 전', '다가서려다 한참 망설였다', '망설였|망설이', 'slow', 'release', 'topStart', 1110, 0.46],
    ] },
    { label: '속삭임', key: 'whisper', rows: [
      ['귓가에', '귓가에 대고 속삭였다', '속삭였|귓가에', 'whisper', 'trace', 'start', 1040, 0.52],
      ['쉿', '쉿, 아무도 듣게 하지 마', '쉿|아무도 듣게', 'whisper', 'gather', 'topStart', 740, 0.7],
      ['아주 작은 목소리', '들릴 듯 말 듯한 목소리였다', '들릴 듯 말|아주 작은 목소리', 'slow', 'veil', 'bottom', 1210, 0.39],
      ['둘만 아는', '이건 우리 둘만 아는 비밀이야', '둘만 아는|비밀이야', 'whisper', 'pin', 'bottomEnd', 990, 0.55],
      ['목소리를 낮춤', '그녀는 목소리를 낮췄다', '목소리를 낮|소리를 낮', 'whisper', 'soften', 'start', 1010, 0.44],
      ['조용히 부름', '아무도 못 듣게 이름을 불렀다', '아무도 못 듣|작게 이름을', 'slow', 'wick', 'bottomStart', 1130, 0.47],
      ['문 너머로', '문 너머에서 조용한 말소리가 들렸다', '문 너머에서|조용한 말소리', 'whisper', 'thread', 'end', 1060, 0.56],
      ['숨으로만', '입 밖으로 숨소리만 새어 나왔다', '숨소리만|숨으로만', 'slow', 'release', 'center', 1190, 0.44],
      ['한밤의 부탁', '작은 목소리로 불을 켜 달라고 했다', '작은 목소리로|불을 켜 달', 'whisper', 'pin', 'topEnd', 1170, 0.61],
      ['조용히 하라는 말', '조용히 해. 누가 듣겠어.', '조용히 해|누가 듣겠', 'whisper', 'gather', 'end', 880, 0.58],
    ] },
    { label: '결의', key: 'resolve', rows: [
      ['결심', '그는 마침내 마음을 굳혔다', '마음을 굳|결심했', 'steady', 'gather', 'bottom', 740, 0.67],
      ['되돌아가지 않음', '이제 돌아가지 않아', '돌아가지 않|물러서지 않', 'steady', 'trace', 'bottom', 770, 0.63],
      ['내가 지킬게', '이번에는 내가 지킬게', '내가 지킬|널 지키겠', 'warm', 'release', 'bottomStart', 850, 0.69],
      ['약속', '약속할게. 반드시 돌아올게.', '약속할게|반드시 돌아', 'steady', 'pin', 'bottom', 960, 0.7],
      ['끝까지', '끝까지 해보자', '끝까지 해|끝까지 간', 'rush', 'trace', 'topEnd', 690, 0.72],
      ['단호한 대답', '단호한 목소리로 답했다', '단호한|단호하게', 'steady', 'pin', 'center', 625, 0.74],
      ['다시 일어섬', '그녀는 이를 다잡고 다시 일어섰다', '이를 다잡|다시 일어섰', 'warm', 'lift', 'topStart', 850, 0.62],
      ['맡기기', '이 일은 내게 맡겨', '내게 맡겨|내가 맡을', 'steady', 'wick', 'start', 810, 0.63],
      ['고개를 듦', '고개를 들고 똑바로 바라봤다', '똑바로 바라|정면을 응시', 'steady', 'gather', 'top', 745, 0.66],
      ['선택을 마침', '됐어. 내 선택은 바뀌지 않아.', '내 선택은|바뀌지 않아', 'burst', 'flare', 'bottomEnd', 625, 0.76],
    ] },
    { label: '안도', key: 'relief', rows: [
      ['한숨을 놓음', '안도의 한숨을 내쉬었다', '안도의|안도했다', 'warm', 'release', 'bottom', 1180, 0.83],
      ['무사했구나', '다행이야. 무사해서 다행이야.', '다행이야|무사해서', 'warm', 'soften', 'center', 1070, 0.67],
      ['풀린 어깨', '굳었던 어깨에서 힘이 풀렸다', '힘이 풀|굳었던 어깨', 'slow', 'release', 'bottomStart', 1240, 0.67],
      ['끝난 긴장', '긴장이 풀리고 살짝 웃었다', '긴장이 풀|긴장이 가시', 'warm', 'trace', 'topStart', 1050, 0.59],
      ['나온 숨', '이제야 숨을 돌렸다', '숨을 돌렸|숨을 돌릴', 'slow', 'release', 'end', 1200, 0.69],
      ['괜찮다는 확인', '괜찮아. 이제 안전해.', '이제 안전|이제 괜찮', 'whisper', 'gather', 'bottomEnd', 1100, 0.54],
      ['넘긴 위기', '간신히 위기를 넘겼다', '위기를 넘|고비를 넘', 'warm', 'wick', 'topEnd', 1130, 0.72],
      ['품 안의 온기', '포근한 품에서 눈을 감았다', '포근한 품|품에 기대', 'slow', 'veil', 'center', 1250, 0.62],
      ['집에 돌아옴', '무사히 돌아와 줘서 고마워', '무사히 돌아|돌아와 줘서', 'warm', 'soften', 'start', 1180, 0.68],
      ['조용한 평온', '비로소 마음이 놓였다', '마음이 놓|비로소 평온', 'slow', 'pin', 'bottom', 1200, 0.51],
    ] },
    { label: '번뜩임', key: 'idea', rows: [
      ['좋은 생각', '아! 좋은 생각이 났어!', '좋은 생각이 났|좋은 생각이 있어', 'burst', 'idea', 'topEnd', 1300, 0.95],
      ['발견', '아하, 이렇게 하면 되겠다!', '아하|이렇게 하면 되겠', 'rush', 'trace', 'top', 860, 0.84],
      ['해법', '순간 해결책이 떠올랐다', '해결책이 떠올|아이디어가 떠올', 'warm', 'pin', 'center', 1010, 0.77],
    ] },
    { label: '부끄러움', key: 'shy', rows: [
      ['붉어진 얼굴', '얼굴을 붉히며 시선을 피했다', '얼굴을 붉히|얼굴이 빨개|볼이 빨개|귀까지 빨개', 'stutter', 'shy', 'start', 700, 0.83],
      ['말을 더듬음', '아, 아니... 그런 뜻은 아니었는데...', '아, 아니...|그런 뜻은 아니었', 'stutter', 'gather', 'bottomEnd', 830, 0.61],
      ['쑥스러운 미소', '쑥스러운 듯 고개를 숙였다', '쑥스러|부끄러운 듯|부끄러워서', 'slow', 'veil', 'bottomStart', 1050, 0.68],
    ] },
    { label: '다급함', key: 'urgency', rows: [
      ['달려야 해', '빨리 달려! 시간이 없어!', '빨리 달려|시간이 없어', 'rush', 'trace', 'end', 580, 0.84],
      ['피해', '피해! 바로 뒤야!', '피해!|바로 뒤야', 'burst', 'flare', 'topEnd', 490, 1],
      ['서둘러', '서둘러, 문이 닫히고 있어', '서둘러|문이 닫히고', 'rush', 'gather', 'end', 625, 0.73],
      ['빨리 잡아', '내 손 잡아, 빨리!', '내 손 잡아|빨리 잡아', 'burst', 'pin', 'bottomStart', 550, 0.85],
      ['지금 말해야 해', '지금 당장 알려 줘', '지금 당장|빨리 알려', 'rush', 'wick', 'start', 610, 0.72],
      ['숨 가쁨', '숨이 차서 다급하게 소리쳤다', '다급하게|숨이 차서', 'stutter', 'thread', 'bottom', 835, 0.66],
      ['대답해', '대답해! 들리면 대답해!', '들리면 대답|대답해!', 'burst', 'trace', 'topStart', 695, 0.76],
      ['진입 금지', '멈춰! 들어가면 안 돼!', '멈춰!|들어가면 안', 'burst', 'crease', 'end', 520, 0.76],
      ['거의 못 버팀', '더는 못 버텨. 도와줘!', '못 버텨|도와줘!', 'rush', 'veil', 'bottomEnd', 760, 0.65],
      ['곧 떠날 차', '막차가 출발하기 직전이었다', '출발하기 직전|곧 출발해', 'rush', 'wick', 'topEnd', 760, 0.7],
    ] },
    { label: '말버릇과 상황', key: 'performance', rows: [
      ['어설픈 말끝', '아차차, 그쪽이었네요.', '아차차|어리바리|어리버리|허둥지둥|덜렁거리|덤벙거리|어리숙하게|말을 헛디뎠|어설프게 변명', 'warm', 'gather', 'end', 670, 0.48, 'tail'],
      ['상처에서 번진 피', '팔의 상처에서 피가 번졌다.', '상처에서 피|팔에서 피가 났|입가에 피|이마에 피|피가 번졌|피가 번지|피가 흘렀|피가 맺혔|피를 흘리며|피 묻은 붕대', 'steady', 'pin', 'topStart', 430, 0.60, 'wound'],
      ['거세게 따짐', '거짓말하지 마! 왜 그랬어? 똑바로 대답해!', '거짓말하지 마|똑바로 대답해|따져 물|따져 묻|따져물|다그쳤|내 말 똑바로 들어', 'rush', 'argument', 'bottomStart', 540, 0.82, 'sentences'],
      ['다가오는 귀신', '귀신이 다가왔다. 한 걸음. 또 한 걸음.', '귀신이 다가|귀신이 성큼|유령이 다가|형체가 성큼|귀신이 한 걸음', 'steady', 'approach', 'topEnd', 595, 0.76, 'sentences'],
    ] },
    { label: '태도와 몸짓', key: 'attitude', rows: [
      ['비웃음', '그는 코웃음을 쳤다. 그게 다야?', '비웃|코웃음을 쳤|코웃음 쳤', 'steady', 'scoff', 'topEnd', 490, 0.62, 'pose'],
      ['으쓱', '글쎄, 나도 잘 모르겠어.', '글쎄|어깨를 으쓱|나도 잘 모르겠', 'slow', 'shrug', 'center', 590, 0.53, 'pose'],
      ['끄덕끄덕', '응응, 그게 맞지.', '응응, 그게 맞|응응 그게 맞|응응 맞아|그래, 맞아|맞아, 그거야|고개를 끄덕|끄덕였다|끄덕이며', 'warm', 'nod', 'bottom', 590, 0.56, 'pose'],
      ['고개를 가로저음', '그게 아냐. 다시 생각해 봐.', '그게 아냐|그게 아니야|고개를 가로저|고개를 저었다|고개를 저으며|도리도리', 'steady', 'shake', 'start', 500, 0.58, 'pose'],
      ['손 흔드는 인사', '안녕! 멀리서 손을 흔들었다.', '손을 흔들|손 흔들|손을 살랑 흔들|안녕!|잘 가!', 'warm', 'wave', 'topStart', 710, 0.68, 'pose'],
      ['축하의 박수', '수고했어! 오늘 정말 잘했어.', '수고했어|수고했다|축하해|축하한다|박수를 보냈|박수 소리', 'warm', 'clap', 'topEnd', 740, 0.72, 'pose'],
      ['흐뭇한 미소', '흐뭇한 미소가 입가에 번졌다.', '흐뭇|흡족한 미소|기특하구나|기특해', 'warm', 'smile', 'bottomEnd', 1150, 0.57, 'pose'],
    ] },
  ];

  const neutral = { key: 'neutral', label: '효과 없음', pace: 'instant' };
  const normalize = value => value.normalize('NFKC').toLowerCase().replaceAll('…', '...').replace(/\s+/gu, '');
  const grams = (text) => {
    const input = Array.from(normalize(text).replace(/[^\p{L}\p{N}]/gu, ''));
    const terms = new Set();
    for (let index = 0; index < input.length - 1; index++) {
      terms.add(input.slice(index, index + 2).join(''));
      if (index + 2 < input.length) terms.add(input.slice(index, index + 3).join(''));
    }
    return terms;
  };

  const movingGestures = new Set(['tremor', 'sob', 'crease', 'lift', 'anger', 'surprise', 'quiet-shock', 'idea', 'joy', 'shy']);
  const presets = groups.flatMap(group => group.rows.map(
    ([label, example, aliases, pace, gesture, edge, duration, intensity, mode], index) => {
      const id = group.key + '-' + (index + 1);
      return {
        id,
        key: group.key,
        family: group.label,
        label,
        example,
        aliases: aliases.split('|').map(normalize),
        terms: grams(example),
        pace,
        mode,
        visual: { id, mood: group.key, gesture, edge, duration, intensity, moves: movingGestures.has(gesture) },
      };
    },
  ));
  const frequency = new Map();
  const presetsById = new Map(presets.map(preset => [preset.id, preset]));
  for (const preset of presets) {
    for (const term of preset.terms) frequency.set(term, (frequency.get(term) || 0) + 1);
  }

  function score(preset, text, terms) {
    const exact = preset.aliases.reduce((best, cue) => text.includes(cue) ? Math.max(best, 3 + Math.min(cue.length * .45, 4)) : best, 0);
    let overlap = 0;
    for (const term of preset.terms) {
      if (terms.has(term)) overlap += Math.log(1 + presets.length / frequency.get(term));
    }
    return exact + overlap / Math.sqrt(Math.max(1, preset.terms.size * terms.size));
  }

  function bestMatch(text, threshold) {
    const query = normalize(text);
    const terms = grams(text);
    let best = { value: threshold, effect: neutral };
    for (const preset of presets) {
      const match = score(preset, query, terms);
      if (match > best.value) best = { value: match, effect: preset };
    }
    return best.effect;
  }

  function search(text, direction = '') {
    const direct = bestMatch(text, 2.5);
    if (direct !== neutral || !direction) return direct;
    return bestMatch(direction, 4);
  }

  function cueOffset(effect, text) {
    const query = normalize(text);
    const direct = effect.aliases?.filter(alias => query.includes(alias))
      .sort((left, right) => right.length - left.length)[0];
    return direct ? query.indexOf(direct) : -1;
  }

  function byId(id) {
    return presetsById.get(id);
  }

  function directMode(text, mode) {
    if (mode === 'wound' && /피(?:가|를)[^.?!。！？]*(?:지\s*않|지는\s*않|안\s*(?:나|난|났|흐르)|줄\s*알았|없(?:었|다|어))/u.test(text)) return undefined;
    return presets.find(preset => preset.mode === mode && cueOffset(preset, text) >= 0);
  }

  function sentenceCue(text) {
    const known = directMode(text, 'sentences');
    if (known) return known;
    const opening = normalize(text).replace(/^[“"「『]/u, '');
    if (opening.length < 2) return undefined;
    return presets.find(preset => preset.mode === 'sentences' && preset.aliases.some(alias => alias.startsWith(opening)));
  }

  return { presets, neutral, search, cueOffset, byId, directMode, sentenceCue, normalize, families: groups.map(({ key, label }) => ({ key, label })) };
})();

if (typeof module !== 'undefined') module.exports = SceneEffects;
