import { build } from 'esbuild';
import { copyFileSync, mkdirSync, existsSync, readdirSync, statSync, rmSync } from 'fs';
import { resolve, join } from 'path';
import { createHash } from 'crypto';

const DIST_DIR = 'dist';
const PUBLIC_DIR = 'public';
const SRC_DIR = 'src';

async function buildProject() {
  console.log('🔨 Building with esbuild...\n');

  if (existsSync(DIST_DIR)) {
    await import('fs').then(fs => fs.rmSync(DIST_DIR, { recursive: true }));
  }
  mkdirSync(DIST_DIR, { recursive: true });
  mkdirSync(join(DIST_DIR, 'assets'), { recursive: true });
  mkdirSync(join(DIST_DIR, 'assets', 'css'), { recursive: true });
  mkdirSync(join(DIST_DIR, 'assets', 'img'), { recursive: true });

  // 1. Build JS bundle
  console.log('📦 Bundling JavaScript...');
  await build({
    entryPoints: [join(SRC_DIR, 'scripts', 'main.js')],
    bundle: true,
    outfile: join(DIST_DIR, 'assets', 'main.js'),
    format: 'esm',
    target: 'es2020',
    minify: true,
    treeShaking: true,
    legalComments: 'none',
    external: ['https://cdn.jsdelivr.net/npm/@studio-freight/lenis@1.0.42/dist/lenis.min.js']
  });
  console.log('   ✅ JS bundled');

  // Hash the JS bundle so _headers can safely apply immutable caching.
  // (Previously main.js was unhashed but cached as immutable forever.)
  const jsContent = await import('fs/promises').then(fs => fs.readFile(join(DIST_DIR, 'assets', 'main.js'), 'utf-8'));
  const jsFileHash = createHash('md5').update(jsContent).digest('hex').slice(0, 8);
  await import('fs/promises').then(fs => fs.rename(
    join(DIST_DIR, 'assets', 'main.js'),
    join(DIST_DIR, 'assets', `main-${jsFileHash}.js`)
  ));

  // 2. Build CSS (critical + main)
  console.log('🎨 Bundling CSS...');
  await build({
    entryPoints: [join(SRC_DIR, 'styles', 'critical.css')],
    bundle: true,
    outfile: join(DIST_DIR, 'assets', 'critical.css'),
    minify: true,
    legalComments: 'none'
  });
  await build({
    entryPoints: [join(SRC_DIR, 'styles', 'main.css')],
    bundle: true,
    outfile: join(DIST_DIR, 'assets', 'main.css'),
    minify: true,
    legalComments: 'none'
  });
  console.log('   ✅ CSS bundled');

  // 3. Read CSS files and compute hashes
  const criticalCSS = await import('fs/promises').then(fs => fs.readFile(join(DIST_DIR, 'assets', 'critical.css'), 'utf-8'));
  const mainCSSContent = await import('fs/promises').then(fs => fs.readFile(join(DIST_DIR, 'assets', 'main.css'), 'utf-8'));
  
  const mainCSSFileHash = createHash('md5').update(mainCSSContent).digest('hex').slice(0, 8);

  // 4. Process HTML - inline critical CSS, update paths
  console.log('📄 Processing HTML...');
  let html = await import('fs/promises').then(fs => fs.readFile('index.html', 'utf-8'));

  // Replace critical CSS link with inlined style
  html = html.replace(
    '<link rel="stylesheet" href="/src/styles/critical.css">',
    `<style>${criticalCSS}</style>`
  );


  html = html.split('/src/styles/main.css').join(`/assets/main-${mainCSSFileHash}.css`);

  
  html = html.replace(
    '<script type="module" src="/src/scripts/main.js"></script>',
    `<script type="module" src="/assets/main-${jsFileHash}.js"></script>`
  );

 
  await import('fs/promises').then(fs => fs.writeFile(join(DIST_DIR, 'index.html'), html));
  console.log('   ✅ HTML processed');

  
  await import('fs/promises').then(fs => fs.rename(
    join(DIST_DIR, 'assets', 'main.css'),
    join(DIST_DIR, 'assets', `main-${mainCSSFileHash}.css`)
  ));

  
  rmSync(join(DIST_DIR, 'assets', 'critical.css'), { force: true });

  
  console.log('📁 Copying public assets...');
  function copyRecursive(src, dest) {
    if (!existsSync(src)) return;
    const entries = readdirSync(src, { withFileTypes: true });
    for (const entry of entries) {
      const srcPath = join(src, entry.name);
      const destPath = join(dest, entry.name);
      if (entry.isDirectory()) {
        mkdirSync(destPath, { recursive: true });
        copyRecursive(srcPath, destPath);
      } else {
        copyFileSync(srcPath, destPath);
      }
    }
  }
  copyRecursive(PUBLIC_DIR, DIST_DIR);
  copyRecursive(join(SRC_DIR, 'assets', 'img'), join(DIST_DIR, 'assets', 'img'));
  console.log('   ✅ Assets copied');

  
  const headersContent = await import('fs/promises').then(fs => fs.readFile(join(PUBLIC_DIR, '_headers'), 'utf-8'));
  await import('fs/promises').then(fs => fs.writeFile(join(DIST_DIR, '_headers'), headersContent));

  console.log('\n✨ Build complete!');
  console.log(`📂 Output: ${DIST_DIR}/`);
  
  // Show file sizes
  const files = readdirSync(DIST_DIR, { recursive: true });
  for (const file of files) {
    const fullPath = join(DIST_DIR, file);
    if (statSync(fullPath).isFile()) {
      const size = statSync(fullPath).size;
      const sizeStr = size > 1024 ? `${(size / 1024).toFixed(1)} KB` : `${size} B`;
      console.log(`   ${file}: ${sizeStr}`);
    }
  }
}

buildProject().catch(err => {
  console.error('❌ Build failed:', err);
  process.exit(1);
});