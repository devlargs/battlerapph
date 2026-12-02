import type { BattleType } from '@/types/database';

export const getBattleTypeColor = (type: BattleType) => {
  switch (type) {
    case 'ONE_VS_ONE':
      return 'blue';
    case 'TWO_VS_TWO':
      return 'green';
    case 'THREE_VS_THREE':
      return 'red';
    case 'FIVE_VS_FIVE':
      return 'purple';
    case 'ROYAL_RUMBLE':
      return 'orange';
    default:
      return 'gray';
  }
};

export const getBattleTypeLabel = (type: BattleType) => {
  switch (type) {
    case 'ONE_VS_ONE':
      return '1v1';
    case 'TWO_VS_TWO':
      return '2v2';
    case 'THREE_VS_THREE':
      return '3v3';
    case 'FIVE_VS_FIVE':
      return '5v5';
    case 'ROYAL_RUMBLE':
      return 'Royal Rumble';
  }
};
