import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Field, ObjectType } from '@nestjs/graphql';
import { Document, Schema as MongooseSchema } from 'mongoose';

@ObjectType()
@Schema({ timestamps: true })
export class Battle {
  @Field(() => String)
  _id: MongooseSchema.Types.ObjectId;

  @Field(() => String)
  @Prop({ required: true, unique: true, index: true })
  name: string;

  @Field(() => Date)
  createdAt: MongooseSchema.Types.Date;

  @Field(() => Date)
  updatedAt: MongooseSchema.Types.Date;
}

export type BattleDocument = Battle & Document;

export const BattleSchema = SchemaFactory.createForClass(Battle);
