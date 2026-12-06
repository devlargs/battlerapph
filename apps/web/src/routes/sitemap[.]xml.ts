import { createFileRoute } from '@tanstack/react-router'

import { siteUrl } from '#/config/site'
import { buildSitemapIndexXml } from '#/lib/seo/sitemap'
import { xmlResponse } from '#/lib/seo/sitemap-response'
import { fetchSitemapIndex } from '#/services/supabase/sitemap'

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        const slices = await fetchSitemapIndex()
        return xmlResponse(buildSitemapIndexXml(slices, siteUrl()))
      },
    },
  },
})
