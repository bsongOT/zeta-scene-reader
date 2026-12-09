const ZetaMessages = (() => {
  const bodySelector = 'main .chat, [role="main"] .chat, [role="log"] .chat, [data-sentry-source-file="ChatBubbleContainer.tsx"] .chat, [data-sentry-source-file="NarratorBubble.tsx"] .chat, [data-message-author-role="assistant"] [data-message-content]';
  const skip = [
    '[hidden]', '[aria-hidden="true"]', '[data-message-author-role="user"]', '[data-role="user"]',
    '[data-sentry-source-file="UserBubble.tsx"]', '[data-sentry-source-file="UserMessage.tsx"]',
    '[role="log"] .message-context-menu-trigger.self-end',
    '.swiper-initialized .swiper-slide:not(.swiper-slide-active)',
  ].join(', ');
  const rowSelector = '[role="log"] [data-index][data-key]';
  const stageDirection = '[data-sentry-source-file="NarratorBubble.tsx"]';
  const replaced = '[data-zsr-source]';

  function candidate(element) {
    return !element.querySelector(bodySelector) && !element.closest(skip)
      && (element.getClientRects().length > 0 || Boolean(element.closest(replaced)));
  }

  function plainText(element) {
    // innerText has different whitespace behavior when the native node is hidden.
    return [...element.childNodes].map(node => {
      if (node.nodeType === 3) return node.textContent;
      if (node.nodeType !== 1 || node.matches('button, script, style, [hidden], [aria-hidden="true"]')) return '';
      if (node.matches('br')) return '\n';
      return plainText(node);
    }).join('');
  }

  function blocksFrom(element) {
    const blocks = [];
    let pending = '';
    const narrator = Boolean(element.closest(stageDirection));

    function flush() {
      if (pending.trim()) blocks.push({ text: pending, kind: narrator ? 'action' : 'speech' });
      pending = '';
    }

    function walk(node) {
      if (node.nodeType === 3) {
        pending += node.textContent;
        return;
      }
      if (node.nodeType !== 1 || node.matches('script, style, button, [hidden], [aria-hidden="true"]')) return;
      if (node.matches('br')) {
        flush();
        return;
      }
      if (!narrator && node.matches('em, i')) {
        flush();
        const text = plainText(node);
        if (text.trim()) blocks.push({ text, kind: 'action' });
        return;
      }
      if (node.matches('p, li, blockquote, div')) {
        flush();
        node.childNodes.forEach(walk);
        flush();
        return;
      }
      node.childNodes.forEach(walk);
    }

    element.childNodes.forEach(walk);
    flush();
    return blocks;
  }

  function bubbleFrom(body) {
    const shell = body.closest('.message-context-menu-trigger') || body;
    const actor = shell.closest('.items-start, [data-scene-actor]');
    const holder = actor?.querySelectorAll(bodySelector).length === 1 ? actor : shell;
    const marker = holder.querySelector('[data-speaker]');
    const previous = shell.parentElement?.previousElementSibling;
    const label = marker?.textContent.trim() || previous?.innerText?.trim();
    const speaker = label && label.length <= 24 && !/[\n.!?]/u.test(label) ? label : '캐릭터';
    return { body, shell, holder, blocks: blocksFrom(body).map(block => ({ ...block, speaker })) };
  }

  function latestReply(document) {
    const log = document.querySelector('[role="log"]');
    if (!log) return null;
    const entries = Array.from(log.querySelectorAll(bodySelector)).filter(candidate);
    const last = entries.findLast(element => plainText(element).trim());
    if (!last) return null;
    const row = last.closest(rowSelector);
    const variant = last.closest('.swiper-slide');
    const group = row ? entries.filter(element => element.closest(rowSelector) === row) : [last];
    const bubbles = group.map(bubbleFrom).filter(bubble => bubble.blocks.length);
    if (!bubbles.length) return null;
    for (let index = 1; index < bubbles.length; index++) {
      bubbles[index].openingDirection = SceneText.narration(bubbles[index - 1].blocks);
    }
    const slideIndex = variant ? Array.from(variant.parentElement.children).indexOf(variant) : 0;
    const identity = row ? `${row.dataset.key}:${slideIndex}` : variant || last;
    return { log, position: row ? Number(row.dataset.index) : null, identity, slideIndex, bubbles };
  }

  return { latestReply };
})();
