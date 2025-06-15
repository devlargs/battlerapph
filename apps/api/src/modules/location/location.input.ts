import { Field, InputType, Int } from '@nestjs/graphql';
import { StringFilterInput } from 'src/types';

@InputType()
export class CreateLocationInput {
  @Field(() => String)
  name: string;

  @Field(() => String)
  address: string;

  @Field(() => String, { nullable: true })
  image: string;

  @Field(() => String, { nullable: true })
  imageBlurHash: string;

  @Field(() => String)
  imageSource: string;

  @Field(() => String, { nullable: true })
  createdBy: string;

  @Field(() => String, { nullable: true })
  email: string;

  @Field(() => String, { nullable: true })
  phone: string;

  @Field(() => String)
  googleEmbedUrl: string;

  @Field(() => String)
  province: string;
}

@InputType()
export class UpdateLocationInput {
  @Field(() => String, { nullable: true })
  name: string;

  @Field(() => String, { nullable: true })
  address: string;

  @Field(() => String, { nullable: true })
  image: string;

  @Field(() => String, { nullable: true })
  imageBlurHash: string;

  @Field(() => String, { nullable: true })
  imageSource: string;

  @Field(() => String, { nullable: true })
  updatedBy: string;

  @Field(() => String, { nullable: true })
  email: string;

  @Field(() => String, { nullable: true })
  phone: string;

  @Field(() => String, { nullable: true })
  googleEmbedUrl: string;

  @Field(() => String, { nullable: true })
  province: string;

  @Field(() => String, { nullable: true })
  region: string;
}

@InputType()
export class LocationFilterInput {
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
