import { Field, InputType } from '@nestjs/graphql';
import { Schema as MongooseSchema } from 'mongoose';

@InputType()
export class CreateEventInput {
  @Field(() => String)
  name: string;
}

@InputType()
export class UpdateEventInput {
  @Field(() => String)
  name: string;
}

@InputType()
export class ListEventInput {
  @Field(() => String, { nullable: true })
  _id?: MongooseSchema.Types.ObjectId;
}
