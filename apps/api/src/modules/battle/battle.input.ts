import { Field, InputType } from '@nestjs/graphql';
import { Schema as MongooseSchema } from 'mongoose';

@InputType()
export class CreateBattleInput {
  @Field(() => String)
  name: string;
}

@InputType()
export class UpdateBattleInput {
  @Field({ nullable: true })
  name: string;
}

@InputType()
export class ListBattleInput {
  @Field(() => String, { nullable: true })
  _id?: MongooseSchema.Types.ObjectId;
}
