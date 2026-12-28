import { createFileRoute, notFound, redirect, stripSearchParams } from '@tanstack/react-router'
import {
  EMCEES_SEARCH_DEFAULTS,
  emceesOrder,
  validateEmceesSearch,
} from '#/lib/list-search-params'
import Emcees from '#/components/Emcees'
import { isSupabaseConfigured } from '#/config/supabase'
import { siteUrl } from '#/config/site'
import { emceeLetterLabel } from '#/lib/emcee-letters'
import { pageHead } from '#/lib/seo/head-tags'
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
  eventFilterLeaguesQueryOptions,
  type EmceeHit,
  type EmceesSortOption,
} from '@battlerapph/data'
import { matchLeagueFilter } from '#/services/query-options/league-filter'
import { prefetchForSsr, requireForSsr } from '#/services/query-options/ssr'
import { listPageScripts } from '#/lib/seo/list-json-ld'
import { emceesSnippet } from '#/lib/seo/page-snippets'

type EmceesDeps = { q: string; page: number; sort: EmceesSortOption; letter: string; league: string }

function listSeo(
  { q, page, sort, letter, league }: EmceesDeps,
  result?: { hits: EmceeHit[]; totalHits: number },
) {
  const hits = result?.hits ?? []
  const totalHits = result?.totalHits
  const lastPage = totalHits === undefined ? undefined : lastListPage(totalHits, EMCEES_PAGE_SIZE)

  return {
    seo: {
      ...emceesSnippet({ sort, page, letter, lastPage, totalHits }),
      canonicalPath: emceesPath({ sort, page, letter, league }),
      noindex: league !== '' || isRepeatedEmceesOrder(sort) || shouldNoindexList({ q, page, lastPage }),
    },
    scripts: listPageScripts(
      {
        name: letter ? emceeLetterLabel(letter) : 'Emcees',
        path: emceesPath({ ...EMCEES_SEARCH_DEFAULTS, letter }),
        parents: letter ? [{ name: 'Emcees', path: '/emcees' }] : undefined,
        itemPaths: hits.map(emceePath),
        itemNames: hits.map((hit) => hit.alias),
        startPosition: (page - 1) * EMCEES_PAGE_SIZE + 1,
      },
      siteUrl(),
    ),
  }
}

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
    league: search.league,
  }),
  loader: async ({ context, deps }) => {
    if (!isSupabaseConfigured()) return { ...listSeo(deps), leagueId: undefined }

    const { leagueId, currentHandle } = await matchLeagueFilter(context.queryClient, deps.league)
    if (currentHandle !== deps.league) {
      throw redirect({ to: '/emcees', search: { ...deps, league: currentHandle }, statusCode: 301 })
    }
    if (!shouldSsrList(deps)) return { ...listSeo(deps), leagueId }

    const options = emceesSearchQueryOptions({
      query: deps.q,
      sortBy: emceesOrder(deps),
      page: deps.page,
      letter: deps.letter,
      leagueId,
    })

    await Promise.all([
      prefetchForSsr(context.queryClient, eventFilterLeaguesQueryOptions()),
      requireForSsr(context.queryClient, options),
      prefetchForSsr(context.queryClient, emceeLettersQueryOptions()),
    ])

    const result = context.queryClient.getQueryData(options.queryKey)
    if (deps.letter && result?.totalHits === 0) throw notFound()

    return { ...listSeo(deps, result), leagueId }
  },
  head: ({ loaderData }) => pageHead(loaderData),
  component: EmceesPage,
})

function EmceesPage() {
  return <Emcees />
}
