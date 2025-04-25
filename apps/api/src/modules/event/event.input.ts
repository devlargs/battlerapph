import { Field, InputType } from '@nestjs/graphql';
import { Schema as MongooseSchema } from 'mongoose';

@InputType()
export class CreateEventInput {
  @Field(() => String)
  name: string;

  @Field(() => String)
  location: string;

  @Field(() => String)
  league: string;

  @Field(() => [Date])
  date: [MongooseSchema.Types.Date];

  @Field(() => String, { nullable: true })
  createdBy: string;
}

@InputType()
export class UpdateEventInput {
  @Field(() => String)
  name: string;

  @Field(() => [String])
  location: string;

  @Field(() => [String])
  league: string;

  @Field(() => [Date])
  date: [MongooseSchema.Types.Date];
}
