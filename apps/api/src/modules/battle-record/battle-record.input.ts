import { Field, InputType } from '@nestjs/graphql';
import { BattleType } from '../battle/battle.enum';

@InputType()
export class CreateBattleRecordInput {
  @Field(() => String)
  participantId: string;

  @Field(() => String)
  battleId: string;

  @Field(() => String)
  leagueId: string;

  @Field(() => BattleType)
  battleType: BattleType;

  @Field(() => Boolean)
  isWinner: boolean;

  @Field(() => Boolean)
  isPromo: boolean;
}

@InputType()
export class UpdateBattleRecordInput {
  @Field(() => String, { nullable: true })
  participantId: string;

  @Field(() => String, { nullable: true })
  battleId: string;

  @Field(() => String, { nullable: true })
  leagueId: string;

  @Field(() => BattleType, { nullable: true })
  battleType: BattleType;

  @Field(() => Boolean, { nullable: true })
  isWinner: boolean;

  @Field(() => Boolean, { nullable: true })
  isPromo: boolean;
}
