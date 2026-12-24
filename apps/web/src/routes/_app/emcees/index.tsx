import { createFileRoute, notFound, stripSearchParams } from '@tanstack/react-router'
import {
  EMCEES_SEARCH_DEFAULTS,
  validateEmceesSearch,
} from '#/lib/list-search-params'
import Emcees from '#/components/Emcees'
import { isSupabaseConfigured } from '#/config/supabase'
import { siteUrl } from '#/config/site'
import { emceeLetterLabel } from '#/lib/emcee-letters'
import { seoHead } from '#/lib/seo/head-tags'
import {
  emceesPath,
  isRepeatedEmceesOrder,
  lastListPage,
  shouldNoindexList,
  shouldSsrList,
} from '#/lib/seo/list-search'
import {
  emceeLettersQueryOptions,
  emceePath,
  EMCEES_PAGE_SIZE,
  emceesSearchQueryOptions,
} from '@battlerapph/data'
import { prefetchForSsr, requireForSsr } from '#/services/query-options/ssr'
import { listPageScripts } from '#/lib/seo/list-json-ld'
import { emceesSnippet } from '#/lib/seo/page-snippets'

export const Route = createFileRoute('/_app/emcees/')({
  validateSearch: validateEmceesSearch,
  search: {
    middlewares: [stripSearchParams(EMCEES_SEARCH_DEFAULTS)],
  },
  loaderDeps: ({ search }) => ({
    q: search.q,
    page: search.page,
    sort: search.sort,
    letter: search.letter,
  }),
  loader: async ({ context, deps }) => {
    if (!isSupabaseConfigured() || !shouldSsrList(deps)) return

    const options = emceesSearchQueryOptions({
      query: deps.q,
      sortBy: deps.sort,
      page: deps.page,
      letter: deps.letter,
    })

    await Promise.all([
      requireForSsr(context.queryClient, options),
      prefetchForSsr(context.queryClient, emceeLettersQueryOptions()),
    ])

    const result = context.queryClient.getQueryData(options.queryKey)
    if (deps.letter && result?.totalHits === 0) throw notFound()

    const hits = result?.hits ?? []
    return {
      totalHits: result?.totalHits,
      itemPaths: hits.map(emceePath),
      itemNames: hits.map((hit) => hit.alias),
    }
  },
  head: ({ match, loaderData }) => {
    const { q, page, sort, letter } = match.search
    const base = siteUrl()
    const totalHits = loaderData?.totalHits
    const lastPage = totalHits === undefined ? undefined : lastListPage(totalHits, EMCEES_PAGE_SIZE)

    return {
      ...seoHead(
        {
          ...emceesSnippet({ sort, page, letter, lastPage, totalHits }),
          canonicalPath: emceesPath({ sort, page, letter }),
          noindex: isRepeatedEmceesOrder({ sort, page }) || shouldNoindexList({ q, page, lastPage }),
        },
        base,
      ),
      scripts: listPageScripts(
        {
          name: letter ? emceeLetterLabel(letter) : 'Emcees',
          path: emceesPath({ sort: 'alias_asc', page: 1, letter }),
          parents: letter ? [{ name: 'Emcees', path: '/emcees' }] : undefined,
          itemPaths: loaderData?.itemPaths ?? [],
          itemNames: loaderData?.itemNames,
          startPosition: (page - 1) * EMCEES_PAGE_SIZE + 1,
        },
        base,
      ),
    }
  },
  component: EmceesPage,
})

function EmceesPage() {
  return <Emcees />
}
