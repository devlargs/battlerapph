import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { tournamentsQueryOptions, type TournamentsResult } from '@battlerapph/data'
import Tournaments from '#/components/Tournaments'
import { isSupabaseConfigured } from '#/config/supabase'
import { siteUrl } from '#/config/site'
import {
  TOURNAMENTS_SEARCH_DEFAULTS,
  validateTournamentsSearch,
} from '#/lib/list-search-params'
import { seoHead } from '#/lib/seo/head-tags'
import { breadcrumbJsonLd, ldScript } from '#/lib/seo/json-ld'
import { itemListJsonLd } from '#/lib/seo/list-json-ld'
import { tournamentsDescription } from '#/lib/seo/page-snippets'
import { prefetchForSsr } from '#/services/query-options/ssr'

export const Route = createFileRoute('/_app/tournaments/')({
  validateSearch: validateTournamentsSearch,
  search: {
    middlewares: [stripSearchParams(TOURNAMENTS_SEARCH_DEFAULTS)],
  },
  loaderDeps: ({ search }) => ({ league: search.league, year: search.year }),
  loader: async ({ context, deps }) => {
    if (!isSupabaseConfigured()) return
    const options = tournamentsQueryOptions({
      leagueId: deps.league || undefined,
      year: deps.year ? Number(deps.year) : undefined,
    })
    await prefetchForSsr(context.queryClient, options)
    const result = context.queryClient.getQueryData<TournamentsResult>(options.queryKey)
    return {
      tournamentPaths: (result?.hits ?? []).map((hit) => `/tournaments/${hit.slug ?? hit._id}`),
      description: tournamentsDescription(result?.hits),
    }
  },
  head: ({ match, loaderData }) => {
    const base = siteUrl()
    const filtered = Boolean(match.search.league || match.search.year)
    const head = seoHead(
      {
        title: 'Tournaments | FlipTop Isabuhay Brackets & Champions',
        description: loaderData?.description ?? tournamentsDescription(undefined),
        canonicalPath: '/tournaments',
        noindex: filtered,
      },
      base,
    )
    const crumbs = ldScript(
      breadcrumbJsonLd(
        [
          { name: 'Home', path: '/' },
          { name: 'Tournaments', path: '/tournaments' },
        ],
        base,
      ),
    )
    const paths = loaderData?.tournamentPaths ?? []
    return {
      ...head,
      scripts: paths.length
        ? [crumbs, ldScript(itemListJsonLd({ name: 'Battle rap tournaments', itemPaths: paths }, base))]
        : [crumbs],
    }
  },
  component: Tournaments,
})
