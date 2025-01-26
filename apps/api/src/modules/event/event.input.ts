import { Field, InputType } from '@nestjs/graphql';
import { Schema as MongooseSchema } from 'mongoose';

@InputType()
export class CreateEventInput {
  @Field(() => String)
  name: string;

  @Field(() => [String], { nullable: true })
  location?: MongooseSchema.Types.ObjectId;

  @Field(() => [String], { nullable: true })
  league?: MongooseSchema.Types.ObjectId;
}

@InputType()
export class UpdateEventInput {
  @Field(() => String)
  name: string;

  @Field(() => [String], { nullable: true })
  location?: MongooseSchema.Types.ObjectId;

  @Field(() => [String], { nullable: true })
  league?: MongooseSchema.Types.ObjectId;
}

@InputType()
export class ListEventInput {
  @Field(() => String, { nullable: true })
  _id?: MongooseSchema.Types.ObjectId;
}
