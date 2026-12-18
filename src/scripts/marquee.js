// ========================================
// MARQUEE - CSS-driven with JS pause/resume
// - Duplicates content for seamless loop
// - Pauses on hover, reduced motion, tab hidden
// ========================================

import { CONFIG } from './config.js';
import { $, splitText } from './utils.js';
import { reducedMotion } from './reducedMotion.js';

export function initMarquee() {
  const marqueeInner = $('#marqueeInner');
  if (!marqueeInner) return () => {};

  const text = marqueeInner.dataset.text || 'Creative Developer & Designer';

  // Build duplicated content for seamless loop
  function buildContent() {
    const items = [];
    for (let i = 0; i < 6; i++) {
      const span = document.createElement('span');
      span.className = `marquee__text${i % 2 === 1 ? ' marquee__text--highlight' : ''}`;
      span.textContent = text;
      items.push(span);
    }
    marqueeInner.innerHTML = '';
    items.forEach(item => marqueeInner.appendChild(item));
  }

  buildContent();

  let isPaused = false;
  let reduceMotionUnsub = null;

  function pause() {
    if (!isPaused) {
      marqueeInner.style.animationPlayState = 'paused';
      isPaused = true;
    }
  }

  function resume() {
    if (isPaused) {
      marqueeInner.style.animationPlayState = 'running';
      isPaused = false;
    }
  }

  // Hover pause
  const marquee = marqueeInner.closest('.marquee');
  if (marquee) {
    marquee.addEventListener('mouseenter', pause);
    marquee.addEventListener('mouseleave', resume);
  }

  // Reduced motion / visibility pause
  function handleReducedMotion(reduced) {
    reduced ? pause() : resume();
  }

  function handleVisibility() {
    document.hidden ? pause() : resume();
  }

  reduceMotionUnsub = reducedMotion.subscribe(handleReducedMotion);
  document.addEventListener('visibilitychange', handleVisibility);

  // Cleanup
  return () => {
    if (marquee) {
      marquee.removeEventListener('mouseenter', pause);
      marquee.removeEventListener('mouseleave', resume);
    }
    document.removeEventListener('visibilitychange', handleVisibility);
    if (reduceMotionUnsub) reduceMotionUnsub();
  };
}