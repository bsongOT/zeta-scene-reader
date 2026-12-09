const SceneReader = (() => {
  function styleFor(view, css) {
    const style = new view.CSSStyleSheet();
    style.replaceSync(css);
    return style;
  }

  function mount(document, bubble, style, preview, setWound, meaning, stream = SceneStream.create()) {
    const view = document.defaultView;
    const host = document.createElement('div');
    host.dataset.zsrInline = '';
    const typography = view.getComputedStyle(bubble.body);
    host.style.fontFamily = typography.fontFamily;
    host.style.fontSize = typography.fontSize;
    host.style.lineHeight = typography.lineHeight;
    host.style.color = typography.color;
    const background = view.getComputedStyle(bubble.shell).backgroundColor;
    const fill = background === 'rgba(0, 0, 0, 0)' || background === 'transparent' ? '#242225' : background;
    const woundAnchor = bubble.shell === bubble.body ? bubble.body.parentElement : bubble.shell;
    const root = host.attachShadow({ mode: 'open' });
    root.adoptedStyleSheets = [style];
    const template = document.createElement('template');
    template.innerHTML = `<div class="scene"><canvas class="skin" aria-hidden="true"></canvas><div class="wash" aria-hidden="true"></div><div class="lines" aria-live="off"></div></div>`;
    root.append(template.content.cloneNode(true));
    const scene = root.querySelector('.scene');
    const lines = root.querySelector('.lines');
    const canvas = root.querySelector('.skin');

    let signature;
    let lastMeaning;
    let reading = { paragraphs: [] };
    let accentTimeout = 0;
    let currentEffect = null;
    let lastPosition = -1;
    let latestLayout = null;
    let lastStep;
    let wasReduced;
    const rendered = [];

    function paint(position) {
      for (let i = 0; i < reading.paragraphs.length; i++) {
        const paragraph = reading.paragraphs[i];
        const visible = Math.min(paragraph.end, position) - paragraph.start;
        if (visible <= 0) {
          while (rendered.length > i) rendered.pop().remove();
          break;
        }
        const line = rendered[i] || document.createElement('p');
        if (!rendered[i]) {
          line.className = 'line';
          const ink = document.createElement('span');
          ink.className = 'ink';
          line.append(ink);
          rendered.push(line);
          lines.append(line);
        }
        line.dataset.kind = paragraph.kind;
        line.toggleAttribute('data-incoming', position <= paragraph.end);
        const text = paragraph.segments.slice(0, visible).map(part => part.segment).join('').trimStart();
        if (line.firstElementChild.textContent !== text) line.firstElementChild.textContent = text;
      }
      while (rendered.length > reading.paragraphs.length) rendered.pop().remove();
    }

    function dockTail({ row, from, to }) {
      const ink = rendered[row]?.firstElementChild;
      if (!ink) return;
      const parts = reading.paragraphs[row].segments;
      const text = (start, end) => parts.slice(start, end).map(part => part.segment).join('');
      const tail = document.createElement('span');
      tail.className = 'tail-join';
      tail.textContent = text(from, to);
      ink.replaceChildren(text(0, from), tail, text(to));
    }

    function advance(now, reduced) {
      if (reading === latestLayout && wasReduced === reduced && !lastStep.pending) return lastStep;
      const step = stream.tick(now, reduced);
      if (step.position !== lastPosition || reading !== latestLayout) {
        paint(step.position);
        lastPosition = step.position;
        latestLayout = reading;
      }
      scene.dataset.streamState = step.pending ? (step.position ? 'revealing' : 'buffering') : 'settled';
      scene.toggleAttribute('data-ready', step.position > 0);
      if (step.position > 0 && step.effect !== currentEffect) {
        currentEffect = step.effect;
        scene.dataset.effect = step.effect.key;
        scene.title = step.effect.family ? step.effect.family + ' · ' + step.effect.label : step.effect.label;
      }
      if (step.delivery) rendered[step.delivery.row]?.firstElementChild.setAttribute('data-voice', step.delivery.name);
      if (step.dock) dockTail(step.dock);
      if (step.wound !== lastStep?.wound) setWound(woundAnchor, step.wound);
      if (step.accent) {
        view.clearTimeout(accentTimeout);
        scene.dataset.accent = step.accent.gesture;
        scene.dataset.preset = step.accent.id;
        scene.dataset.match = step.accent.classification || 'cue';
        skin.play(step.accent);
        accentTimeout = view.setTimeout(() => delete scene.dataset.accent, step.accent.duration);
      }
      if (reduced && step.still !== lastStep?.still) skin.play(step.still, true);
      wasReduced = reduced;
      lastStep = step;
      return step;
    }

    function update({ blocks, openingDirection }, classifier) {
      const nextSignature = JSON.stringify([blocks, openingDirection]);
      if (signature === nextSignature && lastMeaning === classifier) return;
      signature = nextSignature;
      lastMeaning = classifier;
      reading = SceneStream.plan(blocks, preview, classifier, openingDirection);
      stream.write(reading, view.performance.now());
    }

    bubble.body.before(host);
    bubble.body.setAttribute('data-zsr-source', '');
    bubble.shell.setAttribute('data-zsr-shell', '');
    const skin = SlimeBubble.attach(canvas, fill);
    update(bubble, meaning);
    const shown = stream.visible();
    if (shown.position) {
      paint(shown.position);
      scene.setAttribute('data-ready', '');
      if (shown.visual) {
        scene.dataset.preset = shown.visual.id;
        scene.dataset.match = shown.visual.classification || 'cue';
        skin.play(shown.visual, true);
      }
    }
    return {
      stream,
      connected() { return host.isConnected && bubble.body.isConnected && host.nextSibling === bubble.body; },
      update,
      advance,
      motionChanged() {
        view.clearTimeout(accentTimeout);
        delete scene.dataset.accent;
        skin.play(null);
      },
      restore() {
        skin.destroy();
        view.clearTimeout(accentTimeout);
        host.remove();
        bubble.body.removeAttribute('data-zsr-source');
        bubble.shell.removeAttribute('data-zsr-shell');
      },
    };
  }

  function create(document, previewFor) {
    const view = document.defaultView;
    const motion = view.matchMedia('(prefers-reduced-motion: reduce)');
    const nativeStyles = styleFor(view, SceneTheme.page);
    const bubbleStyles = styleFor(view, SceneTheme.inline);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, nativeStyles];
    const stages = new Map();
    const wounds = new Set();
    let orderedStages = [];
    let previousBubbles = [];
    let enabled = false;
    let queued = 0;
    let animation = 0;
    let transcript = null;
    let latestPosition = -Infinity;
    let identity = null;
    let slideIndex = null;
    let meaning = null;
    let loading = null;

    function setWound(shell, visible) {
      if (!shell || visible === wounds.has(shell)) return;
      if (visible) {
        const style = view.getComputedStyle(shell);
        shell.dataset.zsrWound = style.position === 'static' ? 'anchor' : '';
        shell.style.setProperty('--zsr-wound-inset', style.paddingTop);
        wounds.add(shell);
      } else {
        delete shell.dataset.zsrWound;
        shell.style.removeProperty('--zsr-wound-inset');
        wounds.delete(shell);
      }
    }

    function clear() {
      view.cancelAnimationFrame(animation);
      animation = 0;
      for (const stage of stages.values()) stage.restore();
      stages.clear();
      orderedStages = [];
      previousBubbles = [];
    }

    function animate(now) {
      animation = 0;
      if (SceneStream.advanceInOrder(orderedStages, now, motion.matches)) scheduleAnimation();
    }

    function scheduleAnimation() {
      if (enabled && !animation) animation = view.requestAnimationFrame(animate);
    }

    function reset() {
      transcript = null;
      identity = null;
      slideIndex = null;
      latestPosition = -Infinity;
      clear();
      for (const shell of wounds) setWound(shell, false);
    }

    function rememberVisibleReply() {
      const reply = ZetaMessages.latestReply(document);
      if (!reply) return;
      transcript = reply.log;
      identity = reply.identity;
      slideIndex = reply.slideIndex;
      if (Number.isFinite(reply.position)) latestPosition = reply.position;
      previousBubbles = reply.bubbles.map(bubble => ({ ...bubble, seen: true }));
    }

    function continues(previous, current) {
      if (!previous) return false;
      const textOf = bubble => SceneText.layout(bubble.blocks).map(line => line.text).join('').replace(/[^\p{L}\p{N}]/gu, '');
      const before = textOf(previous), after = textOf(current);
      return before && after && (after.startsWith(before) || before.startsWith(after));
    }

    function update() {
      queued = 0;
      if (!enabled) return;
      for (const shell of wounds) {
        if (!shell.isConnected) setWound(shell, false);
      }
      const reply = ZetaMessages.latestReply(document);
      if (!reply) {
        for (const [body, stage] of stages) {
          if (stage.connected()) continue;
          stage.restore();
          stages.delete(body);
        }
        orderedStages = [...stages.values()];
        return;
      }
      if (transcript !== reply.log) {
        reset();
        transcript = reply.log;
      }
      if (Number.isFinite(reply.position) && reply.position < latestPosition) return;
      if (identity !== reply.identity) {
        // Zeta changes from a local streaming row to a completed carousel item.
        const sameReply = reply.position === latestPosition && reply.slideIndex === slideIndex
          && previousBubbles.some((bubble, index) => reply.bubbles[index] && continues(bubble, reply.bubbles[index]));
        if (!sameReply) clear();
        identity = reply.identity;
      }
      if (Number.isFinite(reply.position)) latestPosition = reply.position;
      slideIndex = reply.slideIndex;

      const bodies = new Set(reply.bubbles.map(bubble => bubble.body));
      for (const [body, stage] of stages) {
        if (bodies.has(body) && stage.connected()) continue;
        stage.restore();
        stages.delete(body);
      }
      const priorByBody = new Map(previousBubbles.map(bubble => [bubble.body, bubble]));
      const unused = new Set(previousBubbles.filter(bubble => !bodies.has(bubble.body)));
      const ordered = [];
      const next = reply.bubbles.map((bubble, index) => {
        let stage = stages.get(bubble.body);
        if (stage) {
          stage.update(bubble, meaning);
        } else {
          const entry = previousBubbles[index];
          const prior = priorByBody.get(bubble.body) ||
            (unused.has(entry) && continues(entry, bubble) ? entry : [...unused].find(item => continues(item, bubble)));
          unused.delete(prior);
          let stream = prior?.stage?.stream;
          if (prior?.seen) {
            if (JSON.stringify(prior.blocks) === JSON.stringify(bubble.blocks)) return { ...bubble, seen: true };
            stream = SceneStream.create();
            stream.prime(SceneStream.plan(prior.blocks, null, meaning, prior.openingDirection), view.performance.now());
          }
          stage = mount(document, bubble, bubbleStyles, previewFor?.(bubble.body), setWound, meaning, stream);
          stages.set(bubble.body, stage);
        }
        ordered.push(stage);
        return { ...bubble, stage };
      });
      previousBubbles = next;
      orderedStages = ordered;
      scheduleAnimation();
    }

    function queue() {
      if (enabled && !queued) queued = view.requestAnimationFrame(update);
    }

    function messageChange(record) {
      const target = record.target.nodeType === 1 ? record.target : record.target.parentElement;
      const changed = [...record.addedNodes, ...record.removedNodes];
      if (!target?.closest('[role="log"]')) {
        return changed.some(node => node.nodeType === 1 && (node.matches('[role="log"]') || node.querySelector('[role="log"]')));
      }
      return !target.closest('[data-zsr-inline]') &&
        (!changed.length || changed.some(node => node.nodeType !== 1 || !node.hasAttribute('data-zsr-inline')));
    }

    const observer = new view.MutationObserver(records => {
      if (records.some(messageChange)) queue();
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] });
    view.addEventListener('hashchange', () => {
      reset();
      queue();
    });
    motion.addEventListener('change', () => {
      for (const stage of stages.values()) stage.motionChanged();
      scheduleAnimation();
    });

    return {
      setEnabled(value) {
        if (enabled === value) {
          if (value) queue();
          return;
        }
        enabled = value;
        if (enabled) {
          loading ??= SceneMeaning.load().then(classifier => {
            meaning = classifier;
            queue();
          }).catch(error => console.warn('장면 읽기: 문맥 모델을 불러오지 못했습니다.', error));
          if (!previewFor) rememberVisibleReply();
          queue();
        }
        else {
          view.cancelAnimationFrame(queued);
          queued = 0;
          reset();
        }
      },
    };
  }

  return { create };
})();
