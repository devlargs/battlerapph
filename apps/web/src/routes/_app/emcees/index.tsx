import { createFileRoute } from '@tanstack/react-router'
import Emcees from '#/components/Emcees'
import { getMeilisearchConfig } from '#/config/meilisearch'
import { siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'
import {
  listCanonicalPath,
  listPageTitle,
  shouldSsrList,
} from '#/lib/seo/list-search'
import type { EmceesSortOption } from '#/services/meilisearch/emcees'
import {
  EMCEES_PAGE_SIZE,
  emceesSearchQueryOptions,
} from '#/services/query-options/search'
import { prefetchForSsr } from '#/services/query-options/ssr'
import { emceeImageMapQueryOptions } from '#/services/query-options/site'
import { itemListJsonLd } from '#/lib/seo/list-json-ld'
import { ldScript } from '#/lib/seo/json-ld'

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
  loaderDeps: ({ search }) => ({
    q: search.q,
    page: search.page,
    sort: search.sort,
  }),
  loader: async ({ context, deps }) => {
    const images = prefetchForSsr(
      context.queryClient,
      emceeImageMapQueryOptions(),
    )

    if (!getMeilisearchConfig().isConfigured || !shouldSsrList(deps)) {
      await images
      return
    }

    const options = emceesSearchQueryOptions({
      query: deps.q,
      sortBy: deps.sort,
      page: deps.page,
    })

    await Promise.all([images, prefetchForSsr(context.queryClient, options)])

    const result = context.queryClient.getQueryData(options.queryKey)

    return {
      itemPaths: (result?.hits ?? []).map(
        (hit) => `/emcees/${hit.slug ?? hit._id}`,
      ),
    }
  },
  head: ({ match, loaderData }) => {
    const { q, page } = match.search
    const itemPaths = loaderData?.itemPaths ?? []

    const head = seoHead(
      {
        title: listPageTitle('Emcees | Philippine Battle Rap Roster', page),
        description:
          'Every emcee in the Battle Rap PH archive, with records, accolades and links to their full battle transcripts.',
        canonicalPath: listCanonicalPath('/emcees', page),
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
              name: 'Emcees',
              itemPaths,
              startPosition: (page - 1) * EMCEES_PAGE_SIZE + 1,
            },
            siteUrl(),
          ),
        ),
      ],
    }
  },
  component: EmceesPage,
})

function EmceesPage() {
  return <Emcees />
}
