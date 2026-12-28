type Addressable = { _id: string; slug?: string | null }

/** How a league is named in an address: its slug, or its id when it has none. */
export function leagueHandle(league: Addressable): string {
  return league.slug || league._id
}

/** The league an address names, by slug or by id. */
export function findLeague<T extends Addressable>(leagues: T[], handle: string): T | undefined {
  return leagues.find((league) => league.slug === handle || league._id === handle)
}

/** A league's page on the website. */
export function leaguePath(league: Addressable): string {
  return `/leagues/${encodeURIComponent(leagueHandle(league))}`
}

/**
 * The events list filtered by a league: the mobile app's league link (it has
 * no league screen) and the league page's "All events" link.
 */
export function leagueEventsHref(leagueId: string): string {
  return `/events?league=${encodeURIComponent(leagueId)}`
}
