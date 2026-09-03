import { createFileRoute } from '@tanstack/react-router'
import Battles from '#/components/Battles'
import { siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'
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
  // const league =
  // const event =

  return { q, page, sort, league: '', event: '' }
}

export const Route = createFileRoute('/_app/battles/')({
  validateSearch: validateBattlesSearch,
  head: () =>
    seoHead(
      {
        title: 'Battles — Every Philippine Battle Rap Transcript',
        description:
          'Browse the full Battle Rap PH archive: every battle with searchable lyrics, timestamps, rhyme breakdowns and annotations.',
        canonicalPath: '/battles',
      },
      siteUrl(),
    ),
  component: BattlesPage,
})

function BattlesPage() {
  return <Battles />
}
