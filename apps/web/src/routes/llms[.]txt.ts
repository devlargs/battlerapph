import { createFileRoute } from '@tanstack/react-router'

import { siteUrl } from '#/config/site'
import { buildLlmsTxt } from '#/lib/seo/llms'
import { fetchLlmsArchive } from '#/services/supabase/llms'

export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      GET: async () => {
        const { archive, complete } = await fetchLlmsArchive()
        return new Response(buildLlmsTxt(archive, siteUrl()), {
          headers: {
            'content-type': 'text/plain; charset=utf-8',
            'cache-control': complete ? 'public, max-age=3600' : 'no-store',
          },
        })
      },
    },
  },
})
