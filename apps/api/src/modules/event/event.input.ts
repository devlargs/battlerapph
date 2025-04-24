import { Field, InputType } from '@nestjs/graphql';
import { Schema as MongooseSchema } from 'mongoose';

@InputType()
export class CreateEventInput {
  @Field(() => String)
  name: string;

  @Field(() => String)
  location: MongooseSchema.Types.ObjectId;

  @Field(() => String)
  league: MongooseSchema.Types.ObjectId;

  @Field(() => [Date])
  date: [MongooseSchema.Types.Date];

  @Field(() => String, { nullable: true })
  createdBy: MongooseSchema.Types.ObjectId;
}

@InputType()
export class UpdateEventInput {
  @Field(() => String)
  name: string;

  @Field(() => [String])
  location: MongooseSchema.Types.ObjectId;

  @Field(() => [String])
  league: MongooseSchema.Types.ObjectId;

  @Field(() => [Date])
  date: [MongooseSchema.Types.Date];
}
