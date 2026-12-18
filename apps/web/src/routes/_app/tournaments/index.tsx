import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { tournamentsQueryOptions } from '@battlerapph/data'
import Tournaments from '#/components/Tournaments'
import { isSupabaseConfigured } from '#/config/supabase'
import { siteUrl } from '#/config/site'
import {
  TOURNAMENTS_SEARCH_DEFAULTS,
  validateTournamentsSearch,
} from '#/lib/list-search-params'
import { seoHead } from '#/lib/seo/head-tags'
import { prefetchForSsr } from '#/services/query-options/ssr'

export const Route = createFileRoute('/_app/tournaments/')({
  validateSearch: validateTournamentsSearch,
  search: {
    middlewares: [stripSearchParams(TOURNAMENTS_SEARCH_DEFAULTS)],
  },
  loaderDeps: ({ search }) => ({ league: search.league, year: search.year }),
  loader: async ({ context, deps }) => {
    if (!isSupabaseConfigured()) return
    await prefetchForSsr(
      context.queryClient,
      tournamentsQueryOptions({
        leagueId: deps.league || undefined,
        year: deps.year ? Number(deps.year) : undefined,
      }),
    )
  },
  head: ({ match }) =>
    seoHead(
      {
        title: 'Tournaments | Philippine Battle Rap Brackets',
        description:
          'Every league tournament in the Battle Rap PH archive, from Isabuhay down, with full brackets from the opening round to the champion.',
        canonicalPath: '/tournaments',
        noindex: Boolean(match.search.league || match.search.year),
      },
      siteUrl(),
    ),
  component: Tournaments,
})
