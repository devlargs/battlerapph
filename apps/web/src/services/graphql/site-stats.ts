import { fetchGraphQL } from '#/utils/fetchGraphQL'

/**
 * Collection counts straight off the API. These are the only numbers the
 * homepage stat band is allowed to show — nothing here is estimated or
 * hand-written.
 */

export const SITE_STATS_QUERY = `
query siteStats($collections: [String!]!) {
  devStats(collections: $collections) {
    battles { collectionCount }
    emcees { collectionCount }
    events { collectionCount }
    leagues { collectionCount }
    locations { collectionCount }
  }
}
`

const COLLECTIONS = ['battles', 'emcees', 'events', 'leagues', 'locations']

export type SiteStats = {
  battles: number
  emcees: number
  events: number
  leagues: number
  locations: number
}

type DevStatsResponse = {
  devStats: Record<string, { collectionCount: number } | null> | null
}

export async function fetchSiteStats(): Promise<SiteStats> {
  const data = await fetchGraphQL<DevStatsResponse, { collections: string[] }>(
    SITE_STATS_QUERY,
    { collections: COLLECTIONS },
  )

  const stats = data.devStats ?? {}
  const count = (key: string) => stats[key]?.collectionCount ?? 0

  return {
    battles: count('battles'),
    emcees: count('emcees'),
    events: count('events'),
    leagues: count('leagues'),
    locations: count('locations'),
  }
}
