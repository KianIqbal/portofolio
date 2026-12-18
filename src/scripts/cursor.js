// ========================================
// CUSTOM CURSOR - Optimized
// - Only runs on desktop (pointer: fine)
// - Pauses when tab hidden or reduced motion
// - Uses RAF throttle for hover detection
// - Event delegation for interactive elements
// ========================================

import { CONFIG } from './config.js';
import { $, lerp, hasFinePointer, addListener, createCleanupRegistry } from './utils.js';
import { reducedMotion } from './reducedMotion.js';

export function initCustomCursor() {
  // Skip on touch devices or reduced motion
  if (!hasFinePointer() || reducedMotion.prefersReduced) return () => {};

  const cursor = $('.cursor');
  const follower = $('.cursor-follower');
  if (!cursor || !follower) return () => {};

  const cleanup = createCleanupRegistry();
  let mouseX = 0, mouseY = 0;
  let cursorX = 0, cursorY = 0;
  let followerX = 0, followerY = 0;
  let isVisible = false;
  let isHovering = false;
  let isClicking = false;
  let animationId = null;
  let rafRunning = false;
  let prevCursorX = -1, prevCursorY = -1, prevFollowerX = -1, prevFollowerY = -1;
  let prevClicking = false;

  // Interactive selectors - matched against the real event target on
  // mousemove (cursor elements are pointer-events:none, so target is
  // accurate). Previously this ran getBoundingClientRect() on every
  // interactive element (~40) every animation frame.
  const INTERACTIVE_SELECTORS = [
    'a', 'button', '.btn', '.project-card', '.skill-item',
    '.experience__item', '.contact__email', '.contact__social-link',
    '.navbar__link', '.mobile-nav__link', '.hero__cta', '.stat', '.marquee__text'
  ].join(',');

  function updateHover(e) {
    const nowHovering = !!e.target?.closest?.(INTERACTIVE_SELECTORS);
    if (nowHovering !== isHovering) {
      isHovering = nowHovering;
      cursor.classList.toggle('is-hover', nowHovering);
    }
  }

  function onMouseMove(e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    updateHover(e);
    if (!isVisible) {
      cursor.classList.add('is-visible');
      follower.classList.add('is-visible');
      isVisible = true;
    }
  }

  function onMouseDown() {
    isClicking = true;
    cursor.classList.add('is-clicking');
  }

  function onMouseUp() {
    isClicking = false;
    cursor.classList.remove('is-clicking');
  }

  function animate() {
    // Guard against spawning parallel RAF loops (e.g. resume events)
    if (rafRunning) return;
    rafRunning = true;

    const loop = () => {
      // Reduced motion: stop looping. The subscription below handles
      // hide/show; do NOT run cleanup here — that unsubscribed this
      // module permanently and made the resume branch unreachable.
      if (reducedMotion.prefersReduced) {
        rafRunning = false;
        return;
      }

      // Smooth follow for main cursor
      cursorX = lerp(cursorX, mouseX, CONFIG.cursor.lerpFactor);
      cursorY = lerp(cursorY, mouseY, CONFIG.cursor.lerpFactor);

      // Smoother follow for follower
      followerX = lerp(followerX, mouseX, CONFIG.cursor.followerLerpFactor);
      followerY = lerp(followerY, mouseY, CONFIG.cursor.followerLerpFactor);

      // Only write styles when something actually moved ≥0.01px or
      // the click state changed — settled cursor costs zero style writes.
      const cursorMoved =
        Math.abs(cursorX - prevCursorX) > 0.01 || Math.abs(cursorY - prevCursorY) > 0.01;
      const followerMoved =
        Math.abs(followerX - prevFollowerX) > 0.01 || Math.abs(followerY - prevFollowerY) > 0.01;

      if (cursorMoved || isClicking !== prevClicking) {
        const clickTransform = isClicking ? ` scale(${CONFIG.cursor.clickScale})` : '';
        cursor.style.transform = `translate(${cursorX}px, ${cursorY}px) translate(-50%, -50%)${clickTransform}`;
        prevCursorX = cursorX;
        prevCursorY = cursorY;
        prevClicking = isClicking;
      }
      if (followerMoved) {
        follower.style.transform = `translate(${followerX}px, ${followerY}px) translate(-50%, -50%)`;
        prevFollowerX = followerX;
        prevFollowerY = followerY;
      }

      animationId = requestAnimationFrame(loop);
    };

    animationId = requestAnimationFrame(loop);
  }

  // Event listeners
  cleanup.add(addListener(document, 'mousemove', onMouseMove, { passive: true }));
  cleanup.add(addListener(document, 'mousedown', onMouseDown));
  cleanup.add(addListener(document, 'mouseup', onMouseUp));
  cleanup.add(addListener(document, 'mouseleave', () => {
    cursor.classList.remove('is-visible');
    follower.classList.remove('is-visible');
    isVisible = false;
  }));
  cleanup.add(addListener(document, 'mouseenter', () => {
    if (!isVisible) {
      cursor.classList.add('is-visible');
      follower.classList.add('is-visible');
      isVisible = true;
    }
  }));

  // Subscribe to reduced motion changes
  cleanup.add(reducedMotion.subscribe((reduced) => {
    if (reduced) {
      if (animationId) cancelAnimationFrame(animationId);
      rafRunning = false;
      cursor.classList.remove('is-visible', 'is-hover', 'is-clicking');
      follower.classList.remove('is-visible');
      isVisible = false;
      isHovering = false;
    } else {
      animate();
    }
  }));

  cleanup.add(() => {
    if (animationId) cancelAnimationFrame(animationId);
    rafRunning = false;
  });

  animate();

  // Return cleanup function
  return cleanup.run.bind(cleanup);
}