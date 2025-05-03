import { BattleType } from '@/graphql/generated/types';

export const getBattleTypeColor = (type: BattleType) => {
  switch (type) {
    case BattleType.OneVsOne:
      return 'blue';
    case BattleType.TwoVsTwo:
      return 'green';
    case BattleType.ThreeVsThree:
      return 'red';
    case BattleType.FiveVsFive:
      return 'purple';
    case BattleType.RoyalRumble:
      return 'orange';
    default:
      return 'gray';
  }
};

export const getBattleTypeLabel = (type: BattleType) => {
  switch (type) {
    case BattleType.OneVsOne:
      return '1v1';
    case BattleType.TwoVsTwo:
      return '2v2';
    case BattleType.ThreeVsThree:
      return '3v3';
    case BattleType.FiveVsFive:
      return '5v5';
    case BattleType.RoyalRumble:
      return 'Royal Rumble';
  }
};
