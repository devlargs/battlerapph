import type { BattleType } from '@battlerapph/utils';

export const getBattleTypeColor = (type: BattleType) => {
  switch (type) {
    case 'ONE_VS_ONE':
      return 'blue';
    case 'ONE_VS_ONE_VS_ONE':
      return 'cyan';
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
