import { appLinkWebUrl } from '@battlerapph/utils';
import type { LineHit, ReferenceLeaderboardEntry } from '@battlerapph/data';
import { leagueEventsHref } from '@battlerapph/data';

export function shareUrl(path: string): string {
  return appLinkWebUrl(path);
}

export function battleHref(handle: string): string {
  return `/battles/${handle}`;
}

export function watchHref(handle: string, seconds?: number | null): string {
  const base = `/battles/${handle}/watch`;
  if (seconds == null || Number.isNaN(seconds)) return base;
  return `${base}?t=${Math.max(0, Math.floor(seconds))}`;
}

export function verseHref(hit: LineHit): string {
  return watchHref(hit.battleSlug ?? hit.battleId, hit.timestamp);
}

export function leaderboardEntryHref(entry: ReferenceLeaderboardEntry): string | null {
  if (entry.emceeSlug || entry.emceeId) return `/emcees/${entry.emceeSlug ?? entry.emceeId}`;
  if (entry.eventSlug || entry.eventId) return `/events/${entry.eventSlug ?? entry.eventId}`;
  if (entry.leagueSlug || entry.leagueId) {
    return entry.leagueId ? leagueEventsHref(entry.leagueId) : null;
  }
  if (entry.battleSlug || entry.battleId) {
    const battle = (entry.battleSlug ?? entry.battleId) as string;
    if (entry.lineTimestamp != null && !Number.isNaN(entry.lineTimestamp)) {
      return watchHref(battle, entry.lineTimestamp);
    }
    return battleHref(battle);
  }
  return null;
}

export type MapsPlatform = 'ios' | 'android';

export function mapsUrl(
  platform: MapsPlatform,
  place: { name: string; address?: string | null; province?: string | null }
): string {
  const query = encodeURIComponent(
    [place.name, place.address, place.province].filter(Boolean).join(', ')
  );
  if (platform === 'ios') return `https://maps.apple.com/?q=${query}`;
  return `geo:0,0?q=${query}`;
}
