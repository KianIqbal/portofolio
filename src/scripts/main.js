// ========================================
// MAIN ENTRY POINT
// Initializes all modules in correct order
// ========================================

import { initCustomCursor } from './cursor.js';
import { initPreloader } from './preloader.js';
import { initScrollReveal, refreshScrollReveal } from './scrollReveal.js';
import { initSmoothScroll, scrollTo } from './smoothScroll.js';
import { initMobileNav } from './mobileNav.js';
import { initProjectCards } from './projectCards.js';
import { initStatsCounter } from './statsCounter.js';
import { initMarquee } from './marquee.js';
import { reducedMotion } from './reducedMotion.js';

// Smooth anchor scroll handler
function initSmoothAnchorScroll() {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;

    const href = link.getAttribute('href');
    if (href === '#') return;

    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      scrollTo(target, { offset: -80 });
    }
  });
}

// Global cleanup registry
const globalCleanups = [];

function addCleanup(fn) {
  // Modules that bail early (touch device, reduced motion, missing
  // elements) may return undefined — guard before registering.
  if (typeof fn === 'function') globalCleanups.push(fn);
}

function runCleanups() {
  globalCleanups.forEach(fn => fn());
  globalCleanups.length = 0;
}

// Initialize all modules
document.addEventListener('DOMContentLoaded', () => {
  // 1. Preloader first (blocks everything)
  addCleanup(initPreloader());

  // 2. Custom cursor (desktop only)
  addCleanup(initCustomCursor());

  // 3. Mobile nav
  addCleanup(initMobileNav());

  // 4. Smooth scroll (Lenis)
  addCleanup(initSmoothScroll());

  // 5. Smooth anchor scroll
  initSmoothAnchorScroll();

  // 6. Marquee
  addCleanup(initMarquee());

  // 7. Project cards interaction
  addCleanup(initProjectCards());

  // Wait for preloader to complete before initializing scroll-based animations
  window.addEventListener('preloader:complete', () => {
    // 8. Scroll reveal
    addCleanup(initScrollReveal());

    // 9. Stats counter
    addCleanup(initStatsCounter());
  }, { once: true });
});

// Handle page unload
window.addEventListener('beforeunload', runCleanups);

// Visibility changes are handled per-module (marquee pause/resume).
// Browsers throttle RAF on hidden tabs automatically, so no global
// reduced-motion forcing here — doing so tore down Lenis/cursor permanently.

// Export for debugging
window.__PORTFOLIO__ = {
  scrollTo,
  refreshScrollReveal,
  reducedMotion
};