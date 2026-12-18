// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Single element query
 */
export const $ = (selector, context = document) => context.querySelector(selector);

/**
 * Multiple elements query
 */
export const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

/**
 * Linear interpolation
 */
export const lerp = (start, end, factor) => start + (end - start) * factor;

/**
 * Clamp value between min and max
 */
export const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

/**
 * Check if user prefers reduced motion
 */
export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Check if device has fine pointer (mouse)
 */
export const hasFinePointer = () =>
  window.matchMedia('(pointer: fine)').matches;

/**
 * Check if document is visible
 */
export const isDocumentVisible = () => !document.hidden;

/**
 * Debounce function
 */
export function debounce(fn, delay) {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Throttle function
 */
export function throttle(fn, limit) {
  let inThrottle;
  return (...args) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * RequestAnimationFrame throttle - runs at most once per frame
 */
export function rafThrottle(fn) {
  let rafId = null;
  let lastArgs = null;
  return (...args) => {
    lastArgs = args;
    if (rafId === null) {
      rafId = requestAnimationFrame(() => {
        rafId = null;
        fn(...lastArgs);
      });
    }
  };
}

/**
 * Safe addEventListener with automatic cleanup tracking
 */
export function addListener(target, type, listener, options) {
  target.addEventListener(type, listener, options);
  return () => target.removeEventListener(type, listener, options);
}

/**
 * Create a cleanup function that runs all registered cleanups
 */
export function createCleanupRegistry() {
  const cleanups = [];
  return {
    add(fn) { cleanups.push(fn); },
    run() { cleanups.forEach(fn => fn()); cleanups.length = 0; }
  };
}

/**
 * Check if element is in viewport
 */
export function isInViewport(el, threshold = 0) {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight || document.documentElement.clientHeight;
  const vw = window.innerWidth || document.documentElement.clientWidth;
  return (
    rect.bottom >= threshold * vh &&
    rect.top <= (1 - threshold) * vh &&
    rect.right >= threshold * vw &&
    rect.left <= (1 - threshold) * vw
  );
}

/**
 * Split text into characters wrapped in spans
 */
export function splitText(element, className = 'char') {
  const text = element.textContent.trim();
  element.innerHTML = '';
  [...text].forEach((char, i) => {
    const span = document.createElement('span');
    span.className = className;
    span.textContent = char === ' ' ? '\u00A0' : char;
    span.style.transitionDelay = `${i * 50}ms`;
    element.appendChild(span);
  });
  return $$(`.${className}`, element);
}

/**
 * Animate counter from 0 to target
 */
export function animateCounter(element, target, suffix = '', duration = 2000) {
  const startTime = performance.now();
  const startValue = 0;

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out expo
    const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
    const current = Math.round(startValue + (target - startValue) * eased);
    element.textContent = current + suffix;

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

/**
 * Get CSS custom property value
 */
export function getCSSVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/**
 * Set CSS custom property
 */
export function setCSSVar(name, value) {
  document.documentElement.style.setProperty(name, value);
}