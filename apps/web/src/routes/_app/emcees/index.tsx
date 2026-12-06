import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import {
  EMCEES_SEARCH_DEFAULTS,
  validateEmceesSearch,
} from '#/lib/list-search-params'
import Emcees from '#/components/Emcees'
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
  EMCEES_PAGE_SIZE,
  emceesSearchQueryOptions,
} from '#/services/query-options/search'
import { prefetchForSsr } from '#/services/query-options/ssr'
import { itemListJsonLd } from '#/lib/seo/list-json-ld'
import { ldScript } from '#/lib/seo/json-ld'

export const Route = createFileRoute('/_app/emcees/')({
  validateSearch: validateEmceesSearch,
  search: {
    middlewares: [stripSearchParams(EMCEES_SEARCH_DEFAULTS)],
  },
  loaderDeps: ({ search }) => ({
    q: search.q,
    page: search.page,
    sort: search.sort,
  }),
  loader: async ({ context, deps }) => {
    if (!isSupabaseConfigured() || !shouldSsrList(deps)) return

    const options = emceesSearchQueryOptions({
      query: deps.q,
      sortBy: deps.sort,
      page: deps.page,
    })

    await prefetchForSsr(context.queryClient, options)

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
