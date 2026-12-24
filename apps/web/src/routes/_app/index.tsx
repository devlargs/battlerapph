import { createFileRoute } from '@tanstack/react-router'
import Home from '#/components/Home'
import { isSupabaseConfigured } from '#/config/supabase'
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'
import { ldScript, siteJsonLd } from '#/lib/seo/json-ld'
import {
  battlesSearchQueryOptions,
  emceesSearchQueryOptions,
  eventsSearchQueryOptions,
  featuredBattleQueryOptions,
  HOME_ROSTER_POOL,
  topLocationsQueryOptions,
  siteStatsQueryOptions,
} from '@battlerapph/data'
import { prefetchForSsr, requireForSsr } from '#/services/query-options/ssr'
import { currentMonthYear } from '@battlerapph/utils'

export const Route = createFileRoute('/_app/')({
  loader: async ({ context }) => {
    const { queryClient } = context

    await queryClient
      .ensureQueryData(featuredBattleQueryOptions(currentMonthYear()))
      .catch(() => null)

    const searchPrefetches = isSupabaseConfigured()
      ? [
          requireForSsr(
            queryClient,
            battlesSearchQueryOptions({
              query: '',
              sortBy: 'highest_viewed',
              page: 1,
            }),
          ),
          prefetchForSsr(
            queryClient,
            emceesSearchQueryOptions({
              query: '',
              sortBy: 'views_desc',
              page: 1,
              limit: HOME_ROSTER_POOL,
            }),
          ),
          prefetchForSsr(
            queryClient,
            eventsSearchQueryOptions({
              query: '',
              sortBy: 'date_desc',
              page: 1,
            }),
          ),
        ]
      : []

    await Promise.all([
      prefetchForSsr(queryClient, siteStatsQueryOptions()),
      prefetchForSsr(queryClient, topLocationsQueryOptions()),
      ...searchPrefetches,
    ])
  },
  head: () => {
    const base = siteUrl()

    return {
      ...seoHead(
        {
          title: DEFAULT_TITLE,
          description: DEFAULT_DESCRIPTION,
          canonicalPath: '/',
        },
        base,
      ),
      scripts: [ldScript(siteJsonLd(base))],
    }
  },
  component: HomePage,
})

function HomePage() {
  return <Home />
}
