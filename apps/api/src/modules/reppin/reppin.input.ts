import { Field, InputType, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsString } from 'class-validator';
import { StringFilterInput } from 'src/types';

@InputType()
export class CreateReppinInput {
  @IsNotEmpty()
  @IsString()
  @Field(() => String)
  name: string;

  @Field(() => String, { nullable: true })
  image: string;

  @Field(() => String, { nullable: true })
  imageBlurHash: string;

  @Field(() => String, { nullable: true })
  imageSource: string;

  @Field(() => String, { nullable: true })
  createdBy?: string;
}

@InputType()
export class UpdateReppinInput {
  @Field(() => String, { nullable: true })
  name?: string;

  @Field(() => String, { nullable: true })
  image?: string;

  @Field(() => String, { nullable: true })
  imageBlurHash?: string;

  @Field(() => String, { nullable: true })
  imageSource?: string;

  @Field(() => String, { nullable: true })
  updatedBy?: string;
}

@InputType()
export class ReppinFilterInput {
  @Field(() => Int, { nullable: true })
  page?: number;

  @Field(() => Int, { nullable: true })
  limit?: number;

  @Field(() => StringFilterInput, { nullable: true })
  name?: StringFilterInput;

  @Field(() => String, { nullable: true })
  sortBy?: 'name' | 'createdAt';

  @Field(() => String, { nullable: true })
  sortOrder?: 'asc' | 'desc';
}
