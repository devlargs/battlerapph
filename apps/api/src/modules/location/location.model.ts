import { Field, Float, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId, generateSlug } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { BaseSchema } from 'src/types/base-schema.type';

@ObjectType()
@Schema({ timestamps: true })
export class Location extends BaseSchema {
  @Field(() => String)
  @Prop({
    type: String,
    default: () => generatePrefixedId(PREFIXES.location),
  })
  _id: string;

  @Field(() => String, { nullable: true })
  @Prop()
  image: string;

  @Field(() => String, { nullable: true })
  @Prop()
  image_blur_hash: string;

  @Field(() => String, { nullable: true })
  @Prop()
  image_source: string;

  @Field(() => Float)
  @Prop({ required: true })
  latitude: number;

  @Field(() => Float)
  @Prop({ required: true })
  longitude: number;

  @Field(() => String)
  @Prop({ required: true, unique: true, index: true })
  name: string;

  @Field(() => String)
  @Prop({ required: true })
  address: string;

  @Field(() => Date)
  createdAt: MongooseSchema.Types.Date;

  @Field(() => Date)
  updatedAt: MongooseSchema.Types.Date;

  @Field(() => String, { nullable: true })
  @Prop({ unique: true })
  slug: string;

  @Field(() => String, { nullable: true })
  @Prop({ unique: true })
  email: string;

  @Field(() => String, { nullable: true })
  @Prop({ unique: true })
  phone: string;
}

export type LocationDocument = Location & Document;

export const LocationSchema = SchemaFactory.createForClass(Location);

LocationSchema.pre('findOneAndUpdate', function (next) {
  this.set('slug', generateSlug(this.get('name')));
  next();
});
