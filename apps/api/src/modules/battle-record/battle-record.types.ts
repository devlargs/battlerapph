import { Field, Float, ObjectType } from '@nestjs/graphql';
import { BattleType } from '../battle/battle.enum';

@ObjectType()
export class BattleStats {
  @Field(() => Number)
  wins: number;

  @Field(() => Number)
  losses: number;

  @Field(() => Number)
  total: number;

  @Field(() => Float)
  winRate: number;
}

@ObjectType()
export class LeagueTypeStats {
  @Field(() => BattleStats)
  [BattleType.ONE_VS_ONE]: BattleStats;

  @Field(() => BattleStats)
  [BattleType.TWO_VS_TWO]: BattleStats;

  @Field(() => BattleStats)
  [BattleType.THREE_VS_THREE]: BattleStats;

  @Field(() => BattleStats)
  [BattleType.FIVE_VS_FIVE]: BattleStats;

  @Field(() => BattleStats)
  [BattleType.ROYAL_RUMBLE]: BattleStats;
}

@ObjectType()
export class LeagueStats {
  @Field(() => String)
  leagueId: string;

  @Field(() => String)
  leagueName: string;

  @Field(() => LeagueTypeStats)
  stats: LeagueTypeStats;
}

@ObjectType()
export class TypeStats {
  @Field(() => BattleStats)
  [BattleType.ONE_VS_ONE]: BattleStats;

  @Field(() => BattleStats)
  [BattleType.TWO_VS_TWO]: BattleStats;

  @Field(() => BattleStats)
  [BattleType.THREE_VS_THREE]: BattleStats;

  @Field(() => BattleStats)
  [BattleType.FIVE_VS_FIVE]: BattleStats;

  @Field(() => BattleStats)
  [BattleType.ROYAL_RUMBLE]: BattleStats;
}

@ObjectType()
export class EmceeStats {
  @Field(() => BattleStats)
  overall: BattleStats;

  @Field(() => [LeagueStats])
  byLeague: LeagueStats[];

  @Field(() => TypeStats)
  byType: TypeStats;
}

@ObjectType()
export class EmceeLeagueStats {
  @Field(() => BattleStats)
  overall: BattleStats;

  @Field(() => TypeStats)
  byType: TypeStats;
}

@ObjectType()
export class EmceeTypeStats {
  @Field(() => BattleStats)
  overall: BattleStats;

  @Field(() => [LeagueStats])
  byLeague: LeagueStats[];
}
