const SlimeBubble = (() => {
  const tau = Math.PI * 2;
  const anchors = {
    topStart: [.22, .11], top: [.5, .11], topEnd: [.78, .11],
    start: [.09, .52], center: [.5, .5], end: [.91, .52],
    bottomStart: [.22, .89], bottom: [.5, .89], bottomEnd: [.78, .89],
  };
  const palettes = {
    fear: '148, 213, 198', sad: '186, 165, 223', surprise: '248, 209, 160',
    anger: '236, 126, 110', joy: '194, 226, 174', hesitation: '205, 180, 206',
    whisper: '144, 209, 202', resolve: '159, 200, 226', relief: '236, 192, 147',
    idea: '238, 208, 130', shy: '227, 161, 181', urgency: '240, 176, 136',
    performance: '222, 179, 159', attitude: '189, 186, 221',
  };
  const gestureColors = {
    argument: '225, 158, 143', approach: '168, 178, 214', scoff: '194, 164, 198',
    nod: '174, 214, 200', wave: '177, 207, 232', clap: '243, 200, 153', smile: '244, 201, 152',
  };
  const surfaces = {
    fear: ['19, 55, 50', '18, 30, 33', .66],
    sad: ['42, 32, 53', '63, 45, 80', .62],
    anger: ['89, 43, 49', '60, 27, 34', .87],
  };
  const tremorSteps = [-.56, .88, -.96, .55, -.38, .72, -.71, .36];
  const zigzag = [[-.5, 0], [.52, .23], [-.67, .46], [.68, .72], [-.18, 1]];
  const sobPhases = [[0, 0], [.22, -3.2], [.32, -2.1], [.51, 7.5], [.67, 4.5], [1, 0]];
  const shimmer = t => Math.sin(Math.PI * t);
  const ease = t => t * t * (3 - 2 * t);
  const tremorStrength = t => Math.min(1, t * 13) * (1 - t) ** .63;
  const impact = t => shimmer(Math.min(1, t / .43)) ** 1.65;
  const lights = {
    gather: t => ({ alpha: shimmer(t) ** .8, spread: .62 - .35 * ease(t) }),
    trace: t => ({ alpha: shimmer(t) ** .7, spread: .28, travel: -.30 + .64 * ease(t) }),
    tremor: t => ({ alpha: shimmer(t) * (.79 + .21 * Math.sin(t * tau * 2)), spread: .31 }),
    veil: t => ({ alpha: shimmer(t) * .67, spread: .71, shadow: true }),
    crease: t => ({ alpha: shimmer(t) ** 1.4, spread: .29 }),
    wick: t => ({ alpha: shimmer(t), spread: .24 + .12 * t, travel: -.14 + .32 * t }),
    pin: t => ({ alpha: 1.8 * shimmer(t) * (1 - t), spread: .24 }),
    thread: t => ({ alpha: shimmer(t) * (.4 + .6 * Math.cos(t * tau) ** 2), spread: .40 }),
    flare: t => ({ alpha: 3.5 * t * (1 - t) ** 2, spread: .30 + .19 * ease(t) }),
    sob: t => ({ alpha: shimmer(t) ** 2, spread: .26 + .18 * ease(t), travel: -.065 + .16 * ease(t) }),
    soften: t => ({ alpha: shimmer(t) ** 1.5 * .8, spread: .68 }),
    release: t => ({ alpha: shimmer(t) ** .9, spread: .18 + .60 * ease(t) }),
    lift: t => ({ alpha: shimmer(t) ** 1.3, spread: .36 }),
    anger: t => ({ alpha: .79 * impact(t), spread: .49 }),
    argument: t => ({ alpha: 3.8 * t * (1 - t) ** 2, spread: .48 }),
    approach: t => ({ alpha: shimmer(t) ** .8, spread: .31 + .23 * ease(t), shadow: true }),
    clap: t => ({ alpha: (.5 + .5 * Math.cos((t - .18) * tau * 2.4)) ** 3 * shimmer(t) ** .6, spread: .34 }),
    smile: t => ({ alpha: shimmer(t) ** 1.4 * .69, spread: .46 + .24 * ease(t) }),
  };
  const clamp = (x, low, high) => Math.max(low, Math.min(high, x));

  function perimeter(width, height, radius, inset = 12) {
    const x0 = inset, y0 = inset, x1 = width - inset, y1 = height - inset;
    const r = clamp(radius, 2, Math.max(2, Math.min((x1 - x0) / 2, (y1 - y0) / 2)));
    const points = [];
    function line(x, y, toX, toY, normalX, normalY) {
      const count = Math.max(2, Math.ceil(Math.hypot(toX - x, toY - y) / 9));
      for (let i = 0; i < count; i++) {
        const t = i / count;
        points.push({ x: x + (toX - x) * t, y: y + (toY - y) * t, nx: normalX, ny: normalY });
      }
    }
    function arc(x, y, from) {
      for (let i = 0; i < 7; i++) {
        const angle = from + Math.PI * i / 14;
        const nx = Math.cos(angle), ny = Math.sin(angle);
        points.push({ x: x + nx * r, y: y + ny * r, nx, ny });
      }
    }
    line(x0 + r, y0, x1 - r, y0, 0, -1);
    arc(x1 - r, y0 + r, -Math.PI / 2);
    line(x1, y0 + r, x1, y1 - r, 1, 0);
    arc(x1 - r, y1 - r, 0);
    line(x1 - r, y1, x0 + r, y1, 0, 1);
    arc(x0 + r, y1 - r, Math.PI / 2);
    line(x0, y1 - r, x0, y0 + r, -1, 0);
    arc(x0 + r, y0 + r, Math.PI);
    return points;
  }

  function between(phases, t) {
    const next = phases.findIndex(([time]) => time >= t);
    const [start, from] = phases[next - 1];
    const [end, to] = phases[next];
    return from + (to - from) * ease((t - start) / (end - start));
  }

  function outline(width, height, visual, elapsed) {
    const base = perimeter(width, height, Math.min(18, height * .31));
    if (!visual || elapsed <= 0 || elapsed >= visual.duration) return base;
    const { gesture, edge, intensity } = visual;
    const t = elapsed / visual.duration;
    const [x, y] = anchors[edge];
    const sob = gesture === 'sob' ? between(sobPhases, t) : 0;
    const beat = Math.floor(elapsed / 57);
    return base.map(point => {
      const dx = point.x / width - x, dy = point.y / height - y;
      const region = Math.exp(-12 * dx ** 2 - 18 * dy ** 2);
      let offset = 0;
      if (gesture === 'sob') {
        const center = x - .065 + .16 * ease(t);
        const belly = Math.exp(-(((point.x / width - center) / .20) ** 2));
        offset = sob * Math.max(0, point.ny) * belly;
      } else if (gesture === 'tremor') {
        const side = Math.abs(point.nx), top = Math.max(0, -point.ny);
        const pulse = tremorSteps[(beat + (point.x < width * .5 ? 0 : 2)) % tremorSteps.length];
        const contour = Math.sin(point.x * .15 + point.y * .21 - beat * 1.6);
        const edges = side * .7 + top * (.42 + .62 * region);
        offset = 7.2 * tremorStrength(t) * edges * (.57 * pulse + .43 * contour);
      } else if (gesture === 'anger') {
        offset = impact(t) * region * (3.2 + 2.2 * Math.sin(point.x * .19 + point.y * .12));
      } else if (gesture === 'crease') {
        offset = -4.4 * shimmer(t) ** 2 * region;
      } else if (gesture === 'lift') {
        offset = 4 * shimmer(t) * (1 - t) * region;
      }
      return { x: point.x + point.nx * offset * intensity, y: point.y + point.ny * offset * intensity };
    });
  }

  function tremblingStrokes(width, height, visual, elapsed) {
    if (visual?.gesture !== 'tremor' || elapsed <= 0 || elapsed >= visual.duration) return [];
    const amount = tremorStrength(elapsed / visual.duration) * visual.intensity;
    const beat = Math.floor(elapsed / 57);
    return [-1, 1].flatMap((side, edge) => [0, 1].map(echo => {
      const step = tremorSteps[(beat + edge * 2 + echo * 3) % tremorSteps.length];
      const x = (side < 0 ? 6 : width - 6) + step * amount * 2.3;
      const y = 9 + (height - 23) * (echo ? .56 + .08 * edge : .08 + .1 * edge) + step * amount * 4;
      const length = clamp(height * (echo ? .23 : .45), 8, echo ? 14 : 28);
      const sweep = side * (echo ? 3.9 : 5.5) * (.74 + amount * .35);
      return {
        opacity: amount * (echo ? .46 : .89) * (.91 + Math.abs(step) * .09),
        thickness: echo ? 1.05 : 1.55,
        points: zigzag.map(([jag, position]) => [x + jag * sweep, y + position * length]),
      };
    }));
  }

  function colorSurface(ctx, height, visual, elapsed) {
    const palette = surfaces[visual?.mood];
    if (!palette) return;
    const [upper, lower, opacity] = palette;
    const strength = visual.intensity;
    const gradient = ctx.createLinearGradient(0, 12, 0, height - 12);
    gradient.addColorStop(0, `rgba(${upper}, ${opacity * (.70 + strength * .30)})`);
    gradient.addColorStop(1, `rgba(${lower}, ${opacity})`);
    ctx.fillStyle = gradient;
    ctx.fill();
    if (visual.mood === 'anger') {
      const heat = impact(clamp(elapsed / visual.duration, 0, 1)) * strength;
      ctx.strokeStyle = `rgba(223, 111, 105, ${.19 + strength * .35 + heat * .33})`;
      ctx.lineWidth = 1 + heat * .8;
      ctx.stroke();
    }
  }

  function illuminate(ctx, width, height, visual, elapsed) {
    if (!visual) return;
    const [anchorX, y] = anchors[visual.edge];
    const progress = clamp(elapsed / visual.duration, 0, 1);
    const light = lights[visual.gesture]?.(progress) || { alpha: shimmer(progress) * .65, spread: .45 };
    const horizontal = y < .3 || y > .7 || (anchorX > .2 && anchorX < .8);
    const x = clamp(anchorX + (horizontal ? light.travel || 0 : 0), .08, .92);
    const cy = clamp(y + (horizontal ? 0 : light.travel || 0), .12, .88);
    const size = Math.max(40, width * light.spread);
    const color = gestureColors[visual.gesture] || palettes[visual.mood];
    const power = visual.intensity * light.alpha;
    const fill = ctx.createRadialGradient(x * width, cy * height, 0, x * width, cy * height, size);
    fill.addColorStop(0, light.shadow ? `rgba(8, 8, 17, ${.11 + power * .22})` : `rgba(${color}, ${.05 + power * .19})`);
    fill.addColorStop(1, 'transparent');
    ctx.fillStyle = fill;
    ctx.fill();
    const edge = ctx.createRadialGradient(x * width, cy * height, 0, x * width, cy * height, size * .85);
    edge.addColorStop(0, `rgba(${color}, ${.14 + power * .75})`);
    edge.addColorStop(1, 'transparent');
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1 + power * .7;
    ctx.stroke();
  }

  function attach(canvas, fill) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return { play() {}, destroy() {} };
    const view = canvas.ownerDocument.defaultView;
    let frame = 0;
    let visual = null;
    let start = 0;

    function draw(now) {
      const elapsed = Math.max(0, now - start);
      const width = canvas.clientWidth, height = canvas.clientHeight;
      if (width >= 32 && height >= 32) {
        const pixel = Math.min(view.devicePixelRatio || 1, 2);
        const w = Math.round(width * pixel), h = Math.round(height * pixel);
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        ctx.setTransform(pixel, 0, 0, pixel, 0, 0);
        ctx.clearRect(0, 0, width, height);
        const points = outline(width, height, visual, elapsed);
        const first = points[0], last = points.at(-1);
        ctx.beginPath();
        ctx.moveTo((first.x + last.x) / 2, (first.y + last.y) / 2);
        points.forEach((point, index) => {
          const next = points[(index + 1) % points.length];
          ctx.quadraticCurveTo(point.x, point.y, (point.x + next.x) / 2, (point.y + next.y) / 2);
        });
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = '#ffffff12';
        ctx.lineWidth = 1;
        ctx.stroke();
        colorSurface(ctx, height, visual, elapsed);
        illuminate(ctx, width, height, visual, elapsed);
        for (const stroke of tremblingStrokes(width, height, visual, elapsed)) {
          ctx.beginPath();
          ctx.moveTo(...stroke.points[0]);
          for (const point of stroke.points.slice(1)) ctx.lineTo(...point);
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.lineWidth = stroke.thickness;
          ctx.strokeStyle = `rgba(217, 249, 239, ${stroke.opacity})`;
          ctx.stroke();
        }
      }
      frame = elapsed < (visual?.duration || 0) ? view.requestAnimationFrame(draw) : 0;
    }
    function schedule() {
      if (!frame) frame = view.requestAnimationFrame(draw);
    }
    const resize = new view.ResizeObserver(schedule);
    resize.observe(canvas);
    schedule();
    return {
      play(effect, still = false) {
        visual = effect;
        start = view.performance.now() - (still ? effect?.duration || 0 : 0);
        schedule();
      },
      destroy() {
        view.cancelAnimationFrame(frame);
        resize.disconnect();
      },
    };
  }

  return { attach, outline, tremblingStrokes };
})();

if (typeof module !== 'undefined') module.exports = SlimeBubble;
