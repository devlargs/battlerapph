import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class CreateBattleInput {
  @Field(() => String)
  name: string;

  @Field(() => String, { nullable: true })
  createdBy: string;
}

@InputType()
export class UpdateBattleInput {
  @Field({ nullable: true })
  name: string;

  @Field(() => String, { nullable: true })
  updatedBy: string;
}
