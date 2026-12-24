import { createFileRoute, notFound, stripSearchParams } from '@tanstack/react-router'
import type { QueryClient } from '@tanstack/react-query'
import {
  BATTLES_SEARCH_DEFAULTS,
  validateBattlesSearch,
} from '#/lib/list-search-params'
import Battles from '#/components/Battles'
import BattleYear from '#/components/BattleYear'
import { isSupabaseConfigured } from '#/config/supabase'
import { siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'
import {
  battlesPath,
  battleYearPath,
  lastListPage,
  shouldNoindexList,
  shouldSsrList,
} from '#/lib/seo/list-search'
import { listPageScripts } from '#/lib/seo/list-json-ld'
import { battlesSnippet, battleYearSnippet } from '#/lib/seo/page-snippets'
import {
  BATTLES_PAGE_SIZE,
  battlesSearchQueryOptions,
  battleYearsQueryOptions,
  yearBattlesQueryOptions,
} from '@battlerapph/data'
import { prefetchForSsr, requireForSsr } from '#/services/query-options/ssr'

function itemPathsOf(battles: { _id: string; slug?: string | null }[]) {
  return battles.map((battle) => `/battles/${battle.slug ?? battle._id}`)
}

async function loadYear(queryClient: QueryClient, year: number) {
  const [battles] = await Promise.all([
    queryClient.ensureQueryData(yearBattlesQueryOptions(year)),
    prefetchForSsr(queryClient, battleYearsQueryOptions()),
  ])
  if (battles.length === 0) throw notFound()

  return {
    itemPaths: itemPathsOf(battles),
    totalHits: battles.length,
    yearSeo: battleYearSnippet(year, battles),
  }
}

export const Route = createFileRoute('/_app/battles/')({
  validateSearch: validateBattlesSearch,
  search: {
    middlewares: [stripSearchParams(BATTLES_SEARCH_DEFAULTS)],
  },
  loaderDeps: ({ search }) => ({
    q: search.q,
    page: search.page,
    sort: search.sort,
    year: search.year,
  }),
  loader: async ({ context, deps }) => {
    if (!isSupabaseConfigured()) return
    if (deps.year) return loadYear(context.queryClient, deps.year)
    if (!shouldSsrList(deps)) return

    const options = battlesSearchQueryOptions({
      query: deps.q,
      sortBy: deps.sort,
      page: deps.page,
    })

    await Promise.all([
      requireForSsr(context.queryClient, options),
      prefetchForSsr(context.queryClient, battleYearsQueryOptions()),
    ])

    const result = context.queryClient.getQueryData(options.queryKey)

    return {
      itemPaths: itemPathsOf(result?.hits ?? []),
      totalHits: result?.totalHits,
      yearSeo: undefined,
    }
  },
  head: ({ match, loaderData }) => {
    const { q, page, sort, year } = match.search
    const base = siteUrl()
    const itemPaths = loaderData?.itemPaths ?? []

    if (year) {
      const canonicalPath = battleYearPath(year)
      return {
        ...seoHead({ ...(loaderData?.yearSeo ?? battleYearSnippet(year, [])), canonicalPath }, base),
        scripts: listPageScripts(
          {
            name: `${year} battles`,
            path: canonicalPath,
            itemPaths,
            parents: [{ name: 'Battles', path: '/battles' }],
          },
          base,
        ),
      }
    }

    const totalHits = loaderData?.totalHits
    const lastPage = totalHits === undefined ? undefined : lastListPage(totalHits, BATTLES_PAGE_SIZE)
    const isLaterLatestPage = sort === 'recent' && page > 1

    return {
      ...seoHead(
        {
          ...battlesSnippet({ sort, page, lastPage, totalHits }),
          canonicalPath: battlesPath({ sort, page }),
          noindex: isLaterLatestPage || shouldNoindexList({ q, page, lastPage }),
        },
        base,
      ),
      scripts: listPageScripts(
        {
          name: 'Battles',
          path: '/battles',
          itemPaths,
          startPosition: (page - 1) * BATTLES_PAGE_SIZE + 1,
        },
        base,
      ),
    }
  },
  component: BattlesPage,
})

function BattlesPage() {
  const { year } = Route.useSearch()
  return year ? <BattleYear year={year} /> : <Battles />
}
