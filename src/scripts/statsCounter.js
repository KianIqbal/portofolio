// ========================================
// STATS COUNTER - IntersectionObserver
// - Single observer for all stats
// - Runs once per stat when visible
// - Respects reduced motion
// ========================================

import { CONFIG } from './config.js';
import { $, animateCounter } from './utils.js';
import { reducedMotion } from './reducedMotion.js';

let observer = null;
let reduceMotionUnsub = null;

export function initStatsCounter() {
  // If reduced motion, show final values immediately
  if (reducedMotion.prefersReduced) {
    CONFIG.stats.forEach(({ selector, count, suffix }) => {
      const el = $(selector);
      if (el) el.textContent = count + suffix;
    });
    return () => {};
  }

  observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const statConfig = CONFIG.stats.find(s => s.selector === `.stat__value[data-count="${entry.target.dataset.count}"]`);
        if (statConfig) {
          animateCounter(entry.target, statConfig.count, statConfig.suffix, CONFIG.statsAnimation.duration);
        }
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  CONFIG.stats.forEach(({ selector }) => {
    const el = $(selector);
    if (el) observer.observe(el);
  });

  // Listen for reduced motion changes
  reduceMotionUnsub = reducedMotion.subscribe((reduced) => {
    if (reduced && observer) {
      CONFIG.stats.forEach(({ selector, count, suffix }) => {
        const el = $(selector);
        if (el) el.textContent = count + suffix;
      });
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