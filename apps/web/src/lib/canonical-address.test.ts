import { describe, expect, it } from 'vitest'
import { canonicalRedirect, searchCleanupTarget } from './canonical-address'

const request = (path: string, method = 'GET', host: string | null = 'battlerapph.com') => ({
  method,
  url: new URL(path, 'http://battlerapph.com'),
  host,
})

describe('canonicalRedirect', () => {
  it('sends www to the bare domain over https, keeping path and query', () => {
    expect(canonicalRedirect(request('/battles?page=2', 'GET', 'www.battlerapph.com'))).toBe(
      'https://battlerapph.com/battles?page=2',
    )
  })

  it.each([
    ['/battles/', '/battles'],
    ['/battles/damsa-vs-towpher/', '/battles/damsa-vs-towpher'],
    ['/battles/Damsa-vs-Towpher', '/battles/damsa-vs-towpher'],
    ['/BATTLES/damsa-vs-towpher', '/battles/damsa-vs-towpher'],
    ['/Battles', '/battles'],
    ['/emcees//', '/emcees'],
    ['/battles/x/watch/?t=10', '/battles/x/watch?t=10'],
  ])('redirects %s to %s', (path, expected) => {
    expect(canonicalRedirect(request(path))).toBe(expected)
  })

  it('collapses a doubled leading slash to a relative address', () => {
    const url = new URL('http://battlerapph.com/')
    url.pathname = '//battles'
    expect(canonicalRedirect({ method: 'GET', url, host: 'battlerapph.com' })).toBe('/battles')
  })

  it.each(['/', '/battles', '/battles/damsa-vs-towpher', '/battles?page=2'])(
    'leaves canonical %s alone',
    (path) => {
      expect(canonicalRedirect(request(path))).toBeNull()
    },
  )

  it.each([
    '/assets/main-AbC123.js',
    '/fonts/Inter.woff2',
    '/sitemap.xml',
    '/sitemaps/Battles-2.xml',
    '/robots.txt',
    '/_serverFn/AbC',
    '/.well-known/apple-app-site-association',
  ])('leaves %s alone', (path) => {
    expect(canonicalRedirect(request(path))).toBeNull()
  })

  it('only rewrites GET and HEAD', () => {
    expect(canonicalRedirect(request('/Battles', 'HEAD'))).toBe('/battles')
    expect(canonicalRedirect(request('/Battles', 'POST'))).toBeNull()
  })
})

describe('searchCleanupTarget', () => {
  const url = new URL('http://battlerapph.com/battles?page=1')

  it('treats a 307 to the same path as the search clean-up', () => {
    expect(searchCleanupTarget(url, 307, '/battles')).toBe('/battles')
    expect(searchCleanupTarget(url, 307, 'http://battlerapph.com/battles?q=a')).toBe('/battles?q=a')
  })

  it('keeps redirects to another path temporary', () => {
    expect(searchCleanupTarget(url, 307, '/maintenance')).toBeNull()
    expect(searchCleanupTarget(url, 307, 'https://example.com/battles')).toBeNull()
  })

  it('ignores other statuses', () => {
    expect(searchCleanupTarget(url, 301, '/battles')).toBeNull()
    expect(searchCleanupTarget(url, 200, null)).toBeNull()
  })
})
