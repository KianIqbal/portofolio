// ========================================
// SMOOTH SCROLL - Lenis wrapper
// - Batched scroll handler (read then write)
// - Parallax for project images
// - Navbar scroll state
// ========================================

import { CONFIG } from './config.js';
import { $, $$ } from './utils.js';
import { reducedMotion } from './reducedMotion.js';

let lenis = null;
let parallaxElements = [];
let parallaxRects = [];
let navbarEl = null;
let scrollHandlerId = null;
let reduceMotionUnsub = null;
let resizeObserver = null;

/**
 * Native-scroll fallback (reduced motion / Lenis CDN failed to load).
 * Only maintains navbar state; page scrolls natively.
 */
function initNativeScroll() {
  navbarEl = $('#navbar');
  const handleScroll = () => {
    if (navbarEl) navbarEl.classList.toggle('is-scrolled', window.scrollY > 50);
  };
  handleScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });
  return () => window.removeEventListener('scroll', handleScroll);
}

/**
 * Initialize Lenis smooth scroll
 */
export function initSmoothScroll() {
  // Skip Lenis if reduced motion, or if the CDN global failed to load.
  // Without this guard, a missing Lenis threw and aborted every module
  // initialized after this one in main.js.
  if (reducedMotion.prefersReduced || typeof window.Lenis === 'undefined') {
    return initNativeScroll();
  }

  // Initialize Lenis
  lenis = new window.Lenis({
    duration: CONFIG.lenis.duration,
    easing: CONFIG.lenis.easing,
    smooth: CONFIG.lenis.smooth,
    smoothTouch: CONFIG.lenis.smoothTouch,
    touchMultiplier: CONFIG.lenis.touchMultiplier
  });

  navbarEl = $('#navbar');

  // Cache parallax elements
  updateParallaxElements();

  // Lenis scroll handler - batched read/write
  lenis.on('scroll', handleLenisScroll);

  // RAF loop
  function raf(time) {
    lenis.raf(time);
    scrollHandlerId = requestAnimationFrame(raf);
  }
  scrollHandlerId = requestAnimationFrame(raf);

  // Update parallax elements on resize
  resizeObserver = new ResizeObserver(debounce(updateParallaxElements, 100));
  resizeObserver.observe(document.body);

  // Listen for reduced motion changes
  reduceMotionUnsub = reducedMotion.subscribe((reduced) => {
    if (reduced) {
      destroy();
    }
  });

  return destroy;
}

function handleLenisScroll({ scroll, direction, velocity }) {
  // Navbar scroll state (write)
  if (navbarEl) {
    navbarEl.classList.toggle('is-scrolled', scroll > 50);
  }

  // Parallax for project images - batch read then write
  if (parallaxElements.length > 0) {
    // READ phase - get all rects
    parallaxRects = parallaxElements.map(img => img.getBoundingClientRect());

    // WRITE phase - apply transforms
    parallaxElements.forEach((img, i) => {
      // Skip the card currently hovered: projectCards.js owns its transform
      // while hovering, and both writers caused jitter (scale 1 vs 1.08).
      if (img.closest('.project-card')?.matches(':hover')) return;
      const rect = parallaxRects[i];
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        const speed = 0.15;
        const offset = (rect.top - window.innerHeight / 2) * speed;
        img.style.transform = `translateY(${offset}px) scale(1)`;
      }
    });
  }
}

function updateParallaxElements() {
  parallaxElements = $$('.project-card__image');
}

function debounce(fn, delay) {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

function destroy() {
  if (scrollHandlerId) cancelAnimationFrame(scrollHandlerId);
  scrollHandlerId = null;
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
  if (lenis) {
    lenis.destroy();
    lenis = null;
  }
  if (reduceMotionUnsub) {
    const unsub = reduceMotionUnsub;
    reduceMotionUnsub = null;
    unsub();
  }
}

/**
 * Scroll to element smoothly
 */
export function scrollTo(target, options = {}) {
  if (lenis && !reducedMotion.prefersReduced) {
    lenis.scrollTo(target, { offset: -80, ...options });
  } else {
    // Fallback for reduced motion
    const element = typeof target === 'string' ? document.querySelector(target) : target;
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

/**
 * Stop/resume Lenis
 */
export function stopScroll(stop) {
  if (lenis) lenis.stop(stop);
}