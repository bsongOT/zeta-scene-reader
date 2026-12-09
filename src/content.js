const ZetaScene = (() => {
  if (window.parent !== window) {
    const parentOrigin = ZetaFrame.parentFor(location.href);
    if (!parentOrigin || window.parent !== window.top) return null;

    // The chat iframe sends no referrer. The browser-provided origin and
    // source window authenticate the Zeta parent, not the URL fragment.
    let reader = null;
    window.addEventListener('message', (event) => {
      if (!ZetaFrame.from(event, window.parent, parentOrigin) ||
          ZetaFrame.parentFor(location.href) !== parentOrigin ||
          event.data.command !== 'mode') return;
      reader ??= SceneReader.create(document);
      reader.setEnabled(event.data.enabled === true);
      ZetaFrame.post(window.parent, parentOrigin, 'attached');
    });
    ZetaFrame.post(window.parent, parentOrigin, 'ready');
    return null;
  }

  const demo = document.querySelector('[data-zsr-demo]');
  if (!demo && !ZetaFrame.isParent(location.origin)) return null;
  if (document.querySelector('[data-zsr-switch]')) return null;

  const storageKey = 'zeta-scene-reader:enabled';
  function initialPreference() {
    if (demo) return true;
    try {
      return window.sessionStorage.getItem(storageKey) === '1';
    } catch {
      return false;
    }
  }

  let enabled = initialPreference();
  let frame = null, attached = false, frameURL = '', queued = 0;
  const demoReader = demo && SceneReader.create(document,
    body => SceneEffects.presets.find(preset => preset.id === body.dataset.previewPreset));
  const host = document.createElement('div');
  host.dataset.zsrSwitch = '';
  host.hidden = true;
  const root = host.attachShadow({ mode: 'open' });
  const styles = new CSSStyleSheet();
  styles.replaceSync(SceneTheme.switcher);
  root.adoptedStyleSheets = [styles];
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('role', 'switch');
  button.setAttribute('aria-label', '대사 연출');
  const track = document.createElement('span');
  track.className = 'track';
  track.setAttribute('aria-hidden', 'true');
  button.append(track, '대사 연출');
  root.append(button);
  document.body.append(host);

  function roomFrame() {
    return Array.from(document.querySelectorAll('iframe[title="scene"][src]'))
      .find(element => ZetaFrame.parentFor(element.src) === location.origin);
  }

  function sendMode() {
    if (frame?.contentWindow) ZetaFrame.post(frame.contentWindow, ZetaFrame.origin, 'mode', { enabled });
  }

  function renderSwitch() {
    const anchor = demo || frame;
    host.hidden = !anchor;
    button.setAttribute('aria-checked', String(enabled));
    button.title = demo || attached ? '새 답변을 제타 말풍선 자리에서 구간별로 읽습니다.' : '채팅 프레임에 연결하는 중입니다.';
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const width = Math.max(108, host.offsetWidth);
    const blank = window.innerWidth - rect.right;
    host.style.left = Math.max(10, blank > width + 34 ? rect.right + 18 : window.innerWidth - width - 12) + 'px';
    host.style.top = Math.max(76, Math.min(window.innerHeight - 44, rect.top + (blank > width + 34 ? 22 : 64))) + 'px';
  }

  function setEnabled(value) {
    enabled = value;
    if (!demo) {
      try { window.sessionStorage.setItem(storageKey, value ? '1' : '0'); } catch { /* Keep the tab setting in memory. */ }
    }
    demoReader?.setEnabled(value);
    sendMode();
    renderSwitch();
  }

  function syncAnchor() {
    queued = 0;
    const target = roomFrame();
    if (frame !== target || frameURL !== (target?.src || '')) {
      frame = target;
      frameURL = target?.src || '';
      attached = false;
      sendMode();
    }
    renderSwitch();
  }

  function scheduleAnchor() {
    if (!queued) queued = requestAnimationFrame(syncAnchor);
  }

  button.addEventListener('click', () => setEnabled(!enabled));
  window.addEventListener('resize', scheduleAnchor);
  if (demo) {
    demoReader.setEnabled(enabled);
    renderSwitch();
    return { setEnabled };
  }
  window.addEventListener('message', event => {
    if (!frame || !ZetaFrame.from(event, frame.contentWindow, ZetaFrame.origin)) return;
    if (event.data.command === 'ready') sendMode();
    if (event.data.command === 'attached') {
      attached = true;
      renderSwitch();
    }
  });
  document.addEventListener('load', event => {
    if (event.target instanceof HTMLIFrameElement && event.target === roomFrame()) {
      syncAnchor();
      sendMode();
    }
  }, true);
  window.addEventListener('popstate', scheduleAnchor);
  new MutationObserver(scheduleAnchor).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] });
  syncAnchor();

  globalThis.chrome?.runtime?.onMessage?.addListener((message, _sender, sendResponse) => {
    if (message?.type !== 'zeta-scene:toggle') return;
    syncAnchor();
    if (!frame) {
      sendResponse({ noRoom: true });
      return;
    }
    setEnabled(!enabled);
    sendResponse({ enabled, attached });
  });
  return { setEnabled };
})();
