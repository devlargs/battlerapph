export const BATTLE_TYPES = [
  'ONE_VS_ONE',
  'ONE_VS_ONE_VS_ONE',
  'TWO_VS_TWO',
  'THREE_VS_THREE',
  'FIVE_VS_FIVE',
  'ROYAL_RUMBLE',
] as const;

export type BattleType = (typeof BATTLE_TYPES)[number];

const SHORT_LABELS: Record<BattleType, string> = {
  ONE_VS_ONE: '1v1',
  ONE_VS_ONE_VS_ONE: '1v1v1',
  TWO_VS_TWO: '2v2',
  THREE_VS_THREE: '3v3',
  FIVE_VS_FIVE: '5v5',
  ROYAL_RUMBLE: 'Royal Rumble',
};

const LONG_LABELS: Record<BattleType, string> = {
  ONE_VS_ONE: '1 on 1',
  ONE_VS_ONE_VS_ONE: '1 on 1 on 1 (3-way)',
  TWO_VS_TWO: '2 on 2',
  THREE_VS_THREE: '3 on 3',
  FIVE_VS_FIVE: '5 on 5',
  ROYAL_RUMBLE: 'Royal Rumble',
};

export function isBattleType(value: unknown): value is BattleType {
  return typeof value === 'string' && (BATTLE_TYPES as readonly string[]).includes(value);
}

function legacyShortLabel(type: string): string {
  const normalized = type.toLowerCase().replace(/_/g, '');
  if (normalized.includes('onevsonevsone') || normalized === '1v1v1') return '1v1v1';
  if (normalized.includes('onevsone') || normalized === '1v1') return '1v1';
  if (normalized.includes('twovstwo') || normalized.includes('2v2') || normalized.includes('2on2')) {
    return '2v2';
  }
  if (normalized.includes('threevsthree') || normalized.includes('3v3')) return '3v3';
  if (normalized.includes('fivevsfive') || normalized.includes('5v5')) return '5v5';
  if (normalized.includes('rumble')) return 'Royal Rumble';
  return type.replace(/_/g, ' ');
}

export function battleTypeLabel(type?: string | null): string {
  if (!type) return SHORT_LABELS.ONE_VS_ONE;
  return isBattleType(type) ? SHORT_LABELS[type] : legacyShortLabel(type);
}

export function battleTypeLongLabel(type: BattleType): string {
  return LONG_LABELS[type];
}
