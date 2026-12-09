const ZetaFrame = (() => {
  const origin = 'https://frame.pingpong.ai';
  const version = 'zeta-scene-reader/1';
  const parents = new Set(['https://zeta-ai.io', 'https://www.zeta-ai.io']);

  function parentFor(value) {
    let url;
    try {
      url = new URL(value);
    } catch {
      return null;
    }
    if (url.origin !== origin || url.pathname !== '/v2/index.html') return null;
    const host = new URLSearchParams(url.hash.slice(1)).get('host')?.replace(/\/$/, '');
    return parents.has(host) ? host : null;
  }

  function isParent(origin) {
    return parents.has(origin);
  }

  function from(event, source, expectedOrigin) {
    return event.source === source && event.origin === expectedOrigin && event.data?.channel === version;
  }

  function post(target, targetOrigin, command, data = {}) {
    target.postMessage({ channel: version, command, ...data }, targetOrigin);
  }

  return { origin, parentFor, isParent, from, post };
})();

if (typeof module !== 'undefined') module.exports = ZetaFrame;
