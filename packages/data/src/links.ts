/** A league's page on the website, by slug, or by id when it has none. */
export function leaguePath(league: { _id: string; slug?: string | null }): string {
  return `/leagues/${encodeURIComponent(league.slug || league._id)}`
}

/**
 * The events list filtered by a league: the mobile app's league link (it has
 * no league screen) and the league page's "All events" link.
 */
export function leagueEventsHref(leagueId: string): string {
  return `/events?league=${encodeURIComponent(leagueId)}`
}
