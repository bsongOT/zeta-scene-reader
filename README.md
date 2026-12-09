# 장면 읽기 for 제타

제타 웹에서 캐릭터 대사가 나오는 동안 글자 리듬과 말풍선의 움직임을 연출하는 Chrome 확장입니다.

## 실제 제타 시연

<a href="demo/zeta-live-demo.mp4"><img src="demo/live-preview.jpg" alt="제타 웹 시연 미리보기" width="360"></a>

[실제 제타 시연 영상 보기](demo/zeta-live-demo.mp4)

## 설치하고 사용하기

1. 이 저장소를 내려받고 압축을 풉니다.
2. Chrome에서 `chrome://extensions`를 열고 **개발자 모드**를 켭니다.
3. **압축해제된 확장 프로그램 로드**를 눌러 `manifest.json`이 있는 폴더를 선택합니다.
4. [제타 웹](https://zeta-ai.io/ko)에서 대화방을 열고 오른쪽의 **대사 연출**을 켭니다. 이미 열려 있던 탭은 새로고침한 뒤 새 메시지를 보내면 됩니다.

## Playwright로 실제 제타 시연 녹화하기

Node.js 20 이상이 필요합니다. 저장소 폴더에서 실행합니다.

```sh
npm ci
npx playwright install chromium
npm run demo:live
```

별도의 Chromium 프로필에 확장을 로드하고 제타 공개 플롯에서 새 대화를 시작합니다. 제타가 동의 화면을 표시하면 Chromium 창에서 내용을 확인하고 진행합니다. 한글은 두벌식 입력 횟수 기준 분당 약 300타 속도로 한 글자씩 들어갑니다. 녹화는 `recordings/zeta-live-demo.webm`에 저장됩니다. 생성된 답변은 실행마다 달라질 수 있습니다.

기본 플롯과 보낼 대사는 환경 변수 `ZETA_DEMO_PLOT`과 `ZETA_DEMO_TEXT`로 바꿀 수 있습니다. 자동 테스트는 `npm test`로 실행합니다.
