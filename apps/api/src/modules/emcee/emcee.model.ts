import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Field, ObjectType } from '@nestjs/graphql';
import { Document, Schema as MongooseSchema } from 'mongoose';

@ObjectType()
@Schema({ timestamps: true })
export class Emcee {
  @Field(() => String)
  _id: MongooseSchema.Types.ObjectId;

  @Field(() => String, { description: 'Emcee Alias - e.g. Loonie' })
  @Prop({
    required: true,
    unique: true,
    index: {
      unique: true,
    },
  })
  alias: string;

  @Field(() => Date)
  createdAt: MongooseSchema.Types.Date;

  @Field(() => Date)
  updatedAt: MongooseSchema.Types.Date;
}

export type EmceeDocument = Emcee & Document;

export const EmceeSchema = SchemaFactory.createForClass(Emcee);
