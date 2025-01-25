import { Field, Float, InputType } from '@nestjs/graphql';
import { Schema as MongooseSchema } from 'mongoose';

@InputType()
export class CreateLocationInput {
  @Field(() => String)
  name: string;

  // Optional
  @Field(() => Float, { nullable: true })
  latitude: number;

  @Field(() => Float, { nullable: true })
  longitude: number;

  @Field(() => String, { nullable: true })
  image?: string;

  @Field(() => String, { nullable: true })
  image_blur_hash?: string;
}

@InputType()
export class UpdateLocationInput {
  @Field(() => String)
  name: string;

  // Optional
  @Field(() => Float, { nullable: true })
  latitude?: number;

  @Field(() => Float, { nullable: true })
  longitude?: number;

  @Field(() => String, { nullable: true })
  image?: string;

  @Field(() => String, { nullable: true })
  image_blur_hash?: string;
}

@InputType()
export class ListLocationInput {
  @Field(() => String, { nullable: true })
  _id?: MongooseSchema.Types.ObjectId;

  @Field(() => String)
  name: string;

  // Optional
  @Field(() => Float, { nullable: true })
  latitude?: number;

  @Field(() => Float, { nullable: true })
  longitude?: number;

  @Field(() => String, { nullable: true })
  image?: string;

  @Field(() => String, { nullable: true })
  image_blur_hash?: string;
}
