const SceneText = (() => {
  const sentenceSegmenter = new Intl.Segmenter('ko', { granularity: 'sentence' });
  const characterSegmenter = new Intl.Segmenter('ko', { granularity: 'grapheme' });
  const limit = 112;

  const Effects = typeof module === 'undefined' ? SceneEffects : require('./effects.js');

  function splitLong(text) {
    const graphemes = Array.from(characterSegmenter.segment(text), part => part.segment);
    const chunks = [];
    let start = 0;
    while (graphemes.length - start > limit) {
      let end = start + limit;
      while (end > start + 70 && !/[\s,，、]/u.test(graphemes[end - 1])) end--;
      if (end === start + 70) end = start + limit;
      chunks.push(graphemes.slice(start, end).join(''));
      start = end;
    }
    chunks.push(graphemes.slice(start).join(''));
    return chunks;
  }

  // An unfinished opening marker is already a direction or a quote while the source streams.
  const directions = /(?<![\p{L}\p{N}\\*])\*(?![\s*])(?:\\.|[^*\\\n])*(?:\*(?!\*)|(?=\n|$))/gu;
  const quotes = /“[^”\n]*”?|「[^」\n]*」?|『[^』\n]*』?|(?<!\\)"(?:\\.|[^"\\\n])*"?/gu;

  function layout(blocks, preview) {
    const lines = [];
    for (const { text, kind = 'speech', speaker } of blocks) {
      let start = 0;
      function append(raw, role, quoted = false) {
        const words = raw.trim();
        if (words) lines.push({ text: words, kind: role, speaker, quoted });
      }
      function appendDialogue(raw) {
        let position = 0;
        for (const match of raw.matchAll(quotes)) {
          append(raw.slice(position, match.index), kind);
          append(match[0], 'speech', true);
          position = match.index + match[0].length;
        }
        append(raw.slice(position), kind);
      }
      for (const match of text.matchAll(directions)) {
        const token = match[0];
        appendDialogue(text.slice(start, match.index));
        const closed = token.length > 1 && /(?<!\\)\*$/u.test(token);
        append(token.slice(1, closed ? -1 : undefined), 'action');
        start = match.index + token.length;
      }
      appendDialogue(text.slice(start));
    }
    let cadence;
    let manner;
    return lines.flatMap(line => {
      const sentences = preview?.mode === 'sentences' ? preview : Effects.sentenceCue(line.text);
      const tail = preview?.mode === 'tail' ? preview : Effects.directMode(line.text, 'tail');
      if (line.kind === 'action') {
        cadence = sentences;
        manner = tail;
        // A direction can establish an argument without making the direction itself shout.
        return sentences?.visual.gesture === 'approach' ? sentenceRows(line, sentences) : [line];
      }
      cadence = sentences || cadence;
      const awkward = Boolean(tail || manner);
      manner = undefined;
      return cadence ? sentenceRows(line, cadence) : [{ ...line, awkward }];
    });
  }

  function sentenceRows(line, burst) {
    const rows = [];
    let start = 0;
    for (const stop of line.text.matchAll(/[.!?。！？…]+[”"」』]*/gu)) {
      const end = stop.index + stop[0].length;
      if (stop[0] === '.' && /\d/u.test(line.text[stop.index - 1] || '') && /\d/u.test(line.text[end] || '')) continue;
      rows.push({ ...line, burst, beat: rows.length, text: line.text.slice(start, end) });
      start = end;
    }
    if (start < line.text.length) rows.push({ ...line, burst, beat: rows.length, text: line.text.slice(start) });
    return rows;
  }

  function narration(blocks) {
    return blocks.every(block => block.kind === 'action')
      ? blocks.map(block => block.text).join(' ').slice(-160)
      : '';
  }

  function makeBeats(lines, preview, meaning, openingDirection = '') {
    const beats = [];
    let direction = '';
    let recentDirections = '';
    function append(words, kind, group, forced, inferred) {
      const effect = forced || Effects.search(words, kind === 'speech' ? direction : '');
      const useInference = inferred && Effects.cueOffset(effect, words) < 0;
      beats.push(useInference ? {
        kind, text: words, group, effect: Effects.byId(inferred.preset),
        cueOffset: Effects.normalize(words).search(/[\p{L}\p{N}]/u), classification: inferred.axis,
      } : { kind, text: words, group, effect });
      if (kind === 'action') {
        direction = words;
        recentDirections = (recentDirections + ' ' + words).slice(-160);
      } else if (/[\p{L}\p{N}]/u.test(words)) {
        direction = recentDirections = openingDirection = '';
      }
    }
    for (const [group, line] of lines.entries()) {
      const { text, kind, quoted, burst } = line;
      if (burst) {
        const words = text.trim();
        if (words) append(words, kind, group, burst);
        continue;
      }
      const inference = kind === 'speech' && !preview && meaning &&
        (meaning.classify(text, recentDirections) || meaning.classify(text, openingDirection));
      const phrases = preview ? [text] : text.split(/(?<=\.{3}|…)(?=\s+\S)/u);
      const chunks = [];
      for (const phrase of phrases) {
        const sentences = quoted || preview ? [phrase] : Array.from(sentenceSegmenter.segment(phrase), part => part.segment);
        for (const sentence of sentences) {
          chunks.push(...splitLong(sentence).map(chunk => chunk.trim()).filter(Boolean));
        }
      }
      let inferenceAt = -1;
      if (inference) {
        inferenceAt = chunks.findIndex(words => (words.match(/[\p{L}\p{N}]/gu) || []).length >= 4);
        if (inferenceAt < 0) inferenceAt = chunks.findIndex(words => /[\p{L}\p{N}]/u.test(words));
      }
      for (const [index, words] of chunks.entries()) {
        append(words, kind, group, preview, index === inferenceAt ? inference : null);
      }
    }
    return beats;
  }

  return { layout, makeBeats, narration };
})();

if (typeof module !== 'undefined') module.exports = SceneText;
