import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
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
import { requireForSsr } from '#/services/query-options/ssr'

function listSeo(deps: { league: string; year: string }, hits?: TournamentsResult['hits']) {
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
    if (!isSupabaseConfigured()) return listSeo(deps)
    const options = tournamentsQueryOptions({
      leagueId: deps.league || undefined,
      year: deps.year ? Number(deps.year) : undefined,
    })
    await requireForSsr(context.queryClient, options)
    return listSeo(deps, context.queryClient.getQueryData<TournamentsResult>(options.queryKey)?.hits)
  },
  head: ({ loaderData }) => pageHead(loaderData),
  component: Tournaments,
})
