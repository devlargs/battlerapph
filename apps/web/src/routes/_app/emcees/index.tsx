import { createFileRoute } from '@tanstack/react-router'
import Emcees from '#/components/Emcees'
import { siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'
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
  head: () =>
    seoHead(
      {
        title: 'Emcees — Philippine Battle Rap Roster',
        description:
          'Every emcee in the Battle Rap PH archive, with records, accolades and links to their full battle transcripts.',
        canonicalPath: '/emcees',
      },
      siteUrl(),
    ),
  component: EmceesPage,
})

function EmceesPage() {
  return <Emcees />
}
