import { readdirSync } from 'node:fs'
import { sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

import { buildLlmsTxt } from '#/lib/seo/llms'
import { SITEMAP_KINDS, staticPageEntries } from '#/lib/seo/sitemap'

const BASE = 'https://example.com'

const LAYOUT_FILES = ['__root.tsx', '_app.tsx']

const LEFT_OUT: Record<string, string> = {
  '/account/feedbacks': 'private to the signed-in user',
  '/account/preferences': 'private to the signed-in user',
  '/account/settings': 'private to the signed-in user',
  '/battles/$battleId/watch': 'repeats the transcript of the battle page',
  '/debug': 'for the people who build the site',
  '/maintenance': 'notice shown while the site is closed',
  '/user/$username': 'repeats lyrics and text of other pages',
}

function routePath(file: string): string {
  const path = file
    .split(sep)
    .join('/')
    .replace(/^_app\//, '')
    .replace(/\.tsx$/, '')
    .replace(/(^|\/)index$/, '')
  return `/${path}`
}

const routesFolder = fileURLToPath(new URL('../../routes', import.meta.url))

const pages = [
  ...new Set(
    readdirSync(routesFolder, { recursive: true, encoding: 'utf8' })
      .filter((file) => file.endsWith('.tsx') && !LAYOUT_FILES.includes(file))
      .map(routePath),
  ),
]

const kindPages = new Map(
  SITEMAP_KINDS.map((kind) => [
    pages.find((page) => page.startsWith(`/${kind}/$`) && page.split('/').length === 3),
    kind,
  ]),
)

const sitemapPaths = staticPageEntries(
  { battles: [], emcees: [], events: [], locations: [], tournaments: [], leagues: [] },
  [],
  [],
  [],
).map(({ path }) => path.split('?')[0])

const guide = buildLlmsTxt({}, BASE)

function inSitemap(page: string): boolean {
  return sitemapPaths.includes(page) || kindPages.has(page)
}

function inGuide(page: string): boolean {
  const kind = kindPages.get(page)
  return guide.includes(kind ? `\`${BASE}/${kind}/{slug}\`` : `](${BASE}${page})`)
}

const listed = pages.filter((page) => !Object.hasOwn(LEFT_OUT, page))

describe('pages in the sitemap and llms.txt', () => {
  it('has every page in the sitemap, or left out with a reason', () => {
    expect(listed.filter((page) => !inSitemap(page))).toEqual([])
  })

  it('has every page in llms.txt, or left out with a reason', () => {
    expect(listed.filter((page) => !inGuide(page))).toEqual([])
  })

  it('lists no address without a page', () => {
    expect(sitemapPaths.filter((path) => !pages.includes(path))).toEqual([])
    expect(kindPages.has(undefined)).toBe(false)
  })

  it('leaves out only pages that exist and are not in the sitemap', () => {
    expect(Object.keys(LEFT_OUT).filter((page) => !pages.includes(page) || inSitemap(page))).toEqual([])
  })
})
