import { bracketHalf, bracketHalfLabel, roundName } from '@battlerapph/utils';
import type { BattleType } from '@/types/database';

export {
  battleResultSide,
  bracketColumns,
  bracketHalf,
  bracketHalfLabel,
  champion,
  disagreesWithBattle,
  indexMatches,
  isLocked,
  matchSides,
  nextMatch,
  roundCount,
  roundName,
  sameEmcees,
  sideEmcees,
  type BracketEntrant,
  type BracketMatch,
  type BracketSide as Side,
} from '@battlerapph/utils';

export const TOURNAMENT_TYPES = ['ONE_VS_ONE', 'TWO_VS_TWO'] as const;
export const TOURNAMENT_SIZES = [4, 8, 16, 32] as const;

export const teamSize = (type: BattleType) => (type === 'TWO_VS_TWO' ? 2 : 1);

export function matchTitle(round: number, position: number, size: number) {
  const half = bracketHalf(round, position, size);
  if (half === 'final') return roundName(round, size);
  return `${bracketHalfLabel(half)} · ${roundName(round, size)} · Match ${position}`;
}
