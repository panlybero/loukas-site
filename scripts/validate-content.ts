import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  botConfigSchema,
  galleryCatalogSchema,
  menuCatalogSchema,
  siteConfigSchema,
} from '../src/content/schema.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const contentDir = path.join(rootDir, 'content');
const publicDir = path.join(rootDir, 'public');
const imagesRoot = path.join(publicDir, 'images');

const errors: string[] = [];

function readJson(fileName: string): unknown {
  const fullPath = path.join(contentDir, fileName);
  if (!fs.existsSync(fullPath)) {
    errors.push(`Missing content file: content/${fileName}`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
  } catch (err) {
    errors.push(`Invalid JSON in content/${fileName}: ${(err as Error).message}`);
    return null;
  }
}

/**
 * Case-sensitive file existence check so Windows NTFS cannot hide a casing typo
 * that would break Linux CI / GitHub Pages.
 */
function existsExactCase(absPath: string): boolean {
  if (!fs.existsSync(absPath)) return false;
  const rel = path.relative(publicDir, absPath);
  if (rel.startsWith('..') || path.isAbsolute(rel)) return false;
  let current = publicDir;
  for (const segment of rel.split(path.sep)) {
    const entries = fs.readdirSync(current);
    if (!entries.includes(segment)) return false;
    current = path.join(current, segment);
  }
  return true;
}

/** Reject any non-WebP files (e.g. .svg, .html, .js) anywhere under public/images/. */
function auditPublicImagesDir(dir: string): void {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      auditPublicImagesDir(full);
    } else if (!/^[a-z0-9-]+\.webp$/.test(entry.name)) {
      errors.push(
        `Disallowed file in public/images/: ${path.relative(rootDir, full)} (only lowercase kebab-case .webp images are allowed)`,
      );
    }
  }
}

function checkImageAsset(imgPath: string | undefined, context: string): void {
  if (!imgPath) return;
  const rel = imgPath.replace(/^\/+/, '');
  const fullPath = path.join(publicDir, rel);
  if (!existsExactCase(fullPath)) {
    errors.push(`Missing image (or wrong filename casing) for ${context}: public/${rel}`);
    return;
  }

  const thumbRel = rel.replace(/^images\/(dishes|editorial|menu-dishes)\//, 'images/thumbs/$1/');
  if (thumbRel !== rel) {
    const thumbFullPath = path.join(publicDir, thumbRel);
    if (!existsExactCase(thumbFullPath)) {
      errors.push(
        `Missing thumbnail for ${context}: public/${thumbRel} (run "node scripts/process-images.mjs" to generate it)`,
      );
    }
  }
}

auditPublicImagesDir(imagesRoot);

const rawSite = readJson('site.json');
const rawMenus = readJson('menus.json');
const rawGallery = readJson('gallery.json');
const rawBot = readJson('bot.json');

const siteRes = rawSite ? siteConfigSchema.safeParse(rawSite) : null;
if (siteRes && !siteRes.success) {
  for (const issue of siteRes.error.issues) {
    errors.push(`content/site.json -> ${issue.path.join('.')}: ${issue.message}`);
  }
}

const menusRes = rawMenus ? menuCatalogSchema.safeParse(rawMenus) : null;
if (menusRes && !menusRes.success) {
  for (const issue of menusRes.error.issues) {
    errors.push(`content/menus.json -> ${issue.path.join('.')}: ${issue.message}`);
  }
}

const galleryRes = rawGallery ? galleryCatalogSchema.safeParse(rawGallery) : null;
if (galleryRes && !galleryRes.success) {
  for (const issue of galleryRes.error.issues) {
    errors.push(`content/gallery.json -> ${issue.path.join('.')}: ${issue.message}`);
  }
}

const botRes = rawBot ? botConfigSchema.safeParse(rawBot) : null;
if (botRes && !botRes.success) {
  for (const issue of botRes.error.issues) {
    errors.push(`content/bot.json -> ${issue.path.join('.')}: ${issue.message}`);
  }
}

const menuIds = new Set<string>();
if (menusRes?.success) {
  const visibleByTrack = { 'private-chef': 0, catering: 0 };

  for (const menu of menusRes.data.menus) {
    if (menuIds.has(menu.id)) {
      errors.push(`Duplicate menu id in content/menus.json: "${menu.id}"`);
    }
    menuIds.add(menu.id);
    if (menu.visible !== false) {
      visibleByTrack[menu.serviceTrack] += 1;
    }

    checkImageAsset(menu.heroImage, `menu "${menu.id}" heroImage`);

    const courseIds = new Set<string>();
    for (const course of menu.courses) {
      if (courseIds.has(course.id)) {
        errors.push(`Duplicate course id "${course.id}" in menu "${menu.id}"`);
      }
      courseIds.add(course.id);
      checkImageAsset(course.image, `menu "${menu.id}" course "${course.name}"`);
    }
  }

  if (visibleByTrack['private-chef'] === 0) {
    errors.push('At least one visible "private-chef" menu is required in content/menus.json');
  }
  if (visibleByTrack.catering === 0) {
    errors.push('At least one visible "catering" menu is required in content/menus.json');
  }
}

if (siteRes?.success) {
  const site = siteRes.data;
  checkImageAsset(site.heroImages.privateChef, 'site.json heroImages.privateChef');
  checkImageAsset(site.heroImages.catering, 'site.json heroImages.catering');
  checkImageAsset(site.heroImages.sunlit, 'site.json heroImages.sunlit');
  checkImageAsset(site.heroImages.editorialFeature, 'site.json heroImages.editorialFeature');
  checkImageAsset(site.heroImages.focaccia, 'site.json heroImages.focaccia');

  for (const svc of site.services) {
    checkImageAsset(svc.image, `site.json service "${svc.id}"`);
  }

  if (menuIds.size > 0) {
    for (const occ of site.occasions) {
      if (!menuIds.has(occ.recommendedMenuId)) {
        errors.push(
          `site.json occasion "${occ.id}" references unknown recommendedMenuId "${occ.recommendedMenuId}"`,
        );
      }
    }
  }
}

if (galleryRes?.success) {
  const gallery = galleryRes.data;
  const catSet = new Set(gallery.categories);
  const photoIds = new Set<string>();

  for (const photo of gallery.photos) {
    if (photoIds.has(photo.id)) {
      errors.push(`Duplicate photo id in content/gallery.json: "${photo.id}"`);
    }
    photoIds.add(photo.id);
    if (!catSet.has(photo.category)) {
      errors.push(
        `content/gallery.json photo "${photo.id}" has category "${photo.category}" not listed in categories`,
      );
    }
    checkImageAsset(photo.src, `gallery photo "${photo.id}"`);
  }
}

if (errors.length > 0) {
  console.error('\n❌ Content validation failed:\n');
  for (const err of errors) {
    console.error(`  • ${err}`);
  }
  console.error('');
  process.exit(1);
}

console.log('✅ All content files, schemas, menu references, and image assets validated cleanly.');
