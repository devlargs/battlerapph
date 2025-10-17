import { Field, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { BaseSchema } from 'src/types/base-schema.type';

@ObjectType()
@Schema({ timestamps: true })
export class Founder extends BaseSchema {
  @Field(() => String)
  @Prop({
    type: String,
    default: () => generatePrefixedId(PREFIXES.founder),
  })
  _id: string;

  @Field(() => String)
  @Prop({ required: true })
  name: string;

  @Field(() => String, { nullable: true })
  @Prop()
  image?: string;

  @Field(() => String, { nullable: true })
  @Prop()
  imageSource?: string;

  @Field(() => String, { nullable: true })
  @Prop()
  imageBlurHash?: string;

  @Field(() => String, { nullable: true })
  @Prop()
  facebook?: string;

  @Field(() => String, { nullable: true })
  @Prop()
  twitter?: string;

  @Field(() => String, { nullable: true })
  @Prop()
  website?: string;

  @Field(() => Date)
  createdAt: MongooseSchema.Types.Date;

  @Field(() => Date)
  updatedAt: MongooseSchema.Types.Date;
}

@ObjectType()
export class FounderSelect {
  @Field(() => String)
  _id: string;

  @Field(() => String)
  name: string;
}

export type FounderDocument = Founder & Document;

export const FounderSchema = SchemaFactory.createForClass(Founder);
