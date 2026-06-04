import { createFileRoute } from '@tanstack/react-router'
import Battles from '#/components/Battles'
import type { BattlesSortOption } from '#/services/meilisearch/battles'

export type BattlesSearch = {
  q: string
  page: number
  sort: BattlesSortOption
  league: string
  event: string
}

function validateBattlesSearch(search: Record<string, unknown>): BattlesSearch {
  const sort: BattlesSortOption =
    search.sort === 'recent' ? 'recent' : 'highest_viewed'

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
  // League/event filters commented out in UI for now — ignore URL values
  // const league =
  //   typeof search.league === 'string' && search.league !== 'all'
  //     ? search.league
  //     : ''
  // const event =
  //   typeof search.event === 'string' && search.event !== 'all'
  //     ? search.event
  //     : ''

  return { q, page, sort, league: '', event: '' }
}

export const Route = createFileRoute('/_app/battles/')({
  validateSearch: validateBattlesSearch,
  component: BattlesPage,
})

function BattlesPage() {
  return <Battles />
}
