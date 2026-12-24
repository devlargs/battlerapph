import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { tournamentPath, tournamentsQueryOptions, type TournamentsResult } from '@battlerapph/data'
import Tournaments from '#/components/Tournaments'
import { isSupabaseConfigured } from '#/config/supabase'
import { siteUrl } from '#/config/site'
import {
  TOURNAMENTS_SEARCH_DEFAULTS,
  validateTournamentsSearch,
} from '#/lib/list-search-params'
import { seoHead } from '#/lib/seo/head-tags'
import { listPageScripts } from '#/lib/seo/list-json-ld'
import {
  tournamentsDescription,
  tournamentsShareImage,
  tournamentsTitle,
} from '#/lib/seo/page-snippets'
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
    const hits = context.queryClient.getQueryData<TournamentsResult>(options.queryKey)?.hits
    return {
      itemPaths: (hits ?? []).map(tournamentPath),
      itemNames: (hits ?? []).map((hit) => hit.name),
      seo: {
        title: tournamentsTitle(hits),
        description: tournamentsDescription(hits),
        ...tournamentsShareImage(hits),
      },
    }
  },
  head: ({ match, loaderData }) => {
    const base = siteUrl()
    const filtered = Boolean(match.search.league || match.search.year)
    const head = seoHead(
      {
        title: tournamentsTitle(undefined),
        description: tournamentsDescription(undefined),
        ...loaderData?.seo,
        canonicalPath: '/tournaments',
        noindex: filtered,
      },
      base,
    )
    return {
      ...head,
      scripts: listPageScripts(
        {
          name: 'Tournaments',
          path: '/tournaments',
          itemPaths: loaderData?.itemPaths ?? [],
          itemNames: loaderData?.itemNames,
        },
        base,
      ),
    }
  },
  component: Tournaments,
})
