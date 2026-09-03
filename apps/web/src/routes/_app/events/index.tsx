import { createFileRoute } from '@tanstack/react-router'
import Events from '#/components/Events'
import { siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'
import type { EventsSortOption } from '#/services/meilisearch/events'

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
  head: () =>
    seoHead(
      {
        title: 'Events — Philippine Battle Rap Cards',
        description:
          'Every event in the Battle Rap PH archive, from Ahon to Isabuhay, with full line-ups and battle transcripts.',
        canonicalPath: '/events',
      },
      siteUrl(),
    ),
  component: EventsListPage,
})

function EventsListPage() {
  return <Events />
}
