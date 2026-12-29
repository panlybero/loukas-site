import type { PageId } from '../content/schema';

const PAGE_SLUGS: Record<PageId, string> = {
  home: '',
  'private-chef': 'private-chef',
  catering: 'catering',
  gallery: 'gallery',
  inquire: 'inquire',
};

const VALID_PAGES = new Set<PageId>(['home', 'private-chef', 'catering', 'gallery', 'inquire']);

function getBasePath(): string {
  const base = import.meta.env.BASE_URL || '/';
  return base.endsWith('/') ? base : `${base}/`;
}

export function readPageFromLocation(): PageId {
  // Support legacy ?page= query links seamlessly
  const params = new URLSearchParams(window.location.search);
  const queryPage = params.get('page');
  if (queryPage && VALID_PAGES.has(queryPage as PageId)) {
    return queryPage as PageId;
  }

  const base = getBasePath();
  let pathname = window.location.pathname;
  if (base !== '/' && pathname.startsWith(base)) {
    pathname = pathname.slice(base.length);
  } else if (base !== '/' && pathname === base.slice(0, -1)) {
    pathname = '';
  } else if (pathname.startsWith('/')) {
    pathname = pathname.slice(1);
  }

  const segment = pathname.replace(/\/+$/, '').split('/')[0] || '';
  if (segment && VALID_PAGES.has(segment as PageId)) {
    return segment as PageId;
  }
  return 'home';
}

export function buildPagePath(page: PageId): string {
  const base = getBasePath();
  const slug = PAGE_SLUGS[page];
  return slug ? `${base}${slug}` : base;
}

export function pushPageRoute(page: PageId): void {
  const nextPath = buildPagePath(page);
  if (window.location.pathname !== nextPath || window.location.search) {
    window.history.pushState({ page }, '', nextPath);
  }
}
