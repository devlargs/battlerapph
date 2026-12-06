import { describe, expect, it } from 'vitest';
import { appLinkWebUrl, isAppLinkPath, normalizeAppLinkPath } from '../index';

describe('isAppLinkPath', () => {
  it.each([
    '/',
    '/battles',
    '/battles/',
    '/battles/loonie-vs-abra',
    '/battles/loonie-vs-abra/watch',
    '/emcees',
    '/emcees/loonie',
    '/events',
    '/events/ahon-15',
    '/locations',
    '/locations/tondo',
    '/stats',
  ])('opens the app for %s', (path) => {
    expect(isAppLinkPath(path)).toBe(true);
  });

  it.each([
    '/account/settings',
    '/maintenance',
    '/privacy',
    '/terms',
    '/sitemap.xml',
    '/sitemaps/pages.xml',
    '/stats/lines',
    '/emcees/loonie/watch',
    '/battles/a/b',
    '/battlesx',
    '/debug',
  ])('stays on the website for %s', (path) => {
    expect(isAppLinkPath(path)).toBe(false);
  });
});

describe('normalizeAppLinkPath', () => {
  it('drops trailing slashes but keeps the root', () => {
    expect(normalizeAppLinkPath('/')).toBe('/');
    expect(normalizeAppLinkPath('')).toBe('/');
    expect(normalizeAppLinkPath('/battles//')).toBe('/battles');
  });
});

describe('appLinkWebUrl', () => {
  it('builds the website address', () => {
    expect(appLinkWebUrl('/battles/x')).toBe('https://battlerapph.com/battles/x');
    expect(appLinkWebUrl('emcees/y', 'https://staging.example.com/')).toBe(
      'https://staging.example.com/emcees/y'
    );
  });
});
