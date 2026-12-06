export const APP_LINK_HOST = 'battlerapph.com';

export const APP_LINK_EXACT_PATHS = ['/', '/battles', '/emcees', '/events', '/locations', '/stats'] as const;

export const APP_LINK_DETAIL_SECTIONS = ['battles', 'emcees', 'events', 'locations'] as const;

export const APP_LINK_QUERY_KEYS = ['t', 'q', 'sort', 'league'] as const;

const DETAIL_PATTERN = new RegExp(`^/(${APP_LINK_DETAIL_SECTIONS.join('|')})/[^/]+$`);
const WATCH_PATTERN = /^\/battles\/[^/]+\/watch$/;

export function normalizeAppLinkPath(pathname: string): string {
  if (pathname.length <= 1) return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

export function isAppLinkPath(pathname: string): boolean {
  const path = normalizeAppLinkPath(pathname);
  if ((APP_LINK_EXACT_PATHS as readonly string[]).includes(path)) return true;
  return DETAIL_PATTERN.test(path) || WATCH_PATTERN.test(path);
}

export function appLinkWebUrl(path: string, siteUrl = `https://${APP_LINK_HOST}`): string {
  return `${siteUrl.replace(/\/$/, '')}${path.startsWith('/') ? '' : '/'}${path}`;
}
