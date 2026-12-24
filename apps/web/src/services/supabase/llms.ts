import {
  fetchSiteStats,
  queryBattles,
  queryEmcees,
  queryLeaguesForFilter,
  queryTournaments,
} from '@battlerapph/data'
import { LLMS_TOP_LIMIT, type LlmsArchive } from '#/lib/seo/llms'
import { cached } from '#/services/supabase/cached'
import {
  fetchSitemapEventYears,
  fetchSitemapLetters,
  fetchSitemapYears,
} from '#/services/supabase/sitemap'

type ArchiveLoaders = {
  [Part in keyof Required<LlmsArchive>]: () => Promise<Required<LlmsArchive>[Part]>
}

const loaders: ArchiveLoaders = {
  stats: () => cached('site-stats', fetchSiteStats),
  leagues: () => cached('leagues', queryLeaguesForFilter),
  tournaments: () => cached('tournaments', async () => (await queryTournaments()).hits),
  battles: () =>
    cached(
      'top-battles',
      async () => (await queryBattles({ sortBy: 'highest_viewed', limit: LLMS_TOP_LIMIT })).hits,
    ),
  emcees: () =>
    cached(
      'top-emcees',
      async () => (await queryEmcees({ sortBy: 'views_desc', limit: LLMS_TOP_LIMIT })).hits,
    ),
  battleYears: fetchSitemapYears,
  eventYears: fetchSitemapEventYears,
  letters: fetchSitemapLetters,
}

export async function fetchLlmsArchive(): Promise<{ archive: LlmsArchive; complete: boolean }> {
  const parts = await Promise.all(
    Object.entries(loaders).map(async ([part, load]) => {
      try {
        return [part, await load()] as const
      } catch {
        return null
      }
    }),
  )
  const loaded = parts.filter((part) => part !== null)
  return { archive: Object.fromEntries(loaded), complete: loaded.length === parts.length }
}
