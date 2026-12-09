const status = document.querySelector('#status');

document.querySelector('#open').addEventListener('click', async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const response = await chrome.tabs.sendMessage(tab.id, { type: 'zeta-scene:toggle' }, { frameId: 0 });
    if (response?.noRoom) {
      status.textContent = '제타의 대화방을 열어주세요.';
    } else if (!response?.attached) {
      status.textContent = '채팅 프레임 연결을 기다리고 있어요. 방금 설치했다면 확장과 제타 탭을 새로고침하세요.';
    } else {
      window.close();
    }
  } catch {
    status.textContent = '제타 대화방을 열어주세요. 방금 설치했다면 제타 탭을 새로고침하세요.';
  }
});

document.querySelector('#demo').addEventListener('click', async () => {
  await chrome.tabs.create({ url: chrome.runtime.getURL('demo.html') });
  window.close();
});
