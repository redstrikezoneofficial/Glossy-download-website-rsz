/**
 * Aurora Vibe Animated Audio Waveforms & Luminous Particle Layer
 */

export function initPreviewWaveform(canvas, options = {}) {
  if (!canvas) return { setPlaying: () => {}, destroy: () => {} };
  const ctx = canvas.getContext('2d');
  if (!ctx) return { setPlaying: () => {}, destroy: () => {} };

  const progressRatio = typeof options.progressRatio === 'number' ? options.progressRatio : 0.62;
  const isRedPalette = options.palette === 'red';
  let playing = true;
  let phase = 0;
  let rafId = 0;
  let inView = true;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 280;
    const h = canvas.clientHeight || 36;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const draw = () => {
    const w = canvas.clientWidth || 280;
    const h = canvas.clientHeight || 36;
    ctx.clearRect(0, 0, w, h);

    const barCount = Math.max(22, Math.floor(w / 7));
    const step = w / barCount;
    const barW = Math.max(2.5, step * 0.52);

    const grad = ctx.createLinearGradient(0, 0, w, 0);
    if (isRedPalette) {
      grad.addColorStop(0, '#9f1239');
      grad.addColorStop(0.4, '#e11d48');
      grad.addColorStop(0.74, '#ff173d');
      grad.addColorStop(1, '#fb7185');
    } else {
      grad.addColorStop(0, '#7c3aed');
      grad.addColorStop(0.35, '#3b82f6');
      grad.addColorStop(0.68, '#06b6d4');
      grad.addColorStop(1, '#ec4899');
    }

    for (let i = 0; i < barCount; i++) {
      const norm = i / barCount;
      const env = Math.sin(norm * Math.PI);
      const wave =
        0.42 +
        0.58 *
          Math.abs(
            Math.sin(norm * 11 + phase) * Math.cos(norm * 5 - phase * 0.65),
          );
      const barH = Math.max(4, env * wave * (h - 4));
      const x = i * step + (step - barW) / 2;
      const y = (h - barH) / 2;

      ctx.fillStyle =
        norm <= progressRatio
          ? grad
          : isRedPalette
            ? 'rgba(225, 29, 72, 0.18)'
            : 'rgba(109, 40, 217, 0.16)';
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, barW / 2);
      ctx.fill();
    }
  };

  const loop = () => {
    if (!inView) return;
    if (playing && !reducedMotion) {
      phase += 0.045;
    }
    draw();
    if (playing && !reducedMotion) {
      rafId = window.requestAnimationFrame(loop);
    }
  };

  const io = new IntersectionObserver(
    (entries) => {
      inView = entries[0]?.isIntersecting ?? true;
      window.cancelAnimationFrame(rafId);
      if (inView) {
        loop();
      }
    },
    { threshold: 0.05 },
  );
  io.observe(canvas);

  draw();
  if (!reducedMotion) {
    rafId = window.requestAnimationFrame(loop);
  }

  return {
    setPlaying(nextState) {
      playing = Boolean(nextState);
      window.cancelAnimationFrame(rafId);
      if (playing && inView && !reducedMotion) {
        rafId = window.requestAnimationFrame(loop);
      } else {
        draw();
      }
    },
    destroy() {
      io.disconnect();
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    },
  };
}

export function initBackgroundWave(canvas) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  let phase = 0;
  let rafId = 0;
  let inView = false;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 800;
    const h = canvas.clientHeight || 420;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const draw = () => {
    const w = canvas.clientWidth || 800;
    const h = canvas.clientHeight || 420;
    ctx.clearRect(0, 0, w, h);

    const lines = [
      { amp: 28, freq: 0.008, speed: 1, color: 'rgba(124, 58, 237, 0.34)' },
      { amp: 22, freq: 0.012, speed: -0.8, color: 'rgba(6, 182, 212, 0.32)' },
      { amp: 15, freq: 0.016, speed: 1.3, color: 'rgba(236, 72, 153, 0.28)' },
    ];

    lines.forEach((line) => {
      ctx.beginPath();
      ctx.strokeStyle = line.color;
      ctx.lineWidth = 1.8;
      for (let x = 0; x <= w; x += 8) {
        const y =
          h * 0.52 +
          Math.sin(x * line.freq + phase * line.speed) *
            line.amp *
            Math.sin((x / w) * Math.PI);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });
  };

  const loop = () => {
    if (!inView) return;
    if (!reducedMotion) {
      phase += 0.03;
    }
    draw();
    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(loop);
    }
  };

  const io = new IntersectionObserver(
    (entries) => {
      inView = entries[0]?.isIntersecting ?? false;
      window.cancelAnimationFrame(rafId);
      if (inView) {
        loop();
      }
    },
    { threshold: 0.02 },
  );
  io.observe(canvas);
  draw();

  return () => {
    io.disconnect();
    window.cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
  };
}

export function initAmbientParticles(canvas) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const particleCount = 34;
  const particles = [];

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 1.4 + Math.random() * 2.4,
      vx: (Math.random() - 0.5) * 0.24,
      vy: -0.14 - Math.random() * 0.24,
      color:
        i % 3 === 0
          ? 'rgba(124, 58, 237, 0.32)'
          : i % 3 === 1
            ? 'rgba(6, 182, 212, 0.34)'
            : 'rgba(236, 72, 153, 0.3)',
    });
  }

  let rafId = 0;
  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of particles) {
      if (!reducedMotion) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) p.y = canvas.height + 10;
        if (p.x < -10) p.x = canvas.width + 10;
        if (p.x > canvas.width + 10) p.x = -10;
      }
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(draw);
    }
  };
  draw();

  return () => {
    window.cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
  };
}
