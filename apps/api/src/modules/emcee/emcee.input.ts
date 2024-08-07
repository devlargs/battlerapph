import { Field, InputType } from '@nestjs/graphql';
import { Schema as MongooseSchema } from 'mongoose';

@InputType()
export class CreateEmceeInput {
  @Field(() => String)
  alias: string;
}

@InputType()
export class UpdateEmceeInput {
  @Field({ nullable: true })
  alias: string;
}

@InputType()
export class ListEmceeInput {
  @Field(() => String, { nullable: true })
  _id?: MongooseSchema.Types.ObjectId;

  @Field(() => String)
  alias?: string;
}
