import type { EmceeBattle } from '@battlerapph/data';

export const ALL_LEAGUES = 'All';

export type EmceeBattleSort = 'recent' | 'highest_viewed';

export function battleLeague(battle: EmceeBattle): string {
  return battle.event.league?.name ?? 'Unknown League';
}

export function emceeLeagues(battles: EmceeBattle[]): string[] {
  return Array.from(new Set(battles.map(battleLeague)));
}

export function filterAndSortEmceeBattles(
  battles: EmceeBattle[],
  league: string,
  sort: EmceeBattleSort
): EmceeBattle[] {
  const filtered = battles.filter((b) => league === ALL_LEAGUES || battleLeague(b) === league);
  return [...filtered].sort((a, b) => {
    if (sort === 'highest_viewed') return (b.youtubeViews ?? 0) - (a.youtubeViews ?? 0);
    return new Date(b.event.date).getTime() - new Date(a.event.date).getTime();
  });
}

export function emceeCareerStats(battles: EmceeBattle[]) {
  const totalViews = battles.reduce((sum, battle) => sum + (battle.youtubeViews ?? 0), 0);
  return {
    battles: battles.length,
    totalViews,
    averageViews: battles.length ? Math.round(totalViews / battles.length) : 0,
  };
}

export function opponentOf(battle: EmceeBattle, emceeId: string) {
  return battle.emcees.find((entry) => entry._id !== emceeId) ?? null;
}
