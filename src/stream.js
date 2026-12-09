const SceneStream = (() => {
  const Text = typeof module === 'undefined' ? SceneText : require('./scene.js');
  const Effects = typeof module === 'undefined' ? SceneEffects : require('./effects.js');
  const glyphs = new Intl.Segmenter('ko', { granularity: 'grapheme' });
  const startBuffer = 150;
  const tail = 5;
  const tailTimeout = 205;
  const bubblePause = 320;
  const dockTime = 440;
  const wordGlyph = /[\p{L}\p{N}]/u;
  const ended = /[.!?。！？…”"」』]$/u;
  const formattingGlyph = /^[\s“”"‘’「」『』\u200B\uFEFF]+$/u;
  const timing = {
    instant: { step: 5, comma: 45, stop: 90, ellipsis: 320 },
    slow: { step: 77, comma: 180, stop: 270, ellipsis: 550 },
    whisper: { step: 41, comma: 125, stop: 185, ellipsis: 420 },
    stutter: { step: 49, comma: 195, stop: 255, ellipsis: 515 },
    steady: { step: 28, comma: 95, stop: 155, ellipsis: 370 },
    warm: { step: 33, comma: 110, stop: 210, ellipsis: 395 },
    rush: { step: 12, comma: 70, stop: 130, ellipsis: 295 },
    burst: { step: 5, comma: 55, stop: 105, ellipsis: 255 },
  };

  function pauseAfter(beat, line, atEnd, nextLine) {
    const pace = timing[beat.effect.pace] || timing.instant;
    const words = beat.text.replace(/[”」』"]+$/u, '');
    let hold = /[.?!。！？]$/u.test(words) ? pace.stop : 0;
    if (/(?:\.{3,}|…+)$/u.test(words)) {
      if (line.kind === 'action') return 290;
      if (beat.effect.key === 'hesitation') return atEnd ? 650 : 240;
      return atEnd ? pace.ellipsis : Math.round(pace.ellipsis * .55);
    }
    if (atEnd && line.kind === 'action') hold = Math.max(285, pace.stop + 90);
    if (atEnd && nextLine?.kind === 'action') hold = Math.max(hold, 155);
    return hold;
  }

  function plan(blocks, preview, meaning, openingDirection) {
    let offset = 0;
    const paragraphs = Text.layout(blocks, preview).map(block => {
      const segments = [...glyphs.segment(block.text)];
      const start = offset;
      offset += segments.length;
      const lastLetter = block.awkward ? segments.findLastIndex(part => wordGlyph.test(part.segment)) : -1;
      const dock = lastLetter >= 0 ? {
        from: lastLetter > 0 && wordGlyph.test(segments[lastLetter - 1].segment) ? lastLetter - 1 : lastLetter,
        to: lastLetter + 1,
      } : null;
      return { ...block, segments, dock, start, end: offset };
    });
    const letters = paragraphs.flatMap(paragraph => paragraph.segments.map(segment => segment.segment));
    const units = [];
    const used = new Map();
    const beats = Text.makeBeats(paragraphs, preview, meaning, openingDirection);
    const wounds = [];
    for (const beat of beats) {
      const paragraph = paragraphs[beat.group];
      const start = paragraph.text.indexOf(beat.text, used.get(beat.group) || 0);
      if (start < 0) continue;
      const end = start + beat.text.length;
      used.set(beat.group, end);
      const local = paragraph.segments.findIndex(segment => segment.index >= start);
      const next = paragraph.segments.findIndex(segment => segment.index >= end);
      if (local < 0) continue;
      function glyphAt(cueOffset) {
        let cue = local;
        let covered = 0;
        for (let i = local; i < paragraph.segments.length && covered <= cueOffset; i++) {
          covered += Effects.normalize(paragraph.segments[i].segment).length;
          cue = i;
        }
        return paragraph.start + cue;
      }
      const cueOffset = beat.cueOffset ?? Effects.cueOffset(beat.effect, beat.text);
      const wound = Effects.directMode(beat.text, 'wound');
      if (wound) wounds.push(glyphAt(Effects.cueOffset(wound, beat.text)));
      const endAt = next < 0 ? paragraph.end : paragraph.start + next;
      const pose = beat.effect.mode === 'pose' && cueOffset >= 0 ? beat.effect.visual.gesture : null;
      const spokenVoice = beat.effect.visual?.gesture === 'quiet-shock' ? 'quiet-shock' : beat.effect.key;
      const visual = cueOffset >= 0 ? beat.effect.visual : null;
      units.push({
        start: paragraph.burst ? paragraph.start : paragraph.start + local,
        end: endAt,
        row: beat.group,
        effect: beat.effect,
        voice: paragraph.burst?.visual.gesture || pose || (beat.kind === 'action' ? 'action' : spokenVoice),
        hold: pauseAfter(beat, paragraph, endAt === paragraph.end, paragraphs[beat.group + 1]),
        visual: visual && beat.classification ? { ...visual, classification: beat.classification } : visual,
        cueAt: glyphAt(cueOffset),
      });
    }
    return { letters, units, paragraphs, wounds };
  }

  function delayAfter(letter, unit, position, effect, backlog) {
    const { step, comma } = timing[effect.pace] || timing.instant;
    const length = unit ? unit.end - unit.start : 0;
    const progress = unit ? (position - unit.start) / Math.max(1, length - 1) : 1;
    const ramp = effect.pace === 'burst' || effect.pace === 'rush'
      ? 1 + .95 * (1 - progress) ** 2
      : 1 + .38 * (1 - progress);
    const gain = Math.max(.56, 1 - Math.max(0, backlog - 40) / 280);
    return Math.max(unit?.voice === 'action' ? 17 : 0, step * ramp * gain) + (/[,，]/u.test(letter) ? comma : 0);
  }

  function sameVisibleWords(previous, incoming, visible) {
    let before = 0, after = 0;
    while (before < visible && after < incoming.length) {
      if (previous[before] === incoming[after]) {
        before++;
        after++;
      } else if (formattingGlyph.test(previous[before])) {
        before++;
      } else if (formattingGlyph.test(incoming[after])) {
        after++;
      } else {
        break;
      }
    }
    return after;
  }

  function create() {
    let source = { letters: [], units: [], paragraphs: [], wounds: [] };
    let position = 0;
    let nextAt = 0;
    let firstAt = null;
    let changedAt = 0;
    let currentEffect = Effects.neutral;
    let nextAccentAt = 0;
    let currentVisual = null;
    let advanceAt = 0;
    const usedAccents = new Set();
    const usedVoices = new Set();
    const dockedRows = new Set();

    function prime(plan, now) {
      source = plan;
      position = plan.letters.length;
      firstAt = now - startBuffer;
      nextAt = changedAt = advanceAt = now;
      currentEffect = plan.units.at(-1)?.effect || Effects.neutral;
      for (const unit of plan.units) {
        if (unit.visual) usedAccents.add(unit.visual.id);
        usedVoices.add(unit.row + ':' + unit.voice);
        if (plan.paragraphs[unit.row].dock) dockedRows.add(unit.row);
      }
    }

    function visible() {
      return { position, visual: currentVisual };
    }

    function write(next, now) {
      const previous = source.letters;
      const incoming = next.letters;
      if (firstAt === null && incoming.length) {
        firstAt = now;
        nextAt = now + startBuffer;
      }
      let prefix = 0;
      while (prefix < previous.length && previous[prefix] === incoming[prefix]) prefix++;
      const changed = prefix !== previous.length || prefix !== incoming.length;
      if (changed) {
        changedAt = now;
        if (position > prefix) {
          position = sameVisibleWords(previous, incoming, position);
          currentEffect = next.units.find(unit => position - 1 >= unit.start && position - 1 < unit.end)?.effect || Effects.neutral;
        }
        // When the source paused at the edge, maintain the new chunk's cadence.
        if (now - nextAt > 80 || position === previous.length) nextAt = Math.max(nextAt, now);
      }
      source = next;
    }

    function tick(now, reduced = false) {
      const count = source.letters.length;
      const ready = firstAt !== null && (reduced || now - firstAt >= startBuffer);
      const available = reduced || now - changedAt >= tailTimeout ? count : Math.max(position, count - tail);
      const before = position;
      let accent = null;
      let delivery = null;
      let dock = null;
      if (ready && reduced) {
        position = count;
        currentVisual = source.units.findLast(unit => unit.visual)?.visual || null;
      }
      // Time spent waiting for an earlier bubble must not become a burst of queued letters.
      nextAt = Math.max(nextAt, now - 16);
      while (!reduced && ready && position < available && now >= nextAt) {
        const unit = source.units.find(span => position >= span.start && position < span.end);
        const row = unit ? source.paragraphs[unit.row] : null;
        const burst = row?.burst;
        const docking = row?.dock && position >= row.start + row.dock.from && !dockedRows.has(unit.row);
        if ((burst || docking) && (row.end > available || (row.end === count && !ended.test(row.text) && now - changedAt < 340))) break;
        const through = burst || docking ? row.end : position + 1;
        if (unit && unit.voice !== 'neutral' && (unit.voice === 'action' || through > unit.cueAt)) {
          const key = unit.row + ':' + unit.voice;
          if (!usedVoices.has(key)) {
            usedVoices.add(key);
            delivery = { row: unit.row, name: unit.voice };
          }
        }
        const visual = unit?.visual;
        if (visual && through > unit.cueAt && !usedAccents.has(visual.id)) {
          const takesFocus = visual.moves && currentVisual && !currentVisual.moves;
          if (now >= nextAccentAt || takesFocus) {
            usedAccents.add(visual.id);
            accent = currentVisual = visual;
            nextAccentAt = now + visual.duration;
          }
        }
        const effect = unit?.effect || (/^\s+$/u.test(source.letters[position]) ? currentEffect : Effects.neutral);
        if (docking) {
          dock = { row: unit.row, ...row.dock };
          dockedRows.add(unit.row);
          nextAt = now + dockTime;
        } else if (burst) {
          nextAt = now + (burst.visual.gesture === 'approach'
            ? Math.max(240, 530 - row.beat * 135)
            : 295 + Math.min(225, (row.end - row.start) * 12));
        } else {
          const slows = row?.dock && position >= row.start + row.dock.from - 4;
          const cadence = delayAfter(source.letters[position], unit, position, effect, available - position);
          nextAt += slows ? Math.max(cadence, position === row.start + row.dock.from - 1 ? 128 : 70) : cadence;
        }
        const changed = currentEffect !== effect;
        currentEffect = effect;
        position = through;
        if (unit?.hold && position === unit.end) nextAt = Math.max(nextAt, now + unit.hold);
        if (changed || delivery || accent || burst || dock) break;
      }
      if (position === available && now > nextAt) nextAt = now;
      if (position > before && position === count) advanceAt = Math.max(now + bubblePause, nextAccentAt, nextAt);
      return {
        position,
        accent,
        delivery,
        dock,
        wound: source.wounds.some(cue => position > cue),
        still: reduced ? currentVisual : null,
        effect: reduced ? source.units.findLast(unit => position > unit.start)?.effect || Effects.neutral : currentEffect,
        pending: position < count,
        advanceAt: reduced ? now : advanceAt,
      };
    }

    return { write, tick, prime, visible };
  }

  function advanceInOrder(stages, now, reduced) {
    return stages.some((stage, index) => {
      const step = stage.advance(now, reduced);
      return step.pending || (index < stages.length - 1 && now < step.advanceAt);
    });
  }

  return { create, plan, advanceInOrder };
})();

if (typeof module !== 'undefined') module.exports = SceneStream;
