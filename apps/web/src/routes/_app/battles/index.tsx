import { createFileRoute } from '@tanstack/react-router'
import Battles from '#/components/Battles'
import { getMeilisearchConfig } from '#/config/meilisearch'
import { siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'
import {
  listCanonicalPath,
  listPageTitle,
  shouldSsrList,
} from '#/lib/seo/list-search'
import type { BattlesSortOption } from '#/services/meilisearch/battles'
import { itemListJsonLd } from '#/lib/seo/list-json-ld'
import { ldScript } from '#/lib/seo/json-ld'
import {
  BATTLES_PAGE_SIZE,
  battlesSearchQueryOptions,
} from '#/services/query-options/search'
import { prefetchForSsr } from '#/services/query-options/ssr'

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
  loaderDeps: ({ search }) => ({
    q: search.q,
    page: search.page,
    sort: search.sort,
  }),
  loader: async ({ context, deps }) => {
    if (!getMeilisearchConfig().isConfigured) return
    if (!shouldSsrList(deps)) return

    const options = battlesSearchQueryOptions({
      query: deps.q,
      sortBy: deps.sort,
      page: deps.page,
    })

    await prefetchForSsr(context.queryClient, options)

    const result = context.queryClient.getQueryData(options.queryKey)

    return {
      itemPaths: (result?.hits ?? []).map(
        (hit) => `/battles/${hit.slug ?? hit._id}`,
      ),
    }
  },
  head: ({ match, loaderData }) => {
    const { q, page } = match.search
    const itemPaths = loaderData?.itemPaths ?? []

    const head = seoHead(
      {
        title: listPageTitle(
          'Battles — Every Philippine Battle Rap Transcript',
          page,
        ),
        description:
          'Browse the full Battle Rap PH archive: every battle with searchable lyrics, timestamps, rhyme breakdowns and annotations.',
        canonicalPath: listCanonicalPath('/battles', page),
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
              name: 'Battles',
              itemPaths,
              startPosition: (page - 1) * BATTLES_PAGE_SIZE + 1,
            },
            siteUrl(),
          ),
        ),
      ],
    }
  },
  component: BattlesPage,
})

function BattlesPage() {
  return <Battles />
}
