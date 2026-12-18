// ========================================
// REDUCED MOTION HANDLER
// Centralized management for prefers-reduced-motion
// ========================================

import { prefersReducedMotion, addListener, createCleanupRegistry } from './utils.js';

/**
 * Global reduced motion state
 * - respects user preference
 * - can be toggled programmatically (e.g., for low battery, tab hidden)
 */
export class ReducedMotionManager {
  constructor() {
    this._prefersReduced = prefersReducedMotion();
    this._forcedReduced = false;
    this._listeners = new Set();
    this._cleanup = createCleanupRegistry();

    // Listen for system preference changes
    this._cleanup.add(
      addListener(
        window.matchMedia('(prefers-reduced-motion: reduce)'),
        'change',
        (e) => this._onSystemChange(e.matches)
      )
    );

    // NOTE: document visibility is intentionally NOT forced into reduced-motion
    // state here. Browsers already throttle RAF/CSS animations on hidden tabs,
    // and conflating "tab hidden" with "user prefers reduced motion" caused
    // modules to permanently tear down (Lenis, cursor, observers) on first
    // tab switch. Marquee handles its own visibility pause/resume.
  }

  get prefersReduced() {
    return this._prefersReduced || this._forcedReduced;
  }

  get systemPrefersReduced() {
    return this._prefersReduced;
  }

  get forcedReduced() {
    return this._forcedReduced;
  }

  _onSystemChange(matches) {
    this._prefersReduced = matches;
    this._notify();
  }

  setForcedReduced(force) {
    if (this._forcedReduced !== force) {
      this._forcedReduced = force;
      this._notify();
    }
  }

  subscribe(listener) {
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }

  _notify() {
    const reduced = this.prefersReduced;
    this._listeners.forEach(fn => fn(reduced));
  }

  destroy() {
    this._cleanup.run();
    this._listeners.clear();
  }
}

// Singleton instance
export const reducedMotion = new ReducedMotionManager();

/**
 * Helper: run callback only when not in reduced motion
 */
export function whenNotReduced(fn) {
  if (!reducedMotion.prefersReduced) {
    fn();
  }
}

/**
 * Helper: run different callbacks based on reduced motion state
 */
export function motionAware({ reduced, normal }) {
  return reducedMotion.prefersReduced ? reduced?.() : normal?.();
}