import { createFileRoute } from '@tanstack/react-router'
import Home from '#/components/Home'
import { isSupabaseConfigured } from '#/config/supabase'
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, siteUrl } from '#/config/site'
import { HOME_LATEST_EVENTS, HOME_ROSTER_SIZE, HOME_TOP_BATTLES } from '#/lib/home-searches'
import { seoHead } from '#/lib/seo/head-tags'
import { ldScript, siteJsonLd } from '#/lib/seo/json-ld'
import {
  battlesSearchQueryOptions,
  eventsSearchQueryOptions,
  featuredBattleQueryOptions,
  mostViewedEmceesQueryOptions,
  topLocationsQueryOptions,
  siteStatsQueryOptions,
} from '@battlerapph/data'
import { fontPreload, HOME_HEADLINE_FONT_URL } from '#/lib/headline-font'
import { prefetchForSsr, requireForSsr } from '#/services/query-options/ssr'
import { currentMonthYear } from '@battlerapph/utils'

export const Route = createFileRoute('/_app/')({
  loader: async ({ context }) => {
    const { queryClient } = context

    const searchPrefetches = isSupabaseConfigured()
      ? [
          requireForSsr(queryClient, battlesSearchQueryOptions(HOME_TOP_BATTLES)),
          prefetchForSsr(queryClient, mostViewedEmceesQueryOptions(HOME_ROSTER_SIZE)),
          prefetchForSsr(queryClient, eventsSearchQueryOptions(HOME_LATEST_EVENTS)),
        ]
      : []

    await Promise.all([
      queryClient
        .ensureQueryData(featuredBattleQueryOptions(currentMonthYear()))
        .catch(() => null),
      prefetchForSsr(queryClient, siteStatsQueryOptions()),
      prefetchForSsr(queryClient, topLocationsQueryOptions()),
      ...searchPrefetches,
    ])
  },
  head: () => {
    const base = siteUrl()

    const seo = seoHead(
      {
        title: DEFAULT_TITLE,
        description: DEFAULT_DESCRIPTION,
        canonicalPath: '/',
      },
      base,
    )

    return {
      ...seo,
      links: [fontPreload(HOME_HEADLINE_FONT_URL), ...seo.links],
      scripts: [ldScript(siteJsonLd(base))],
    }
  },
  component: HomePage,
})

function HomePage() {
  return <Home />
}
