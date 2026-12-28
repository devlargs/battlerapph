import { createFileRoute, redirect, stripSearchParams } from '@tanstack/react-router'
import { tournamentPath, tournamentsQueryOptions, type TournamentsResult } from '@battlerapph/data'
import Tournaments from '#/components/Tournaments'
import { isSupabaseConfigured } from '#/config/supabase'
import { siteUrl } from '#/config/site'
import {
  TOURNAMENTS_SEARCH_DEFAULTS,
  validateTournamentsSearch,
} from '#/lib/list-search-params'
import { pageHead } from '#/lib/seo/head-tags'
import { listPageScripts } from '#/lib/seo/list-json-ld'
import {
  tournamentsDescription,
  tournamentsShareImage,
  tournamentsTitle,
} from '#/lib/seo/page-snippets'
import { matchLeagueFilter } from '#/services/query-options/league-filter'
import { requireForSsr } from '#/services/query-options/ssr'

function listSeo(deps: { league: string; year: number }, hits?: TournamentsResult['hits']) {
  return {
    seo: {
      title: tournamentsTitle(hits),
      description: tournamentsDescription(hits),
      ...tournamentsShareImage(hits),
      canonicalPath: '/tournaments',
      noindex: Boolean(deps.league || deps.year),
    },
    scripts: listPageScripts(
      {
        name: 'Tournaments',
        path: '/tournaments',
        itemPaths: (hits ?? []).map(tournamentPath),
        itemNames: (hits ?? []).map((hit) => hit.name),
      },
      siteUrl(),
    ),
  }
}

export const Route = createFileRoute('/_app/tournaments/')({
  validateSearch: validateTournamentsSearch,
  search: {
    middlewares: [stripSearchParams(TOURNAMENTS_SEARCH_DEFAULTS)],
  },
  loaderDeps: ({ search }) => ({ league: search.league, year: search.year }),
  loader: async ({ context, deps }) => {
    if (!isSupabaseConfigured()) return { ...listSeo(deps), leagueId: undefined }

    const { leagueId, currentHandle } = await matchLeagueFilter(context.queryClient, deps.league)
    if (currentHandle !== deps.league) {
      throw redirect({ to: '/tournaments', search: { ...deps, league: currentHandle }, statusCode: 301 })
    }

    const options = tournamentsQueryOptions({
      leagueId,
      year: deps.year || undefined,
    })
    await requireForSsr(context.queryClient, options)
    const hits = context.queryClient.getQueryData<TournamentsResult>(options.queryKey)?.hits
    return { ...listSeo(deps, hits), leagueId }
  },
  head: ({ loaderData }) => pageHead(loaderData),
  component: Tournaments,
})
