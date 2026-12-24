import type { BattleType } from '@battlerapph/utils';

const TWO_SIDED: ReadonlySet<BattleType> = new Set([
  'ONE_VS_ONE',
  'TWO_VS_TWO',
  'THREE_VS_THREE',
  'FIVE_VS_FIVE',
]);

export function battleLineup(type: BattleType, aliases: string[]): string {
  if (aliases.length === 0) return '';
  if (!TWO_SIDED.has(type) || aliases.length % 2 !== 0) return aliases.join(', ');
  const half = aliases.length / 2;
  return `${aliases.slice(0, half).join(' & ')} vs ${aliases.slice(half).join(' & ')}`;
}
