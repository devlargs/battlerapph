import { createFileRoute } from '@tanstack/react-router'
import Home from '#/components/Home'
import { getMeilisearchConfig } from '#/config/meilisearch'
import { DEFAULT_DESCRIPTION, siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'
import { ldScript, organizationJsonLd, webSiteJsonLd } from '#/lib/seo/json-ld'
import { currentMonthYear } from '#/services/graphql/home'
import {
  HOME_RECENT_LIMIT,
  HOME_ROSTER_POOL,
  featuredBattleQueryOptions,
  recentBattlesQueryOptions,
} from '#/services/query-options/home'
import {
  battlesSearchQueryOptions,
  emceesSearchQueryOptions,
  eventsSearchQueryOptions,
} from '#/services/query-options/search'
import {
  emceeImageMapQueryOptions,
  locationsQueryOptions,
  siteStatsQueryOptions,
} from '#/services/query-options/site'
import { prefetchForSsr } from '#/services/query-options/ssr'

export const Route = createFileRoute('/_app/')({
  loader: async ({ context }) => {
    const { queryClient } = context

    const featured = await queryClient
      .ensureQueryData(featuredBattleQueryOptions(currentMonthYear()))
      .catch(() => null)

    const searchPrefetches = getMeilisearchConfig().isConfigured
      ? [
          prefetchForSsr(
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
              sortBy: 'alias_asc',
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
      prefetchForSsr(
        queryClient,
        recentBattlesQueryOptions(HOME_RECENT_LIMIT, featured?.battle._id),
      ),
      prefetchForSsr(queryClient, siteStatsQueryOptions()),
      prefetchForSsr(queryClient, locationsQueryOptions()),
      prefetchForSsr(queryClient, emceeImageMapQueryOptions()),
      ...searchPrefetches,
    ])
  },
  head: () => {
    const base = siteUrl()

    return {
      ...seoHead(
        {
          title: 'Battle Rap PH | Battle Archive & Lyric Database',
          description: DEFAULT_DESCRIPTION,
          canonicalPath: '/',
        },
        base,
      ),
      scripts: [
        ldScript(organizationJsonLd(base)),
        ldScript(webSiteJsonLd(base)),
      ],
    }
  },
  component: HomePage,
})

function HomePage() {
  return <Home />
}
