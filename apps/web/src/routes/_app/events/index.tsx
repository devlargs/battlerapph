import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import {
  EVENTS_SEARCH_DEFAULTS,
  validateEventsSearch,
} from '#/lib/list-search-params'
import Events from '#/components/Events'
import { isSupabaseConfigured } from '#/config/supabase'
import { siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'
import {
  listCanonicalPath,
  listPageTitle,
  shouldNoindexList,
  shouldSsrList,
} from '#/lib/seo/list-search'
import {
  EVENTS_PAGE_SIZE,
  eventFilterLeaguesQueryOptions,
  eventsSearchQueryOptions,
} from '#/services/query-options/search'
import { prefetchForSsr } from '#/services/query-options/ssr'
import { itemListJsonLd } from '#/lib/seo/list-json-ld'
import { ldScript } from '#/lib/seo/json-ld'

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
  }),
  loader: async ({ context, deps }) => {
    if (!isSupabaseConfigured()) return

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
        noindex: shouldNoindexList({ q, page }),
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
