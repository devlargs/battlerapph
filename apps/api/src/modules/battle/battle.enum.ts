import { registerEnumType } from '@nestjs/graphql';

export enum BattleType {
  ONE_VS_ONE = 'ONE_VS_ONE',
  TWO_VS_TWO = 'TWO_VS_TWO',
  THREE_VS_THREE = 'THREE_VS_THREE',
  FIVE_VS_FIVE = 'FIVE_VS_FIVE',
  ROYAL_RUMBLE = 'ROYAL_RUMBLE',
}

registerEnumType(BattleType, {
  name: 'BattleType',
  description: 'The type of battle',
});
