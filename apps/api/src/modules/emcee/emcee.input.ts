import { Field, InputType } from '@nestjs/graphql';
import { Schema as MongooseSchema } from 'mongoose';

@InputType()
export class CreateEmceeInput {
  @Field(() => [String], { defaultValue: [] })
  accolades?: string[];

  @Field(() => String)
  alias: string;

  @Field(() => String, { nullable: true })
  avatar?: string;

  @Field(() => String, { nullable: true })
  avatar_blur_hash?: string;

  @Field(() => String, { nullable: true })
  avatar_source_url?: string;

  @Field(() => String, { nullable: true })
  first_name?: string;

  @Field(() => String, { nullable: true })
  last_name?: string;

  @Field(() => String, { nullable: true })
  long_description?: string;

  @Field(() => [String], { defaultValue: [] })
  other_aliases?: string[];

  @Field(() => String, { nullable: true })
  short_description?: string;
}

@InputType()
export class UpdateEmceeInput {
  @Field(() => [String], { defaultValue: [] })
  accolades?: string[];

  @Field(() => String)
  alias: string;

  @Field(() => String, { nullable: true })
  avatar?: string;

  @Field(() => String, { nullable: true })
  avatar_blur_hash?: string;

  @Field(() => String, { nullable: true })
  avatar_source_url?: string;

  @Field(() => String, { nullable: true })
  first_name?: string;

  @Field(() => String, { nullable: true })
  last_name?: string;

  @Field(() => String, { nullable: true })
  long_description?: string;

  @Field(() => [String], { defaultValue: [] })
  other_aliases?: string[];

  @Field(() => String, { nullable: true })
  short_description?: string;
}

@InputType()
export class ListEmceeInput {
  @Field(() => String, { nullable: true })
  _id?: MongooseSchema.Types.ObjectId;

  @Field(() => [String], { defaultValue: [] })
  accolades?: string[];

  @Field(() => String)
  alias?: string;

  @Field(() => String, { nullable: true })
  avatar?: string;

  @Field(() => String, { nullable: true })
  avatar_blur_hash?: string;

  @Field(() => String, { nullable: true })
  avatar_source_url?: string;

  @Field(() => String, { nullable: true })
  first_name?: string;

  @Field(() => String, { nullable: true })
  last_name?: string;

  @Field(() => String, { nullable: true })
  long_description?: string;

  @Field(() => [String], { defaultValue: [] })
  other_aliases?: string[];

  @Field(() => String, { nullable: true })
  short_description?: string;
}
