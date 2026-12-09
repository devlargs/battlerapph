import type { OmnisearchResults } from '@battlerapph/data';

export const SEARCH_LIMITS = { emcees: 4, battles: 4, events: 3, verses: 8 } as const;

export function searchTerm(text: string): string {
  return text.trim();
}

export function limitResults(results: OmnisearchResults | undefined): OmnisearchResults {
  return {
    emcees: (results?.emcees ?? []).slice(0, SEARCH_LIMITS.emcees),
    battles: (results?.battles ?? []).slice(0, SEARCH_LIMITS.battles),
    events: (results?.events ?? []).slice(0, SEARCH_LIMITS.events),
    verses: (results?.verses ?? []).slice(0, SEARCH_LIMITS.verses),
  };
}

export function hasAnyResult(results: OmnisearchResults): boolean {
  return Object.values(results).some((group) => group.length > 0);
}
