import { createFileRoute } from '@tanstack/react-router'
import Events from '#/components/Events'
import { getMeilisearchConfig } from '#/config/meilisearch'
import { siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'
import {
  listCanonicalPath,
  listPageTitle,
  shouldSsrList,
} from '#/lib/seo/list-search'
import type { EventsSortOption } from '#/services/meilisearch/events'
import {
  EVENTS_PAGE_SIZE,
  eventFilterLeaguesQueryOptions,
  eventsSearchQueryOptions,
} from '#/services/query-options/search'
import { prefetchForSsr } from '#/services/query-options/ssr'
import { itemListJsonLd } from '#/lib/seo/list-json-ld'
import { ldScript } from '#/lib/seo/json-ld'

export type EventsSearch = {
  q: string
  page: number
  sort: EventsSortOption
  league: string
}

function validateEventsSearch(search: Record<string, unknown>): EventsSearch {
  const sort: EventsSortOption =
    search.sort === 'date_asc' ||
    search.sort === 'name_asc' ||
    search.sort === 'name_desc'
      ? search.sort
      : 'date_desc'

  let page = 1
  if (typeof search.page === 'number' && search.page >= 1) {
    page = Math.floor(search.page)
  } else if (typeof search.page === 'string' && search.page !== '') {
    const parsed = Number.parseInt(search.page, 10)
    if (Number.isFinite(parsed) && parsed >= 1) {
      page = parsed
    }
  }

  const q = typeof search.q === 'string' ? search.q : ''
  const league = typeof search.league === 'string' ? search.league : ''

  return { q, page, sort, league }
}

export const Route = createFileRoute('/_app/events/')({
  validateSearch: validateEventsSearch,
  loaderDeps: ({ search }) => ({
    q: search.q,
    page: search.page,
    sort: search.sort,
    league: search.league,
  }),
  loader: async ({ context, deps }) => {
    if (!getMeilisearchConfig().isConfigured) return

    await prefetchForSsr(context.queryClient, eventFilterLeaguesQueryOptions())

    if (!shouldSsrList(deps)) return

    const options = eventsSearchQueryOptions({
      query: deps.q,
      sortBy: deps.sort,
      page: deps.page,
      leagueId: deps.league || undefined,
    })

    await prefetchForSsr(context.queryClient, options)

    const result = context.queryClient.getQueryData(options.queryKey)

    return {
      itemPaths: (result?.hits ?? []).map(
        (hit) => `/events/${hit.slug ?? hit._id}`,
      ),
    }
  },
  head: ({ match, loaderData }) => {
    const { q, page } = match.search
    const itemPaths = loaderData?.itemPaths ?? []

    const head = seoHead(
      {
        title: listPageTitle('Events | Philippine Battle Rap Cards', page),
        description:
          'Every event in the Battle Rap PH archive, from Ahon to Isabuhay, with full line-ups and battle transcripts.',
        canonicalPath: listCanonicalPath('/events', page),
        noindex: q !== '',
      },
      siteUrl(),
    )

    if (itemPaths.length === 0) return head

    return {
      ...head,
      scripts: [
        ldScript(
          itemListJsonLd(
            {
              name: 'Events',
              itemPaths,
              startPosition: (page - 1) * EVENTS_PAGE_SIZE + 1,
            },
            siteUrl(),
          ),
        ),
      ],
    }
  },
  component: EventsListPage,
})

function EventsListPage() {
  return <Events />
}
