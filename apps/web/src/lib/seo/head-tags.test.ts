import { describe, expect, it } from 'vitest'
import { notFoundHead, privatePageHead, seoHead } from './head-tags'

const base = 'https://battlerapph.com'

function metaValue(meta: Array<Record<string, string>>, key: string) {
  return meta.find((tag) => tag.property === key || tag.name === key)?.content
}

describe('seoHead', () => {
  it('gives link previews the canonical address by default', () => {
    const head = seoHead(
      { title: 'Battle', description: 'Battle', canonicalPath: '/battles/a-vs-b' },
      base,
    )
    expect(metaValue(head.meta, 'og:url')).toBe(`${base}/battles/a-vs-b`)
  })

  it('gives link previews the page’s own address when it differs from the canonical one', () => {
    const head = seoHead(
      {
        title: 'Battle | Watch with Transcript',
        description: 'Battle',
        canonicalPath: '/battles/a-vs-b',
        sharePath: '/battles/a-vs-b/watch',
      },
      base,
    )
    expect(metaValue(head.meta, 'og:url')).toBe(`${base}/battles/a-vs-b/watch`)
    expect(head.links).toEqual([{ rel: 'canonical', href: `${base}/battles/a-vs-b` }])
  })

  it('states the size of the default preview image', () => {
    const head = seoHead(
      { title: 'Emcees', description: 'Roster', canonicalPath: '/emcees' },
      base,
    )
    expect(metaValue(head.meta, 'og:image')).toMatch(/\/og-default\.png$/)
    expect(metaValue(head.meta, 'og:image:width')).toBe('1200')
    expect(metaValue(head.meta, 'og:locale')).toBe('en_PH')
    expect(metaValue(head.meta, 'og:image:height')).toBe('630')
  })

  it('states the size of a page image when it is known', () => {
    const head = seoHead(
      {
        title: 'Battle',
        description: 'Battle',
        canonicalPath: '/battles/a-vs-b',
        imageUrl: 'https://i.ytimg.com/vi/x/maxresdefault.jpg',
        imageSize: { width: 1280, height: 720 },
      },
      base,
    )
    expect(metaValue(head.meta, 'og:image:width')).toBe('1280')
    expect(metaValue(head.meta, 'og:image:height')).toBe('720')
  })

  it('leaves out the size for a page image of unknown size', () => {
    const head = seoHead(
      {
        title: 'Battle',
        description: 'Battle',
        canonicalPath: '/battles/a-vs-b',
        imageUrl: 'https://i.ytimg.com/vi/x/hqdefault.jpg',
      },
      base,
    )
    expect(metaValue(head.meta, 'og:image:width')).toBeUndefined()
    expect(metaValue(head.meta, 'og:image:height')).toBeUndefined()
  })
})

describe('notFoundHead', () => {
  it('has its own title and asks search engines not to index it', () => {
    const head = notFoundHead()
    expect(head.meta).toContainEqual({ title: 'Not found | Battle Rap PH' })
    expect(metaValue(head.meta, 'robots')).toBe('noindex, follow')
  })
})

describe('preview tags of pages without their own data', () => {
  it('gives the not-found page a preview title and the default image with its size', () => {
    const { meta } = notFoundHead()
    expect(metaValue(meta, 'og:title')).toBe('Not found | Battle Rap PH')
    expect(metaValue(meta, 'og:image')).toMatch(/\/og-default\.png$/)
    expect(metaValue(meta, 'og:image:width')).toBe('1200')
    expect(metaValue(meta, 'og:image:height')).toBe('630')
  })

  it('gives an account page a preview title and keeps it out of search', () => {
    const { meta } = privatePageHead('Settings')
    expect(meta).toContainEqual({ title: 'Settings | Battle Rap PH' })
    expect(metaValue(meta, 'og:title')).toBe('Settings | Battle Rap PH')
    expect(metaValue(meta, 'twitter:image')).toMatch(/\/og-default\.png$/)
    expect(metaValue(meta, 'robots')).toBe('noindex, nofollow')
  })
})
