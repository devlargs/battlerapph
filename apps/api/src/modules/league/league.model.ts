import { Field, ObjectType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';

@ObjectType()
@Schema({ timestamps: true })
export class League {
  @Field(() => String)
  @Prop({
    type: String,
    default: generatePrefixedId(PREFIXES.league),
  })
  _id: string;

  @Field(() => String)
  @Prop({ required: true, unique: true, index: true })
  name: string;

  // Optional Fields
  @Field(() => String, { nullable: true })
  @Prop()
  facebook?: string;

  @Field(() => String, { nullable: true })
  @Prop()
  cover?: string;

  @Field(() => String, { nullable: true })
  @Prop()
  cover_blur_hash?: string;

  @Field(() => String, { nullable: true })
  @Prop()
  instagram?: string;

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

export type LeagueDocument = League & Document;

export const LeagueSchema = SchemaFactory.createForClass(League);
