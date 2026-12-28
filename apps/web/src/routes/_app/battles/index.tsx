import { createFileRoute, notFound, redirect, stripSearchParams } from '@tanstack/react-router'
import type { QueryClient } from '@tanstack/react-query'
import {
  BATTLES_SEARCH_DEFAULTS,
  validateBattlesSearch,
} from '#/lib/list-search-params'
import Battles from '#/components/Battles'
import BattleYear from '#/components/BattleYear'
import { isSupabaseConfigured } from '#/config/supabase'
import { siteUrl } from '#/config/site'
import { pageHead } from '#/lib/seo/head-tags'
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
  eventFilterLeaguesQueryOptions,
  yearBattlesQueryOptions,
  type BattlesSortOption,
  type YearBattle,
} from '@battlerapph/data'
import { matchLeagueFilter } from '#/services/query-options/league-filter'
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

  return yearSeo(year, battles)
}

function yearSeo(year: number, battles: YearBattle[]) {
  const canonicalPath = battleYearPath(year)
  return {
    seo: { ...battleYearSnippet(year, battles), canonicalPath },
    scripts: listPageScripts(
      {
        name: `${year} battles`,
        path: canonicalPath,
        itemPaths: itemPathsOf(battles),
        parents: [{ name: 'Battles', path: '/battles' }],
      },
      siteUrl(),
    ),
  }
}

function listSeo(
  { q, page, sort, league }: { q: string; page: number; sort: BattlesSortOption; league: string },
  result?: { hits: { _id: string; slug?: string | null }[]; totalHits: number },
) {
  const totalHits = result?.totalHits
  const lastPage = totalHits === undefined ? undefined : lastListPage(totalHits, BATTLES_PAGE_SIZE)
  const isLaterLatestPage = sort === 'recent' && page > 1

  return {
    seo: {
      ...battlesSnippet({ sort, page, lastPage, totalHits }),
      canonicalPath: battlesPath({ sort, page, league }),
      noindex: league !== '' || isLaterLatestPage || shouldNoindexList({ q, page, lastPage }),
    },
    scripts: listPageScripts(
      {
        name: 'Battles',
        path: '/battles',
        itemPaths: itemPathsOf(result?.hits ?? []),
        startPosition: (page - 1) * BATTLES_PAGE_SIZE + 1,
      },
      siteUrl(),
    ),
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
    league: search.league,
    year: search.year,
  }),
  loader: async ({ context, deps }) => {
    if (!isSupabaseConfigured()) {
      return { ...(deps.year ? yearSeo(deps.year, []) : listSeo(deps)), leagueId: undefined }
    }
    if (deps.year) return { ...(await loadYear(context.queryClient, deps.year)), leagueId: undefined }

    const { leagueId, currentHandle } = await matchLeagueFilter(context.queryClient, deps.league)
    if (currentHandle !== deps.league) {
      throw redirect({ to: '/battles', search: { ...BATTLES_SEARCH_DEFAULTS, ...deps, league: currentHandle }, statusCode: 301 })
    }
    if (!shouldSsrList(deps)) return { ...listSeo(deps), leagueId }

    const options = battlesSearchQueryOptions({
      query: deps.q,
      sortBy: deps.sort,
      page: deps.page,
      leagueId,
    })

    await Promise.all([
      prefetchForSsr(context.queryClient, eventFilterLeaguesQueryOptions()),
      requireForSsr(context.queryClient, options),
      prefetchForSsr(context.queryClient, battleYearsQueryOptions()),
    ])

    return { ...listSeo(deps, context.queryClient.getQueryData(options.queryKey)), leagueId }
  },
  head: ({ loaderData }) => pageHead(loaderData),
  component: BattlesPage,
})

function BattlesPage() {
  const { year } = Route.useSearch()
  return year ? <BattleYear year={year} /> : <Battles />
}
