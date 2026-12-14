(() => {
  const body = document.body;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const color = window.getComputedStyle(body).getPropertyValue('--cursor-trail-color').trim();

  if (reducedMotion.matches || !finePointer.matches || !color) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'cursor-trail';
  canvas.setAttribute('aria-hidden', 'true');
  body.append(canvas);

  const context = canvas.getContext('2d');
  if (!context) {
    canvas.remove();
    return;
  }

  const points = [];
  const lifetime = 3000;
  const maxTrailLength = 152;
  const cursorRadius = 8;
  let width = 0;
  let height = 0;
  let animationFrame = 0;
  let pointerPosition = null;

  body.classList.add('has-cursor-trail');

  function resizeCanvas() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  function clearTrail() {
    points.length = 0;
    pointerPosition = null;
    if (animationFrame) window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    context.clearRect(0, 0, width, height);
  }

  function trimTrail() {
    let remainingLength = maxTrailLength;
    let firstPoint = points.length - 1;

    while (firstPoint > 0) {
      const previous = points[firstPoint - 1];
      const current = points[firstPoint];
      const segmentLength = Math.hypot(current.x - previous.x, current.y - previous.y);

      if (segmentLength <= remainingLength) {
        remainingLength -= segmentLength;
        firstPoint -= 1;
        continue;
      }

      const ratio = remainingLength / segmentLength;
      points.splice(0, firstPoint);
      points[0] = {
        x: current.x + (previous.x - current.x) * ratio,
        y: current.y + (previous.y - current.y) * ratio,
        time: current.time + (previous.time - current.time) * ratio
      };
      return;
    }
  }

  function colorWithAlpha(alpha) {
    const match = color.match(/^#([0-9a-f]{6})$/i);
    if (!match) return color;

    const value = Number.parseInt(match[1], 16);
    return `rgba(${value >> 16}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`;
  }

  function drawTrail(now) {
    animationFrame = 0;
    context.clearRect(0, 0, width, height);

    let expiredPoints = 0;
    while (expiredPoints < points.length && now - points[expiredPoints].time >= lifetime) {
      expiredPoints += 1;
    }
    if (expiredPoints) points.splice(0, expiredPoints);
    if (!points.length) return;

    context.fillStyle = color;
    context.lineCap = 'round';
    context.lineJoin = 'round';

    for (let index = 1; index < points.length; index += 1) {
      const previous = points[index - 1];
      const current = points[index];
      const age = now - (previous.time + current.time) / 2;
      const fade = Math.max(0, 1 - age / lifetime);
      const segmentGradient = context.createLinearGradient(previous.x, previous.y, current.x, current.y);
      segmentGradient.addColorStop(0, colorWithAlpha((index - 1) / (points.length - 1)));
      segmentGradient.addColorStop(1, colorWithAlpha(index / (points.length - 1)));

      context.globalAlpha = 0.58 * fade * fade;
      context.strokeStyle = segmentGradient;
      context.lineWidth = cursorRadius * 2;
      context.beginPath();
      context.moveTo(previous.x, previous.y);
      context.lineTo(current.x, current.y);
      context.stroke();
    }

    if (pointerPosition) {
      context.globalAlpha = 0.9;
      context.lineWidth = 2;
      context.beginPath();
      context.arc(pointerPosition.x, pointerPosition.y, cursorRadius, 0, Math.PI * 2);
      context.stroke();
      context.globalAlpha = 0.35;
      context.beginPath();
      context.arc(pointerPosition.x, pointerPosition.y, 2, 0, Math.PI * 2);
      context.fill();
    }

    if (points.length) {
      animationFrame = window.requestAnimationFrame(drawTrail);
    }
    context.globalAlpha = 1;
  }

  function handlePointerMove(event) {
    if (reducedMotion.matches || !finePointer.matches || event.pointerType !== 'mouse') return;

    const now = performance.now();
    pointerPosition = { x: event.clientX, y: event.clientY };
    points.push({ x: event.clientX, y: event.clientY, time: now });
    trimTrail();
    if (!animationFrame) animationFrame = window.requestAnimationFrame(drawTrail);
  }

  function handlePreferenceChange() {
    const enabled = !reducedMotion.matches && finePointer.matches;
    body.classList.toggle('has-cursor-trail', enabled);
    if (!enabled) clearTrail();
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas, { passive: true });
  window.addEventListener('blur', clearTrail);
  document.addEventListener('mouseleave', clearTrail);
  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  reducedMotion.addEventListener('change', handlePreferenceChange);
  finePointer.addEventListener('change', handlePreferenceChange);
})();