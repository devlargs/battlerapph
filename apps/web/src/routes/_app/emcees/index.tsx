import { createFileRoute } from '@tanstack/react-router'
import Emcees from '#/components/Emcees'
import type { EmceesSortOption } from '#/services/meilisearch/emcees'

export type EmceesSearch = {
  q: string
  page: number
  sort: EmceesSortOption
}

function validateEmceesSearch(search: Record<string, unknown>): EmceesSearch {
  const sort: EmceesSortOption =
    search.sort === 'alias_desc' ? 'alias_desc' : 'alias_asc'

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

  return { q, page, sort }
}

export const Route = createFileRoute('/_app/emcees/')({
  validateSearch: validateEmceesSearch,
  component: EmceesPage,
})

function EmceesPage() {
  return <Emcees />
}
