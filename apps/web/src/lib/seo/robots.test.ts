import { describe, expect, it } from 'vitest'

import { robotsTxt } from '#/lib/seo/robots'

describe('robotsTxt', () => {
  it('allows every path, names no private one and lists the sitemap when indexable', () => {
    expect(robotsTxt(true, 'https://battlerapph.com')).toBe(
      [
        'User-agent: *',
        'Allow: /',
        '',
        'Sitemap: https://battlerapph.com/sitemap.xml',
        '',
      ].join('\n'),
    )
  })

  it('blocks every page and hides the sitemap when not indexable', () => {
    const body = robotsTxt(false, 'https://battlerapph.com')
    expect(body).toBe('User-agent: *\nDisallow: /\n')
    expect(body).not.toContain('Sitemap')
  })
})
