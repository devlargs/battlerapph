import { Field, InputType } from '@nestjs/graphql';
import { Schema as MongooseSchema } from 'mongoose';

@InputType()
export class CreateEventInput {
  @Field(() => String)
  name: string;

  @Field(() => [String], { nullable: true })
  location: MongooseSchema.Types.ObjectId;

  @Field(() => [String], { nullable: true })
  league: MongooseSchema.Types.ObjectId;

  @Field(() => [Date])
  date: [MongooseSchema.Types.Date];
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

@InputType()
export class ListEventInput {
  @Field(() => String, { nullable: true })
  _id?: MongooseSchema.Types.ObjectId;
}
