// ========================================
// PRELOADER - Optimized
// - Uses requestAnimationFrame for smooth char animation
// - Single progress interval
// - Proper cleanup
// ========================================

import { CONFIG } from './config.js';
import { $, $$, splitText } from './utils.js';
import { reducedMotion } from './reducedMotion.js';

export function initPreloader() {
  const preloader = $('#preloader');
  const nameEl = $('#preloaderName');
  const roleEl = $('#preloaderRole');
  const progressBar = $('#preloaderProgress');
  const heroName = $('#heroTitle');
  const heroRole = $('#heroRole');
  const heroCta = $('.hero__cta');
  const heroScroll = $('.hero__scroll');
  const mainContent = $('#mainContent');

  if (!preloader || !nameEl || !heroName) return () => {};

  const cleanup = {
    progressInterval: null,
    timeouts: [],
    charAnimationFrame: null
  };

  // Split hero name into chars
  const heroLines = $$('.hero__name .line', heroName);
  heroLines.forEach(line => {
    const text = line.dataset.text || line.textContent.trim();
    line.innerHTML = '';
    [...text].forEach((char, i) => {
      const span = document.createElement('span');
      span.className = 'char';
      span.textContent = char === ' ' ? '\u00A0' : char;
      span.style.transitionDelay = `${i * CONFIG.preloader.heroCharDelay}ms`;
      line.appendChild(span);
    });
  });

  // Split preloader name into chars
  const nameText = CONFIG.name;
  nameEl.innerHTML = '';
  [...nameText].forEach((char, i) => {
    const span = document.createElement('span');
    span.className = 'char';
    span.textContent = char;
    span.style.transitionDelay = `${i * CONFIG.preloader.charDelay}ms`;
    nameEl.appendChild(span);
  });

  const preloaderChars = $$('.char', nameEl);
  const heroChars = $$('.hero__name .char', heroName);

  // Reduced motion: skip the animated sequence entirely. Without this
  // branch, timers still ran for 2.5s+ before content became visible
  // (transitions were suppressed by CSS, but the wait was not).
  if (reducedMotion.prefersReduced) {
    [...preloaderChars, ...heroChars].forEach(char => {
      char.style.transform = 'translateY(0)';
      char.style.opacity = '1';
    });
    [roleEl, heroRole, heroCta].forEach(el => {
      if (el) {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      }
    });
    if (heroScroll) heroScroll.style.opacity = '1';
    if (mainContent) {
      mainContent.style.opacity = '1';
      mainContent.style.visibility = 'visible';
    }
    preloader.style.display = 'none';
    window.dispatchEvent(new CustomEvent('preloader:complete'));
    return () => {};
  }

  // Progress bar animation
  let progress = 0;
  cleanup.progressInterval = setInterval(() => {
    progress += Math.random() * 15 + 5;
    if (progress >= 100) {
      progress = 100;
      clearInterval(cleanup.progressInterval);
    }
    progressBar.style.width = `${progress}%`;
  }, 100);

  // Trigger preloader name animation
  requestAnimationFrame(() => {
    preloaderChars.forEach((char, i) => {
      const delay = i * CONFIG.preloader.charDelay;
      cleanup.timeouts.push(setTimeout(() => {
        char.style.transform = 'translateY(0)';
        char.style.opacity = '1';
      }, delay));
    });

    const baseDelay = nameText.length * CONFIG.preloader.charDelay;

    cleanup.timeouts.push(setTimeout(() => {
      roleEl.style.transition = 'opacity 600ms ease, transform 600ms ease';
      roleEl.style.opacity = '1';
      roleEl.style.transform = 'translateY(0)';
    }, baseDelay + CONFIG.preloader.roleDelay));

    cleanup.timeouts.push(setTimeout(() => {
      progressBar.parentElement.style.transition = 'opacity 600ms ease, transform 600ms ease';
      progressBar.parentElement.style.opacity = '1';
      progressBar.parentElement.style.transform = 'translateY(0)';
    }, baseDelay + CONFIG.preloader.progressDelay));
  });

  // Complete preloader
  const completeTimeout = setTimeout(() => {
    preloader.classList.add('is-loaded');

    // Animate hero entrance
    heroChars.forEach((char, i) => {
      cleanup.timeouts.push(setTimeout(() => {
        char.style.transform = 'translateY(0)';
        char.style.opacity = '1';
      }, i * CONFIG.preloader.heroCharDelay));
    });

    const heroBaseDelay = heroChars.length * CONFIG.preloader.heroCharDelay;

    cleanup.timeouts.push(setTimeout(() => {
      heroRole.style.transition = 'opacity 800ms ease, transform 800ms ease';
      heroRole.style.opacity = '1';
      heroRole.style.transform = 'translateY(0)';
    }, heroBaseDelay + CONFIG.preloader.heroRoleDelay));

    cleanup.timeouts.push(setTimeout(() => {
      heroCta.style.transition = 'opacity 800ms ease, transform 800ms ease';
      heroCta.style.opacity = '1';
      heroCta.style.transform = 'translateY(0)';
    }, heroBaseDelay + CONFIG.preloader.heroCtaDelay));

    cleanup.timeouts.push(setTimeout(() => {
      heroScroll.style.transition = 'opacity 800ms ease';
      heroScroll.style.opacity = '1';
    }, heroBaseDelay + CONFIG.preloader.heroScrollDelay));

    // Show main content
    mainContent.style.transition = `opacity ${CONFIG.preloader.contentFadeDuration}ms ease, visibility ${CONFIG.preloader.contentFadeDuration}ms ease`;
    mainContent.style.opacity = '1';
    mainContent.style.visibility = 'visible';

    // Hide preloader completely
    cleanup.timeouts.push(setTimeout(() => {
      preloader.style.display = 'none';
      // Dispatch event for other modules
      window.dispatchEvent(new CustomEvent('preloader:complete'));
    }, CONFIG.preloader.contentFadeDuration));

  }, CONFIG.preloader.totalDuration);

  cleanup.timeouts.push(completeTimeout);

  // Cleanup function
  return () => {
    if (cleanup.progressInterval) clearInterval(cleanup.progressInterval);
    cleanup.timeouts.forEach(t => clearTimeout(t));
    cleanup.timeouts.length = 0;
  };
}