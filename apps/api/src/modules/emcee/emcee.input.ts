import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class CreateEmceeInput {
  @Field(() => [String], { defaultValue: [] })
  accolades: string[];

  @Field(() => String)
  alias: string;

  @Field(() => String, { nullable: true })
  image: string;

  @Field(() => String, { nullable: true })
  imageBlurHash: string;

  @Field(() => String, { nullable: true })
  firstName: string;

  @Field(() => String, { nullable: true })
  lastName: string;

  @Field(() => String, { nullable: true })
  longDescription: string;

  @Field(() => [String], { defaultValue: [] })
  otherAliases: string[];

  @Field(() => String, { nullable: true })
  shortDescription?: string;

  @Field(() => String, { nullable: true })
  createdBy?: string;

  @Field(() => String, { nullable: true })
  imageSource?: string;
}

@InputType()
export class UpdateEmceeInput {
  @Field(() => [String], { defaultValue: [] })
  accolades?: string[];

  @Field(() => String, { nullable: true })
  alias: string;

  @Field(() => String, { nullable: true })
  image: string;

  @Field(() => String, { nullable: true })
  imageBlurHash: string;

  @Field(() => String, { nullable: true })
  imageSource: string;

  @Field(() => String, { nullable: true })
  firstName: string;

  @Field(() => String, { nullable: true })
  lastName: string;

  @Field(() => String, { nullable: true })
  longDescription: string;

  @Field(() => [String], { nullable: true })
  otherAliases: string[];

  @Field(() => String, { nullable: true })
  shortDescription: string;

  @Field(() => String, { nullable: true })
  updatedBy: string;
}
