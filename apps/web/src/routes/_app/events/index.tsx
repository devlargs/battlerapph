import { createFileRoute, notFound, redirect, stripSearchParams } from '@tanstack/react-router'
import {
  EVENTS_SEARCH_DEFAULTS,
  validateEventsSearch,
} from '#/lib/list-search-params'
import Events from '#/components/Events'
import { isSupabaseConfigured } from '#/config/supabase'
import { siteUrl } from '#/config/site'
import { pageHead } from '#/lib/seo/head-tags'
import {
  eventsPath,
  isFilteredEventsList,
  lastListPage,
  shouldNoindexList,
  shouldSsrList,
} from '#/lib/seo/list-search'
import {
  eventFilterLeaguesQueryOptions,
  eventPath,
  EVENTS_PAGE_SIZE,
  eventsSearchQueryOptions,
  eventYearsQueryOptions,
  type EventHit,
  type EventsSortOption,
} from '@battlerapph/data'
import { matchLeagueFilter } from '#/services/query-options/league-filter'
import { prefetchForSsr, requireForSsr } from '#/services/query-options/ssr'
import { listPageScripts } from '#/lib/seo/list-json-ld'
import { eventsSnippet } from '#/lib/seo/page-snippets'

type EventsDeps = {
  q: string
  page: number
  sort: EventsSortOption
  league: string
  year: number
}

function listSeo(
  { q, page, sort, league, year }: EventsDeps,
  result?: { hits: EventHit[]; totalHits: number },
  years: { year: number }[] = [],
) {
  const hits = result?.hits ?? []
  const totalHits = result?.totalHits
  const lastPage = totalHits === undefined ? undefined : lastListPage(totalHits, EVENTS_PAGE_SIZE)

  return {
    seo: {
      ...eventsSnippet({ page, year, years, lastPage, totalHits }),
      canonicalPath: eventsPath({ sort, page, league, year }),
      noindex: isFilteredEventsList({ sort, league }) || shouldNoindexList({ q, page, lastPage }),
    },
    scripts: listPageScripts(
      {
        name: year ? `${year} events` : 'Events',
        path: eventsPath({ sort: 'date_desc', page: 1, league: '', year }),
        parents: year ? [{ name: 'Events', path: '/events' }] : undefined,
        itemPaths: hits.map(eventPath),
        itemNames: hits.map((hit) => hit.name),
        startPosition: (page - 1) * EVENTS_PAGE_SIZE + 1,
      },
      siteUrl(),
    ),
  }
}

export const Route = createFileRoute('/_app/events/')({
  validateSearch: validateEventsSearch,
  search: {
    middlewares: [stripSearchParams(EVENTS_SEARCH_DEFAULTS)],
  },
  loaderDeps: ({ search }) => ({
    q: search.q,
    page: search.page,
    sort: search.sort,
    league: search.league,
    year: search.year,
  }),
  loader: async ({ context, deps }) => {
    if (!isSupabaseConfigured()) return { ...listSeo(deps), leagueId: undefined }

    const { queryClient } = context
    const { leagueId, currentHandle } = await matchLeagueFilter(queryClient, deps.league)
    if (currentHandle !== deps.league) {
      throw redirect({ to: '/events', search: { ...deps, league: currentHandle }, statusCode: 301 })
    }

    const filterPrefetch = prefetchForSsr(queryClient, eventFilterLeaguesQueryOptions())

    if (!shouldSsrList(deps)) {
      await filterPrefetch
      return { ...listSeo(deps), leagueId }
    }

    const options = eventsSearchQueryOptions({
      query: deps.q,
      sortBy: deps.sort,
      page: deps.page,
      leagueId,
      year: deps.year || undefined,
    })

    const yearsOptions = eventYearsQueryOptions(leagueId)

    await Promise.all([
      filterPrefetch,
      requireForSsr(queryClient, options),
      prefetchForSsr(queryClient, yearsOptions),
    ])

    const result = queryClient.getQueryData(options.queryKey)
    if (deps.year && result?.totalHits === 0) throw notFound()

    return { ...listSeo(deps, result, queryClient.getQueryData(yearsOptions.queryKey)), leagueId }
  },
  head: ({ loaderData }) => pageHead(loaderData),
  component: EventsListPage,
})

function EventsListPage() {
  return <Events />
}
