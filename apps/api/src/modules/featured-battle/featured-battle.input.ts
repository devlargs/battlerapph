import { Field, InputType } from '@nestjs/graphql';
import { Matches } from 'class-validator';

@InputType()
export class SetFeaturedBattleInput {
  @Field(() => String)
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: 'monthYear must be YYYY-MM (e.g. 2026-06)',
  })
  monthYear: string;

  @Field(() => String)
  @Matches(/^btl_/, { message: 'Battle ID must start with "btl_"' })
  battleId: string;
}
