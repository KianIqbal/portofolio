/**
 * Image Optimization Script
 * Run with: npm run optimize:images
 * 
 * Place final images in public/img/ with these names:
 * - about.jpg (600x800 recommended)
 * - project-1.jpg (1200x800)
 * - project-2.jpg (600x1000)
 * - project-3.jpg (1000x500)
 * - project-4.jpg (600x800)
 * - project-5.jpg (600x800)
 * - project-6.jpg (1000x500)
 * 
 * Generates WebP and AVIF versions + updates HTML src references
 */

import { glob } from 'glob';
import sharp from 'sharp';
import fs from 'fs/promises';
import path from 'path';

const INPUT_DIR = 'public/img';
const OUTPUT_DIR = 'public/img/optimized';
const QUALITY = 80;
const WEBP_OPTIONS = { quality: QUALITY, effort: 6 };
const AVIF_OPTIONS = { quality: QUALITY, effort: 4 };

const TARGET_SIZES = {
  'about': { width: 600, height: 800 },
  'project-1': { width: 1200, height: 800 },
  'project-2': { width: 600, height: 1000 },
  'project-3': { width: 1000, height: 500 },
  'project-4': { width: 600, height: 800 },
  'project-5': { width: 600, height: 800 },
  'project-6': { width: 1000, height: 500 }
};

async function optimizeImages() {
  console.log('🖼️  Starting image optimization...\n');

  
  await fs.mkdir(OUTPUT_DIR, { recursive: true });

  const files = await glob(`${INPUT_DIR}/*.{jpg,jpeg,png}`, { absolute: true });

  if (files.length === 0) {
    console.log('⚠️  No source images found in public/img/');
    console.log('   Place your final images there and run again.');
    return;
  }

  for (const file of files) {
    const basename = path.basename(file, path.extname(file));
    const target = TARGET_SIZES[basename];

    if (!target) {
      console.log(`⏭️  Skipping ${basename} - not in target config`);
      continue;
    }

    console.log(`\n📸 Processing ${basename}...`);

    try {
      const image = sharp(file);

      
      const resized = image.resize(target.width, target.height, {
        fit: 'cover',
        position: 'center'
      });

      
      const webpPath = path.join(OUTPUT_DIR, `${basename}.webp`);
      await resized.webp(WEBP_OPTIONS).toFile(webpPath);
      const webpStats = await fs.stat(webpPath);
      console.log(`   ✅ WebP: ${(webpStats.size / 1024).toFixed(1)} KB`);

      
      const avifPath = path.join(OUTPUT_DIR, `${basename}.avif`);
      await resized.avif(AVIF_OPTIONS).toFile(avifPath);
      const avifStats = await fs.stat(avifPath);
      console.log(`   ✅ AVIF: ${(avifStats.size / 1024).toFixed(1)} KB`);

      
      const jpgPath = path.join(OUTPUT_DIR, `${basename}.jpg`);
      await resized.jpeg({ quality: QUALITY, mozjpeg: true }).toFile(jpgPath);
      const jpgStats = await fs.stat(jpgPath);
      console.log(`   ✅ JPEG: ${(jpgStats.size / 1024).toFixed(1)} KB`);

    } catch (err) {
      console.error(`   ❌ Error processing ${basename}:`, err.message);
    }
  }

  console.log('\n✨ Optimization complete!');
  console.log(`📁 Optimized images in: ${OUTPUT_DIR}`);
  console.log('\n📝 Next steps:');
  console.log('   1. Update index.html to use <picture> with WebP/AVIF sources');
  console.log('   2. Or configure your static host to serve WebP/AVIF via content negotiation');
}

optimizeImages().catch(console.error);