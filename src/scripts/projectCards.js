// ========================================
// PROJECT CARDS INTERACTION
// - Event delegation (single listener on grid)
// - Throttled mousemove for parallax
// - GPU-accelerated transforms only
// - Respects reduced motion
// ========================================

import { CONFIG } from './config.js';
import { $, $$, rafThrottle } from './utils.js';
import { reducedMotion } from './reducedMotion.js';

let grid = null;
let reduceMotionUnsub = null;
let activeCard = null;
let activeImage = null;

export function initProjectCards() {
  grid = $('.projects__grid');
  if (!grid) return () => {};

  // If reduced motion, skip all interaction
  if (reducedMotion.prefersReduced) return () => {};

  // Throttled mousemove handler - runs at most once per RAF
  const handleMouseMove = rafThrottle((e) => {
    if (!activeCard || !activeImage) return;

    // Re-read rect each frame: a rect cached on mouseover goes stale
    // when the page scrolls under a stationary hovered cursor.
    const rect = activeCard.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const moveX = ((x - centerX) / centerX) * CONFIG.projectCard.parallaxFactor;
    const moveY = ((y - centerY) / centerY) * CONFIG.projectCard.parallaxFactor;

    // GPU-accelerated transform only
    activeImage.style.transform = `translate(${moveX}px, ${moveY}px) scale(${CONFIG.projectCard.hoverScale})`;
  });

  // Mouse enter/leave on cards (delegated)
  function onMouseOver(e) {
    const card = e.target.closest('.project-card');
    if (!card || card === activeCard) return;

    activeCard = card;
    activeImage = card.querySelector('.project-card__image');
    if (!activeImage) return;

    // Ensure no transition during active tracking
    activeImage.style.transition = 'none';
  }

  function onMouseOut(e) {
    const card = e.target.closest('.project-card');
    if (!card || card !== activeCard) return;

    // mouseout fires when entering any child element — only treat it
    // as "left the card" when the pointer truly went outside.
    if (e.relatedTarget && card.contains(e.relatedTarget)) return;

    const image = activeImage;

    activeCard = null;
    activeImage = null;

    if (image) {
      // Smooth return to center
      image.style.transition = CONFIG.projectCard.leaveTransition;
      image.style.transform = 'translate(0, 0) scale(1)';

      // Clean up transition after animation
      setTimeout(() => {
        if (image.style.transition === CONFIG.projectCard.leaveTransition) {
          image.style.transition = '';
        }
      }, 1200);
    }
  }

  // Event listeners on grid (delegation)
  grid.addEventListener('mouseover', onMouseOver);
  grid.addEventListener('mouseout', onMouseOut);
  document.addEventListener('mousemove', handleMouseMove, { passive: true });

  // Listen for reduced motion changes
  reduceMotionUnsub = reducedMotion.subscribe((reduced) => {
    if (reduced) {
      cleanup();
    }
  });

  function cleanup() {
    grid.removeEventListener('mouseover', onMouseOver);
    grid.removeEventListener('mouseout', onMouseOut);
    document.removeEventListener('mousemove', handleMouseMove);
    if (reduceMotionUnsub) reduceMotionUnsub();
  }

  return cleanup;
}