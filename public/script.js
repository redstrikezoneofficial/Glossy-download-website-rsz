import { initHero3DScene, initDownload3DScene } from './js/scene3d.js?v=aurora5';
import {
  initPreviewWaveform,
  initBackgroundWave,
  initAmbientParticles,
} from './js/waveform.js?v=aurora5';
import { initTouchSound, initTouchAuroraRipple } from './js/effects.js?v=aurora5';

const PREVIEW_VIEWS = {
  home: {
    title: 'Good Morning',
    subtitle: 'Jump back into your rotation',
    sectionLabel: 'Recently Played',
    sectionCount: '4 Tracks',
  },
  discover: {
    title: 'Trending Charts',
    subtitle: 'Most streamed global hits',
    sectionLabel: 'Global Top Hits',
    sectionCount: 'Updated Today',
  },
  spatial: {
    title: 'Your Library',
    subtitle: 'Downloaded for offline listening',
    sectionLabel: 'Saved Albums',
    sectionCount: 'Offline Ready',
  },
  liked: {
    title: 'Liked Songs',
    subtitle: 'Your favorite studio masters',
    sectionLabel: 'Favorites',
    sectionCount: '4 Favorites',
  },
};

function setupPreloader() {
  const preloader = document.getElementById('preloader');
  if (!preloader) return;

  const params = new URLSearchParams(window.location.search);
  const skipIntro = params.get('autostart') === '1';

  const hide = () => {
    preloader.classList.add('is-hidden');
    document.body.classList.remove('is-preloading');
  };

  if (skipIntro) {
    hide();
    return;
  }

  document.body.classList.add('is-preloading');

  const minWaitMs = 1150;
  const startTime = performance.now();
  let dismissed = false;

  const dismissWhenReady = () => {
    if (dismissed) return;
    dismissed = true;
    const elapsed = performance.now() - startTime;
    const remaining = Math.max(0, minWaitMs - elapsed);
    window.setTimeout(hide, remaining);
  };

  if (document.readyState === 'complete') {
    dismissWhenReady();
  } else {
    window.addEventListener('load', dismissWhenReady, { once: true });
    window.setTimeout(dismissWhenReady, 2200);
  }
}

function setupMobileNav() {
  const menuBtn = document.querySelector('.mobile-menu-btn');
  const drawer = document.getElementById('mobile-drawer');
  if (!menuBtn || !drawer) return;

  const toggle = (forceOpen) => {
    const isOpen = typeof forceOpen === 'boolean' ? forceOpen : drawer.hidden;
    drawer.hidden = !isOpen;
    menuBtn.setAttribute('aria-expanded', String(isOpen));
  };

  menuBtn.addEventListener('click', () => toggle());

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => toggle(false));
  });

  document.addEventListener('click', (e) => {
    if (!drawer.hidden && !drawer.contains(e.target) && !menuBtn.contains(e.target)) {
      toggle(false);
    }
  });
}

function setupScrollReveal() {
  const targets = document.querySelectorAll('.reveal');
  if (!targets.length) return;

  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -24px 0px' },
  );

  targets.forEach((el) => observer.observe(el));
}

function setupAppPreviewInteractions() {
  const tabs = Array.from(document.querySelectorAll('[data-preview-tab]'));
  const viewTitle = document.getElementById('preview-view-title');
  const viewSubtitle = document.getElementById('preview-view-subtitle');
  const sectionLabelEl = document.getElementById('preview-section-label');
  const sectionCountEl = document.getElementById('preview-section-count');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.previewTab;
      const meta = PREVIEW_VIEWS[key] || PREVIEW_VIEWS.home;
      tabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', String(active));
      });
      if (viewTitle) viewTitle.textContent = meta.title;
      if (viewSubtitle) viewSubtitle.textContent = meta.subtitle;
      if (sectionLabelEl) sectionLabelEl.textContent = meta.sectionLabel;
      if (sectionCountEl) sectionCountEl.textContent = meta.sectionCount;
    });
  });

  const albumCards = Array.from(document.querySelectorAll('[data-album-index]'));
  const coverEl = document.getElementById('preview-track-cover');
  const titleEl = document.getElementById('preview-track-title');
  const artistEl = document.getElementById('preview-track-artist');
  const elapsedEl = document.getElementById('preview-track-elapsed');
  const durationEl = document.getElementById('preview-track-duration');

  const bannerCoverEl = document.getElementById('featured-banner-cover');
  const bannerTitleEl = document.getElementById('featured-banner-title');
  const bannerArtistEl = document.getElementById('featured-banner-artist');

  const selectAlbum = (index) => {
    if (!albumCards.length) return;
    const safeIdx = (index + albumCards.length) % albumCards.length;
    const card = albumCards[safeIdx];

    albumCards.forEach((el, idx) => {
      el.classList.toggle('is-selected', idx === safeIdx);
    });

    if (coverEl && card.dataset.cover) coverEl.src = card.dataset.cover;
    if (titleEl && card.dataset.title) titleEl.textContent = card.dataset.title;
    if (artistEl && card.dataset.artist) artistEl.textContent = card.dataset.artist;
    if (elapsedEl && card.dataset.elapsed) elapsedEl.textContent = card.dataset.elapsed;
    if (durationEl && card.dataset.duration) durationEl.textContent = card.dataset.duration;

    if (bannerCoverEl && card.dataset.cover) bannerCoverEl.src = card.dataset.cover;
    if (bannerTitleEl && card.dataset.title) bannerTitleEl.textContent = card.dataset.title;
    if (bannerArtistEl && card.dataset.artist) {
      const albumName = card.dataset.album || 'Single';
      bannerArtistEl.textContent = `${card.dataset.artist} · ${albumName}`;
    }
  };

  albumCards.forEach((card, idx) => {
    card.addEventListener('click', () => selectAlbum(idx));
  });
}

function init() {
  setupPreloader();
  setupMobileNav();
  setupScrollReveal();

  const cleanupFns = [];

  cleanupFns.push(initTouchSound());
  cleanupFns.push(initTouchAuroraRipple());
  cleanupFns.push(initAmbientParticles(document.getElementById('ambient-particles')));

  const heroWaveform = initPreviewWaveform(
    document.getElementById('hero-waveform'),
    { progressRatio: 1 },
  );
  cleanupFns.push(heroWaveform.destroy);

  const previewWaveform = initPreviewWaveform(
    document.getElementById('preview-waveform'),
    { progressRatio: 0.62, palette: 'red' },
  );
  cleanupFns.push(previewWaveform.destroy);

  setupAppPreviewInteractions();

  cleanupFns.push(initBackgroundWave(document.getElementById('download-waveform')));
  cleanupFns.push(initHero3DScene(document.getElementById('hero-3d-mount')));
  cleanupFns.push(initDownload3DScene(document.getElementById('download-3d-mount')));

  window.addEventListener('pagehide', () => {
    cleanupFns.forEach((fn) => {
      if (typeof fn === 'function') fn();
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
