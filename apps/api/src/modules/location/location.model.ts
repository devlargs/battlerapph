import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Field, Float, ObjectType } from '@nestjs/graphql';
import { Document, Schema as MongooseSchema } from 'mongoose';

@ObjectType()
@Schema({ timestamps: true })
export class Location {
  @Field(() => String)
  _id: MongooseSchema.Types.ObjectId;

  @Field(() => String)
  @Prop({ default: '' })
  image?: string;

  @Field(() => String)
  @Prop({ default: '' })
  image_blur_hash?: string;

  @Field(() => Float)
  @Prop({ required: true })
  latitude: number;

  @Field(() => Float)
  @Prop({ required: true })
  longitude: number;

  @Field(() => String)
  @Prop({ required: true, unique: true, index: true })
  name: string;

  @Field(() => Date)
  @Prop()
  createdAt: MongooseSchema.Types.Date;

  @Field(() => Date)
  @Prop()
  updatedAt: MongooseSchema.Types.Date;
}

export type LocationDocument = Location & Document;

export const LocationSchema = SchemaFactory.createForClass(Location);
