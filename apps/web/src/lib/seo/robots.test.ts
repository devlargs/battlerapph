import { describe, expect, it } from 'vitest'

import { robotsTxt } from '#/lib/seo/robots'

describe('robotsTxt', () => {
  it('keeps private pages out and lists the sitemap when indexable', () => {
    expect(robotsTxt(true, 'https://battlerapph.com')).toBe(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /debug',
        'Disallow: /account/',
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
