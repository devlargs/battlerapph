/**
 * There is no league page yet: a league links to the events list filtered by
 * that league, the same target as the league link on the battle page.
 */
export function leagueEventsHref(leagueId: string): string {
  return `/events?league=${encodeURIComponent(leagueId)}`
}
