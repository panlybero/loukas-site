#!/usr/bin/env node
/**
 * Converts any raw dish/editorial photo (JPG, PNG, WebP, HEIC/AVIF if supported)
 * into an EXIF-stripped optimized WebP (<=1600px) plus a 280px WebP thumbnail.
 *
 * Usage:
 *   npm run images:process -- --input ./photo.jpg --category menu-dishes --slug lobster-pasta
 *
 * Categories: dishes | editorial | menu-dishes
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const ALLOWED_CATEGORIES = new Set(['dishes', 'editorial', 'menu-dishes']);

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const val = argv[i + 1];
      if (!val || val.startsWith('--')) {
        out[key] = true;
      } else {
        out[key] = val;
        i += 1;
      }
    }
  }
  return out;
}

function toSlug(name) {
  return name
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const input = args.input;
  const category = args.category || 'menu-dishes';

  if (!input) {
    console.error(
      'Usage: npm run images:process -- --input <path-to-photo> --category <dishes|editorial|menu-dishes> [--slug <name>]',
    );
    process.exit(1);
  }

  if (!ALLOWED_CATEGORIES.has(category)) {
    console.error(`Invalid category "${category}". Use one of: dishes, editorial, menu-dishes`);
    process.exit(1);
  }

  const inputPath = path.resolve(process.cwd(), input);
  if (!fs.existsSync(inputPath)) {
    console.error(`Input image not found: ${inputPath}`);
    process.exit(1);
  }

  const slug = toSlug(args.slug || path.basename(inputPath));
  if (!slug) {
    console.error('Could not derive a valid filename slug. Pass --slug <kebab-case-name>.');
    process.exit(1);
  }

  const fullDir = path.join(rootDir, 'public', 'images', category);
  const thumbDir = path.join(rootDir, 'public', 'images', 'thumbs', category);
  fs.mkdirSync(fullDir, { recursive: true });
  fs.mkdirSync(thumbDir, { recursive: true });

  const fullOut = path.join(fullDir, `${slug}.webp`);
  const thumbOut = path.join(thumbDir, `${slug}.webp`);

  // rotate() applies EXIF orientation; omitting withMetadata() strips GPS & camera EXIF privacy data
  await sharp(inputPath)
    .rotate()
    .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(fullOut);

  await sharp(inputPath)
    .rotate()
    .resize({ width: 280, height: 280, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(thumbOut);

  const fullKb = Math.round(fs.statSync(fullOut).size / 1024);
  const thumbKb = Math.round(fs.statSync(thumbOut).size / 1024);
  const publicPath = `/images/${category}/${slug}.webp`;

  console.log(`✅ Processed image cleanly (EXIF/GPS stripped):`);
  console.log(`   Full:  public${publicPath} (${fullKb} KB)`);
  console.log(`   Thumb: public/images/thumbs/${category}/${slug}.webp (${thumbKb} KB)`);
  console.log(`   JSON path to use: "${publicPath}"`);
}

main().catch((err) => {
  console.error('❌ Image processing failed:', err.message);
  process.exit(1);
});
