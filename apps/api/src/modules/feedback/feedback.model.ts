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

export enum FeedbackStatus {
  PENDING = 'pending',
  REJECTED = 'rejected',
  APPROVED = 'approved',
}

registerEnumType(FeedbackPage, {
  name: 'FeedbackPage',
  description: 'The page where feedback was submitted',
});

registerEnumType(FeedbackStatus, {
  name: 'FeedbackStatus',
  description: 'The status of the feedback',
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
  pageId: string;

  @Field(() => String)
  @Prop({ required: true })
  content: string;

  @Field(() => String, { nullable: true })
  slug?: string;

  @Field(() => String)
  @Prop({ required: true })
  ipAddress: string;

  @Field(() => FeedbackStatus)
  @Prop({
    type: String,
    enum: FeedbackStatus,
    default: FeedbackStatus.PENDING,
  })
  status: FeedbackStatus;

  @Field(() => Date)
  createdAt: MongooseSchema.Types.Date;

  @Field(() => Date)
  updatedAt: MongooseSchema.Types.Date;
}

export type FeedbackDocument = Feedback & Document;

export const FeedbackSchema = SchemaFactory.createForClass(Feedback);
