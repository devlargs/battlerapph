import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class CreateCreatorInput {
  @Field(() => String, { nullable: true })
  image: string;

  @Field(() => String, { nullable: true })
  imageBlurHash: string;

  @Field(() => String)
  firstName: string;

  @Field(() => String)
  lastName: string;

  @Field(() => String, { nullable: true })
  description: string;

  @Field(() => [String])
  title: string[];

  @Field(() => String, { nullable: true })
  createdBy: string;
}

@InputType()
export class UpdateCreatorInput {
  @Field(() => String, { nullable: true })
  image: string;

  @Field(() => String, { nullable: true })
  imageBlurHash: string;

  @Field(() => String, { nullable: true })
  firstName: string;

  @Field(() => String, { nullable: true })
  lastName: string;

  @Field(() => String, { nullable: true })
  description: string;

  @Field(() => [String], { nullable: true })
  title: string[];

  @Field(() => String, { nullable: true })
  updatedBy: string;
}
