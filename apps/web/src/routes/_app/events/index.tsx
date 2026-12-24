import { createFileRoute, notFound, stripSearchParams } from '@tanstack/react-router'
import {
  EVENTS_SEARCH_DEFAULTS,
  validateEventsSearch,
} from '#/lib/list-search-params'
import Events from '#/components/Events'
import { isSupabaseConfigured } from '#/config/supabase'
import { siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'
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
} from '@battlerapph/data'
import { prefetchForSsr, requireForSsr } from '#/services/query-options/ssr'
import { listPageScripts } from '#/lib/seo/list-json-ld'
import { eventsSnippet } from '#/lib/seo/page-snippets'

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
    if (!isSupabaseConfigured()) return

    const { queryClient } = context
    const filterPrefetch = prefetchForSsr(queryClient, eventFilterLeaguesQueryOptions())

    if (!shouldSsrList(deps)) {
      await filterPrefetch
      return
    }

    const options = eventsSearchQueryOptions({
      query: deps.q,
      sortBy: deps.sort,
      page: deps.page,
      leagueId: deps.league || undefined,
      year: deps.year || undefined,
    })

    await Promise.all([
      filterPrefetch,
      requireForSsr(queryClient, options),
      prefetchForSsr(queryClient, eventYearsQueryOptions()),
    ])

    const result = queryClient.getQueryData(options.queryKey)
    if (deps.year && result?.totalHits === 0) throw notFound()

    const hits = result?.hits ?? []
    return {
      totalHits: result?.totalHits,
      years: (queryClient.getQueryData(eventYearsQueryOptions().queryKey) ?? []).map(({ year }) => ({ year })),
      itemPaths: hits.map(eventPath),
      itemNames: hits.map((hit) => hit.name),
    }
  },
  head: ({ match, loaderData }) => {
    const { q, page, sort, league, year } = match.search
    const base = siteUrl()
    const totalHits = loaderData?.totalHits
    const lastPage = totalHits === undefined ? undefined : lastListPage(totalHits, EVENTS_PAGE_SIZE)

    return {
      ...seoHead(
        {
          ...eventsSnippet({ page, league, year, years: loaderData?.years ?? [], lastPage, totalHits }),
          canonicalPath: eventsPath({ sort, page, league, year }),
          noindex: isFilteredEventsList({ sort, league }) || shouldNoindexList({ q, page, lastPage }),
        },
        base,
      ),
      scripts: listPageScripts(
        {
          name: year ? `${year} events` : 'Events',
          path: eventsPath({ sort: 'date_desc', page: 1, league: '', year }),
          parents: year ? [{ name: 'Events', path: '/events' }] : undefined,
          itemPaths: loaderData?.itemPaths ?? [],
          itemNames: loaderData?.itemNames,
          startPosition: (page - 1) * EVENTS_PAGE_SIZE + 1,
        },
        base,
      ),
    }
  },
  component: EventsListPage,
})

function EventsListPage() {
  return <Events />
}
