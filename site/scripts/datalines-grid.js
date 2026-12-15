// Grid and canvas share a top-left origin. Draw strokes down the middle of each 1px rule.
export function mountDatalinesGrid(container, options = {}) {
  const {
    cellSize = 50, beamColor = '#B2ED1D', maxLines = 12, baseSpeed = 2,
    lineLength = 150, spawnProbability = .1
  } = options;
  container.style.setProperty('--cell', cellSize + 'px');
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  container.appendChild(canvas);

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const lines = [];
  const frameLength = 1000 / 60;
  let width, height, maxColumn;
  let frame = 0;
  let last = 0;
  let elapsed = 0;

  function spawn() {
    const column = 1 + Math.floor(Math.random() * maxColumn);
    const length = lineLength * (.75 + Math.random() * .5);
    lines.push({
      x: column * cellSize, y: -cellSize, dx: 0, left: cellSize,
      trail: [], size: Math.ceil(length / baseSpeed)
    });
  }

  function advance(line) {
    // Split a step at a junction, even when the speed does not divide the cell size.
    let step = baseSpeed;
    while (step > 0) {
      const distance = Math.min(step, line.left);
      if (line.dx) line.x += distance * line.dx;
      else line.y += distance;
      line.left -= distance;
      step -= distance;
      if (line.left > 0) break;
      line.left = cellSize;
      if (line.y <= 0 || line.y >= height) continue;
      line.trail.push({ x: line.x, y: line.y });
      if (line.dx) {
        if (line.x <= cellSize || line.x >= maxColumn * cellSize || Math.random() < .6) line.dx = 0;
      } else if (maxColumn > 1 && Math.random() < .3) {
        if (line.x <= cellSize) line.dx = 1;
        else if (line.x >= maxColumn * cellSize) line.dx = -1;
        else line.dx = Math.random() < .5 ? -1 : 1;
      }
    }
    line.trail.push({ x: line.x, y: line.y });
    if (line.trail.length > line.size) line.trail.splice(0, line.trail.length - line.size);
  }

  function step() {
    if (lines.length < maxLines && Math.random() < spawnProbability) spawn();
    for (let i = lines.length - 1; i >= 0; i--) {
      advance(lines[i]);
      if (lines[i].trail[0].y > height) lines.splice(i, 1);
    }
  }

  function stroke(trail, start, color) {
    ctx.beginPath();
    ctx.moveTo(trail[start].x, trail[start].y);
    for (let i = start + 1; i < trail.length; i++) ctx.lineTo(trail[i].x, trail[i].y);
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  function render() {
    ctx.clearRect(-1, -1, width + 2, height + 2);
    for (const { trail, x, y } of lines) {
      if (trail.length < 2 || y < 0) continue;
      const fade = ctx.createLinearGradient(trail[0].x, trail[0].y, x, y);
      fade.addColorStop(0, beamColor + '00');
      fade.addColorStop(.6, beamColor + '60');
      fade.addColorStop(1, beamColor + 'ed');
      stroke(trail, 0, fade);
      ctx.shadowBlur = 12;
      stroke(trail, Math.max(0, trail.length - 1 - Math.ceil(20 / baseSpeed)), beamColor);
      ctx.shadowBlur = 0;
    }
  }

  function tick(now) {
    elapsed += Math.min(now - last, 64);
    last = now;
    if (elapsed >= frameLength) {
      while (elapsed >= frameLength) {
        elapsed -= frameLength;
        step();
      }
      render();
    }
    frame = requestAnimationFrame(tick);
  }

  function refresh() {
    cancelAnimationFrame(frame);
    lines.length = 0;
    width = container.clientWidth;
    height = container.clientHeight;
    if (motion.matches || document.hidden || !width || !height) {
      canvas.width = canvas.height = 0;
      return;
    }
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, dpr / 2, dpr / 2);
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.lineWidth = 1.5;
    ctx.shadowColor = beamColor;
    maxColumn = Math.max(1, Math.floor((width - 1) / cellSize));
    // Start with beams distributed across the hero, instead of an empty first frame.
    for (let i = 0; i < maxLines; i++) {
      spawn();
      const line = lines[lines.length - 1];
      const age = Math.floor((i + Math.random()) / maxLines * (height + cellSize) / baseSpeed);
      for (let j = 0; j < age; j++) advance(line);
    }
    render();
    last = performance.now();
    elapsed = 0;
    frame = requestAnimationFrame(tick);
  }

  const observer = new ResizeObserver(refresh);
  observer.observe(container);
  motion.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
  return () => {
    observer.disconnect();
    motion.removeEventListener('change', refresh);
    document.removeEventListener('visibilitychange', refresh);
    cancelAnimationFrame(frame);
    canvas.remove();
  };
}
