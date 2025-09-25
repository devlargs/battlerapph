import { Field, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { generatePrefixedId } from 'largs-utils';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { PREFIXES } from 'src/constants/prefixes';
import { BaseSchema } from 'src/types/base-schema.type';

export enum FeedbackPage {
  EMCEE = 'emcee',
  BATTLE = 'battle',
  VERSE = 'verse',
  LEAGUE = 'league',
  LOCATION = 'location',
}

registerEnumType(FeedbackPage, {
  name: 'FeedbackPage',
  description: 'The page where feedback was submitted',
});

@ObjectType()
@Schema({ timestamps: true })
export class Feedback extends BaseSchema {
  @Field(() => String)
  @Prop({
    type: String,
    default: () => generatePrefixedId(PREFIXES.feedback),
  })
  _id: string;

  @Field(() => FeedbackPage)
  @Prop({ type: String, enum: FeedbackPage, required: true })
  page: FeedbackPage;

  @Field(() => String)
  @Prop({ required: true })
  content: string;

  @Field(() => String)
  @Prop({ required: true })
  ipAddress: string;

  @Field(() => Date)
  createdAt: MongooseSchema.Types.Date;

  @Field(() => Date)
  updatedAt: MongooseSchema.Types.Date;
}

export type FeedbackDocument = Feedback & Document;

export const FeedbackSchema = SchemaFactory.createForClass(Feedback);
