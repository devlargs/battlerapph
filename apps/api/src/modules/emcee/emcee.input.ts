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
  image_blur_hash: string;

  @Field(() => String, { nullable: true })
  first_name: string;

  @Field(() => String, { nullable: true })
  last_name: string;

  @Field(() => String, { nullable: true })
  long_description: string;

  @Field(() => [String], { defaultValue: [] })
  other_aliases: string[];

  @Field(() => String, { nullable: true })
  short_description?: string;

  @Field(() => String, { nullable: true })
  createdBy?: string;

  @Field(() => String, { nullable: true })
  image_source?: string;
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
  image_blur_hash: string;

  @Field(() => String, { nullable: true })
  image_source: string;

  @Field(() => String, { nullable: true })
  first_name: string;

  @Field(() => String, { nullable: true })
  last_name: string;

  @Field(() => String, { nullable: true })
  long_description: string;

  @Field(() => [String], { nullable: true })
  other_aliases: string[];

  @Field(() => String, { nullable: true })
  short_description: string;

  @Field(() => String, { nullable: true })
  updatedBy: string;
}
