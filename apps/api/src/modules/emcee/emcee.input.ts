import { Field, InputType, Int } from '@nestjs/graphql';
import { StringFilterInput } from 'src/types';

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

@InputType()
export class EmceeFilterInput {
  @Field(() => Int, { nullable: true })
  page?: number;

  @Field(() => Int, { nullable: true })
  limit?: number;

  @Field(() => StringFilterInput, { nullable: true })
  alias?: StringFilterInput;

  @Field(() => String, { nullable: true })
  sortBy?: 'alias' | 'createdAt' | 'firstName' | 'lastName';

  @Field(() => String, { nullable: true })
  sortOrder?: 'asc' | 'desc';
}
