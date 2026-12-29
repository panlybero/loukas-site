/**
 * Resolves a content-relative asset path (e.g. "/images/dishes/foo.webp")
 * against Vite's configured BASE_URL so hosting works identically at
 * "https://plympe.com/loukas-site/" and a future root custom domain.
 */
export function resolveAsset(src?: string): string {
  if (!src) return '';
  if (/^(https?:|data:|blob:)/i.test(src)) return src;
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanSrc = src.startsWith('/') ? src.slice(1) : src;
  return `${normalizedBase}${cleanSrc}`;
}

/**
 * Maps local image paths under /images/{dishes,editorial,menu-dishes}/...
 * to their 280px-wide WebP thumbnail under /images/thumbs/...
 */
export function getThumbSrc(src?: string): string {
  if (!src) return '';
  if (src.startsWith('/images/thumbs/')) return resolveAsset(src);
  const thumbPath = src.replace(/^\/images\/(dishes|editorial|menu-dishes)\//, '/images/thumbs/$1/');
  return resolveAsset(thumbPath);
}
