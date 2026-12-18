// ========================================
// SCROLL REVEAL - IntersectionObserver
// - Single observer instance
// - Respects reduced motion
// - Batch processing
// ========================================

import { CONFIG } from './config.js';
import { $$ } from './utils.js';
import { reducedMotion } from './reducedMotion.js';

let observer = null;
let reduceMotionUnsub = null;

export function initScrollReveal() {
  // If reduced motion, show all immediately
  if (reducedMotion.prefersReduced) {
    $$('.reveal').forEach(el => el.classList.add('is-visible'));
    return () => {}; // no-op cleanup
  }

  const revealElements = $$('.reveal:not(.is-visible)');

  observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    rootMargin: CONFIG.scrollReveal.rootMargin,
    threshold: CONFIG.scrollReveal.threshold
  });

  revealElements.forEach(el => observer.observe(el));

  // Listen for reduced motion changes
  reduceMotionUnsub = reducedMotion.subscribe((reduced) => {
    if (reduced && observer) {
      // Show all remaining
      $$('.reveal:not(.is-visible)').forEach(el => el.classList.add('is-visible'));
      observer.disconnect();
      observer = null;
    }
  });

  return () => {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    if (reduceMotionUnsub) reduceMotionUnsub();
  };
}

// Re-initialize (e.g., after dynamic content added)
export function refreshScrollReveal() {
  if (observer) {
    $$('.reveal:not(.is-visible)').forEach(el => observer.observe(el));
  }
}