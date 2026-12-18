// ========================================
// CONFIGURATION - Single source of truth
// ========================================
export const CONFIG = {
  name: 'Kian Iqbal',
  role: 'Creative Developer & Designer',
  email: 'hello@kianiqbal.com',
  stats: [
    { selector: '.stat__value[data-count="5"]', count: 5, suffix: '+' },
    { selector: '.stat__value[data-count="42"]', count: 42, suffix: '+' },
    { selector: '.stat__value[data-count="28"]', count: 28, suffix: '+' }
  ],
  // Animation timings
  preloader: {
    charDelay: 80,
    roleDelay: 200,
    progressDelay: 400,
    totalDuration: 2500,
    heroCharDelay: 30,
    heroRoleDelay: 200,
    heroCtaDelay: 400,
    heroScrollDelay: 600,
    contentFadeDuration: 800
  },
  cursor: {
    lerpFactor: 0.2,
    followerLerpFactor: 0.1,
    clickScale: 0.85,
    clickDuration: 100
  },
  scrollReveal: {
    rootMargin: '0px 0px -10% 0px',
    threshold: 0.1
  },
  statsAnimation: {
    duration: 2000
  },
  projectCard: {
    parallaxFactor: 15,
    hoverScale: 1.08,
    leaveTransition: 'transform 1.2s cubic-bezier(0.16, 1, 0.3, 1)'
  },
  marquee: {
    duration: 30000
  },
  lenis: {
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smooth: true,
    smoothTouch: false,
    touchMultiplier: 2
  }
};