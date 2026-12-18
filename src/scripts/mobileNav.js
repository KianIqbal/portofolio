// ========================================
// MOBILE NAVIGATION
// - Hamburger menu toggle
// - Focus trap
// - Escape key handling
// - Lenis scroll lock
// ========================================

import { $, $$ } from './utils.js';
import { stopScroll } from './smoothScroll.js';

export function initMobileNav() {
  const menuBtn = $('#menuBtn');
  const mobileNav = $('#mobileNav');
  const mobileLinks = $$('.mobile-nav__link');

  if (!menuBtn || !mobileNav) return () => {};

  let isOpen = false;

  function open() {
    isOpen = true;
    menuBtn.classList.add('is-open');
    mobileNav.classList.add('is-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'Tutup menu');
    document.body.style.overflow = 'hidden';
    stopScroll(true);
    // Focus first link for accessibility
    mobileLinks[0]?.focus();
  }

  function close() {
    isOpen = false;
    menuBtn.classList.remove('is-open');
    mobileNav.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Buka menu');
    document.body.style.overflow = '';
    stopScroll(false);
    menuBtn.focus();
  }

  function toggle() {
    isOpen ? close() : open();
  }

  // Click handlers
  menuBtn.addEventListener('click', toggle);

  mobileLinks.forEach(link => {
    link.addEventListener('click', close);
  });

  // Escape key
  function onKeyDown(e) {
    if (e.key === 'Escape' && isOpen) close();
  }
  document.addEventListener('keydown', onKeyDown);

  // Click outside to close
  function onClickOutside(e) {
    if (isOpen && !mobileNav.contains(e.target) && !menuBtn.contains(e.target)) {
      close();
    }
  }
  document.addEventListener('click', onClickOutside);

  // Cleanup
  return () => {
    menuBtn.removeEventListener('click', toggle);
    mobileLinks.forEach(link => link.removeEventListener('click', close));
    document.removeEventListener('keydown', onKeyDown);
    document.removeEventListener('click', onClickOutside);
  };
}