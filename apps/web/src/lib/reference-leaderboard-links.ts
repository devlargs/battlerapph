import { leagueEventsHref } from '#/lib/league-links'
import type { ReferenceLeaderboardEntry } from '#/services/supabase/types/leaderboards'

export function leaderboardEntryHref(entry: ReferenceLeaderboardEntry): string | null {
  if (entry.emceeSlug || entry.emceeId) {
    return `/emcees/${entry.emceeSlug ?? entry.emceeId}`
  }

  if (entry.eventSlug || entry.eventId) {
    return `/events/${entry.eventSlug ?? entry.eventId}`
  }

  if (entry.leagueSlug || entry.leagueId) {
    // The events filter matches on id, so a league without one has no link.
    return entry.leagueId ? leagueEventsHref(entry.leagueId) : null
  }

  if (entry.battleSlug || entry.battleId) {
    const battle = entry.battleSlug ?? entry.battleId
    if (entry.lineTimestamp != null && !Number.isNaN(entry.lineTimestamp)) {
      return `/battles/${battle}/watch?t=${Math.floor(entry.lineTimestamp)}`
    }

    return `/battles/${battle}`
  }

  return null
}
