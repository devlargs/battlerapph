import { Field, Float, InputType } from '@nestjs/graphql';

@InputType()
export class CreateLocationInput {
  @Field(() => String)
  name: string;

  // Optional
  @Field(() => Float)
  latitude: number;

  @Field(() => Float)
  longitude: number;

  @Field(() => String)
  address: string;

  @Field(() => String, { nullable: true })
  image?: string;

  @Field(() => String, { nullable: true })
  image_blur_hash: string;

  @Field(() => String, { nullable: true })
  createdBy: string;
}

@InputType()
export class UpdateLocationInput {
  @Field(() => String, { nullable: true })
  name: string;

  @Field(() => String, { nullable: true })
  address?: string;

  @Field(() => Float, { nullable: true })
  latitude?: number;

  @Field(() => Float, { nullable: true })
  longitude?: number;

  @Field(() => String, { nullable: true })
  image?: string;

  @Field(() => String, { nullable: true })
  image_blur_hash?: string;

  @Field(() => String, { nullable: true })
  updatedBy: string;
}
