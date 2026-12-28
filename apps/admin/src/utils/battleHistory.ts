import { battleTypeLabel, formatShortDate } from '@battlerapph/utils';
import type { EmceeHistoryBattle } from '@/api/emcees';

function resultOf(battle: EmceeHistoryBattle, emceeId: string): string {
  const winners = battle.winners ?? [];
  if (winners.length > 0) {
    return winners.some((winner) => winner._id === emceeId) ? 'Won' : 'Lost';
  }
  return battle.promo ? 'Draw' : 'No result';
}

export function battleHistorySummary(battles: EmceeHistoryBattle[], emceeId: string): string {
  return battles
    .map((battle) => {
      const date = battle.event?.date ? formatShortDate(battle.event.date) : 'No date';
      return [
        date === '-' ? 'No date' : date,
        battle.name,
        resultOf(battle, emceeId),
        battleTypeLabel(battle.type || 'ONE_VS_ONE'),
        battle.event?.name,
        battle.event?.league?.name,
      ]
        .filter(Boolean)
        .join(' · ');
    })
    .join('\n');
}
