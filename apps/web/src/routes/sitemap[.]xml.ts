import { createFileRoute } from '@tanstack/react-router'

import { siteUrl } from '#/config/site'
import { buildSitemapXml, type SitemapEntry } from '#/lib/seo/sitemap'
import { fetchSitemapRefs } from '#/services/graphql/sitemap'

const STATIC_PATHS: SitemapEntry[] = [
  { path: '/', changefreq: 'daily', priority: 1 },
  { path: '/battles', changefreq: 'daily', priority: 0.9 },
  { path: '/emcees', changefreq: 'weekly', priority: 0.8 },
  { path: '/events', changefreq: 'weekly', priority: 0.7 },
  { path: '/locations', changefreq: 'monthly', priority: 0.5 },
  { path: '/blog', changefreq: 'weekly', priority: 0.5 },
  { path: '/stats', changefreq: 'weekly', priority: 0.4 },
]

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        const refs = await fetchSitemapRefs()

        const entries: SitemapEntry[] = [
          ...STATIC_PATHS,
          ...refs.battles.map((ref) => ({
            path: `/battles/${ref.handle}`,
            lastmod: ref.updatedAt,
            changefreq: 'weekly' as const,
            priority: 0.8,
          })),
          ...refs.emcees.map((ref) => ({
            path: `/emcees/${ref.handle}`,
            lastmod: ref.updatedAt,
            changefreq: 'weekly' as const,
            priority: 0.6,
          })),
          ...refs.events.map((ref) => ({
            path: `/events/${ref.handle}`,
            lastmod: ref.updatedAt,
            changefreq: 'monthly' as const,
            priority: 0.5,
          })),
          ...refs.locations.map((ref) => ({
            path: `/locations/${ref.handle}`,
            changefreq: 'monthly' as const,
            priority: 0.4,
          })),
        ]

        return new Response(buildSitemapXml(entries, siteUrl()), {
          headers: {
            'content-type': 'application/xml; charset=utf-8',
            'cache-control':
              'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
          },
        })
      },
    },
  },
})
