import { createFileRoute } from '@tanstack/react-router'

import { siteUrl } from '#/config/site'
import {
  buildSitemapXml,
  parseSitemapFile,
  staticPageEntries,
} from '#/lib/seo/sitemap'
import { xmlResponse } from '#/lib/seo/sitemap-response'
import {
  fetchSitemapChunk,
  fetchSitemapIndex,
  fetchSitemapLetters,
  fetchSitemapYears,
} from '#/services/supabase/sitemap'

export const Route = createFileRoute('/sitemaps/$file')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const file = parseSitemapFile(params.file)
        if (!file) return new Response('Not found', { status: 404 })

        const slices = await fetchSitemapIndex()
        if (file.kind === 'pages') {
          const [years, letters] = await Promise.all([fetchSitemapYears(), fetchSitemapLetters()])
          return xmlResponse(buildSitemapXml(staticPageEntries(slices, years, letters), siteUrl()))
        }

        if (file.page > slices[file.kind].length) {
          return new Response('Not found', { status: 404 })
        }

        const refs = await fetchSitemapChunk(file.kind, file.page)
        const entries = refs.map((ref) => ({
          path: `/${file.kind}/${ref.handle}`,
          lastmod: ref.updatedAt,
        }))
        return xmlResponse(buildSitemapXml(entries, siteUrl()))
      },
    },
  },
})
