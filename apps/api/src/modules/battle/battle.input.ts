import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class CreateBattleInput {
  @Field(() => String)
  name: string;

  @Field(() => String, { nullable: true })
  createdBy: string;

  @Field(() => String, { nullable: true })
  image: string;

  @Field(() => String, { nullable: true })
  image_blur_hash: string;
}

@InputType()
export class UpdateBattleInput {
  @Field({ nullable: true })
  name: string;

  @Field(() => String, { nullable: true })
  updatedBy: string;

  @Field(() => String, { nullable: true })
  image: string;

  @Field(() => String, { nullable: true })
  image_blur_hash: string;
}
