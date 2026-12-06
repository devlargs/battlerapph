import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import {
  BATTLES_SEARCH_DEFAULTS,
  validateBattlesSearch,
} from '#/lib/list-search-params'
import Battles from '#/components/Battles'
import { isSupabaseConfigured } from '#/config/supabase'
import { siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'
import {
  listCanonicalPath,
  listPageTitle,
  shouldNoindexList,
  shouldSsrList,
} from '#/lib/seo/list-search'
import { itemListJsonLd } from '#/lib/seo/list-json-ld'
import { ldScript } from '#/lib/seo/json-ld'
import {
  BATTLES_PAGE_SIZE,
  battlesSearchQueryOptions,
} from '#/services/query-options/search'
import { prefetchForSsr } from '#/services/query-options/ssr'

export const Route = createFileRoute('/_app/battles/')({
  validateSearch: validateBattlesSearch,
  search: {
    middlewares: [stripSearchParams(BATTLES_SEARCH_DEFAULTS)],
  },
  loaderDeps: ({ search }) => ({
    q: search.q,
    page: search.page,
    sort: search.sort,
  }),
  loader: async ({ context, deps }) => {
    if (!isSupabaseConfigured()) return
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
          'Battles | Every Philippine Battle Rap Transcript',
          page,
        ),
        description:
          'Browse the full Battle Rap PH archive: every battle with searchable lyrics, timestamps, rhyme breakdowns and annotations.',
        canonicalPath: listCanonicalPath('/battles', page),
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
