/**
 * GLOSSY Interactive Effects:
 * 1. Soft Futuristic UI Button Touch Sound (Web Audio API + persisted preference)
 * 2. Touch Screen Glowing Dot & Expanding Aurora Ripple (Mouse + Multi-Touch)
 */

export const SOUND_STORAGE_KEY = 'glossy-touch-sound';

export const AURORA_TOUCH_COLORS = [
  {
    name: 'violet',
    core: '#8b5cf6',
    ring: 'rgba(124, 58, 237, 0.72)',
    glow: 'rgba(139, 92, 246, 0.42)',
  },
  {
    name: 'cyan',
    core: '#06b6d4',
    ring: 'rgba(6, 182, 212, 0.72)',
    glow: 'rgba(34, 211, 238, 0.42)',
  },
  {
    name: 'blue',
    core: '#3b82f6',
    ring: 'rgba(59, 130, 246, 0.72)',
    glow: 'rgba(96, 165, 250, 0.42)',
  },
  {
    name: 'pink',
    core: '#ec4899',
    ring: 'rgba(236, 72, 153, 0.72)',
    glow: 'rgba(244, 114, 182, 0.42)',
  },
];

export function parseSoundPreference(rawValue) {
  if (rawValue === 'off' || rawValue === 'false' || rawValue === '0') {
    return false;
  }
  return true;
}

export function pickAuroraColor(index) {
  const safeIndex = Math.abs(Number.isFinite(index) ? Math.trunc(index) : 0);
  return AURORA_TOUCH_COLORS[safeIndex % AURORA_TOUCH_COLORS.length];
}

function readStoredSoundPreference() {
  try {
    return parseSoundPreference(window.localStorage.getItem(SOUND_STORAGE_KEY));
  } catch {
    return true;
  }
}

function saveSoundPreference(enabled) {
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, enabled ? 'on' : 'off');
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

export function initTouchSound() {
  let enabled = readStoredSoundPreference();
  let audioCtx = null;
  let lastPlayMs = 0;

  const toggleButtons = Array.from(document.querySelectorAll('[data-sound-toggle]'));

  const syncToggleUI = () => {
    toggleButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(enabled));
      btn.classList.toggle('is-sound-off', !enabled);
      btn.setAttribute(
        'aria-label',
        enabled ? 'Touch sound is on. Click to mute.' : 'Touch sound is off. Click to enable.',
      );

      const labelEl = btn.querySelector('[data-sound-label]');
      if (labelEl) {
        const prefix = btn.dataset.soundPrefix || 'Sound';
        labelEl.textContent = `${prefix} ${enabled ? 'ON' : 'OFF'}`;
      }

      const iconOn = btn.querySelector('[data-sound-icon="on"]');
      const iconOff = btn.querySelector('[data-sound-icon="off"]');
      if (iconOn) iconOn.hidden = !enabled;
      if (iconOff) iconOff.hidden = enabled;
    });
  };

  const ensureAudioContext = () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtx) {
      audioCtx = new AudioCtx();
    }
    return audioCtx;
  };

  const unlockAudio = () => {
    const ctx = ensureAudioContext();
    if (!ctx) return null;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  };

  const scheduleTone = (ctx, variant) => {
    try {
      const t = ctx.currentTime + 0.002;

      // Soft futuristic digital tap with warm body + crystalline harmonic
      const oscMain = ctx.createOscillator();
      const oscHarmonic = ctx.createOscillator();
      const harmonicGain = ctx.createGain();
      const masterGain = ctx.createGain();

      oscMain.type = 'sine';
      oscHarmonic.type = 'triangle';

      if (variant === 'enable') {
        oscMain.frequency.setValueAtTime(620, t);
        oscMain.frequency.exponentialRampToValueAtTime(980, t + 0.075);
        oscHarmonic.frequency.setValueAtTime(1240, t);
        oscHarmonic.frequency.exponentialRampToValueAtTime(1960, t + 0.075);
      } else {
        oscMain.frequency.setValueAtTime(860, t);
        oscMain.frequency.exponentialRampToValueAtTime(460, t + 0.055);
        oscHarmonic.frequency.setValueAtTime(1720, t);
        oscHarmonic.frequency.exponentialRampToValueAtTime(920, t + 0.045);
      }

      masterGain.gain.setValueAtTime(0.0001, t);
      masterGain.gain.linearRampToValueAtTime(0.24, t + 0.005);
      masterGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.082);

      harmonicGain.gain.setValueAtTime(0.24, t);

      oscMain.connect(masterGain);
      oscHarmonic.connect(harmonicGain);
      harmonicGain.connect(masterGain);
      masterGain.connect(ctx.destination);

      oscMain.start(t);
      oscHarmonic.start(t);
      oscMain.stop(t + 0.09);
      oscHarmonic.stop(t + 0.09);
    } catch {
      // Fail silently if audio hardware is unavailable
    }
  };

  const playTapSound = (variant = 'tap') => {
    if (!enabled) return;
    const nowMs = performance.now();
    if (variant === 'tap' && nowMs - lastPlayMs < 70) return;
    lastPlayMs = nowMs;

    const ctx = ensureAudioContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          if (enabled && ctx.state === 'running') {
            scheduleTone(ctx, variant);
          }
        })
        .catch(() => {});
      return;
    }

    scheduleTone(ctx, variant);
  };

  const handleToggleClick = (e) => {
    e.stopPropagation();
    enabled = !enabled;
    saveSoundPreference(enabled);
    syncToggleUI();
    if (enabled) {
      lastPlayMs = 0;
      playTapSound('enable');
    }
  };

  toggleButtons.forEach((btn) => {
    btn.addEventListener('click', handleToggleClick);
  });

  const interactiveSelector =
    'a, button:not([data-sound-toggle]), [role="tab"], .album-card, .feature-card';

  let lastPointerTarget = null;
  let lastPointerEventMs = 0;

  const handleFirstGestureUnlock = () => {
    unlockAudio();
  };

  const handleInteractiveTrigger = (e) => {
    if (!enabled) return;
    if (e.type === 'pointerdown' && e.pointerType === 'mouse' && e.button !== 0) return;
    const target = e.target instanceof Element ? e.target.closest(interactiveSelector) : null;
    if (!target) return;

    const now = performance.now();
    if (e.type === 'pointerdown') {
      lastPointerTarget = target;
      lastPointerEventMs = now;
      playTapSound('tap');
      return;
    }

    // Skip synthetic click that follows pointerdown on the same element
    if (e.type === 'click' && target === lastPointerTarget && now - lastPointerEventMs < 650) {
      return;
    }
    playTapSound('tap');
  };

  const handleKeyboardTap = (e) => {
    if (!enabled) return;
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const target = e.target instanceof Element ? e.target.closest(interactiveSelector) : null;
    if (!target) return;
    playTapSound('tap');
  };

  document.addEventListener('pointerdown', handleFirstGestureUnlock, { capture: true, passive: true });
  document.addEventListener('touchend', handleFirstGestureUnlock, { capture: true, passive: true });
  document.addEventListener('pointerdown', handleInteractiveTrigger, { passive: true });
  document.addEventListener('click', handleInteractiveTrigger, { passive: true });
  document.addEventListener('keydown', handleKeyboardTap, { passive: true });

  syncToggleUI();

  return () => {
    toggleButtons.forEach((btn) => {
      btn.removeEventListener('click', handleToggleClick);
    });
    document.removeEventListener('pointerdown', handleFirstGestureUnlock, { capture: true });
    document.removeEventListener('touchend', handleFirstGestureUnlock, { capture: true });
    document.removeEventListener('pointerdown', handleInteractiveTrigger);
    document.removeEventListener('click', handleInteractiveTrigger);
    document.removeEventListener('keydown', handleKeyboardTap);
    if (audioCtx && typeof audioCtx.close === 'function') {
      audioCtx.close().catch(() => {});
    }
  };
}

export function initTouchAuroraRipple() {
  const layer = document.createElement('div');
  layer.id = 'aurora-touch-layer';
  layer.className = 'aurora-touch-layer';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let colorIndex = 0;
  const maxActiveRipples = 12;

  const spawnRipple = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;

    while (layer.childElementCount >= maxActiveRipples && layer.firstElementChild) {
      layer.firstElementChild.remove();
    }

    const color = pickAuroraColor(colorIndex++);
    const reduced = reducedMotionQuery.matches;

    const fx = document.createElement('span');
    fx.className = reduced ? 'aurora-touch-fx is-reduced' : 'aurora-touch-fx';
    fx.style.left = `${x}px`;
    fx.style.top = `${y}px`;
    fx.style.setProperty('--touch-core', color.core);
    fx.style.setProperty('--touch-ring', color.ring);
    fx.style.setProperty('--touch-glow', color.glow);

    const dot = document.createElement('span');
    dot.className = 'aurora-touch-dot';
    fx.appendChild(dot);

    if (!reduced) {
      const ring = document.createElement('span');
      ring.className = 'aurora-touch-ring';
      fx.appendChild(ring);
    }

    layer.appendChild(fx);

    const lifetimeMs = reduced ? 240 : 580;
    window.setTimeout(() => {
      fx.remove();
    }, lifetimeMs);
  };

  const handlePointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    spawnRipple(e.clientX, e.clientY);
  };

  document.addEventListener('pointerdown', handlePointerDown, { passive: true });

  return () => {
    document.removeEventListener('pointerdown', handlePointerDown);
    layer.remove();
  };
}
