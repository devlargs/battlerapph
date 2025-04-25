import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class CreateBattleInput {
  @Field(() => String)
  name: string;
}

@InputType()
export class UpdateBattleInput {
  @Field({ nullable: true })
  name: string;
}
