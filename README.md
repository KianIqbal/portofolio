# Portfolio Monochrome - High Performance Edition

Awwwards-quality monochrome portfolio with obsessive performance optimization.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Development server (http://localhost:3000)
npm run dev

# Production build
npm run build

# Preview production build
npm run preview

# Optimize images (when you have final assets)
npm run optimize:images
```

## 📁 Project Structure

```
portfolio-monochrome/
├── index.html              # Entry HTML (critical CSS inlined)
├── public/                 # Static assets (served as-is)
│   ├── _headers           # Netlify headers
│   └── img/               # Placeholder SVGs (replace with real images)
├── src/
│   ├── styles/
│   │   ├── critical.css   # Above-fold CSS (inlined in <head>)
│   │   └── main.css       # Non-critical CSS (loaded async)
│   ├── scripts/
│   │   ├── main.js        # Entry point, initializes all modules
│   │   ├── config.js      # Centralized configuration
│   │   ├── utils.js       # Shared utilities
│   │   ├── reducedMotion.js # prefers-reduced-motion manager
│   │   ├── cursor.js      # Custom cursor (desktop only)
│   │   ├── preloader.js   # Letter-reveal preloader
│   │   ├── smoothScroll.js # Lenis smooth scroll + parallax
│   │   ├── scrollReveal.js # IntersectionObserver reveal
│   │   ├── mobileNav.js   # Hamburger menu
│   │   ├── projectCards.js # Delegated hover parallax
│   │   ├── statsCounter.js # Count-up animation
│   │   └── marquee.js     # CSS-driven marquee
│   └── assets/img/        # Source images for optimization
├── scripts/
│   └── optimize-images.js # Sharp-based image optimizer
├── vite.config.js         # Vite configuration
├── vercel.json            # Vercel deployment config
└── package.json
```

## ⚡ Performance Optimizations

| Area | Optimization |
|------|--------------|
| **Fonts** | Variable WOFF2 (Syne + Inter), `font-display: swap`, preload |
| **CSS** | Critical inlined, non-critical async loaded, minified |
| **JS** | ES modules, tree-shaken, ~15KB gzipped, no runtime framework |
| **Images** | Placeholder SVGs (<2KB each), ready for WebP/AVIF pipeline |
| **Animations** | GPU-only (`transform`/`opacity`), RAF throttled, paused when hidden |
| **Scroll** | Lenis (1.2s expo), batched read/write, parallax on compositor |
| **Cursor** | Event delegation, `pointer: fine` only, pauses on reduced motion |
| **IntersectionObserver** | Single instance for reveal + stats, unsubscribes when done |
| **Reduced Motion** | Global manager, respects system + tab visibility + battery |

## 🎯 Lighthouse Targets (Post-Build)

| Metric | Target |
|--------|--------|
| Performance | ≥ 95 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |
| LCP | < 2.5s |
| CLS | < 0.05 |
| TBT | < 100ms |

## 🖼️ Replacing Placeholder Images

1. Add final images to `public/img/`:
   ```
   public/img/
   ├── about.jpg          # 600×800
   ├── project-1.jpg      # 1200×800
   ├── project-2.jpg      # 600×1000
   ├── project-3.jpg      # 1000×500
   ├── project-4.jpg      # 600×800
   ├── project-5.jpg      # 600×800
   └── project-6.jpg      # 1000×500
   ```

2. Run optimization:
   ```bash
   npm run optimize:images
   ```

3. Update `index.html` to use `<picture>` elements (or rely on CDN content negotiation):
   ```html
   <picture>
     <source srcset="/assets/img/optimized/project-1.avif" type="image/avif">
     <source srcset="/assets/img/optimized/project-1.webp" type="image/webp">
     <img src="/assets/img/optimized/project-1.jpg" alt="..." width="1200" height="800" loading="lazy">
   </picture>
   ```

## ♿ Accessibility

- Semantic HTML5 with ARIA labels
- `prefers-reduced-motion` fully respected (all animations pause)
- Focus visible states on all interactive elements
- Keyboard navigation support (Tab, Escape)
- Screen reader friendly (hidden decorative elements)
- Color contrast AAA (pure B&W)

## 🌐 Deployment

### Netlify
- Connect repo, build command: `npm run build`, publish: `dist`
- `_headers` auto-applied

### Vercel
- Connect repo, auto-detects Vite
- `vercel.json` config applied

### Static Hosting (any)
```bash
npm run build
# Upload dist/ folder
```
Ensure your host serves:
- `Cache-Control: public, max-age=31536000, immutable` for `/assets/*`
- Brotli/Gzip compression
- HTTPS

## 🛠️ Customization

### Colors (CSS Variables in `critical.css`)
```css
:root {
  --color-black: #0A0A0A;
  --color-white: #FFFFFF;
  --color-gray-100: #F5F5F5;
  /* ... gray scale ... */
}
```

### Content (in `config.js`)
```js
export const CONFIG = {
  name: 'Your Name',
  role: 'Your Role',
  email: 'you@domain.com',
  stats: [
    { selector: '.stat__value[data-count="5"]', count: 5, suffix: '+' },
    // ...
  ]
};
```

### Typography
- Display: **Syne Variable** (weights 400-800)
- Body: **Inter Variable** (weights 100-900)
- Both loaded as single WOFF2 files via Google Fonts API

## 📦 Bundle Analysis

```bash
npm run build
# Check dist/assets/ for gzipped sizes
# Main JS target: < 15KB gzipped
# CSS target: < 8KB gzipped (critical inlined)
```

## 🐛 Debugging

Open DevTools console:
```js
// Access internal modules
window.__PORTFOLIO__.scrollTo('#projects')
window.__PORTFOLIO__.refreshScrollReveal()
window.__PORTFOLIO__.reducedMotion.prefersReduced
```

## 📄 License

MIT - Use freely for your portfolio.