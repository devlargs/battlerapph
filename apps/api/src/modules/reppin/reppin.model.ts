import { Field, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId, generateSlug } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { BaseSchema } from 'src/types/base-schema.type';

@ObjectType()
@Schema({ timestamps: true })
export class Reppin extends BaseSchema {
  @Field(() => String)
  @Prop({
    type: String,
    default: () => generatePrefixedId(PREFIXES.reppin),
  })
  _id: string;

  @Field(() => String)
  @Prop({ required: true, unique: true, index: true })
  name: string;

  @Field(() => String, { nullable: true })
  @Prop()
  image: string;

  @Field(() => String, { nullable: true })
  @Prop()
  imageBlurHash: string;

  @Field(() => String, { nullable: true })
  @Prop()
  imageSource: string;

  @Field(() => Date)
  createdAt: MongooseSchema.Types.Date;

  @Field(() => Date)
  updatedAt: MongooseSchema.Types.Date;

  @Field(() => String, { nullable: true })
  @Prop({ unique: true })
  slug: string;
}

export type ReppinDocument = Reppin & Document;

export const ReppinSchema = SchemaFactory.createForClass(Reppin);

ReppinSchema.pre('findOneAndUpdate', function (next) {
  if (this.get('name')) {
    this.set('slug', generateSlug(this.get('name')));
  }
  next();
});
